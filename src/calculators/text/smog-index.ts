import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const bandFor = (g: number) =>
  g < 6 ? 'Elementary school' : g < 9 ? 'Middle school' : g < 13 ? 'High school' : g < 17 ? 'College' : 'Graduate level';

export default defineCalculator({
  slug: 'smog-index',
  title: 'SMOG Index Calculator (Reading Grade Level)',
  category: 'text',
  description: 'Calculate the SMOG readability grade from your sentence count and the number of words with 3+ syllables. Scales short samples to 30 sentences.',
  keywords: ['smog index calculator', 'smog readability formula', 'smog grade level', 'polysyllabic words count', 'readability score', 'health literacy readability'],
  updated: '2026-12-06',
  layout: 'wide',
  inputs: [
    { id: 'poly', label: 'Words with 3+ syllables', type: 'number', default: 12, min: 0, step: 1, info: 'Count every word with three or more syllables in your sample, repeats included.' },
    { id: 'sentences', label: 'Sentences', type: 'number', default: 10, min: 1, step: 1, info: 'Number of sentences in the sample. The original test uses 30; fewer sentences are scaled up to 30.' },
  ],
  outputs: [
    { id: 'smog', label: 'SMOG grade', primary: true, precision: 2, info: 'An approximate US school grade needed to fully understand the text.' },
    { id: 'band', label: 'Reading level', format: 'text', info: 'A rough school stage for the grade. Approximate.' },
    { id: 'scaled', label: 'Polysyllables per 30 sentences', precision: 1, info: 'Your count scaled to a 30-sentence sample.' },
  ],
  compute: (v) => {
    const p = num(v.poly), s = num(v.sentences);
    if (p === null || s === null || p < 0 || s <= 0) return { smog: null };
    const scaled = (p * 30) / s;
    const smog = 1.043 * Math.sqrt(scaled) + 3.1291;
    const band = bandFor(smog);
    return {
      smog,
      band,
      scaled,
      tone: smog < 9 ? 'good' : smog < 13 ? 'ok' : 'warn',
      badge: band,
      note: 'SMOG is designed for samples of 30 sentences. Scaling a shorter sample gives a rougher estimate. English prose only.',
      chart: {
        type: 'scale',
        title: 'Grade level scale',
        min: 0,
        max: 20,
        value: Math.max(0, Math.min(20, smog)),
        valueLabel: smog.toFixed(1),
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
        `Scaled count = ${p} × 30 ÷ ${s} = ${scaled.toFixed(1)}`,
        `SMOG = 1.0430 × √${scaled.toFixed(1)} + 3.1291 = ${smog.toFixed(2)}`,
      ],
    };
  },
  content: {
    formula: ['SMOG = 1.0430 × √(polysyllables × 30 ÷ sentences) + 3.1291', 'Polysyllable = word with three or more syllables'],
    body: [
      'The SMOG index (Simple Measure of Gobbledygook) estimates the years of education needed to fully understand a text. It looks only at how many long words appear per sentence, and is popular for health and public information material.',
      'The classic test samples 30 sentences. Enter the number of sentences you checked and how many words of three or more syllables they contain. For shorter samples the count is scaled up to 30 sentences, which makes the result rougher.',
      'Read the result as a US grade: under 9 is easy, 9 to 13 high school, above 13 college level. It is built for English prose and will not suit lists, code or other languages.',
    ],
    sections: [
      { heading: 'Worked example', paragraphs: ['12 polysyllabic words in 10 sentences scales to 12 × 30 ÷ 10 = 36. SMOG = 1.0430 × √36 + 3.1291 = 6.258 + 3.1291 = 9.39, about a ninth grade level.'] },
    ],
    faq: [
      { q: 'What is the SMOG formula?', a: 'SMOG = 1.0430 × √(polysyllables × 30 ÷ sentences) + 3.1291.' },
      { q: 'What does 12 long words in 10 sentences score?', a: '9.39, about a ninth grade (high school) level.' },
      { q: 'What counts as a polysyllable?', a: 'Any word with three or more syllables, counted each time it appears.' },
      { q: 'Why is SMOG used for health information?', a: 'It targets the grade at which a reader would understand nearly all of a text, which makes it a cautious measure for patient materials.' },
    ],
    sources: [
      { label: 'McLaughlin, G. H. (1969). SMOG grading: a new readability formula. Journal of Reading 12(8):639-646' },
    ],
  },
  related: ['gunning-fog-index', 'flesch-reading-ease', 'coleman-liau-index', 'automated-readability-index'],
  examples: [
    // 36 → 1.043 × 6 + 3.1291 = 9.3871
    { values: { poly: 12, sentences: 10 }, expect: { smog: 9.3871, scaled: 36, band: 'High school' }, tolerance: 1e-6 },
    // 25 in 30 → 1.043 × 5 + 3.1291 = 8.3441
    { values: { poly: 25, sentences: 30 }, expect: { smog: 8.3441, band: 'Middle school' }, tolerance: 1e-6 },
    { values: { poly: 0, sentences: 30 }, expect: { smog: 3.1291, band: 'Elementary school' }, tolerance: 1e-6 },
  ],
});
