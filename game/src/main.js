// SUMWORD entry point: draw the title screen, or, with ?shot=start|play|
// solved|end in the URL, stage one deterministic screenshot scene instead.
import { addLetter, clearWord, createGame, hint, nextRound, startGame, submitWord } from './state.js';
import { render } from './render.js';
import { bindKeyboard } from './input.js';
import { stageShot } from './shots.js';
import { playClick, playWin } from './sound.js';

const state = createGame();
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

function redraw(action) {
  if (action === 'submit') {
    if (state.roundDone) nextRound(state);
    else submitWord(state);
  }
  render(state, handlers);
}

const handlers = {
  start: () => { startGame(state); render(state, handlers); },
  tile: (i) => { if (addLetter(state, i)) playClick(); render(state, handlers); },
  submit: () => {
    submitWord(state);
    if (state.feedback.kind === 'good') playWin();
    render(state, handlers);
  },
  clear: () => { clearWord(state); render(state, handlers); },
  hint: () => { hint(state); render(state, handlers); },
  next: () => { nextRound(state); render(state, handlers); },
  help: () => { state.showHelp = !state.showHelp; render(state, handlers); },
  // A fresh set of boards every replay, so no two games play the same.
  again: () => { Object.assign(state, createGame()); startGame(state, Date.now() % 2147483647); render(state, handlers); },
};

if (shot) stageShot(shot, state);
render(state, handlers);
bindKeyboard(state, redraw);
