// The rules of SUMWORD, as pure state: no DOM here, so the same code runs
// the game a person plays and the screenshot scenes that replay it.
import { WORDS } from './words.js';
import { wordValue } from './values.js';
import { ROUNDS, canForm, dailySeed, exactWords, generateRounds } from './rounds.js';

export const MIN_WORD = 3;

/** A fresh game on the title screen. */
export function createGame() {
  return {
    screen: 'title',
    roundIndex: 0,
    rounds: ROUNDS,
    seed: null,
    score: 0,
    streak: 0,
    current: [],
    used: [],
    feedback: { text: 'Pick letters to build a word. Every word must add up.', kind: 'info' },
    attempts: 0,
    found: [],
    bestWord: '',
    roundDone: false,
    showHelp: false,
    hintUsed: false,
    hintText: '',
  };
}

/** The round the player is on now. */
export function currentRound(state) {
  return state.rounds[state.roundIndex];
}

/** The word the player has built so far, as a string. */
export function currentWord(state) {
  return state.current.join('');
}

/**
 * Start round one from the title screen. Without a seed, today's daily
 * seed deals the boards, so every player gets the same fresh set that day;
 * pass a seed (e.g. Date.now()) for a brand-new set on replay.
 */
export function startGame(state, seed = dailySeed()) {
  state.screen = 'play';
  state.roundIndex = 0;
  state.rounds = generateRounds(seed);
  state.seed = seed;
  state.score = 0;
  state.streak = 0;
  state.found = [];
  state.bestWord = '';
  beginRound(state);
}

/** Set up a round: empty word, fresh tiles, a hint about the target. */
export function beginRound(state) {
  const round = currentRound(state);
  state.current = [];
  state.used = [];
  state.attempts = 0;
  state.roundDone = false;
  state.hintUsed = false;
  state.hintText = '';
  state.feedback = {
    text: `Round ${state.roundIndex + 1} of ${state.rounds.length}: spell a real word that adds up to exactly ${round.target}.`,
    kind: 'info',
  };
}

/** Add one rack tile to the word, if it is still free. Returns true if added. */
export function addLetter(state, rackIndex) {
  if (state.screen !== 'play' || state.roundDone) return false;
  if (state.used.includes(rackIndex)) return false;
  state.current.push(currentRound(state).rack[rackIndex]);
  state.used.push(rackIndex);
  return true;
}

/** Take the last letter back off the word. */
export function removeLast(state) {
  if (state.screen !== 'play' || state.roundDone) return false;
  if (state.current.length === 0) return false;
  state.current.pop();
  state.used.pop();
  return true;
}

/** Clear the word the player has built. */
export function clearWord(state) {
  if (state.screen !== 'play' || state.roundDone) return false;
  state.current = [];
  state.used = [];
  return true;
}

/**
 * One hint per round: the first letter of a word that wins this round.
 * It never gives the whole word away, and it costs no points.
 */
export function hint(state) {
  if (state.screen !== 'play' || state.roundDone || state.hintUsed) return state.feedback;
  const solutions = exactWords(currentRound(state).rack, currentRound(state).target);
  if (solutions.length === 0) return state.feedback;
  state.hintUsed = true;
  state.hintText = `Hint: a word that wins this round starts with “${solutions[0][0]}”.`;
  state.feedback = { text: state.hintText, kind: 'info' };
  return state.feedback;
}

/**
 * Submit the word the player built. Every outcome is spelled out in the
 * feedback line, so the player always knows why a word did or did not count:
 * too short, not a real word, letters the rack does not hold, or a total
 * above or below the target. A word that is real and adds up exactly wins
 * the round: 50 points plus 10 per letter, plus 20 when it is won on the
 * first try (a first-try streak keeps paying the bonus every round).
 */
export function submitWord(state) {
  if (state.screen !== 'play' || state.roundDone) return state.feedback;
  const word = currentWord(state);
  const round = currentRound(state);
  state.attempts += 1;
  if (word.length < MIN_WORD) {
    state.feedback = { text: `"${word || '—'}" is too short: a word needs at least ${MIN_WORD} letters.`, kind: 'bad' };
  } else if (!canForm(word, round.rack)) {
    state.feedback = { text: `"${word}" cannot be spelled from this rack: each tile can be used once.`, kind: 'bad' };
  } else if (!WORDS.has(word)) {
    state.feedback = { text: `"${word}" is not in the word list. Try a real English word.`, kind: 'bad' };
  } else {
    const total = wordValue(word);
    if (total === round.target) {
      const firstTry = state.attempts === 1;
      state.streak = firstTry ? state.streak + 1 : 0;
      const bonus = firstTry ? 20 : 0;
      const points = 50 + word.length * 10 + bonus;
      state.score += points;
      state.found.push({ word, value: total, points });
      if (!state.bestWord || word.length > state.bestWord.length) state.bestWord = word;
      state.roundDone = true;
      state.feedback = {
        text: `${word} = ${total} — exactly the target! +${points} points${bonus ? ` (includes +20 first-try bonus, streak ${state.streak})` : ''}.`,
        kind: 'good',
      };
      return state.feedback;
    }
    const diff = total - round.target;
    state.feedback = {
      text: `${word} = ${total}, but the target is ${round.target} — ${diff > 0 ? `too high by ${diff}` : `too low by ${-diff}`}. Swap a letter for a higher or lower one.`,
      kind: 'bad',
    };
  }
  state.current = [];
  state.used = [];
  return state.feedback;
}

/** Move on after a won round: to the next round, or to the win screen. */
export function nextRound(state) {
  if (!state.roundDone) return;
  if (state.roundIndex + 1 >= state.rounds.length) {
    state.screen = 'win';
  } else {
    state.roundIndex += 1;
    beginRound(state);
  }
}
