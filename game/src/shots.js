// Screenshot staging behind ?shot=cover|title|invalid|win. Each scene drives the
// real state machine with real moves from a dealt round's own ladder, so a capture
// is a genuine game state, and the fixed round seed makes it reproducible.
import { checkConstraint, changedPositions } from './morph.js';
import { ROUNDS } from './rounds.js';
import { constraintWaived, createRoundState, currentWord, dealtConstraint, submitMove, typeLetter } from './state.js';
import { neighborsOf } from './words.js';

/** The medium 5-letter round used for the action scenes (round 5 in play order). */
const SHOT_ROUND = 4;

/** Play the first `count` ladder moves of the round's solution. */
function playSolutionMoves(state, count) {
  for (let i = 0; i < count; i++) {
    state.candidate = state.round.solution[i + 1];
    submitMove(state);
  }
}

/** Cover scene: mid-round, card active, next move half-typed, last change lit. */
function stageCover() {
  const state = createRoundState(ROUNDS[SHOT_ROUND]);
  playSolutionMoves(state, 3);
  const next = state.round.solution[4];
  const changed = changedPositions(currentWord(state), next)[0];
  typeLetter(state, changed, next[changed]);
  state.selected = changed;
  return { screen: 'play', state, roundNumber: SHOT_ROUND + 1 };
}

/** Invalid scene: a real move blocked by the active constraint card, reason shown. */
function stageInvalid() {
  // Find the first dealt round/position where a neighbor breaks the dealt card
  // (round 1 at BEAST: "must start with F" blocks BLAST), then play that move.
  for (const round of ROUNDS) {
    for (let k = 2; k < round.solution.length - 1; k++) {
      const state = createRoundState(round);
      playSolutionMoves(state, k);
      if (state.status !== 'playing' || constraintWaived(state)) continue;
      const card = dealtConstraint(state);
      if (card.type === 'none') continue;
      const breaker = neighborsOf(currentWord(state)).find((w) => !checkConstraint(w, card).ok);
      if (breaker) {
        state.candidate = breaker;
        submitMove(state);
        return { screen: 'play', state, roundNumber: round.index + 1 };
      }
    }
  }
  // Fallback (unreachable with the dealt rounds): a two-letter change.
  const state = createRoundState(ROUNDS[SHOT_ROUND]);
  playSolutionMoves(state, 2);
  state.candidate = state.round.target;
  submitMove(state);
  return { screen: 'play', state, roundNumber: SHOT_ROUND + 1 };
}

/** Win scene: the full ladder played to the target, stars and score showing. */
function stageWin() {
  const state = createRoundState(ROUNDS[SHOT_ROUND]);
  playSolutionMoves(state, state.round.solution.length - 1);
  return { screen: 'won', state, roundNumber: SHOT_ROUND + 1 };
}

/** Stage the named scene; unknown names fall back to the title screen. */
export function stageShot(name) {
  switch (name) {
    case 'cover': return stageCover();
    case 'invalid': return stageInvalid();
    case 'win': return stageWin();
    default: return { screen: 'title', state: null, roundNumber: 1 };
  }
}
