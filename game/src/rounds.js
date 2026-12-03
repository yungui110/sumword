// The five rounds of SUMWORD. Each round is one rack of seven letters and
// one exact target total. A round is won by spelling a real word from the
// rack whose letter values add up to the target exactly, no more, no less.
// Every rack below was checked to have at least two such words, so no round
// has a single forced answer.
import { WORDS } from './words.js';
import { wordValue } from './values.js';

export const ROUNDS = [
  { rack: ['A', 'E', 'T', 'R', 'S', 'N', 'L'], target: 5 },
  { rack: ['C', 'O', 'U', 'R', 'S', 'E', 'D'], target: 8 },
  { rack: ['P', 'L', 'A', 'N', 'T', 'S', 'I'], target: 7 },
  { rack: ['B', 'R', 'I', 'G', 'H', 'T', 'S'], target: 9 },
  { rack: ['M', 'U', 'S', 'I', 'C', 'A', 'L'], target: 9 },
];

/** True when `word` can be spelled from `rack` using each tile at most once. */
export function canForm(word, rack) {
  const left = {};
  for (const letter of rack) left[letter] = (left[letter] ?? 0) + 1;
  for (const letter of word) {
    if (!left[letter]) return false;
    left[letter] -= 1;
  }
  return true;
}

/** Every word in the list that a rack can spell and that hits `target` exactly. */
export function exactWords(rack, target) {
  const found = [];
  for (const word of WORDS) {
    if (word.length >= 3 && canForm(word, rack) && wordValue(word) === target) {
      found.push(word);
    }
  }
  return found.sort();
}

/** The solutions for a round, used by the screenshot autopilot and by tests. */
export function solutionsFor(roundIndex) {
  const round = ROUNDS[roundIndex];
  return exactWords(round.rack, round.target);
}
