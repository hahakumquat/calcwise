import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const bandFor = (x: number) =>
  x < 30 ? 'Very easy' : x < 40 ? 'Easy' : x < 50 ? 'Medium' : x < 60 ? 'Difficult' : 'Very difficult';

export default defineCalculator({
  slug: 'lix-readability',
  title: 'LIX Readability Index Calculator',
  category: 'text',
  description: 'Calculate the LIX readability index from your word, sentence and long-word counts. Get a difficulty band from very easy to very difficult, with steps.',
  keywords: ['lix readability calculator', 'lix readability index', 'lasbarhetsindex', 'readability score calculator', 'long words readability', 'text difficulty index'],
  updated: '2026-12-08',
  layout: 'wide',
  inputs: [
    { id: 'words', label: 'Words', type: 'number', default: 100, min: 1, step: 1, info: 'Total words in your passage. A word counter can give you this.' },
    { id: 'sentences', label: 'Sentences', type: 'number', default: 5, min: 1, step: 1, info: 'Total sentences in your passage.' },
    { id: 'long', label: 'Long words (more than 6 letters)', type: 'number', default: 20, min: 0, step: 1, info: 'How many words have 7 or more letters. It cannot be more than the total word count.' },
  ],
  outputs: [
    { id: 'lix', label: 'LIX index', primary: true, precision: 2, info: 'Average sentence length plus the percentage of long words. Higher means harder to read.' },
    { id: 'band', label: 'Difficulty', format: 'text', info: 'The standard LIX band: under 30 very easy, 30–40 easy, 40–50 medium, 50–60 difficult, 60 and over very difficult.' },
    { id: 'wps', label: 'Words per sentence', precision: 2, info: 'Words divided by sentences.' },
    { id: 'pct', label: 'Long words', format: 'percent', precision: 2, info: 'Share of words with more than 6 letters.' },
  ],
  compute: (v) => {
    const w = num(v.words);
    const s = num(v.sentences);
    const l = num(v.long);
    if (w === null || s === null || l === null) return { lix: null };
    if (w <= 0 || s <= 0) return { lix: null, error: 'Words and sentences must be greater than zero.' };
    if (l < 0 || l > w) return { lix: null, error: 'Long words must be between 0 and the total number of words.' };
    const wps = w / s;
    const pct = l / w;
    const lix = wps + pct * 100;
    const band = bandFor(lix);
    return {
      lix, band, wps, pct,
      tone: lix < 40 ? 'good' : lix < 50 ? 'ok' : 'warn',
      badge: band,
      note: 'LIX was designed for Swedish and works for many European languages, including English. Treat it as a rough guide, especially for short passages.',
      chart: {
        type: 'scale',
        title: 'LIX difficulty scale',
        min: 0,
        max: 80,
        value: Math.max(0, Math.min(80, lix)),
        valueLabel: lix.toFixed(1),
        bands: [
          { from: 0, to: 30, label: 'Very easy', tone: 'good' },
          { from: 30, to: 40, label: 'Easy', tone: 'good' },
          { from: 40, to: 50, label: 'Medium', tone: 'ok' },
          { from: 50, to: 60, label: 'Difficult', tone: 'warn' },
          { from: 60, to: 80, label: 'Very difficult', tone: 'bad' },
        ],
        format: { format: 'integer' },
      },
      steps: [
        `Words per sentence = ${w} ÷ ${s} = ${wps.toFixed(2)}`,
        `Long words = ${l} ÷ ${w} × 100 = ${(pct * 100).toFixed(2)}%`,
        `LIX = ${wps.toFixed(2)} + ${(pct * 100).toFixed(2)} = ${lix.toFixed(2)} (${band})`,
      ],
    };
  },
  content: {
    formula: ['LIX = words ÷ sentences + (long words × 100) ÷ words', 'Long word = more than 6 letters'],
    body: [
      'LIX (short for läsbarhetsindex, Swedish for readability index) was published by Carl-Hugo Björnsson in 1968. It adds two things: the average number of words per sentence and the percentage of long words, meaning words with more than six letters.',
      'It needs no syllable counting, which makes it quick to check by hand. For a passage with 100 words, 5 sentences and 20 long words, the average sentence has 20 words and 20% of words are long, so LIX = 20 + 20 = 40, which is the start of the medium band.',
      'The usual bands are: under 30 very easy (children’s books), 30 to 40 easy (fiction and magazines), 40 to 50 medium (newspapers), 50 to 60 difficult (technical writing) and 60 or more very difficult (dense academic or legal text).',
    ],
    faq: [
      { q: 'What is a good LIX score?', a: 'For general web readers, aim for under 40 (easy) or under 50 (medium). Newspapers sit around 40 to 50.' },
      { q: 'What counts as a long word in LIX?', a: 'Any word with more than six letters, so 7 or more.' },
      { q: 'How do I calculate LIX by hand?', a: 'Divide words by sentences, divide long words by words and multiply by 100, then add the two results. For 100 words, 5 sentences and 20 long words that is 20 + 20 = 40.' },
      { q: 'Does LIX work for English?', a: 'Yes, it is language-independent in principle, although the bands were calibrated on Swedish. Results for English are a rough guide.' },
    ],
    sources: [{ label: 'Wikipedia: Lix (readability test)', url: 'https://en.wikipedia.org/wiki/Lix_(readability_test)' }],
  },
  related: ['automated-readability-index', 'flesch-reading-ease', 'gunning-fog-index', 'word-counter'],
  examples: [
    // 100/5 = 20; 20/100*100 = 20 -> 40 (Medium band starts at 40)
    { values: { words: 100, sentences: 5, long: 20 }, expect: { lix: 40, wps: 20, pct: 0.2 }, tolerance: 1e-9 },
    // 200/10 = 20; 50/200*100 = 25 -> 45
    { values: { words: 200, sentences: 10, long: 50 }, expect: { lix: 45, wps: 20, pct: 0.25 }, tolerance: 1e-9 },
  ],
});
