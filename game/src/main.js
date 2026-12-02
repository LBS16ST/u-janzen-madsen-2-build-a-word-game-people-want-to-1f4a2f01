// Boot and screen flow: title → play → won/lost → next round. Rendering is
// event-driven (each input refreshes the screen), so the game starts instantly
// and idles at zero cost. ?shot=cover|title|invalid|win stages a screenshot
// scene instead; ?playtest=1 runs a scripted full round for headless checks.
import { ROUNDS } from './rounds.js';
import { createRoundState, submitMove } from './state.js';
import { renderLost, renderPlay, renderTitle, renderWon } from './render.js';
import { bindInput } from './input.js';
import { stageShot } from './shots.js';

const root = document.getElementById('app');
const status = document.getElementById('status');
const params = new URLSearchParams(window.location.search);

let screen = 'title';
let roundIndex = 0;
let state = null;
let unwire = null;

function announce(message) {
  status.textContent = message;
}

function refresh() {
  if (unwire) unwire();
  if (screen === 'title') renderTitle(root);
  else if (screen === 'play') renderPlay(root, state, roundIndex + 1);
  else if (screen === 'won') renderWon(root, state, roundIndex + 1);
  else renderLost(root, state, roundIndex + 1);
  unwire = bindInput(root, game);
  if (state) announce(state.message || `${screen} screen`);
}

function startRound(index) {
  roundIndex = ((index % ROUNDS.length) + ROUNDS.length) % ROUNDS.length;
  state = createRoundState(ROUNDS[roundIndex]);
  screen = 'play';
  refresh();
}

const game = {
  state: () => state,
  refresh: () => {
    if (state && state.status === 'won') screen = 'won';
    if (state && state.status === 'lost') screen = 'lost';
    refresh();
  },
  action: (action) => {
    if (action === 'start') startRound(0);
    else if (action === 'next') startRound(roundIndex + 1);
    else if (action === 'retry') startRound(roundIndex);
    else if (action === 'primary') {
      if (screen === 'title') startRound(0);
      else if (screen === 'won' || screen === 'lost') startRound(roundIndex + 1);
    }
  },
};

/** Scripted headless check: one blocked move, then the ladder to a win. */
function runPlaytest() {
  startRound(4);
  const log = [];
  state.candidate = state.round.target;
  const blocked = submitMove(state);
  log.push({ step: 'blocked-move', ok: blocked.ok, reason: blocked.reason });
  for (let i = 1; i < state.round.solution.length; i++) {
    state.candidate = state.round.solution[i];
    const r = submitMove(state);
    log.push({ step: `move-${i}`, ok: r.ok, word: state.round.solution[i] });
  }
  game.refresh();
  const result = {
    status: state.status,
    movesUsed: state.movesUsed,
    score: state.score ? state.score.total : null,
    stars: state.score ? state.score.stars : null,
    log,
  };
  const el = document.createElement('pre');
  el.id = 'playtest-result';
  el.textContent = JSON.stringify(result);
  document.body.appendChild(el);
  document.title = `PLAYTEST ${state.status}`;
}

function runShot(name) {
  const scene = stageShot(name);
  screen = scene.screen;
  state = scene.state;
  roundIndex = scene.roundNumber - 1;
  refresh();
  let painted = 0;
  function paint() {
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

if (params.has('shot')) runShot(params.get('shot'));
else if (params.has('playtest')) runPlaytest();
else {
  refresh();
  announce('MORPH. Press Enter or click Start round 1.');
}
