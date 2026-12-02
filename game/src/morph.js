// The morph rules: what counts as a legal move, how the rotating constraint card is
// checked, and how far a word sits from the target. Every rejection carries the exact
// reason the player sees on screen, so feedback is never a bare "invalid".
import { inDictionary, neighborsOf } from './words.js';

/** Positions at which two equal-length words differ. */
export function changedPositions(from, to) {
  const out = [];
  for (let i = 0; i < from.length; i++) {
    if (from[i] !== to[i]) out.push(i);
  }
  return out;
}

/** True when `to` is `from` with exactly one letter changed: the core morph move. */
export function isOneLetterChange(from, to) {
  return from.length === to.length && changedPositions(from, to).length === 1;
}

/** How many letters of `word` already sit in the target's positions, and which ones. */
export function distanceToTarget(word, target) {
  const matching = [];
  for (let i = 0; i < word.length; i++) {
    if (word[i] === target[i]) matching.push(i);
  }
  return { inPlace: matching.length, of: word.length, matching };
}

/** The constraint card in force while no card is active (the two warm-up moves). */
export const NO_CONSTRAINT = { type: 'none', letter: '' };

/** Short label for a constraint card, e.g. "must contain A". */
export function describeConstraint(constraint) {
  switch (constraint.type) {
    case 'contains': return `must contain ${constraint.letter}`;
    case 'excludes': return `no letter ${constraint.letter}`;
    case 'starts': return `must start with ${constraint.letter}`;
    case 'ends': return `must end in ${constraint.letter}`;
    default: return 'no constraint';
  }
}

/**
 * Check a candidate word against the active constraint card.
 * Returns { ok, reason } where reason is the on-screen explanation when blocked.
 */
export function checkConstraint(word, constraint) {
  let ok = true;
  switch (constraint.type) {
    case 'contains': ok = word.includes(constraint.letter); break;
    case 'excludes': ok = !word.includes(constraint.letter); break;
    case 'starts': ok = word[0] === constraint.letter; break;
    case 'ends': ok = word[word.length - 1] === constraint.letter; break;
    default: ok = true;
  }
  return ok
    ? { ok: true, reason: '' }
    : { ok: false, reason: `Breaks the constraint: ${describeConstraint(constraint)}` };
}

/**
 * True when no one-letter neighbor of `current` can satisfy `constraint`: the card
 * would dead-end the round, so it is waived for that move (the banner says so).
 * This keeps the twist fair: a card may block the move you wanted, never every move.
 */
export function cardWaived(current, constraint) {
  if (constraint.type === 'none') return false;
  return !neighborsOf(current).some((w) => checkConstraint(w, constraint).ok);
}

/** The card actually in force from `current`: the dealt card, or none when waived. */
export function effectiveConstraint(current, constraint) {
  return cardWaived(current, constraint) ? NO_CONSTRAINT : constraint;
}

/**
 * Validate one morph move from `current` to `candidate` under `constraint`.
 * Checks run in teaching order: same word, then the one-letter rule, then the
 * dictionary, then the constraint card. Returns { ok, reason, changedIndex }.
 */
export function validateMove(current, candidate, constraint) {
  if (candidate === current) {
    return { ok: false, reason: 'That is the same word — change one letter', changedIndex: -1 };
  }
  const changed = changedPositions(current, candidate);
  if (changed.length !== 1) {
    return {
      ok: false,
      reason: `Changed ${changed.length} letters — change exactly one`,
      changedIndex: -1,
    };
  }
  if (!inDictionary(candidate)) {
    return { ok: false, reason: `"${candidate}" is not in the dictionary`, changedIndex: changed[0] };
  }
  const card = checkConstraint(candidate, constraint);
  if (!card.ok) {
    return { ok: false, reason: card.reason, changedIndex: changed[0] };
  }
  return { ok: true, reason: '', changedIndex: changed[0] };
}
