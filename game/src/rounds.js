// The five rounds of SUMWORD. Each round is one rack of seven letters and
// one exact target total. A round is won by spelling a real word from the
// rack whose letter values add up to the target exactly, no more, no less.
// Every rack below was checked to have at least two such words, so no round
// has a single forced answer.
import { WORDS } from './words.js';
import { wordValue } from './values.js';

/** The classic fixed set: the boards the first submission shipped with. */
export const ROUNDS = [
  { rack: ['A', 'E', 'T', 'R', 'S', 'N', 'L'], target: 5 },
  { rack: ['C', 'O', 'U', 'R', 'S', 'E', 'D'], target: 8 },
  { rack: ['P', 'L', 'A', 'N', 'T', 'S', 'I'], target: 7 },
  { rack: ['B', 'R', 'I', 'G', 'H', 'T', 'S'], target: 9 },
  { rack: ['M', 'U', 'S', 'I', 'C', 'A', 'L'], target: 9 },
];

/** Small deterministic PRNG, so a seed always deals the same boards. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** One seed per UTC day, so everyone gets the same boards on the same day. */
export function dailySeed(date = new Date()) {
  return Math.floor(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) / 86400000);
}

const VOWELS = 'AEIOU';
// Roughly English letter frequency, so generated racks read like real words.
const CONSONANTS = 'RRRRSSSSSTTTTLLLLNNNNCCDDPPMMGGHHBBFFYYWWKKVVJJXXZZQ';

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

/**
 * Deal one fresh round from `rng`: a 7-letter rack (2-3 vowels, the rest
 * common consonants) and a target total that at least two real words hit
 * exactly, so the round is always solvable and never has one forced answer.
 * Returns null when the rack has no such target.
 */
export function generateRound(rng) {
  const vowelCount = rng() < 0.5 ? 2 : 3;
  const rack = [];
  for (let i = 0; i < vowelCount; i += 1) rack.push(VOWELS[Math.floor(rng() * VOWELS.length)]);
  while (rack.length < 7) rack.push(CONSONANTS[Math.floor(rng() * CONSONANTS.length)]);
  // Shuffle the rack so the vowels are not always first.
  for (let i = rack.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [rack[i], rack[j]] = [rack[j], rack[i]];
  }
  const byTotal = new Map();
  for (const word of WORDS) {
    if (word.length < 3 || !canForm(word, rack)) continue;
    const total = wordValue(word);
    if (!byTotal.has(total)) byTotal.set(total, []);
    byTotal.get(total).push(word);
  }
  const good = [...byTotal.entries()].filter(([, words]) => words.length >= 2 && words.some((w) => w.length >= 4));
  if (good.length === 0) return null;
  // Prefer targets in the 5-11 range, where most words land.
  const preferred = good.filter(([total]) => total >= 5 && total <= 11);
  const pick = (preferred.length > 0 ? preferred : good)[Math.floor(rng() * (preferred.length > 0 ? preferred.length : good.length))];
  return { rack, target: pick[0] };
}

/** Deal `count` fresh solvable rounds from one seed. Never returns short. */
export function generateRounds(seed, count = 5) {
  const rng = mulberry32(seed);
  const rounds = [];
  let guard = 0;
  while (rounds.length < count && guard < 2000) {
    guard += 1;
    const round = generateRound(rng);
    if (round) rounds.push(round);
  }
  // Extremely defensive fallback: a seed that somehow starves still gets
  // playable rounds from the classic set, shuffled by the same rng.
  while (rounds.length < count) {
    rounds.push(ROUNDS[Math.floor(rng() * ROUNDS.length)]);
  }
  return rounds;
}

/** The solutions for a round, used by the screenshot autopilot and by tests. */
export function solutionsFor(roundIndex, rounds = ROUNDS) {
  const round = rounds[roundIndex];
  return exactWords(round.rack, round.target);
}
