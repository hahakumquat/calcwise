import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'price-elasticity-of-demand',
  title: 'Price Elasticity of Demand Calculator',
  category: 'finance',
  description: 'Calculate price elasticity of demand with the midpoint method from old and new price and quantity. See if demand is elastic or inelastic and the revenue change.',
  keywords: ['price elasticity of demand calculator', 'elasticity calculator', 'midpoint method elasticity', 'elastic vs inelastic demand', 'ped formula', 'revenue effect of price change'],
  updated: '2026-12-06',
  inputs: [
    { id: 'p1', label: 'Old price', type: 'number', prefix: '$', default: 10, min: 0, step: 0.5, info: 'The price before the change.' },
    { id: 'p2', label: 'New price', type: 'number', prefix: '$', default: 12, min: 0, step: 0.5, info: 'The price after the change.' },
    { id: 'q1', label: 'Old quantity sold', type: 'number', default: 1000, min: 0, step: 10, info: 'Units sold at the old price.' },
    { id: 'q2', label: 'New quantity sold', type: 'number', default: 900, min: 0, step: 10, info: 'Units sold at the new price.' },
  ],
  outputs: [
    { id: 'ped', label: 'Price elasticity of demand', precision: 3, primary: true, info: '% change in quantity ÷ % change in price, both using midpoints. Usually negative.' },
    { id: 'abs', label: 'Absolute elasticity', precision: 3, info: 'The size of the elasticity, ignoring the sign.' },
    { id: 'kind', label: 'Demand is', format: 'text', info: 'Elastic if the absolute value is above 1, inelastic if below 1, unit elastic at 1.' },
    { id: 'rev', label: 'Revenue change', format: 'currency', info: 'New price × new quantity minus old price × old quantity.' },
  ],
  compute: (v) => {
    const p1 = num(v.p1), p2 = num(v.p2), q1 = num(v.q1), q2 = num(v.q2);
    if (p1 === null || p2 === null || q1 === null || q2 === null) return { ped: null };
    if (p1 < 0 || p2 < 0 || q1 < 0 || q2 < 0) return { ped: null, error: 'Prices and quantities cannot be negative.' };
    const mp = (p1 + p2) / 2, mq = (q1 + q2) / 2;
    if (mp === 0 || mq === 0) return { ped: null, error: 'The average price and average quantity must be above 0.' };
    if (p1 === p2) return { ped: null, error: 'The two prices are equal, so elasticity is undefined.' };
    const dq = (q2 - q1) / mq, dp = (p2 - p1) / mp;
    const ped = dq / dp;
    const a = Math.abs(ped);
    const kind = Math.abs(a - 1) < 1e-9 ? 'Unit elastic' : a > 1 ? 'Elastic' : 'Inelastic';
    const rev = p2 * q2 - p1 * q1;
    return {
      ped,
      abs: a,
      kind,
      rev,
      tone: rev >= 0 ? 'good' : 'warn',
      badge: kind,
      note: 'Elasticity from two data points is a rough guide. Other things that changed between the two periods, such as season or competitors, are not accounted for.',
      chart: {
        type: 'bar',
        title: 'Revenue before and after',
        categories: ['Old', 'New'],
        series: [{ name: 'Revenue', values: [p1 * q1, p2 * q2] }],
        format: { format: 'currency' },
      },
      steps: [
        `%ΔQ = (${q2} − ${q1}) ÷ ${mq} = ${dq.toFixed(5)}`,
        `%ΔP = (${p2} − ${p1}) ÷ ${mp} = ${dp.toFixed(5)}`,
        `PED = ${dq.toFixed(5)} ÷ ${dp.toFixed(5)} = ${ped.toFixed(4)}`,
      ],
    };
  },
  content: {
    formula: ['PED = %ΔQ ÷ %ΔP', '%ΔQ = (Q₂ − Q₁) ÷ ((Q₁ + Q₂) ÷ 2), %ΔP = (P₂ − P₁) ÷ ((P₁ + P₂) ÷ 2)'],
    body: [
      'Price elasticity of demand measures how strongly the quantity people buy responds to a change in price. If it is above 1 in absolute value, demand is elastic: quantity falls by a larger percentage than price rises, and raising the price lowers revenue.',
      'This calculator uses the midpoint method, which divides each change by the average of the old and new values. That gives the same answer whether the price goes up or down, unlike the simple percentage method.',
      'Enter the old and new price and the quantity sold at each. Between two data points, other factors may have moved too, so treat the result as a rough estimate.',
    ],
    sections: [
      { heading: 'Worked example', paragraphs: ['Price rises from $10 to $12 and quantity falls from 1,000 to 900. %ΔQ = −100 ÷ 950 = −0.1053 and %ΔP = 2 ÷ 11 = 0.1818, so PED = −0.579. Demand is inelastic, and revenue rises from $10,000 to $10,800, a gain of $800.'] },
    ],
    faq: [
      { q: 'What is the midpoint method?', a: 'It calculates each percentage change relative to the average of the start and end values, so the result is the same in both directions.' },
      { q: 'What does elastic demand mean?', a: 'The absolute elasticity is above 1: buyers are sensitive to price, so a price rise cuts revenue.' },
      { q: 'What is the elasticity for $10 to $12 with 1,000 to 900 units?', a: '−0.579, which is inelastic, and revenue goes up by $800.' },
      { q: 'Why is elasticity usually negative?', a: 'Demand slopes down: higher prices mean fewer sales. Many people quote the absolute value, which this calculator also shows.' },
    ],
    sources: [
      { label: 'Mankiw, N. G. Principles of Economics, chapter on elasticity and its application (midpoint method)' },
    ],
  },
  related: ['price-hike-impact', 'markup', 'profit-margin', 'price-adjustment-refund'],
  examples: [
    // %ΔQ = -100/950 = -0.105263; %ΔP = 2/11 = 0.181818; PED = -0.578947; rev 10800 - 10000
    { values: { p1: 10, p2: 12, q1: 1000, q2: 900 }, expect: { ped: -0.578947, abs: 0.578947, kind: 'Inelastic', rev: 800 }, tolerance: 1e-5 },
    // %ΔQ = 300/1150 = 0.26087; %ΔP = -2/9; PED = -1.173913; rev 10400 - 10000
    { values: { p1: 10, p2: 8, q1: 1000, q2: 1300 }, expect: { ped: -1.173913, kind: 'Elastic', rev: 400 }, tolerance: 1e-5 },
  ],
});
