// SUMWORD entry point: draw the title screen, or, with ?shot=start|play|
// solved|end in the URL, stage one deterministic screenshot scene instead.
import { addLetter, clearWord, createGame, nextRound, startGame, submitWord } from './state.js';
import { render } from './render.js';
import { bindKeyboard } from './input.js';
import { stageShot } from './shots.js';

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
  tile: (i) => { addLetter(state, i); render(state, handlers); },
  submit: () => { submitWord(state); render(state, handlers); },
  clear: () => { clearWord(state); render(state, handlers); },
  next: () => { nextRound(state); render(state, handlers); },
  help: () => { state.showHelp = !state.showHelp; render(state, handlers); },
  again: () => { Object.assign(state, createGame()); startGame(state); render(state, handlers); },
};

if (shot) stageShot(shot, state);
render(state, handlers);
bindKeyboard(state, redraw);
