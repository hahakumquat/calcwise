import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const bandFor = (g: number) =>
  g < 1 ? 'Below first grade' : g < 6 ? 'Elementary school' : g < 9 ? 'Middle school' : g < 13 ? 'High school' : g < 17 ? 'College' : 'Graduate level';

export default defineCalculator({
  slug: 'coleman-liau-index',
  title: 'Coleman-Liau Index Calculator',
  category: 'text',
  description: 'Calculate the Coleman-Liau readability index and US grade level from your letter, word and sentence counts. It uses letters only, so no syllable counting.',
  keywords: ['coleman liau index calculator', 'coleman-liau readability', 'reading grade level calculator', 'readability score', 'readability formula', 'text grade level'],
  updated: '2026-12-05',
  layout: 'wide',
  inputs: [
    { id: 'letters', label: 'Letters', type: 'number', default: 450, min: 1, step: 1, info: 'Total letters (A to Z) in your passage, not counting spaces, digits or punctuation. It must be at least the number of words.' },
    { id: 'words', label: 'Words', type: 'number', default: 100, min: 1, step: 1, info: 'Total words in your passage. A word counter can give you this.' },
    { id: 'sentences', label: 'Sentences', type: 'number', default: 5, min: 1, step: 1, info: 'Total sentences in your passage.' },
  ],
  outputs: [
    { id: 'cli', label: 'Coleman-Liau index', primary: true, precision: 2, info: 'An approximate US school grade needed to follow the text.' },
    { id: 'band', label: 'Reading level', format: 'text', info: 'A rough school stage for the index. Approximate.' },
    { id: 'l', label: 'Letters per 100 words (L)', precision: 2, info: 'Letters divided by words, times 100.' },
    { id: 's', label: 'Sentences per 100 words (S)', precision: 2, info: 'Sentences divided by words, times 100.' },
  ],
  compute: (v) => {
    const a = num(v.letters);
    const w = num(v.words);
    const s = num(v.sentences);
    if (a === null || w === null || s === null || a <= 0 || w <= 0 || s <= 0 || a < w) return { cli: null };
    const l = (a / w) * 100;
    const sp = (s / w) * 100;
    const cli = 0.0588 * l - 0.296 * sp - 15.8;
    const band = bandFor(cli);
    return {
      cli,
      band,
      l,
      s: sp,
      tone: cli < 9 ? 'good' : cli < 13 ? 'ok' : 'warn',
      badge: band,
      note: 'The index is approximate and suits English prose only. Very short passages give noisy results.',
      chart: {
        type: 'scale',
        title: 'Grade level scale',
        min: 0,
        max: 20,
        value: Math.max(0, Math.min(20, cli)),
        valueLabel: cli.toFixed(1),
        bands: [
          { from: 0, to: 6, label: 'Elementary', tone: 'good' },
          { from: 6, to: 9, label: 'Middle school', tone: 'good' },
          { from: 9, to: 13, label: 'High school', tone: 'ok' },
          { from: 13, to: 17, label: 'College', tone: 'warn' },
          { from: 17, to: 20, label: 'Graduate', tone: 'bad' },
        ],
        format: { format: 'integer' },
      },
      steps: [
        `L = ${a} ÷ ${w} × 100 = ${l.toFixed(2)}`,
        `S = ${s} ÷ ${w} × 100 = ${sp.toFixed(2)}`,
        `CLI = 0.0588 × ${l.toFixed(2)} − 0.296 × ${sp.toFixed(2)} − 15.8 = ${cli.toFixed(2)}`,
      ],
    };
  },
  content: {
    formula: ['CLI = 0.0588 × L − 0.296 × S − 15.8', 'L = letters per 100 words; S = sentences per 100 words'],
    body: [
      'The Coleman-Liau index estimates the US school grade needed to understand a piece of English text. Unlike the Flesch formulas, it uses letters rather than syllables, so the inputs are easy to count by machine: the average word length and the average sentence length, each scaled to 100 words.',
      'Enter your letter, word and sentence counts. This calculator does not read your text, so a word or character counter helps with the counts. Count letters only, without spaces, digits or punctuation. The letter count cannot be lower than the word count.',
      'Read the result as a rough grade: under 6 is elementary, 6 to 9 middle school, 9 to 13 high school, 13 to 17 college and above 17 graduate level. The formula was fitted to English prose, so it is unreliable for other languages, poetry, lists or code.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'A passage of 100 words, 450 letters and 5 sentences has L = 450 and S = 5. CLI = 0.0588 × 450 − 0.296 × 5 − 15.8 = 26.46 − 1.48 − 15.8 = 9.18, about a ninth grade reading level.',
        ],
      },
    ],
    faq: [
      { q: 'What does the Coleman-Liau index measure?', a: 'It estimates the US school grade needed to follow a text, from the average number of letters per word and sentences per 100 words.' },
      { q: 'What does 100 words, 450 letters and 5 sentences score?', a: 'The index is 9.18, about a ninth grade level (high school).' },
      { q: 'How do I count letters?', a: 'Count only letters A to Z. Leave out spaces, digits and punctuation. A character counter that separates letters from other characters makes this quick.' },
      { q: 'How is it different from Flesch-Kincaid?', a: 'Flesch-Kincaid counts syllables, which are hard to count reliably. Coleman-Liau counts letters, so it is simpler to automate, and gives a second opinion on the same text.' },
    ],
    sources: [
      { label: 'Coleman, M., Liau, T. L. (1975). A computer readability formula designed for machine scoring. Journal of Applied Psychology, 60(2), 283-284' },
    ],
  },
  related: ['flesch-reading-ease', 'word-counter', 'character-counter'],
  examples: [
    // L = 450, S = 5: 0.0588 × 450 = 26.46; 0.296 × 5 = 1.48; 26.46 − 1.48 − 15.8 = 9.18
    { values: { letters: 450, words: 100, sentences: 5 }, expect: { cli: 9.18, band: 'High school', l: 450, s: 5 }, tolerance: 1e-6 },
    // L = 400, S = 8: 23.52 − 2.368 − 15.8 = 5.352
    { values: { letters: 200, words: 50, sentences: 4 }, expect: { cli: 5.352, band: 'Elementary school', l: 400, s: 8 }, tolerance: 1e-6 },
    // L = 600, S = 10/3: 35.28 − 0.98667 − 15.8 = 18.49333
    { values: { letters: 720, words: 120, sentences: 4 }, expect: { cli: 18.493333, band: 'Graduate level' }, tolerance: 1e-5 },
  ],
});
