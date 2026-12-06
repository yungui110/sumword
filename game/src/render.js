// What the player sees: SUMWORD is drawn as plain DOM, so its letters,
// target and feedback stay crisp and readable in a screenshot at any size.
import { currentRound, currentWord } from './state.js';
import { wordValue } from './values.js';

function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
}

function howToPlay() {
  const box = el('div', 'howto');
  box.append('How to play — the twist');
  const list = el('ol');
  const rules = [
    'Each round gives you 7 letter tiles. Every tile shows its point value.',
    'Spell a real English word from the rack. Each tile can be used once.',
    'Your word must add up to the target total EXACTLY — not more, not less.',
    'A word that is real but adds up wrong tells you how far off you are: too high or too low, by how much. Swap a letter for a higher or lower one.',
    'Win a round to unlock the next. Finish all 5 rounds to win the game.',
  ];
  for (const rule of rules) list.append(el('li', '', rule));
  box.append(list);
  const controls = el('p', 'controls', 'Controls: click tiles or type letters · Enter = submit · Backspace = take a letter back · Esc = clear');
  box.append(controls);
  return box;
}

function titleScreen(root, state, on) {
  const wrap = el('div', 'screen title');
  wrap.append(el('h1', '', 'SUMWORD'));
  wrap.append(el('p', 'tagline', 'The word game where every word must add up.'));
  const twist = el('p', 'twist', 'TWIST: a word only counts if its letters add up to the exact target total.');
  wrap.append(twist);
  const example = el('p', 'example', 'Example: CAT = 5 — C is 3, A is 1, T is 1. If the target is 5, CAT wins the round.');
  wrap.append(example);
  wrap.append(el('p', 'foot', 'Every game deals fresh boards — today’s boards are the same for everyone, and Play again deals a brand-new set.'));
  wrap.append(howToPlay());
  const start = el('button', 'big', 'Start playing — 5 rounds');
  start.addEventListener('click', on.start);
  wrap.append(start);
  wrap.append(el('p', 'foot', '5 rounds · 7 letters each · 1 exact total per round · No timer, no ads'));
  root.append(wrap);
}

function playScreen(root, state, on) {
  const round = currentRound(state);
  const word = currentWord(state);
  const wrap = el('div', 'screen play');

  const top = el('div', 'topbar');
  top.append(el('span', '', `Round ${state.roundIndex + 1} of ${state.rounds.length}`));
  top.append(el('span', 'score', `Score: ${state.score}${state.streak > 0 ? ` · 🔥 streak ${state.streak}` : ''}`));
  wrap.append(top);

  const target = el('div', 'target');
  target.append(el('span', 'target-label', 'TARGET TOTAL'));
  target.append(el('span', 'target-num', String(round.target)));
  target.append(el('span', 'target-hint', 'spell a real word that adds up to exactly this'));
  wrap.append(target);

  const rack = el('div', 'rack');
  round.rack.forEach((letter, i) => {
    const tile = el('button', 'tile' + (state.used.includes(i) ? ' used' : ''));
    tile.append(el('span', 'tile-letter', letter));
    tile.append(el('span', 'tile-value', String(wordValue(letter))));
    tile.addEventListener('click', () => on.tile(i));
    rack.append(tile);
  });
  wrap.append(rack);

  const current = el('div', 'current');
  current.append(el('span', 'current-label', 'Your word:'));
  const wordBox = el('span', 'word', word || '—');
  current.append(wordBox);
  const sum = word ? wordValue(word) : 0;
  const sumText = word ? `= ${sum}  (target ${round.target})` : '';
  current.append(el('span', 'sum', sumText));
  wrap.append(current);

  const feedback = el('div', 'feedback ' + state.feedback.kind, state.feedback.text);
  wrap.append(feedback);

  const buttons = el('div', 'buttons');
  const submit = el('button', 'big', state.roundDone ? 'Next round →' : 'Submit word  (Enter)');
  submit.addEventListener('click', () => (state.roundDone ? on.next() : on.submit()));
  buttons.append(submit);
  const clear = el('button', '', 'Clear  (Esc)');
  clear.addEventListener('click', on.clear);
  buttons.append(clear);
  const hintBtn = el('button', '', state.hintUsed ? 'Hint used' : 'Hint 💡');
  hintBtn.disabled = state.hintUsed || state.roundDone;
  hintBtn.addEventListener('click', on.hint);
  buttons.append(hintBtn);
  const help = el('button', '', state.showHelp ? 'Hide how to play' : 'How to play');
  help.addEventListener('click', on.help);
  buttons.append(help);
  wrap.append(buttons);

  if (state.showHelp) wrap.append(howToPlay());

  if (state.found.length > 0) {
    const found = el('p', 'found', 'Words that added up: ' + state.found.map((f) => `${f.word} = ${f.value} (+${f.points})`).join('  ·  '));
    wrap.append(found);
  }
  root.append(wrap);
}

function winScreen(root, state, on) {
  const wrap = el('div', 'screen win');
  wrap.append(el('div', 'star', '★'));
  wrap.append(el('h1', '', 'You finished all 5 rounds!'));
  wrap.append(el('p', 'tagline', `Final score: ${state.score} points`));
  wrap.append(el('p', 'twist', state.bestWord ? `Longest word that added up: ${state.bestWord}` : ''));
  const list = el('p', 'found', 'Words that added up: ' + state.found.map((f) => `${f.word} = ${f.value} (+${f.points})`).join('  ·  '));
  wrap.append(list);
  const again = el('button', 'big', 'Play again');
  again.addEventListener('click', on.again);
  wrap.append(again);
  wrap.append(el('p', 'foot', 'SUMWORD — every word must add up.'));
  root.append(wrap);
}

/** Draw the whole game into #app for the current state. */
export function render(state, on) {
  const root = document.getElementById('app');
  root.innerHTML = '';
  if (state.screen === 'title') titleScreen(root, state, on);
  else if (state.screen === 'play') playScreen(root, state, on);
  else winScreen(root, state, on);
}
