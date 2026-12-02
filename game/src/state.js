// The round state machine: the chain of words played, moves left, constraint hits,
// bonus moves and the score. Pure logic with no DOM access, so tests and the
// screenshot staging drive exactly the code the player drives.
import { cardWaived, distanceToTarget, effectiveConstraint, validateMove } from './morph.js';
import { constraintForMove, findConstrainedLadder } from './rounds.js';

/** Constraint hits needed for one bonus move, and the most bonuses a round can earn. */
export const HITS_PER_BONUS = 3;
export const MAX_BONUSES = 3;

/** Fresh state for `round`: chain holds just the start word, candidate mirrors it. */
export function createRoundState(round) {
  return {
    round,
    chain: [round.start],
    candidate: round.start,
    selected: 0,
    movesUsed: 0,
    movesLeft: round.budget,
    constraintHits: 0,
    bonuses: 0,
    status: 'playing',
    message: '',
    messageKind: '',
    lastChanged: -1,
    score: null,
  };
}

/** The word the next move must morph from. */
export function currentWord(state) {
  return state.chain[state.chain.length - 1];
}

/** The constraint card dealt for the move the player is about to make. */
export function dealtConstraint(state) {
  return constraintForMove(state.round, state.movesUsed + 1);
}

/** True when the dealt card is waived from the current word (no legal word meets it). */
export function constraintWaived(state) {
  return cardWaived(currentWord(state), dealtConstraint(state));
}

/** The constraint card actually governing the next move (waiver applied). */
export function activeConstraint(state) {
  return effectiveConstraint(currentWord(state), dealtConstraint(state));
}

/** Set the candidate's letter at `index` (typing on a tile). */
export function typeLetter(state, index, letter) {
  const chars = [...state.candidate];
  chars[index] = letter;
  state.candidate = chars.join('');
  state.selected = Math.min(index + 1, state.round.length - 1);
}

/** Reset the candidate back to the current word (Esc / Reset button). */
export function resetCandidate(state) {
  state.candidate = currentWord(state);
  state.selected = 0;
  state.message = '';
  state.messageKind = '';
}

/**
 * Score a finished round: a base for finishing, efficiency for unused moves, a
 * bonus per constraint hit, and a par bonus for matching the shortest ladder.
 * Stars: 3 at or under par, 2 within two moves of it, else 1.
 */
export function scoreRound(state) {
  const { par, budget } = state.round;
  const parts = [
    { label: 'Reached the target', points: 600 },
    { label: `Moves to spare (${budget - state.movesUsed})`, points: Math.max(0, budget - state.movesUsed) * 40 },
    { label: `Constraint hits (${state.constraintHits})`, points: state.constraintHits * 25 },
  ];
  if (state.movesUsed <= par) parts.push({ label: `Par bonus (${par} moves)`, points: 150 });
  const total = parts.reduce((sum, p) => sum + p.points, 0);
  const stars = state.movesUsed <= par ? 3 : state.movesUsed <= par + 2 ? 2 : 1;
  return { total, stars, parts };
}

/**
 * Play the candidate as the next move. A blocked move keeps the round running and
 * sets the specific reason as the message; a legal move extends the chain, banks
 * constraint hits and bonus moves, and ends the round on target or exhaustion.
 * Returns the validateMove result.
 */
export function submitMove(state) {
  if (state.status !== 'playing') return { ok: false, reason: '', changedIndex: -1 };
  const waived = constraintWaived(state);
  const card = activeConstraint(state);
  const result = validateMove(currentWord(state), state.candidate, card);
  if (!result.ok) {
    state.message = result.reason;
    state.messageKind = 'bad';
    return result;
  }
  state.chain.push(state.candidate);
  state.movesUsed += 1;
  state.movesLeft -= 1;
  state.lastChanged = result.changedIndex;
  let note = waived ? ' Card waived — no legal word met it from there.' : '';
  if (card.type !== 'none') {
    state.constraintHits += 1;
    note = ' Constraint hit +25.';
    if (state.constraintHits % HITS_PER_BONUS === 0 && state.bonuses < MAX_BONUSES) {
      state.bonuses += 1;
      state.movesLeft += 1;
      note += ' Bonus move earned.';
    }
  }
  if (state.candidate === state.round.target) {
    state.status = 'won';
    state.score = scoreRound(state);
    state.message = `Target reached in ${state.movesUsed} moves.`;
    state.messageKind = 'good';
  } else if (state.movesLeft <= 0) {
    state.status = 'lost';
    state.message = 'Out of moves.';
    state.messageKind = 'bad';
  } else {
    const dist = distanceToTarget(state.candidate, state.round.target);
    state.message = `${state.candidate} accepted — ${dist.inPlace} of ${dist.of} letters in place.${note}`;
    state.messageKind = 'good';
  }
  state.candidate = currentWord(state);
  state.selected = 0;
  return result;
}

/** One legal way through the round's cards, shown on the out-of-moves screen. */
export function solutionPath(state) {
  return findConstrainedLadder(state.round, state.round.budget) ?? state.round.solution;
}
