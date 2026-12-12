import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'drain-pipe-fall',
  title: 'Drain Pipe Fall and Slope Calculator',
  category: 'construction',
  description: 'Find the total fall, slope percent and far-end drop for a drain pipe run, with the common 1/4 and 1/8 inch per foot rules. Local code governs.',
  keywords: ['drain pipe slope per foot', 'drain pipe fall calculator', 'how much fall for a drain', '1/4 inch per foot drain slope', 'plumbing drain pitch'],
  updated: '2026-12-12',
  inputs: [
    { id: 'run', label: 'Pipe run length', type: 'number', suffix: 'ft', default: 24, min: 0.1, step: 1, info: 'The horizontal length of the drain pipe, in feet.' },
    { id: 'perFt', label: 'Fall per foot', type: 'number', suffix: 'in', default: 0.25, min: 0.01, step: 0.125, help: 'Common presets are 0.125 (1/8 in) and 0.25 (1/4 in).', info: 'How many inches the pipe drops for every foot of run. A common rule is 1/4 inch per foot for small pipe and 1/8 inch per foot for 3 inch and larger, but your local plumbing code decides.' },
    { id: 'dia', label: 'Pipe diameter', type: 'number', suffix: 'in', default: 2, min: 0.5, step: 0.5, info: 'Nominal pipe diameter in inches. It only sets the suggested fall shown in the note.' },
  ],
  outputs: [
    { id: 'total', label: 'Total fall over the run', format: 'number', precision: 2, suffix: 'in', primary: true, info: 'Run in feet × fall per foot.' },
    { id: 'slope', label: 'Slope', format: 'percent', precision: 2, info: 'Fall per foot ÷ 12 inches. Rise over run, shown as a percent.' },
    { id: 'dropFt', label: 'Drop at the far end', format: 'number', precision: 3, suffix: 'ft', info: 'Total fall in inches ÷ 12.' },
  ],
  compute: (v) => {
    const L = num(v.run), f = num(v.perFt), d = num(v.dia);
    if (L === null || f === null || d === null) return { total: null };
    if (L <= 0 || f <= 0 || d <= 0) return { total: null, error: 'Run length, fall per foot and pipe diameter must all be above 0.' };
    const total = L * f;
    const slope = f / 12;
    const dropFt = total / 12;
    const sugg = d < 3 ? 0.25 : 0.125;
    const low = f < sugg - 1e-9;
    return {
      total, slope, dropFt,
      tone: low ? 'warn' : 'ok',
      badge: low ? `Below ${sugg} in per foot rule` : `${fmt(+total.toFixed(2))} in total fall`,
      chart: {
        type: 'bar',
        title: 'Total fall over the run (inches)',
        categories: ['1/8 in per foot', 'Your fall', '1/4 in per foot'],
        series: [{ name: 'Fall', values: [+(L * 0.125).toFixed(3), +total.toFixed(3), +(L * 0.25).toFixed(3)] }],
        format: { format: 'number', precision: 2, suffix: 'in' },
        highlight: 1,
      },
      steps: [
        `Total fall = ${fmt(L)} ft × ${fmt(f)} in = ${fmt(+total.toFixed(3))} in`,
        `Slope = ${fmt(f)} ÷ 12 = ${fmt(+slope.toFixed(5))}, about ${fmt(+(slope * 100).toFixed(2))}%`,
        `Far-end drop = ${fmt(+total.toFixed(3))} ÷ 12 = ${fmt(+dropFt.toFixed(4))} ft`,
      ],
      note: `A common rule is ${sugg === 0.25 ? '1/4' : '1/8'} inch per foot for a ${fmt(d)} inch pipe${low ? ', and yours is less than that' : ''}. Codes such as the IPC and UPC set the real requirement and local rules can differ, so check with your inspector.`,
    };
  },
  content: {
    formula: [
      'Total fall (in) = run (ft) × fall per foot (in)',
      'Slope = fall per foot ÷ 12',
      'Far-end drop (ft) = total fall ÷ 12',
    ],
    body: [
      'Drain pipes need a steady downward slope so waste and water keep moving. Too flat and solids settle, too steep and the water can run ahead of the solids. The fall is usually given in inches per foot of run.',
      'A common rule of thumb is 1/4 inch per foot for pipes up to about 2.5 inches in diameter and 1/8 inch per foot for 3 inch pipe and larger. Plumbing codes such as the IPC and the UPC set the actual minimum, and local amendments can change it, so confirm with your local building department.',
      'Enter the run and the fall per foot to get the total drop between the two ends, the slope as a percent and the drop in feet, which is handy for setting a string line or level.',
    ],
    sections: [],
    faq: [
      { q: 'How much fall for a 24 foot drain?', a: 'At 1/4 inch per foot, 24 ft needs 24 × 0.25 = 6 inches of total fall, which is 0.5 ft. The slope is 0.25 ÷ 12 = 0.0208, about 2.08 percent.' },
      { q: 'What is 1/4 inch per foot as a percent?', a: '0.25 ÷ 12 = 0.0208, about 2.08 percent. 1/8 inch per foot is about 1.04 percent.' },
      { q: 'Is 1/4 inch per foot always required?', a: 'No. It is a common rule for smaller pipe, and larger pipe often uses 1/8 inch per foot. Your local plumbing code is what applies.' },
      { q: 'Can a drain be too steep?', a: 'Many guides warn that very steep runs can let water outrun solids. Stay within what your code allows.' },
    ],
    sources: [{ label: 'International Plumbing Code (IPC) and Uniform Plumbing Code (UPC), horizontal drain slope provisions; local code governs' }],
  },
  related: ['pipe-water-volume', 'roof-pitch-converter', 'gutter-length-needed', 'slope'],
  examples: [
    // 24 * 0.25 = 6 in; 0.25 / 12 = 0.0208333; 6 / 12 = 0.5 ft
    { values: { run: 24, perFt: 0.25, dia: 2 }, expect: { total: 6, slope: 0.0208333333, dropFt: 0.5 } },
    // 40 * 0.125 = 5 in; 0.125 / 12 = 0.0104167; 5 / 12 = 0.416667 ft
    { values: { run: 40, perFt: 0.125, dia: 3 }, expect: { total: 5, slope: 0.0104166667, dropFt: 0.4166666667 } },
    { values: { run: 0, perFt: 0.25, dia: 2 }, expect: { error: 'Run length, fall per foot and pipe diameter must all be above 0.' } },
  ],
});
