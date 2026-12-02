// Round building: start/target pairs that are proven solvable before they are dealt,
// plus the rotating constraint cards for each round. A pair is only dealt when the word
// graph has a ladder between them, and every constraint card is derived from that very
// ladder, so a legal path through the cards always exists. Tests re-prove both claims
// with an independent constrained search.
import { findLadder, ladderDistances, neighborsOf, wordsOfLength } from './words.js';
import { checkConstraint, effectiveConstraint, NO_CONSTRAINT } from './morph.js';

/** Deterministic PRNG (mulberry32): same seed, same rounds, every run. */
export function createRandom(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Difficulty tiers by ladder length: short, medium and long morphs. */
export const TIERS = [
  { name: 'Short morph', par: 3 },
  { name: 'Medium morph', par: 5 },
  { name: 'Long morph', par: 7 },
];

/** Moves 1-2 are warm-up (no card); from move 3 the card changes every two moves. */
export function constraintBlockForMove(moveNumber) {
  return Math.floor((moveNumber - 1) / 2);
}

/** The constraint card active for move `moveNumber` (1-based) of `round`. */
export function constraintForMove(round, moveNumber) {
  const block = constraintBlockForMove(moveNumber);
  if (block === 0) return NO_CONSTRAINT;
  return round.constraints[(block - 1) % round.constraints.length];
}

/** Moves until the card changes again, counting the move about to be played. */
export function movesUntilCardChanges(moveNumber) {
  return 2 - ((moveNumber - 1) % 2);
}

const EXCLUDE_POOL = 'EARIONTSLCUDPMHGBFYWKVXZJQ';

/**
 * Derive one constraint card that both solution words `w1` and `w2` satisfy, so the
 * known ladder stays legal under it. `rotate` picks which card type is tried first.
 */
function deriveConstraint(w1, w2, rotate) {
  const types = ['contains', 'ends', 'starts', 'excludes'];
  for (let k = 0; k < types.length; k++) {
    const type = types[(rotate + k) % types.length];
    if (type === 'contains') {
      const shared = [...w1].filter((ch) => w2.includes(ch));
      if (shared.length > 0) return { type, letter: shared[0] };
    } else if (type === 'ends') {
      if (w1[w1.length - 1] === w2[w2.length - 1]) return { type, letter: w1[w1.length - 1] };
    } else if (type === 'starts') {
      if (w1[0] === w2[0]) return { type, letter: w1[0] };
    } else {
      for (const ch of EXCLUDE_POOL) {
        if (!w1.includes(ch) && !w2.includes(ch)) return { type, letter: ch };
      }
    }
  }
  return NO_CONSTRAINT;
}

/**
 * Constraint cards for a round, one per two-move block after the warm-up. Block b
 * governs moves 2b+1 and 2b+2, so its card is derived from the ladder words those
 * moves land on (or the final words when the ladder is shorter than the budget).
 */
export function buildConstraints(solution, budget, random) {
  const cards = [];
  const blocks = Math.ceil(budget / 2);
  for (let b = 1; b <= blocks; b++) {
    const i1 = Math.min(2 * b + 1, solution.length - 1);
    const i2 = Math.min(2 * b + 2, solution.length - 1);
    cards.push(deriveConstraint(solution[i1], solution[i2], Math.floor(random() * 4)));
  }
  return cards;
}

/**
 * Shortest ladder from start to target that also obeys the round's constraint cards,
 * within `maxMoves`. Breadth-first over (word, moves used), because the active card
 * depends on the move number. Returns the path or null.
 */
export function findConstrainedLadder(round, maxMoves) {
  const start = round.start;
  const target = round.target;
  const seen = new Set([`${start}|0`]);
  const prev = new Map();
  const queue = [{ word: start, moves: 0 }];
  for (let head = 0; head < queue.length; head++) {
    const { word, moves } = queue[head];
    if (moves >= maxMoves) continue;
    const card = effectiveConstraint(word, constraintForMove(round, moves + 1));
    for (const next of neighborsOf(word)) {
      if (!checkConstraint(next, card).ok) continue;
      const key = `${next}|${moves + 1}`;
      if (seen.has(key)) continue;
      seen.add(key);
      prev.set(key, `${word}|${moves}`);
      if (next === target) {
        const path = [target];
        let at = key;
        while (prev.has(at)) {
          at = prev.get(at);
          path.push(at.split('|')[0]);
        }
        return path.reverse();
      }
      queue.push({ word: next, moves: moves + 1 });
    }
  }
  return null;
}

/** Pick one solvable start/target pair at exactly `par` moves, seeded. */
function pickPair(length, par, random) {
  const words = wordsOfLength(length).filter((w) => neighborsOf(w).length >= 2);
  for (let attempt = 0; attempt < 400; attempt++) {
    const start = words[Math.floor(random() * words.length)];
    const dist = ladderDistances(start);
    const targets = [];
    for (const [word, d] of dist) {
      if (d === par && neighborsOf(word).length >= 2) targets.push(word);
    }
    if (targets.length === 0) continue;
    targets.sort();
    const target = targets[Math.floor(random() * targets.length)];
    const solution = findLadder(start, target);
    if (solution && solution.length - 1 === par) return { start, target, solution };
  }
  throw new Error(`no pair at par ${par} for length ${length}`);
}

/**
 * The dealt rounds: 24 pairs cycling short/medium/long and 4/5 letters, all built
 * from one fixed seed so every player (and every screenshot) sees the same game.
 */
export function buildRounds() {
  const random = createRandom(20261203);
  const rounds = [];
  const seenPairs = new Set();
  for (let i = 0; i < 24; i++) {
    const tier = TIERS[i % TIERS.length];
    const length = i % 2 === 0 ? 5 : 4;
    let pair = pickPair(length, tier.par, random);
    let guard = 0;
    while (seenPairs.has(`${pair.start}>${pair.target}`) && guard < 50) {
      pair = pickPair(length, tier.par, random);
      guard++;
    }
    seenPairs.add(`${pair.start}>${pair.target}`);
    const budget = tier.par + 4;
    rounds.push({
      index: i,
      tier: tier.name,
      length,
      start: pair.start,
      target: pair.target,
      par: tier.par,
      budget,
      solution: pair.solution,
      constraints: buildConstraints(pair.solution, budget, random),
    });
  }
  return rounds;
}

/** All rounds, built once at load. */
export const ROUNDS = buildRounds();
