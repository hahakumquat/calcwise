import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const bandFor = (g: number) =>
  g < 6 ? 'Elementary school' : g < 9 ? 'Middle school' : g < 13 ? 'High school' : g < 17 ? 'College' : 'Graduate level';

export default defineCalculator({
  slug: 'gunning-fog-index',
  title: 'Gunning Fog Index Calculator',
  category: 'text',
  description: 'Calculate the Gunning Fog readability index and US grade level from your word, sentence and complex word counts. Complex words have three or more syllables.',
  keywords: ['gunning fog index calculator', 'fog index', 'gunning fog readability', 'readability score', 'reading grade level calculator', 'complex words count'],
  updated: '2026-12-06',
  layout: 'wide',
  inputs: [
    { id: 'words', label: 'Words', type: 'number', default: 100, min: 1, step: 1, info: 'Total words in your passage. A word counter can give you this.' },
    { id: 'sentences', label: 'Sentences', type: 'number', default: 5, min: 1, step: 1, info: 'Total sentences in your passage.' },
    { id: 'complex', label: 'Complex words', type: 'number', default: 10, min: 0, step: 1, info: 'Words with three or more syllables. Gunning’s rule leaves out proper names, easy compounds and verbs that reach three syllables only through endings such as -ed or -es.' },
  ],
  outputs: [
    { id: 'fog', label: 'Gunning Fog index', primary: true, precision: 2, info: 'An approximate US school grade needed to follow the text on first reading.' },
    { id: 'band', label: 'Reading level', format: 'text', info: 'A rough school stage for the index. Approximate.' },
    { id: 'wps', label: 'Words per sentence', precision: 2, info: 'Words divided by sentences.' },
    { id: 'pct', label: 'Complex words', format: 'percent', precision: 1, info: 'Complex words as a share of all words.' },
  ],
  compute: (v) => {
    const w = num(v.words), s = num(v.sentences), c = num(v.complex);
    if (w === null || s === null || c === null || w <= 0 || s <= 0 || c < 0) return { fog: null };
    if (c > w) return { fog: null, error: 'Complex words cannot be more than the total number of words.' };
    const wps = w / s;
    const pct = (100 * c) / w;
    const fog = 0.4 * (wps + pct);
    const band = bandFor(fog);
    return {
      fog,
      band,
      wps,
      pct: c / w,
      tone: fog < 9 ? 'good' : fog < 13 ? 'ok' : 'warn',
      badge: band,
      note: 'The index is approximate and suits English prose only. Use passages of about 100 words or more.',
      chart: {
        type: 'scale',
        title: 'Grade level scale',
        min: 0,
        max: 20,
        value: Math.max(0, Math.min(20, fog)),
        valueLabel: fog.toFixed(1),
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
        `Words per sentence = ${w} ÷ ${s} = ${wps.toFixed(2)}`,
        `Complex word share = 100 × ${c} ÷ ${w} = ${pct.toFixed(2)}`,
        `Fog = 0.4 × (${wps.toFixed(2)} + ${pct.toFixed(2)}) = ${fog.toFixed(2)}`,
      ],
    };
  },
  content: {
    formula: ['Fog = 0.4 × (words ÷ sentences + 100 × complex words ÷ words)', 'Complex word = three or more syllables'],
    body: [
      'The Gunning Fog index estimates the years of formal schooling a reader needs to understand a text on first reading. It combines two things that make writing hard: long sentences and long words.',
      'Enter your word, sentence and complex word counts. Complex words are those with three or more syllables. Gunning left out proper names, familiar compounds, and verbs that only reach three syllables through an ending such as -ed or -es. This calculator does not read your text, so count complex words yourself or with a tool.',
      'A result under 9 reads easily, 9 to 13 is typical for high school level, and above 17 is graduate level. The formula was designed for English prose, so lists, code and other languages will not score meaningfully.',
    ],
    sections: [
      { heading: 'Worked example', paragraphs: ['A passage of 100 words, 5 sentences and 10 complex words has 20 words per sentence and 10 complex words per 100. Fog = 0.4 × (20 + 10) = 12.0, about a twelfth grade reading level.'] },
    ],
    faq: [
      { q: 'What is the Gunning Fog formula?', a: 'Fog = 0.4 × (average words per sentence + percentage of complex words). Complex words have three or more syllables.' },
      { q: 'What does 100 words, 5 sentences and 10 complex words score?', a: '12.0, about a twelfth grade (high school) level.' },
      { q: 'What counts as a complex word?', a: 'A word of three or more syllables, apart from proper names, easy compound words, and verbs made three syllables only by -ed or -es endings.' },
      { q: 'What is a good Fog index?', a: 'For general audiences, under about 12 is a common target, and under 8 for broad web content. Lower is easier to read.' },
    ],
    sources: [
      { label: 'Gunning, R. (1952). The Technique of Clear Writing. McGraw-Hill' },
    ],
  },
  related: ['automated-readability-index', 'flesch-reading-ease', 'coleman-liau-index'],
  examples: [
    { values: { words: 100, sentences: 5, complex: 10 }, expect: { fog: 12, band: 'High school', wps: 20 }, tolerance: 1e-9 },
    // 0.4 × (15 + 4) = 7.6
    { values: { words: 150, sentences: 10, complex: 6 }, expect: { fog: 7.6, band: 'Middle school' }, tolerance: 1e-9 },
    // 0.4 × (30 + 15) = 18
    { values: { words: 120, sentences: 4, complex: 18 }, expect: { fog: 18, band: 'Graduate level' }, tolerance: 1e-9 },
  ],
});
