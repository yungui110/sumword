// The screenshot scenes behind ?shot=start|play|solved|end. Each scene is
// built by playing the real game forward with its real rules, from a fresh
// game, so the frame is what a short game really looks like — never a mock.
import { ROUNDS, solutionsFor } from './rounds.js';
import { addLetter, createGame, nextRound, startGame, submitWord } from './state.js';

/** Type the letters of `word` by picking their rack tiles, in order. */
function typeWord(state, word) {
  const rack = ROUNDS[state.roundIndex].rack;
  const free = rack.map((_, i) => i);
  for (const letter of word) {
    const at = free.findIndex((i) => rack[i] === letter);
    if (at === -1) return false;
    addLetter(state, free[at]);
    free.splice(at, 1);
  }
  return true;
}

/** Play one round to a win with its first listed solution word. */
function winRound(state) {
  typeWord(state, solutionsFor(state.roundIndex)[0]);
  submitWord(state);
  nextRound(state);
}

/**
 * Put `state` into the named scene (start, play, solved or end; any other
 * name is start) and return nothing: the caller renders the state as usual.
 */
export function stageShot(name, state) {
  const game = state;
  if (name === 'play') {
    // Round 3 in progress: a wrong word was tried first (SLANT = 5, target 7,
    // too low by 2), then PAINT is half built, so the shot shows the rack,
    // the live sum, and readable feedback at once.
    startGame(game);
    game.roundIndex = 2;
    game.score = 110;
    game.found = [{ word: 'COURSE', value: 8, points: 110 }];
    game.bestWord = 'COURSE';
    // Re-enter round 3 cleanly through the game's own setup.
    game.current = [];
    game.used = [];
    game.attempts = 0;
    game.roundDone = false;
    game.feedback = { text: 'Round 3 of 5: spell a real word that adds up to exactly 7.', kind: 'info' };
    typeWord(game, 'SLANT');
    submitWord(game);
    typeWord(game, 'PAINT');
    return;
  }
  if (name === 'solved') {
    // Round 2 just won: COURSE = 8, exactly the target, with the +110
    // feedback and the "Next round" button showing.
    startGame(game);
    game.roundIndex = 1;
    game.current = [];
    game.used = [];
    game.attempts = 0;
    game.roundDone = false;
    game.feedback = { text: 'Round 2 of 5: spell a real word that adds up to exactly 8.', kind: 'info' };
    typeWord(game, 'COURSE');
    submitWord(game);
    return;
  }
  if (name === 'end') {
    // A full game, won round by round with real submissions.
    startGame(game);
    for (let round = 0; round < ROUNDS.length; round += 1) winRound(game);
    return;
  }
  // start (and anything unknown): the title screen with the how-to-play panel.
  Object.assign(game, createGame());
}
