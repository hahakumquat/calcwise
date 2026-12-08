import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'linsear-write',
  title: 'Linsear Write Readability Calculator',
  category: 'text',
  description: 'Calculate the Linsear Write grade level from easy words, hard words and sentences in a 100-word sample. See the points, the raw score and the US grade.',
  keywords: ['linsear write calculator', 'linsear write formula', 'linsear write readability', 'readability grade level calculator', 'easy and hard words readability', 'technical writing readability'],
  updated: '2026-12-09',
  layout: 'wide',
  inputs: [
    { id: 'easy', label: 'Easy words (1–2 syllables)', type: 'number', default: 80, min: 0, step: 1, info: 'Words in your sample with one or two syllables. Each one scores 1 point.' },
    { id: 'hard', label: 'Hard words (3+ syllables)', type: 'number', default: 20, min: 0, step: 1, info: 'Words in your sample with three or more syllables. Each one scores 3 points.' },
    { id: 'sentences', label: 'Sentences in the sample', type: 'number', default: 10, min: 1, step: 1, info: 'Sentences in the same sample. The standard method uses a 100-word sample.' },
  ],
  outputs: [
    { id: 'grade', label: 'Linsear Write grade', primary: true, precision: 1, info: 'Approximate US school grade needed to follow the text.' },
    { id: 'points', label: 'Total points', precision: 0, info: 'Easy words × 1 plus hard words × 3.' },
    { id: 'raw', label: 'Points per sentence', precision: 2, info: 'Total points divided by sentences, before the final adjustment.' },
    { id: 'words', label: 'Words in sample', precision: 0, info: 'Easy plus hard words. The method is designed for about 100.' },
  ],
  compute: (v) => {
    const e = num(v.easy);
    const h = num(v.hard);
    const s = num(v.sentences);
    if (e === null || h === null || s === null) return { grade: null };
    if (e < 0 || h < 0) return { grade: null, error: 'Word counts cannot be negative.' };
    if (e + h <= 0) return { grade: null, error: 'Enter at least one word.' };
    if (s <= 0) return { grade: null, error: 'Sentences must be greater than zero.' };
    const points = e + 3 * h;
    const raw = points / s;
    const grade = raw > 20 ? raw / 2 : (raw - 2) / 2;
    const g = Math.max(0, grade);
    return {
      grade: g, points, raw, words: e + h,
      tone: g <= 8 ? 'good' : g <= 12 ? 'ok' : 'warn',
      badge: `Grade ${g.toFixed(1)}`,
      note: e + h !== 100 ? 'Linsear Write is defined for a 100-word sample. Other sample sizes still give a number, but treat it as rougher.' : undefined,
      chart: {
        type: 'scale',
        title: 'Linsear Write grade scale',
        min: 0,
        max: 20,
        value: Math.min(20, g),
        valueLabel: g.toFixed(1),
        bands: [
          { from: 0, to: 6, label: 'Easy', tone: 'good' },
          { from: 6, to: 9, label: 'Plain', tone: 'good' },
          { from: 9, to: 13, label: 'Standard', tone: 'ok' },
          { from: 13, to: 20, label: 'Advanced', tone: 'warn' },
        ],
        format: { format: 'integer' },
      },
      steps: [
        `Points = ${e} × 1 + ${h} × 3 = ${points}`,
        `Points per sentence = ${points} ÷ ${s} = ${raw.toFixed(2)}`,
        raw > 20
          ? `Over 20, so grade = ${raw.toFixed(2)} ÷ 2 = ${grade.toFixed(1)}`
          : `20 or under, so grade = (${raw.toFixed(2)} − 2) ÷ 2 = ${grade.toFixed(1)}`,
      ],
    };
  },
  content: {
    formula: ['Points = easy words × 1 + hard words × 3', 'r = points ÷ sentences', 'Grade = (r − 2) ÷ 2 if r ≤ 20, otherwise r ÷ 2'],
    body: [
      'The Linsear Write formula was developed for the US Air Force to judge the readability of technical manuals. You take a sample of about 100 words, count the easy words (one or two syllables) and the hard words (three or more), and count the sentences.',
      'Easy words score 1 point and hard words score 3. Divide the total by the number of sentences. If that figure is more than 20, halve it to get the grade. If it is 20 or less, subtract 2 first and then halve it.',
      'For example, a 100-word sample with 80 easy words, 20 hard words and 10 sentences scores 80 + 60 = 140 points. That is 14 per sentence, so the grade is (14 − 2) ÷ 2 = 6.',
    ],
    faq: [
      { q: 'How many words should I sample?', a: 'The standard method uses a 100-word sample. Take one from the middle of the text, and average several samples for a long document.' },
      { q: 'What counts as a hard word?', a: 'Any word with three or more syllables. Words with one or two syllables are easy.' },
      { q: 'Why subtract 2 when the score is 20 or less?', a: 'The method adjusts the raw figure so short-sentence text maps to realistic grade levels. Above 20 the raw figure is simply halved.' },
      { q: 'What grade should I aim for?', a: 'For general web readers, grade 8 or lower is a common target. Technical manuals often land between 9 and 12.' },
    ],
    sources: [{ label: 'Wikipedia: Linsear Write', url: 'https://en.wikipedia.org/wiki/Linsear_Write' }],
  },
  related: ['lix-readability', 'flesch-reading-ease', 'gunning-fog-index', 'smog-index'],
  examples: [
    // 80+3*20=140; 140/10=14; (14-2)/2=6
    { values: { easy: 80, hard: 20, sentences: 10 }, expect: { grade: 6, points: 140, raw: 14, words: 100 }, tolerance: 1e-9 },
    // 70+90=160; 160/5=32 >20 -> 16
    { values: { easy: 70, hard: 30, sentences: 5 }, expect: { grade: 16, points: 160, raw: 32, words: 100 }, tolerance: 1e-9 },
  ],
});
