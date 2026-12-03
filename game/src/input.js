// Keyboard and mouse input for SUMWORD: typing a letter picks the first
// free tile holding it, Enter submits, Backspace takes a letter back.
import { addLetter, clearWord, currentRound, removeLast } from './state.js';

/** Wire the keyboard up once; `redraw` repaints after every key. */
export function bindKeyboard(state, redraw) {
  document.addEventListener('keydown', (event) => {
    if (state.screen !== 'play') return;
    if (event.key === 'Enter') {
      event.preventDefault();
      redraw('submit');
      return;
    }
    if (event.key === 'Backspace') {
      event.preventDefault();
      removeLast(state);
      redraw();
      return;
    }
    if (event.key === 'Escape') {
      clearWord(state);
      redraw();
      return;
    }
    const letter = event.key.toUpperCase();
    if (!/^[A-Z]$/.test(letter)) return;
    const rack = currentRound(state).rack;
    for (let i = 0; i < rack.length; i += 1) {
      if (rack[i] === letter && !state.used.includes(i)) {
        addLetter(state, i);
        redraw();
        return;
      }
    }
  });
}
