// Input: keyboard and mouse for the play screen. Clicking a tile selects the letter
// to change, typing (or clicking the A-Z pad) replaces it, Enter submits and Esc
// resets. Handlers call back into the game so rendering stays in one place.
import { resetCandidate, submitMove, typeLetter } from './state.js';

/**
 * Wire the current screen's controls. `game` exposes state(), refresh() and the
 * screen actions start/next/retry. Returns an unwire function for the keyboard.
 */
export function bindInput(root, game) {
  const state = () => game.state();

  root.querySelectorAll('[data-tile]').forEach((el) => {
    el.addEventListener('click', () => {
      state().selected = Number(el.dataset.tile);
      game.refresh();
    });
  });
  root.querySelectorAll('[data-key]').forEach((el) => {
    el.addEventListener('click', () => {
      const s = state();
      typeLetter(s, s.selected, el.dataset.key);
      game.refresh();
    });
  });
  root.querySelectorAll('[data-action]').forEach((el) => {
    el.addEventListener('click', () => {
      const action = el.dataset.action;
      if (action === 'submit') {
        submitMove(state());
        game.refresh();
      } else if (action === 'reset') {
        resetCandidate(state());
        game.refresh();
      } else {
        game.action(action);
      }
    });
  });

  function onKey(event) {
    const s = state();
    if (!s || s.status !== 'playing') {
      if (event.key === 'Enter') game.action('primary');
      return;
    }
    if (/^[a-zA-Z]$/.test(event.key)) {
      typeLetter(s, s.selected, event.key.toUpperCase());
      game.refresh();
    } else if (event.key === 'Enter') {
      submitMove(s);
      game.refresh();
    } else if (event.key === 'Escape') {
      resetCandidate(s);
      game.refresh();
    } else if (event.key === 'ArrowLeft') {
      s.selected = Math.max(0, s.selected - 1);
      game.refresh();
    } else if (event.key === 'ArrowRight') {
      s.selected = Math.min(s.round.length - 1, s.selected + 1);
      game.refresh();
    } else if (event.key === 'Backspace') {
      const current = s.chain[s.chain.length - 1];
      typeLetter(s, s.selected, current[s.selected]);
      s.selected = Math.max(0, s.selected - 1);
      game.refresh();
    } else {
      return;
    }
    event.preventDefault();
  }
  document.addEventListener('keydown', onKey);
  return () => document.removeEventListener('keydown', onKey);
}
