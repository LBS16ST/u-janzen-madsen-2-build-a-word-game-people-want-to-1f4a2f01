// Rendering: builds the title, play and end screens as DOM. The play screen keeps the
// whole game state readable at a glance: the chain so far with the last changed letter
// lit, the constraint card in a banner, the distance-to-target pips, moves left, and a
// rules strip, so one screenshot shows the game, its twist and its feedback together.
import { describeConstraint, distanceToTarget } from './morph.js';
import { movesUntilCardChanges } from './rounds.js';
import { activeConstraint, constraintWaived, currentWord, dealtConstraint, solutionPath } from './state.js';

/** One word as a row of letter tiles; `lit` indices get the accent treatment. */
function tiles(word, lit = [], cls = 'tile') {
  return `<span class="tiles">${[...word]
    .map((ch, i) => `<span class="${cls}${lit.includes(i) ? ' lit' : ''}">${ch}</span>`)
    .join('')}</span>`;
}

/** The chain of played words, oldest first, last change highlighted, target ghosted. */
function chainHtml(state) {
  const rows = state.chain.map((word, i) => {
    const lit = i === state.chain.length - 1 && state.lastChanged >= 0 ? [state.lastChanged] : [];
    const tag = i === 0 ? 'start' : `move ${i}`;
    return `<div class="chain-row"><span class="chain-tag">${tag}</span>${tiles(word, lit, 'tile small')}</div>`;
  });
  rows.push(
    `<div class="chain-row ghost"><span class="chain-tag">target</span>${tiles(state.round.target, [], 'tile small')}</div>`,
  );
  return rows.join('');
}

/** Distance meter: one pip per letter, filled where the word matches the target. */
function distanceHtml(state) {
  const dist = distanceToTarget(currentWord(state), state.round.target);
  const pips = [...state.round.target]
    .map((_, i) => `<span class="pip${dist.matching.includes(i) ? ' on' : ''}"></span>`)
    .join('');
  return `<div class="distance"><span class="pips">${pips}</span><span>${dist.inPlace} of ${dist.of} letters in place</span></div>`;
}

/** The constraint banner: the active card, when it changes, and what a hit pays. */
function constraintHtml(state) {
  const card = activeConstraint(state);
  const until = movesUntilCardChanges(state.movesUsed + 1);
  if (constraintWaived(state)) {
    const dealt = dealtConstraint(state);
    return `<div class="card-banner warmup"><span class="card-label">CONSTRAINT CARD</span>
      <span class="card-text">Card waived — “${describeConstraint(dealt)}”</span>
      <span class="card-note">No legal word satisfies it from ${currentWord(state)}, so this move is free. A card can block your plan, never every move.</span></div>`;
  }
  if (card.type === 'none') {
    return `<div class="card-banner warmup"><span class="card-label">CONSTRAINT CARD</span>
      <span class="card-text">Warm-up — no constraint for ${until} more move${until > 1 ? 's' : ''}</span>
      <span class="card-note">Then a card appears and changes every 2 moves</span></div>`;
  }
  return `<div class="card-banner"><span class="card-label">CONSTRAINT CARD</span>
    <span class="card-text">Next word ${describeConstraint(card)}</span>
    <span class="card-note">Changes in ${until} move${until > 1 ? 's' : ''} · a hit scores +25 · every 3 hits earn +1 move · breaking it blocks the move</span></div>`;
}

/** The editable candidate row plus the A-Z pad and move buttons. */
function editorHtml(state) {
  const cand = [...state.candidate]
    .map(
      (ch, i) =>
        `<button class="tile big${i === state.selected ? ' selected' : ''}" data-tile="${i}" aria-label="letter ${i + 1}">${ch}</button>`,
    )
    .join('');
  const pad = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
    .split('')
    .map((ch) => `<button class="pad-key" data-key="${ch}">${ch}</button>`)
    .join('');
  return `<div class="editor">
    <div class="editor-label">YOUR MOVE — change exactly one letter of ${currentWord(state)}</div>
    <div class="tiles">${cand}</div>
    ${distanceHtml(state)}
    <div class="message ${state.messageKind}">${state.message || 'Pick a tile, type a letter, press Enter.'}</div>
    <div class="pad">${pad}</div>
    <div class="actions">
      <button class="btn primary" data-action="submit">Submit move (Enter)</button>
      <button class="btn" data-action="reset">Reset word (Esc)</button>
    </div>
  </div>`;
}

/** Header stats: moves left, par and constraint hits stay visible all round. */
function headerHtml(state, roundNumber) {
  const r = state.round;
  return `<header>
    <div class="logo">MORPH<span>one letter at a time</span></div>
    <div class="round-label">Round ${roundNumber} · ${r.tier} · ${r.length} letters</div>
    <div class="stats">
      <span class="stat"><b>${state.movesLeft}</b> moves left</span>
      <span class="stat"><b>${r.par}</b> par</span>
      <span class="stat"><b>${state.constraintHits}</b> constraint hit${state.constraintHits === 1 ? '' : 's'}</span>
    </div>
  </header>`;
}

const RULES_STRIP =
  'Change exactly ONE letter per move · reach the target before moves run out · the constraint card changes every 2 moves · click a tile or use arrow keys, type a letter, Enter submits';

/** Full play screen. */
export function renderPlay(root, state, roundNumber) {
  root.innerHTML = `${headerHtml(state, roundNumber)}
    ${constraintHtml(state)}
    <main class="play-grid">
      <section class="panel chain-panel"><h2>Your ladder</h2>${chainHtml(state)}</section>
      <section class="panel editor-panel">${editorHtml(state)}</section>
      <section class="panel target-panel"><h2>Target</h2>
        ${tiles(state.round.target, distanceToTarget(currentWord(state), state.round.target).matching, 'tile mid')}
        <p class="target-note">Letters already in place are lit. Finish in ${state.round.par} moves for par; you have ${state.movesLeft}.</p>
      </section>
    </main>
    <footer class="rules-strip">${RULES_STRIP}</footer>`;
}

/** Title screen: rules, controls and a worked example ladder. */
export function renderTitle(root) {
  const example = ['COLD', 'CORD', 'CARD', 'WARD', 'WARM'];
  const rows = example
    .map((word, i) => {
      const lit = i === 0 ? [] : [[...word].findIndex((ch, j) => ch !== example[i - 1][j])];
      return `<span class="example-step">${tiles(word, lit, 'tile small')}${i < example.length - 1 ? '<span class="arrow">→</span>' : ''}</span>`;
    })
    .join('');
  root.innerHTML = `<div class="title-screen">
    <h1 class="title-logo">MORPH</h1>
    <p class="title-sub">One letter at a time — a word-ladder game with a rotating constraint card</p>
    <div class="title-cols">
      <section class="panel"><h2>How to play</h2>
        <ul class="rules-list">
          <li>You get a start word and a target word of the same length.</li>
          <li>Each move, change <b>exactly one letter</b> to make a real word.</li>
          <li>Reach the target before your moves run out. Par is the shortest ladder.</li>
          <li><b>The twist:</b> every 2 moves a constraint card changes — “must contain A”, “no letter E”, “must end in T”. A move that breaks the card is blocked; a hit scores +25, and every 3 hits earn a bonus move. If no legal word can satisfy the card from where you stand, the card is waived for that move.</li>
          <li>Every move tells you what happened: the changed letter lights up, the distance meter shows letters in place, and a blocked move names its reason.</li>
        </ul>
      </section>
      <section class="panel"><h2>Example ladder</h2>
        <div class="example">${rows}</div>
        <p class="example-note">COLD becomes WARM in four one-letter moves. Short rounds take 3 moves, medium 5, long 7.</p>
        <h2>Controls</h2>
        <ul class="rules-list">
          <li>Click a tile (or use ← →) to choose the letter to change.</li>
          <li>Type a letter, or click the A–Z pad.</li>
          <li><b>Enter</b> submits the move · <b>Esc</b> resets the word.</li>
        </ul>
      </section>
    </div>
    <button class="btn primary big-btn" data-action="start">Start round 1</button>
  </div>`;
}

/** Win screen: stars, the score breakdown and the finished ladder. */
export function renderWon(root, state, roundNumber) {
  const score = state.score;
  const stars = '★'.repeat(score.stars) + '☆'.repeat(3 - score.stars);
  const parts = score.parts
    .map((p) => `<div class="score-row"><span>${p.label}</span><b>+${p.points}</b></div>`)
    .join('');
  const ladder = state.chain
    .map((w, i) => `${tiles(w, [], 'tile tiny')}${i < state.chain.length - 1 ? '<span class="arrow">→</span>' : ''}`)
    .join('');
  root.innerHTML = `<div class="end-screen">
    <h1 class="end-title">Target reached</h1>
    <div class="stars">${stars}</div>
    <p class="end-sub">${state.round.start} → ${state.round.target} in ${state.movesUsed} moves (par ${state.round.par}) · Round ${roundNumber} · ${state.round.tier}</p>
    <div class="score-box">
      ${parts}
      <div class="score-row total"><span>Score</span><b>${score.total}</b></div>
    </div>
    <div class="ladder-line">${ladder}</div>
    <button class="btn primary big-btn" data-action="next">Next round</button>
  </div>`;
}

/** Out-of-moves screen: shows one legal way through the cards. */
export function renderLost(root, state, roundNumber) {
  const path = solutionPath(state);
  const ladder = path
    .map((w, i) => `${tiles(w, [], 'tile tiny')}${i < path.length - 1 ? '<span class="arrow">→</span>' : ''}`)
    .join('');
  root.innerHTML = `<div class="end-screen">
    <h1 class="end-title">Out of moves</h1>
    <p class="end-sub">${state.round.start} → ${state.round.target} needed ${state.round.par} moves at par · Round ${roundNumber} · ${state.round.tier}</p>
    <p class="solution-label">One way through was:</p>
    <div class="ladder-line">${ladder}</div>
    <div class="actions">
      <button class="btn primary big-btn" data-action="retry">Try this round again</button>
      <button class="btn big-btn" data-action="next">Next round</button>
    </div>
  </div>`;
}
