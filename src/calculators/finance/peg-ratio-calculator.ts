import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'peg-ratio-calculator',
  title: 'PEG Ratio Calculator',
  category: 'finance',
  description: 'Calculate the PEG ratio from a stock\'s P/E ratio and expected earnings growth rate, to compare price with growth.',
  keywords: ['peg ratio calculator', 'price earnings to growth', 'peg ratio formula', 'what is a good peg ratio', 'p/e vs growth'],
  updated: '2026-12-07',
  inputs: [
    { id: 'pe', label: 'P/E ratio', type: 'number', default: 25, min: 0, step: 0.1, info: 'Price per share divided by earnings per share.' },
    { id: 'growth', label: 'Expected annual earnings growth', type: 'number', default: 20, step: 0.1, suffix: '%', info: 'Growth rate as a percentage number, for example 20 for 20%.' },
  ],
  outputs: [
    { id: 'peg', label: 'PEG ratio', format: 'number', precision: 2, primary: true, info: 'P/E ÷ growth rate in percent.' },
  ],
  compute: (v) => {
    const pe = num(v.pe), g = num(v.growth);
    if (pe === null || g === null) return { peg: null };
    if (pe < 0) return { peg: null, error: 'P/E cannot be negative. PEG is not meaningful for loss-making companies.' };
    if (g <= 0) return { peg: null, error: 'Growth must be above 0% for the PEG ratio to be meaningful.' };
    const peg = pe / g;
    const xs: number[] = [];
    const ys: number[] = [];
    for (let i = 1; i <= 20; i++) {
      const gx = (g * i) / 10;
      xs.push(+gx.toFixed(4));
      ys.push(+(pe / gx).toFixed(6));
    }
    return {
      peg,
      tone: peg <= 1 ? 'good' : peg <= 2 ? 'ok' : 'bad',
      badge: peg <= 1 ? 'At or below 1' : peg <= 2 ? 'Between 1 and 2' : 'Above 2',
      note: `A P/E of ${fmt(pe)} with ${fmt(g)}% expected growth gives a PEG of ${fmt(+peg.toFixed(3))}. The 1.0 mark is a rule of thumb, not a verdict.`,
      chart: {
        type: 'line',
        title: 'PEG ratio at different growth rates',
        x: xs,
        xLabel: 'Expected growth (%)',
        yLabel: 'PEG ratio',
        yFormat: { format: 'number' },
        series: [{ name: 'PEG ratio', values: ys }],
        markers: [{ x: +g.toFixed(4), label: 'You' }],
      },
      steps: [`PEG = ${fmt(pe)} ÷ ${fmt(g)} = ${fmt(+peg.toFixed(6))}`],
    };
  },
  content: {
    formula: ['PEG = P/E ÷ expected annual earnings growth (in %)'],
    body: [
      'The PEG ratio adjusts the P/E ratio for growth. A high P/E can look cheap if earnings are growing fast, and a low P/E can look dear if they are not. Dividing by the growth rate puts the two on one scale.',
      'Enter the P/E and the expected annual earnings growth as a percentage number. Analysts often quote a PEG near 1 as fairly priced, but that is a loose rule of thumb and the growth input is a forecast that can be wrong. It is not advice.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['A P/E of 25 with 20% expected growth gives PEG = 25 ÷ 20 = 1.25. A P/E of 15 with 10% growth gives 15 ÷ 10 = 1.5, so the slower grower looks pricier per unit of growth despite the lower P/E.'],
      },
    ],
    faq: [
      { q: 'What is the PEG ratio for a P/E of 25 and 20% growth?', a: '1.25, from 25 ÷ 20.' },
      { q: 'What is a good PEG ratio?', a: 'Many investors treat 1 or below as attractive, but it is a rough guide. This page labels 1 or less, 1 to 2, and above 2.' },
      { q: 'Do I enter growth as 20 or 0.20?', a: 'Enter 20 for 20%. The formula divides by the percentage number.' },
      { q: 'Why does it error for zero or negative growth?', a: 'Dividing by zero or a negative number gives a meaningless result, so the calculator asks for growth above 0%.' },
      { q: 'Which growth rate should I use?', a: 'Commonly a forecast of annual earnings growth over the next three to five years. Different sources give different numbers, so the PEG changes with them.' },
    ],
    sources: [
      { label: 'PEG ratio (Wikipedia)', url: 'https://en.wikipedia.org/wiki/PEG_ratio' },
      { label: 'Lynch, P. (1989). One Up on Wall Street. Simon & Schuster' },
    ],
  },
  related: ['pe-ratio-calculator', 'earnings-yield-calculator', 'eps-calculator', 'margin-of-safety-investing'],
  examples: [
    // 25/20 = 1.25
    { values: { pe: 25, growth: 20 }, expect: { peg: 1.25 }, tolerance: 1e-9 },
    // 15/10 = 1.5
    { values: { pe: 15, growth: 10 }, expect: { peg: 1.5 }, tolerance: 1e-9 },
  ],
});
