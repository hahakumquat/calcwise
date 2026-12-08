import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'real-interest-rate',
  title: 'Real Interest Rate Calculator (Fisher Equation)',
  category: 'finance',
  description: 'Find your real interest rate after inflation with the exact Fisher equation. Enter the nominal rate and inflation; see real return and lost buying power.',
  keywords: ['real interest rate calculator', 'fisher equation calculator', 'inflation adjusted return calculator', 'real rate of return'],
  updated: '2026-12-08',
  inputs: [
    { id: 'nominal', label: 'Nominal interest rate', type: 'number', suffix: '%', default: 5, min: -50, max: 1000, step: 0.1, info: 'The rate quoted by the bank or the return on the investment, before inflation.' },
    { id: 'inflation', label: 'Inflation rate', type: 'number', suffix: '%', default: 3, min: -50, max: 1000, step: 0.1, info: 'Yearly rise in prices over the same period.' },
    { id: 'amount', label: 'Starting amount', type: 'number', prefix: '$', default: 10000, min: 0, max: 1e12, step: 100, info: 'Used to show the change in buying power after one year.' },
  ],
  outputs: [
    { id: 'real', label: 'Real interest rate', format: 'percent', precision: 2, primary: true, info: '(1 + nominal) ÷ (1 + inflation) − 1.' },
    { id: 'approx', label: 'Rough shortcut (nominal − inflation)', format: 'percent', precision: 2, info: 'Close for small rates, off by a little for large ones.' },
    { id: 'power', label: 'Buying power after 1 year (today’s dollars)', format: 'currency', precision: 0, info: 'Starting amount × (1 + real rate).' },
  ],
  compute: (x) => {
    const n = num(x.nominal), i = num(x.inflation), a = num(x.amount);
    if (n === null || i === null || a === null) return { real: null };
    if (i <= -100 || n <= -100 || a < 0) return { real: null, error: 'Rates must be above −100% and the amount cannot be negative.' };
    const real = (1 + n / 100) / (1 + i / 100) - 1;
    const years = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    return {
      real,
      approx: (n - i) / 100,
      power: a * (1 + real),
      chart: { type: 'line', title: 'Buying power over 10 years (today’s dollars)', x: years, xLabel: 'Years', yFormat: { format: 'currency' }, series: [{ name: 'Buying power', values: years.map((t) => a * Math.pow(1 + real, t)) }] },
      steps: [`1 + real = ${(1 + n / 100).toFixed(4)} ÷ ${(1 + i / 100).toFixed(4)} = ${(1 + real).toFixed(5)}`, `Real rate = ${(real * 100).toFixed(3)}%`],
    };
  },
  content: {
    formula: ['real = (1 + nominal) ÷ (1 + inflation) − 1', 'Shortcut: real ≈ nominal − inflation'],
    body: [
      'The nominal rate tells you how many more dollars you will have. The real rate tells you how much more you can actually buy with them. Inflation eats the difference.',
      'This page uses the exact Fisher equation, so it stays correct when rates are high. A negative real rate means your money buys less next year even though the balance grew.',
    ],
    sections: [{ heading: 'Worked example', paragraphs: ['A savings account pays 5% while prices rise 3%. Real rate = 1.05 ÷ 1.03 − 1 = 1.94%, slightly under the 2% shortcut. $10,000 grows to $10,500, which buys what $10,194 bought a year ago.'] }],
    faq: [
      { q: 'What is the Fisher equation?', a: '(1 + nominal) = (1 + real) × (1 + inflation). Solving for the real rate gives (1 + nominal) ÷ (1 + inflation) − 1.' },
      { q: 'Why not just subtract inflation?', a: 'Subtracting is a good shortcut at low rates. The exact formula divides, so a 5% rate with 3% inflation is 1.94%, not 2%.' },
      { q: 'Can the real rate be negative?', a: 'Yes. A 4% rate with 6% inflation gives −1.89%: the balance grows but buying power shrinks.' },
      { q: 'Does this include taxes?', a: 'No. Taxes on interest lower the real return further; use the after-tax nominal rate if you want to include them.' },
    ],
    sources: [{ label: 'Irving Fisher, The Theory of Interest (1930)' }, { label: 'Investopedia: Real interest rate' }],
  },
  related: ['inflation', 'apy-calculator', 'personal-inflation-rate', 'compound-interest'],
  examples: [
    // 1.05/1.03-1 = 0.0194175; 10000*1.0194175 = 10194.17
    { values: { nominal: 5, inflation: 3, amount: 10000 }, expect: { real: 0.019417, approx: 0.02, power: 10194.17 }, tolerance: 0.0001 },
    // 1.04/1.06-1 = -0.0188679
    { values: { nominal: 4, inflation: 6, amount: 1000 }, expect: { real: -0.018868, power: 981.13 }, tolerance: 0.001 },
  ],
});
