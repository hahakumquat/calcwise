import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'altman-z-score',
  title: 'Altman Z-Score Calculator',
  category: 'finance',
  description: 'Calculate the original Altman Z-score for public manufacturers from working capital, retained earnings, EBIT, equity value, sales and assets. Shows the zone.',
  keywords: ['altman z-score calculator', 'altman z score formula', 'bankruptcy prediction score', 'z score distress zone', 'financial distress calculator', 'altman 1968'],
  updated: '2026-12-06',
  inputs: [
    { id: 'wc', label: 'Working capital', type: 'number', prefix: '$', default: 100, step: 10, info: 'Current assets minus current liabilities. It can be negative. Use any consistent unit, such as millions.' },
    { id: 're', label: 'Retained earnings', type: 'number', prefix: '$', default: 200, step: 10, info: 'Cumulative profit kept in the business, from the balance sheet.' },
    { id: 'ebit', label: 'EBIT', type: 'number', prefix: '$', default: 150, step: 10, info: 'Earnings before interest and taxes for the year.' },
    { id: 'mve', label: 'Market value of equity', type: 'number', prefix: '$', default: 500, min: 0, step: 10, info: 'Share price times shares outstanding.' },
    { id: 'sales', label: 'Sales', type: 'number', prefix: '$', default: 1000, min: 0, step: 10, info: 'Total annual revenue.' },
    { id: 'ta', label: 'Total assets', type: 'number', prefix: '$', default: 1000, min: 0, step: 10, info: 'Total assets from the balance sheet.' },
    { id: 'tl', label: 'Total liabilities', type: 'number', prefix: '$', default: 400, min: 0, step: 10, info: 'Total liabilities from the balance sheet.' },
  ],
  outputs: [
    { id: 'z', label: 'Altman Z-score', precision: 3, primary: true, info: 'The weighted sum of five ratios. Higher is healthier.' },
    { id: 'zone', label: 'Zone', format: 'text', info: 'Above 2.99 is the safe zone, 1.81 to 2.99 the grey zone, below 1.81 the distress zone.' },
  ],
  compute: (v) => {
    const wc = num(v.wc), re = num(v.re), ebit = num(v.ebit), mve = num(v.mve), s = num(v.sales), ta = num(v.ta), tl = num(v.tl);
    if ([wc, re, ebit, mve, s, ta, tl].some((x) => x === null)) return { z: null };
    if ((ta as number) <= 0 || (tl as number) <= 0) return { z: null, error: 'Total assets and total liabilities must be above 0.' };
    const A = 1.2 * ((wc as number) / (ta as number));
    const B = 1.4 * ((re as number) / (ta as number));
    const C = 3.3 * ((ebit as number) / (ta as number));
    const D = 0.6 * ((mve as number) / (tl as number));
    const E = 1.0 * ((s as number) / (ta as number));
    const z = A + B + C + D + E;
    const zone = z > 2.99 ? 'Safe zone' : z >= 1.81 ? 'Grey zone' : 'Distress zone';
    return {
      z,
      zone,
      tone: z > 2.99 ? 'good' : z >= 1.81 ? 'ok' : 'warn',
      badge: zone,
      note: 'This is the original 1968 model for public manufacturing companies. It is a screening tool, not a prediction, and not investment advice.',
      chart: {
        type: 'bar',
        title: 'Contribution to the Z-score',
        categories: ['Working capital', 'Retained earnings', 'EBIT', 'Equity ÷ liabilities', 'Sales'],
        series: [{ name: 'Points', values: [A, B, C, D, E] }],
        format: { format: 'number' },
      },
      steps: [
        `1.2 × WC/TA = ${A.toFixed(3)}; 1.4 × RE/TA = ${B.toFixed(3)}; 3.3 × EBIT/TA = ${C.toFixed(3)}`,
        `0.6 × MVE/TL = ${D.toFixed(3)}; 1.0 × Sales/TA = ${E.toFixed(3)}`,
        `Z = ${z.toFixed(3)}`,
      ],
    };
  },
  content: {
    formula: ['Z = 1.2·(WC/TA) + 1.4·(RE/TA) + 3.3·(EBIT/TA) + 0.6·(MVE/TL) + 1.0·(Sales/TA)', 'Zones: above 2.99 safe, 1.81 to 2.99 grey, below 1.81 distress'],
    body: [
      'The Altman Z-score combines five financial ratios into one number that has historically separated companies that later went bankrupt from those that did not. It was published by Edward Altman in 1968 using public manufacturing firms.',
      'Enter the figures from the balance sheet and income statement in any consistent unit. The calculator weights each ratio, adds them and places the company in the safe, grey or distress zone.',
      'The model suits public manufacturers. Other kinds of firms need adapted versions, and the score is a screening aid, not a forecast or investment advice.',
    ],
    sections: [
      { heading: 'Worked example', paragraphs: ['Working capital 100, retained earnings 200, EBIT 150, equity value 500, sales 1,000, assets 1,000 and liabilities 400. Z = 1.2 × 0.10 + 1.4 × 0.20 + 3.3 × 0.15 + 0.6 × 1.25 + 1.0 × 1.0 = 0.12 + 0.28 + 0.495 + 0.75 + 1.0 = 2.645, in the grey zone.'] },
    ],
    faq: [
      { q: 'What is the Altman Z-score formula?', a: 'Z = 1.2·WC/TA + 1.4·RE/TA + 3.3·EBIT/TA + 0.6·MVE/TL + 1.0·Sales/TA for public manufacturers.' },
      { q: 'What is a good Altman Z-score?', a: 'Above 2.99 is the safe zone, 1.81 to 2.99 is the grey zone, and below 1.81 signals distress.' },
      { q: 'Does it work for every company?', a: 'No. The original model was built for public manufacturers. Services, private firms and banks need other versions.' },
      { q: 'Is this investment advice?', a: 'No. It is a screening ratio and cannot predict what will happen to a company.' },
    ],
    sources: [
      { label: 'Altman, E. I. (1968). Financial ratios, discriminant analysis and the prediction of corporate bankruptcy. Journal of Finance 23(4):589-609' },
    ],
  },
  related: ['working-capital-calculator', 'debt-to-equity-ratio', 'roa-calculator', 'current-ratio-calculator'],
  examples: [
    // 0.12 + 0.28 + 0.495 + 0.75 + 1.0 = 2.645
    { values: { wc: 100, re: 200, ebit: 150, mve: 500, sales: 1000, ta: 1000, tl: 400 }, expect: { z: 2.645, zone: 'Grey zone' }, tolerance: 1e-9 },
    // 0.18 + 0.14 + 0.165 + 0.9 + 0.8 = 2.185
    { values: { wc: 150, re: 100, ebit: 50, mve: 300, sales: 800, ta: 1000, tl: 200 }, expect: { z: 2.185, zone: 'Grey zone' }, tolerance: 1e-9 },
    // 1.2×0.4 + 1.4×0.5 + 3.3×0.2 + 0.6×5 + 1.5 = 0.48 + 0.7 + 0.66 + 3 + 1.5 = 6.34
    { values: { wc: 40, re: 50, ebit: 20, mve: 500, sales: 150, ta: 100, tl: 100 }, expect: { z: 6.34, zone: 'Safe zone' }, tolerance: 1e-9 },
    // 1.2×(-0.1) + 1.4×(-0.2) + 3.3×(-0.05) + 0.6×0.25 + 0.6 = -0.12 - 0.28 - 0.165 + 0.15 + 0.6 = 0.185
    { values: { wc: -10, re: -20, ebit: -5, mve: 100, sales: 60, ta: 100, tl: 400 }, expect: { z: 0.185, zone: 'Distress zone' }, tolerance: 1e-9 },
  ],
});
