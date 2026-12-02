// Logic tests for MORPH: run with `node tests/run.mjs`. Covers the one-letter rule,
// dictionary membership, every constraint type, BFS solvability of every dealt round
// (plain and constrained), win/lose transitions, scoring, and screenshot staging.
import { DICTIONARY, WORDS4, WORDS5, findLadder, inDictionary, neighborsOf } from '../game/src/words.js';
import { cardWaived, checkConstraint, distanceToTarget, effectiveConstraint, isOneLetterChange, validateMove } from '../game/src/morph.js';
import { buildRounds, constraintForMove, createRandom, findConstrainedLadder, ROUNDS } from '../game/src/rounds.js';
import { activeConstraint, createRoundState, scoreRound, submitMove } from '../game/src/state.js';
import { stageShot } from '../game/src/shots.js';

let passed = 0;
let failed = 0;
function check(name, cond, detail = '') {
  if (cond) {
    passed++;
  } else {
    failed++;
    console.log(`FAIL: ${name} ${detail}`);
  }
}
function eq(name, a, b) {
  check(name, a === b, `(got ${JSON.stringify(a)}, want ${JSON.stringify(b)})`);
}

// --- dictionary ---
check('dictionary has 4-letter words', WORDS4.length > 500, `(${WORDS4.length})`);
check('dictionary has 5-letter words', WORDS5.length > 400, `(${WORDS5.length})`);
check('all words are A-Z of right length',
  WORDS4.every((w) => /^[A-Z]{4}$/.test(w)) && WORDS5.every((w) => /^[A-Z]{5}$/.test(w)));
for (const w of ['COLD', 'CORD', 'CARD', 'WARD', 'WARM']) check(`example word ${w} in dictionary`, inDictionary(w));
check('example ladder COLD->WARM is 4 moves', (findLadder('COLD', 'WARM') ?? []).length === 5);

// --- one-letter rule ---
check('isOneLetterChange COLD->CORD', isOneLetterChange('COLD', 'CORD'));
check('isOneLetterChange rejects same word', !isOneLetterChange('COLD', 'COLD'));
check('isOneLetterChange rejects 2 changes', !isOneLetterChange('COLD', 'CARD'));
check('isOneLetterChange rejects length change', !isOneLetterChange('COLD', 'COLDS'));

// --- validateMove reasons ---
const none = { type: 'none', letter: '' };
eq('same word blocked', validateMove('COLD', 'COLD', none).ok, false);
check('same word reason mentions change one letter', validateMove('COLD', 'COLD', none).reason.includes('change one letter'));
check('2-letter reason is specific', validateMove('COLD', 'CARD', none).reason.includes('Changed 2 letters'));
check('non-dictionary reason is specific', validateMove('COLD', 'COLX', none).reason.includes('not in the dictionary'));
check('legal move passes', validateMove('COLD', 'CORD', none).ok);
eq('legal move changedIndex', validateMove('COLD', 'CORD', none).changedIndex, 2);

// --- constraint types ---
check('contains pass', checkConstraint('CARD', { type: 'contains', letter: 'A' }).ok);
check('contains block', !checkConstraint('CORD', { type: 'contains', letter: 'A' }).ok);
check('contains reason names the card', checkConstraint('CORD', { type: 'contains', letter: 'A' }).reason.includes('must contain A'));
check('excludes pass', checkConstraint('CARD', { type: 'excludes', letter: 'E' }).ok);
check('excludes block', !checkConstraint('CARE', { type: 'excludes', letter: 'E' }).ok);
check('starts pass', checkConstraint('CARD', { type: 'starts', letter: 'C' }).ok);
check('starts block', !checkConstraint('WARD', { type: 'starts', letter: 'C' }).ok);
check('ends pass', checkConstraint('CARD', { type: 'ends', letter: 'D' }).ok);
check('ends block', !checkConstraint('CARE', { type: 'ends', letter: 'D' }).ok);
check('constraint block via validateMove',
  validateMove('COLD', 'CORD', { type: 'contains', letter: 'A' }).reason.includes('Breaks the constraint'));

// --- distance meter ---
eq('distance COLD->WARM in place', distanceToTarget('COLD', 'WARM').inPlace, 0);
eq('distance CARD->WARM in place', distanceToTarget('CARD', 'WARM').inPlace, 2);
eq('distance identical', distanceToTarget('WARM', 'WARM').inPlace, 4);

// --- rounds: structure + solvability proofs ---
eq('24 rounds dealt', ROUNDS.length, 24);
const pairs = new Set();
for (const round of ROUNDS) {
  const tag = `round ${round.index} ${round.start}->${round.target}`;
  check(`${tag}: endpoints in dictionary`, inDictionary(round.start) && inDictionary(round.target));
  check(`${tag}: same length`, round.start.length === round.target.length && round.start.length === round.length);
  const ladder = findLadder(round.start, round.target);
  check(`${tag}: ladder exists at par`, ladder !== null && ladder.length - 1 === round.par,
    `(ladder ${ladder ? ladder.length - 1 : 'none'}, par ${round.par})`);
  check(`${tag}: budget is par+4`, round.budget === round.par + 4);
  let stepsOk = true;
  for (let i = 1; i < round.solution.length; i++) {
    if (!isOneLetterChange(round.solution[i - 1], round.solution[i]) || !inDictionary(round.solution[i])) stepsOk = false;
  }
  check(`${tag}: solution steps are legal morphs`, stepsOk);
  let cardsOk = true;
  for (let i = 1; i < round.solution.length; i++) {
    if (!checkConstraint(round.solution[i], constraintForMove(round, i)).ok) cardsOk = false;
  }
  check(`${tag}: solution obeys every card`, cardsOk);
  const constrained = findConstrainedLadder(round, round.budget);
  check(`${tag}: constrained path exists within budget`, constrained !== null,
    constrained ? '' : '(no constrained path)');
  if (constrained) {
    check(`${tag}: constrained path reaches target`, constrained[constrained.length - 1] === round.target);
    check(`${tag}: constrained path within budget`, constrained.length - 1 <= round.budget);
  }
  check(`${tag}: pair unique`, !pairs.has(`${round.start}>${round.target}`));
  pairs.add(`${round.start}>${round.target}`);
}
check('tiers cycle 3/5/7', ROUNDS.every((r, i) => r.par === [3, 5, 7][i % 3]));
check('lengths alternate 5/4', ROUNDS.every((r, i) => r.length === (i % 2 === 0 ? 5 : 4)));
check('rounds deterministic', JSON.stringify(buildRounds()) === JSON.stringify(ROUNDS));

// --- state machine: win by solution ---
{
  const state = createRoundState(ROUNDS[4]);
  for (let i = 1; i < state.round.solution.length; i++) {
    state.candidate = state.round.solution[i];
    submitMove(state);
  }
  eq('solution play wins', state.status, 'won');
  eq('win at par earns 3 stars', state.score.stars, 3);
  eq('score breakdown sums to total',
    state.score.parts.reduce((s, p) => s + p.points, 0), state.score.total);
  check('win message mentions moves', state.message.includes('Target reached'));
}

// --- state machine: blocked move keeps playing ---
{
  const state = createRoundState(ROUNDS[4]);
  state.candidate = state.round.target;
  const r = submitMove(state);
  eq('target jump blocked (not one letter)', r.ok, false);
  eq('still playing after block', state.status, 'playing');
  eq('block message kind', state.messageKind, 'bad');
  eq('chain unchanged after block', state.chain.length, 1);
}

// --- state machine: lose by wasting moves ---
{
  // Direct transition: one move left, spend it away from the target.
  const direct = createRoundState(ROUNDS[4]);
  direct.movesLeft = 1;
  const first = neighborsOf(direct.round.start).find((w) => w !== direct.round.target);
  direct.candidate = first;
  submitMove(direct);
  eq('last move spent off-target loses', direct.status, 'lost');
  eq('moves exhausted', direct.movesLeft, 0);

  // Full budget: waste every move with two-step lookahead so the player never
  // steps into a spot where the target is the only legal move.
  const state = createRoundState(ROUNDS[4]);
  let guard = 0;
  while (state.status === 'playing' && guard < 60) {
    const current = state.chain[state.chain.length - 1];
    const card = activeConstraint(state);
    const legal = neighborsOf(current).filter(
      (w) => w !== state.round.target && checkConstraint(w, card).ok,
    );
    const waste = legal.find((w) => {
      const nextCard = effectiveConstraint(w, constraintForMove(state.round, state.movesUsed + 2));
      return neighborsOf(w).some((n) => n !== state.round.target && checkConstraint(n, nextCard).ok);
    }) ?? legal[0];
    check('lose-test legal waste move exists', waste !== undefined, `(at ${current}, card ${card.type})`);
    if (waste === undefined) break;
    state.candidate = waste;
    const r = submitMove(state);
    check('lose-test waste move accepted', r.ok, `(${current}->${waste}: ${r.reason})`);
    guard++;
  }
  eq('wasting moves loses', state.status, 'lost');
  eq('moves exhausted after waste loop', state.movesLeft, 0);
}

// --- scoring thresholds ---
{
  const state = createRoundState(ROUNDS[4]);
  state.movesUsed = state.round.par;
  eq('stars at par', scoreRound(state).stars, 3);
  state.movesUsed = state.round.par + 2;
  eq('stars at par+2', scoreRound(state).stars, 2);
  state.movesUsed = state.round.par + 3;
  eq('stars beyond par+2', scoreRound(state).stars, 1);
}

// --- screenshot staging ---
{
  const cover = stageShot('cover');
  eq('cover screen is play', cover.screen, 'play');
  eq('cover chain has 4 words', cover.state.chain.length, 4);
  check('cover last change lit', cover.state.lastChanged >= 0);
  check('cover card active', cover.state.round.constraints.length > 0);
  const invalid = stageShot('invalid');
  eq('invalid message kind bad', invalid.state.messageKind, 'bad');
  check('invalid reason specific', invalid.state.message.length > 10, `(${invalid.state.message})`);
  check('invalid scene shows a constraint break', invalid.state.message.includes('Breaks the constraint'),
    `(${invalid.state.message})`);
  const win = stageShot('win');
  eq('win screen won', win.state.status, 'won');
  check('win has score', win.state.score !== null && win.state.score.total > 0);
  eq('title scene', stageShot('title').screen, 'title');
}

// --- waiver: a card never dead-ends the round ---
{
  // Find a word/card pair where the card cannot be met, then prove the waiver frees it.
  let found = null;
  outer: for (const round of ROUNDS) {
    for (const card of round.constraints) {
      if (card.type === 'none') continue;
      for (const w of [...WORDS4, ...WORDS5]) {
        if (w.length !== round.length) continue;
        if (neighborsOf(w).length > 0 && cardWaived(w, card)) {
          found = { word: w, card };
          break outer;
        }
      }
    }
  }
  check('a waivable word/card pair exists in dealt rounds', found !== null);
  if (found) {
    eq('effective card is none when waived', effectiveConstraint(found.word, found.card).type, 'none');
    const neighbor = neighborsOf(found.word)[0];
    check('neighbor move legal under waiver',
      validateMove(found.word, neighbor, effectiveConstraint(found.word, found.card)).ok);
  }
  check('none card never waived', !cardWaived('COLD', { type: 'none', letter: '' }));
}

// --- random play always terminates (no soft-lock) ---
{
  const random = createRandom(777);
  for (const round of ROUNDS) {
    const state = createRoundState(round);
    let guard = 0;
    while (state.status === 'playing' && guard < 200) {
      const current = state.chain[state.chain.length - 1];
      const card = activeConstraint(state);
      const legal = neighborsOf(current).filter((w) => checkConstraint(w, card).ok);
      check(`round ${round.index}: legal move exists at ${current}`, legal.length > 0);
      if (legal.length === 0) break;
      state.candidate = legal[Math.floor(random() * legal.length)];
      const r = submitMove(state);
      check(`round ${round.index}: random legal move accepted`, r.ok, `(${current}->${state.candidate}: ${r.reason})`);
      guard++;
    }
    check(`round ${round.index}: random play terminates`, state.status === 'won' || state.status === 'lost',
      `(status ${state.status} after ${guard} moves)`);
  }
}

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
