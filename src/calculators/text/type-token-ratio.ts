import { defineCalculator } from '../../lib/types';
import { charts, on, str } from '../../lib/helpers/text';

export default defineCalculator({
  slug: 'type-token-ratio',
  title: 'Type-Token Ratio Calculator',
  category: 'text',
  description: 'Measure the vocabulary diversity of a text with the type-token ratio: distinct words divided by total words, plus the most repeated words.',
  keywords: ['type-token ratio calculator', 'lexical diversity calculator', 'vocabulary diversity', 'TTR', 'unique words ratio', 'lexical richness'],
  updated: '2026-12-02',
  layout: 'wide',
  inputs: [
    { id: 'text', label: 'Text', type: 'textarea', default: 'the cat and the dog and the bird', info: 'Paste the text to analyse. Words are runs of letters; digits and punctuation split words.' },
    { id: 'lower', label: 'Lowercase everything', type: 'toggle', default: true, info: 'On: "The" and "the" are the same type. Off: they count as two different types.' },
  ],
  outputs: [
    { id: 'ttr', label: 'Type-token ratio', format: 'number', precision: 3, primary: true, info: 'Types divided by tokens. 1 means no word is repeated; values near 0 mean heavy repetition.' },
    { id: 'tokens', label: 'Tokens (total words)', format: 'integer', info: 'Every word in the text, counting repeats.' },
    { id: 'types', label: 'Types (distinct words)', format: 'integer', info: 'Number of different words.' },
    { id: 'hapax', label: 'Words used once', format: 'integer', info: 'Types that appear exactly one time.' },
    { id: 'top', label: 'Most frequent word', format: 'text', info: 'The word used most often and how many times.' },
  ],
  compute: (v) => {
    const raw = str(v.text);
    const text = on(v.lower) ? raw.toLowerCase() : raw;
    const toks = text.match(/\p{L}+/gu) ?? [];
    if (toks.length === 0) return { ttr: null, note: 'Enter some text containing words.' };
    if (toks.length > 100000) return { ttr: null, error: 'Use at most 100,000 words.' };
    const freq = new Map<string, number>();
    for (const t of toks) freq.set(t, (freq.get(t) ?? 0) + 1);
    const sorted = [...freq.entries()].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
    const ttr = freq.size / toks.length;
    const hapax = sorted.filter((e) => e[1] === 1).length;
    const top = sorted.slice(0, 8);
    return {
      ttr,
      tokens: toks.length,
      types: freq.size,
      hapax,
      top: `${top[0][0]} (${top[0][1]}×)`,
      tone: ttr >= 0.7 ? 'good' : ttr >= 0.4 ? 'warn' : 'bad',
      badge: ttr >= 0.7 ? 'Highly varied' : ttr >= 0.4 ? 'Moderate variety' : 'Repetitive',
      note: toks.length < 100 ? 'Short texts score high; TTR falls as a text gets longer, so only compare texts of similar length.' : 'TTR falls as texts get longer, so only compare texts of similar length.',
      chart: charts({
        type: 'bar',
        title: 'Most frequent words',
        categories: top.map((e) => e[0]),
        series: [{ name: 'Uses', values: top.map((e) => e[1]) }],
        format: { format: 'integer' },
        horizontal: true,
      }),
    };
  },
  content: {
    formula: ['TTR = types ÷ tokens', 'tokens = all words, types = distinct words'],
    body: [
      'The type-token ratio (TTR) is a simple measure of lexical diversity. Tokens are all the words in a text; types are the different words. Divide types by tokens and you get a number between 0 and 1: the closer to 1, the less the writer repeats words.',
      'Here a word is a run of letters, so punctuation, spaces and digits split words and "don\'t" counts as two tokens, don and t. By default everything is lowercased so The and the are one type.',
      'TTR depends heavily on length. Common words like the and and keep recurring, so the ratio drops as a text grows. Compare only texts of similar length. Everything runs in your browser.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          '"the cat and the dog and the bird" has 8 tokens. The distinct words are the, cat, and, dog and bird, so 5 types. TTR = 5 ÷ 8 = 0.625. The word the appears 3 times and and twice; cat, dog and bird appear once each.',
        ],
      },
    ],
    faq: [
      { q: 'What is the type-token ratio of "the cat and the dog and the bird"?', a: '8 tokens and 5 types give 5 ÷ 8 = 0.625.' },
      { q: 'Why does TTR drop for longer texts?', a: 'Function words such as the and and keep repeating while new words appear more slowly, so the ratio shrinks as length grows.' },
      { q: 'Is a higher TTR better?', a: 'It means more varied vocabulary, but it is only fair to compare texts of similar length.' },
      { q: 'How are words counted?', a: 'A word is a run of letters. Punctuation, digits and spaces split words.' },
      { q: 'Does capitalisation matter?', a: 'Not by default. Turn off Lowercase everything to treat The and the as different types.' },
    ],
    sources: [
      { label: 'Type-token ratio (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Lexical_diversity' },
    ],
  },
  related: ['word-frequency', 'word-counter', 'flesch-reading-ease'],
  examples: [
    // tokens: the cat and the dog and the bird = 8; types: the, cat, and, dog, bird = 5; 5/8 = 0.625
    { values: { text: 'the cat and the dog and the bird', lower: 'on' }, expect: { ttr: 0.625, tokens: 8, types: 5, hapax: 3, top: 'the (3×)' } },
    // case matters when lowercase is off: The, the -> 2 types of 3 tokens... The the The => The, the = 2/3
    { values: { text: 'The the The', lower: 'off' }, expect: { tokens: 3, types: 2 } },
    // all distinct: ttr 1
    { values: { text: 'one two three', lower: 'on' }, expect: { ttr: 1 } },
  ],
});
