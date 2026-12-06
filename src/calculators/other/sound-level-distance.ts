import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'sound-level-distance',
  title: 'Sound Level by Distance Calculator',
  category: 'other',
  description: 'Estimate how loud a sound is at a new distance from a point source using the inverse square law: about 6 dB quieter every time the distance doubles in open air.',
  keywords: ['sound level distance calculator', 'inverse square law sound', 'decibel drop with distance', 'dB at distance', '6 db per doubling distance'],
  updated: '2026-12-06',
  inputs: [
    { id: 'l1', label: 'Sound level at the known distance', type: 'number', suffix: 'dB', default: 85, min: 0, max: 200, step: 1, info: 'The measured level, for example from a spec sheet or a sound meter.' },
    { id: 'r1', label: 'Known distance', type: 'number', suffix: 'm', default: 1, min: 0, step: 0.5, info: 'The distance at which that level applies.' },
    { id: 'r2', label: 'New distance', type: 'number', suffix: 'm', default: 8, min: 0, step: 0.5, info: 'The distance you want the level for.' },
  ],
  outputs: [
    { id: 'l2', label: 'Sound level at the new distance', format: 'number', precision: 1, suffix: ' dB', primary: true, info: 'L2 = L1 − 20 × log10(r2 ÷ r1).' },
    { id: 'change', label: 'Change in level', format: 'number', precision: 1, suffix: ' dB', info: 'Negative means quieter. 20 × log10(r1 ÷ r2).' },
  ],
  compute: (x) => {
    const l1 = num(x.l1), r1 = num(x.r1), r2 = num(x.r2);
    if (l1 === null || r1 === null || r2 === null) return { l2: null };
    if (r1 <= 0 || r2 <= 0) return { l2: null, error: 'Both distances must be above 0.' };
    const drop = 20 * Math.log10(r2 / r1);
    const l2 = l1 - drop;
    const pts = [0.5, 1, 2, 4].map((k) => ({ d: r1 * k, l: l1 - 20 * Math.log10(k) }));
    return {
      l2,
      change: -drop,
      tone: l2 >= 85 ? 'bad' : l2 >= 70 ? 'warn' : 'good',
      badge: `${l2.toFixed(1)} dB`,
      chart: {
        type: 'bar',
        title: 'Level (dB) at multiples of the known distance',
        categories: pts.map((p) => `${+p.d.toFixed(2)} m`),
        series: [{ name: 'dB', values: pts.map((p) => +p.l.toFixed(2)) }],
        format: { format: 'number' },
      },
      steps: [`Level change = 20 × log10(${r2} ÷ ${r1}) = ${drop.toFixed(3)} dB`, `New level = ${l1} − ${drop.toFixed(3)} = ${l2.toFixed(2)} dB`],
      note: 'Assumes a small source in open air with no reflections or absorption. Indoors, walls and floors make real levels fall off more slowly.',
    };
  },
  content: {
    formula: ['L2 = L1 − 20 × log10(r2 ÷ r1)', 'Each doubling of distance lowers the level by about 6.02 dB'],
    body: [
      'Sound from a small source spreads out over a sphere, so its intensity falls with the square of the distance. In decibels that is a drop of 20 × log10 of the distance ratio, which comes to about 6 dB every time you double the distance.',
      'A source measured at 85 dB from 1 m reads 85 − 20 × log10(8) = 85 − 18.06 = 66.9 dB at 8 m, which is three doublings of distance.',
    ],
    sections: [
      { heading: 'Worked example', paragraphs: ['A speaker produces 90 dB at 2 m. At 4 m the distance has doubled, so the level is 90 − 20 × log10(2) = 90 − 6.02 = 83.98 dB.'] },
    ],
    faq: [
      { q: 'How much quieter is sound when you double the distance?', a: 'About 6.02 dB quieter in open air from a point source: 20 × log10(2).' },
      { q: 'What is 85 dB at 1 m when heard from 8 m?', a: 'About 66.9 dB, because 20 × log10(8) = 18.06 dB.' },
      { q: 'Does this work indoors?', a: 'Only roughly. Reflections from walls keep the level higher than the inverse square law predicts.' },
      { q: 'Why 20 and not 10 times the log?', a: 'Intensity falls with distance squared. Since 10 × log10(d²) = 20 × log10(d), the factor is 20.' },
    ],
    sources: [{ label: 'Standard acoustics: inverse square law for sound pressure level (any introductory physics text)' }],
  },
  related: ['decibel-sum', 'sound-delay-distance', 'log', 'doppler-effect'],
  examples: [
    // 90 - 20*log10(2) = 83.9794
    { values: { l1: 90, r1: 2, r2: 4 }, expect: { l2: 83.97940008672037, change: -6.020599913279624 }, tolerance: 1e-6 },
    // 85 - 20*log10(8) = 66.9382
    { values: { l1: 85, r1: 1, r2: 8 }, expect: { l2: 66.93820026016112, change: -18.06179973983887 }, tolerance: 1e-6 },
  ],
});
