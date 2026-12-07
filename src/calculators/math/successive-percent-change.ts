import { defineCalculator } from '../../lib/types';
import type { Input } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

const sg = (p: number) => (p > 0 ? '+' : '') + fmt(p, 6);
const pc = (p: number) => `${sg(+p.toFixed(2))}%`;

const stepInputs: Input[] = [1, 2, 3, 4, 5, 6].map((i) => ({
  id: `s${i}`,
  label: `Step ${i}`,
  type: 'number' as const,
  suffix: '%',
  ...(i === 1 ? { default: 20 } : i === 2 ? { default: -20 } : i === 3 ? { default: 10 } : {}),
  min: -99.99,
  step: 1,
  optional: i > 2,
  info: i <= 2 ? 'A percent change: positive for up, negative for down. For example 20 or -20.' : 'Optional. Leave blank if you have fewer steps.',
}));

export default defineCalculator({
  slug: 'successive-percent-change',
  title: 'Successive Percent Change Calculator',
  category: 'math',
  description: 'Chain up to six percent increases and decreases on a start value. See each step, the net percent change and the percent that gets you back.',
  keywords: ['successive percentage change calculator', 'consecutive percent change', 'stacked discounts calculator', 'percent up then down', 'compound percentage calculator', 'multiple percentage changes'],
  updated: '2026-11-28',
  inputs: [
    { id: 'start', label: 'Start value', type: 'number', default: 100, min: 0, step: 1, info: 'The value before the first change. Must be above 0.' },
    ...stepInputs,
  ],
  outputs: [
    { id: 'final', label: 'Final value', format: 'number', precision: 4, primary: true, info: 'The start value after every step has been applied in order.' },
    { id: 'net', label: 'Net percent change', format: 'percent', precision: 4, info: 'Final value compared with the start value: net factor minus 1.' },
    { id: 'avg', label: 'Average change per step', format: 'percent', precision: 4, info: 'The single percent that, repeated every step, gives the same net result (a geometric average).' },
    { id: 'undo', label: 'Percent to undo it', format: 'percent', precision: 4, info: 'The one change from the final value that returns you to the start value: 1 ÷ net factor − 1.' },
  ],
  compute: (v) => {
    const start = num(v.start);
    if (start === null) return { final: null };
    if (start <= 0) return { final: null, error: 'The start value must be above 0.' };
    const steps: number[] = [];
    for (let i = 1; i <= 6; i++) {
      const raw = v[`s${i}`];
      if (raw === null || raw === undefined || raw === '') {
        if (i <= 2) return { final: null };
        continue;
      }
      const s = num(raw);
      if (s === null) return { final: null };
      steps.push(s);
    }
    if (steps.length < 2) return { final: null };
    if (steps.some((s) => s <= -100)) return { final: null, error: 'A step of -100% or lower is not allowed: it would take the value to zero or below.' };
    let val = start;
    let factor = 1;
    const path = [start];
    const lines: string[] = [];
    for (const s of steps) {
      const before = val;
      val = val * (1 + s / 100);
      factor *= 1 + s / 100;
      path.push(val);
      lines.push(`${fmt(before, 8)} × (1 ${s < 0 ? '−' : '+'} ${fmt(Math.abs(s), 6)}/100) = ${fmt(val, 8)}`);
    }
    const n = steps.length;
    const net = factor - 1;
    const avg = Math.pow(factor, 1 / n) - 1;
    const undo = 1 / factor - 1;
    const eps = 1e-12;
    return {
      final: val, net, avg, undo,
      tone: 'ok',
      badge: `Net ${pc(net * 100)} over ${n} steps`,
      note: 'Stacked changes multiply, they do not add. Up 20% then down 20% leaves you below where you started.',
      chart: {
        type: 'line',
        title: 'Value after each step',
        x: path.map((_, i) => (i === 0 ? 'Start' : `Step ${i}`)),
        series: [{ name: 'Value', values: path }],
      },
      steps: [
        ...lines,
        `Net factor = ${fmt(factor, 8)}, so net change = ${fmt(factor, 8)} − 1 = ${pc(net * 100)}`,
        `Average per step = ${fmt(factor, 8)}^(1/${n}) − 1 = ${pc(avg * 100)}`,
        Math.abs(net) < eps ? 'The steps cancel out, so no change is needed to get back.' : `To undo it: 1 ÷ ${fmt(factor, 8)} − 1 = ${pc(undo * 100)}`,
      ],
    };
  },
  content: {
    formula: [
      'Net factor = (1 + p1/100) × (1 + p2/100) × … × (1 + pn/100)',
      'Net percent change = (net factor − 1) × 100',
      'Average per step = (net factor^(1/n) − 1) × 100',
      'Percent to undo = (1 ÷ net factor − 1) × 100',
    ],
    body: [
      'When percent changes are stacked, each one applies to the result of the one before, so they multiply and do not add. That is why a 20% rise followed by a 20% fall does not bring you back to the start: 100 becomes 120, and 20% off 120 is 96.',
      'Enter a start value and between two and six steps, using a positive number for an increase and a negative one for a decrease. You get the value after every step, the net percent change, the average change per step and the single percent that would undo the whole chain.',
      'With 100, then +20%, −20% and +10%, the values are 120, 96 and 105.6. The net change is +5.6%. The average per step is 1.056^(1/3) − 1 = 1.83%, and getting back to 100 needs 1 ÷ 1.056 − 1 = −5.30%.',
      'The same idea explains stacked discounts. Two 50% cuts do not make a free item: 0.5 × 0.5 = 0.25, so you pay 25%, which is 75% off. For a single old-to-new comparison, use the percentage change calculator.',
    ],
    faq: [
      { q: 'Why does up 20% then down 20% not return to the start?', a: 'The 20% fall applies to the larger number. 100 × 1.20 = 120, then 120 × 0.80 = 96, a net change of −4%.' },
      { q: 'How do you calculate successive percent changes?', a: 'Turn each percent into a factor (1 + p/100), multiply all the factors together, and subtract 1. For +20%, −20% and +10% that is 1.2 × 0.8 × 1.1 = 1.056, so +5.6%.' },
      { q: 'What percent change undoes a 50% fall?', a: 'A rise of 100%. For +50% then −50% the net factor is 0.75, so the net change is −25%, and the percent to undo is 1 ÷ 0.75 − 1 = +33.33%.' },
      { q: 'What is the average per step?', a: 'It is the geometric average: the one percent which, repeated every step, gives the same net result. For +20%, −20% and +10% it is 1.056^(1/3) − 1 = 1.83% a step.' },
      { q: 'Can a step be -100% or lower?', a: 'No. A fall of 100% takes the value to zero, which makes the undo percent undefined, and below that the value would be negative.' },
    ],
    sources: [],
  },
  related: ['percentage-change', 'percentage-points', 'price-hike-impact', 'fewest-coins-change'],
  examples: [
    // 100*1.2=120; *0.8=96; *1.1=105.6; net 0.056; avg 1.056^(1/3)-1=0.018330; undo 1/1.056-1=-0.053030
    { values: { start: 100, s1: 20, s2: -20, s3: 10 }, expect: { final: 105.6, net: 0.056, avg: 0.0183287, undo: -0.0530303 }, tolerance: 1e-6 },
    // 100*1.5=150; *0.5=75; net -0.25; avg sqrt(0.75)-1=-0.133975; undo 1/0.75-1=0.333333
    { values: { start: 100, s1: 50, s2: -50 }, expect: { final: 75, net: -0.25, avg: -0.1339746, undo: 0.3333333 }, tolerance: 1e-6 },
  ],
});
