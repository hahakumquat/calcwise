import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const bandFor = (g: number) =>
  g < 1 ? 'Below first grade' : g < 6 ? 'Elementary school' : g < 9 ? 'Middle school' : g < 13 ? 'High school' : g < 17 ? 'College' : 'Graduate level';

export default defineCalculator({
  slug: 'automated-readability-index',
  title: 'Automated Readability Index (ARI) Calculator',
  category: 'text',
  description: 'Calculate the Automated Readability Index and US grade level from your character, word and sentence counts. It counts characters, so no syllables are needed.',
  keywords: ['automated readability index calculator', 'ari readability', 'ari grade level', 'readability score', 'reading grade level calculator', 'senter smith readability'],
  updated: '2026-12-06',
  layout: 'wide',
  inputs: [
    { id: 'chars', label: 'Characters', type: 'number', default: 450, min: 1, step: 1, info: 'Letters and digits only in your passage, not counting spaces or punctuation. It must be at least the number of words.' },
    { id: 'words', label: 'Words', type: 'number', default: 100, min: 1, step: 1, info: 'Total words in your passage. A word counter can give you this.' },
    { id: 'sentences', label: 'Sentences', type: 'number', default: 6, min: 1, step: 1, info: 'Total sentences in your passage.' },
  ],
  outputs: [
    { id: 'ari', label: 'Automated Readability Index', primary: true, precision: 2, info: 'An approximate US school grade needed to follow the text.' },
    { id: 'band', label: 'Reading level', format: 'text', info: 'A rough school stage for the index. Approximate.' },
    { id: 'cpw', label: 'Characters per word', precision: 2, info: 'Characters divided by words.' },
    { id: 'wps', label: 'Words per sentence', precision: 2, info: 'Words divided by sentences.' },
  ],
  compute: (v) => {
    const c = num(v.chars);
    const w = num(v.words);
    const s = num(v.sentences);
    if (c === null || w === null || s === null || c <= 0 || w <= 0 || s <= 0 || c < w) return { ari: null };
    const cpw = c / w;
    const wps = w / s;
    const ari = 4.71 * cpw + 0.5 * wps - 21.43;
    const band = bandFor(ari);
    return {
      ari,
      band,
      cpw,
      wps,
      tone: ari < 9 ? 'good' : ari < 13 ? 'ok' : 'warn',
      badge: band,
      note: 'The index is approximate and suits English prose only. Very short passages give noisy results.',
      chart: {
        type: 'scale',
        title: 'Grade level scale',
        min: 0,
        max: 20,
        value: Math.max(0, Math.min(20, ari)),
        valueLabel: ari.toFixed(1),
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
        `Characters per word = ${c} ÷ ${w} = ${cpw.toFixed(2)}`,
        `Words per sentence = ${w} ÷ ${s} = ${wps.toFixed(2)}`,
        `ARI = 4.71 × ${cpw.toFixed(2)} + 0.5 × ${wps.toFixed(2)} − 21.43 = ${ari.toFixed(2)}`,
      ],
    };
  },
  content: {
    formula: ['ARI = 4.71 × (characters ÷ words) + 0.5 × (words ÷ sentences) − 21.43', 'Characters = letters and digits only'],
    body: [
      'The Automated Readability Index (ARI) estimates the US school grade needed to understand a piece of English text. It was designed in the 1960s for typewriters and early computers, so it uses character counts instead of syllables: the average word length and the average sentence length.',
      'Enter your character, word and sentence counts. This calculator does not read your text, so a word or character counter helps with the counts. Count letters and digits only, without spaces or punctuation. The character count cannot be lower than the word count.',
      'Read the result as a rough grade: under 6 is elementary, 6 to 9 middle school, 9 to 13 high school, 13 to 17 college and above 17 graduate level. The formula was fitted to English prose, so it is unreliable for other languages, poetry, lists or code.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'A passage of 100 words, 450 characters and 6 sentences has 4.5 characters per word and 16.67 words per sentence. ARI = 4.71 × 4.5 + 0.5 × 16.67 − 21.43 = 21.20 + 8.33 − 21.43 = 8.10, about an eighth grade reading level.',
        ],
      },
    ],
    faq: [
      { q: 'What does the Automated Readability Index measure?', a: 'It estimates the US school grade needed to follow a text, from the average characters per word and words per sentence.' },
      { q: 'What does 100 words, 450 characters and 6 sentences score?', a: 'The index is 8.10, about an eighth grade level (middle school).' },
      { q: 'How do I count characters for ARI?', a: 'Count letters and digits only. Leave out spaces and punctuation. Many character counters show this as characters without spaces; remove punctuation too for a closer match.' },
      { q: 'How is ARI different from Coleman-Liau?', a: 'Both use character counts rather than syllables. ARI uses words per sentence, while Coleman-Liau uses sentences per 100 words and letters per 100 words with different weights, so the two can differ by a grade or so.' },
    ],
    sources: [
      { label: 'Senter, R. J., Smith, E. A. (1967). Automated Readability Index. Technical report AMRL-TR-66-220, Aerospace Medical Research Laboratories' },
    ],
  },
  related: ['coleman-liau-index', 'flesch-reading-ease', 'word-counter', 'smog-index'],
  examples: [
    // 4.71 × 4.5 = 21.195; 0.5 × 100/6 = 8.33333; 21.195 + 8.33333 − 21.43 = 8.098333
    { values: { chars: 450, words: 100, sentences: 6 }, expect: { ari: 8.098333, band: 'Middle school', cpw: 4.5 }, tolerance: 1e-5 },
    // 4.71 × 6 = 28.26; 0.5 × 10 = 5; 28.26 + 5 − 21.43 = 11.83
    { values: { chars: 600, words: 100, sentences: 10 }, expect: { ari: 11.83, band: 'High school', wps: 10 }, tolerance: 1e-6 },
    // 4.71 × 4 = 18.84; 0.5 × 12.5 = 6.25; 18.84 + 6.25 − 21.43 = 3.66
    { values: { chars: 400, words: 100, sentences: 8 }, expect: { ari: 3.66, band: 'Elementary school' }, tolerance: 1e-6 },
  ],
});
