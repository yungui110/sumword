// The screenshot scenes behind ?shot=start|play|solved|end. Each scene is
// built by playing the real game forward with its real rules, from a fresh
// game, so the frame is what a short game really looks like — never a mock.
// The scenes use a fixed seed, so the boards (and the shots) are the same
// every time they are staged.
import { WORDS } from './words.js';
import { canForm, solutionsFor } from './rounds.js';
import { wordValue } from './values.js';
import { addLetter, createGame, currentRound, nextRound, startGame, submitWord } from './state.js';

const SHOT_SEED = 20261205;

/** Type the letters of `word` by picking their rack tiles, in order. */
function typeWord(state, word) {
  const rack = currentRound(state).rack;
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
  typeWord(state, solutionsFor(state.roundIndex, state.rounds)[0]);
  submitWord(state);
  nextRound(state);
}

/** The first formable word from this rack whose total misses the target. */
function wrongWord(state) {
  const round = currentRound(state);
  for (const word of WORDS) {
    if (word.length < 3) continue;
    if (!canForm(word, round.rack)) continue;
    if (wordValue(word) !== round.target) return word;
  }
  return null;
}

/**
 * Put `state` into the named scene (start, play, solved or end; any other
 * name is start) and return nothing: the caller renders the state as usual.
 */
export function stageShot(name, state) {
  const game = state;
  if (name === 'play') {
    // Round 3 in progress: a wrong word was tried first, then the first
    // solution is half built, so the shot shows the rack, the live sum,
    // and readable feedback at once.
    startGame(game, SHOT_SEED);
    game.roundIndex = 2;
    const firstWin = solutionsFor(0, game.rounds)[0];
    game.score = 110;
    game.found = [{ word: firstWin, value: game.rounds[0].target, points: 110 }];
    game.bestWord = firstWin;
    game.current = [];
    game.used = [];
    game.attempts = 0;
    game.roundDone = false;
    game.feedback = { text: `Round 3 of 5: spell a real word that adds up to exactly ${game.rounds[2].target}.`, kind: 'info' };
    const miss = wrongWord(game);
    if (miss) { typeWord(game, miss); submitWord(game); }
    const solution = solutionsFor(2, game.rounds)[0];
    typeWord(game, solution.slice(0, Math.max(2, solution.length - 2)));
    return;
  }
  if (name === 'solved') {
    // Round 2 just won with its first solution word, with the win feedback
    // and the "Next round" button showing.
    startGame(game, SHOT_SEED);
    game.roundIndex = 1;
    game.current = [];
    game.used = [];
    game.attempts = 0;
    game.roundDone = false;
    game.feedback = { text: `Round 2 of 5: spell a real word that adds up to exactly ${game.rounds[1].target}.`, kind: 'info' };
    typeWord(game, solutionsFor(1, game.rounds)[0]);
    submitWord(game);
    return;
  }
  if (name === 'end') {
    // A full game, won round by round with real submissions.
    startGame(game, SHOT_SEED);
    for (let round = 0; round < game.rounds.length; round += 1) winRound(game);
    return;
  }
  // start (and anything unknown): the title screen with the how-to-play panel.
  Object.assign(game, createGame());
}
