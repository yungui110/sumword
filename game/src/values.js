// Letter point values for SUMWORD. One value per letter, printed on every
// tile, so the player can add a word up in their head before they submit it.
export const LETTER_VALUES = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5, L: 1,
  M: 3, N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4, W: 4, X: 8,
  Y: 4, Z: 10,
};

/** The point value of one letter, 0 for anything that is not A-Z. */
export function letterValue(letter) {
  return LETTER_VALUES[letter] ?? 0;
}

/** The total of a word's letter values, e.g. wordValue("COURSE") is 8. */
export function wordValue(word) {
  let total = 0;
  for (const letter of word) total += letterValue(letter);
  return total;
}
