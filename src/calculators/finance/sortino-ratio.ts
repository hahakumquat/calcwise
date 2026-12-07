import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'sortino-ratio',
  title: 'Sortino Ratio Calculator',
  category: 'finance',
  description: 'Work out the Sortino ratio from a portfolio return, a target return and downside deviation, to see return per unit of downside risk only.',
  keywords: ['sortino ratio calculator', 'sortino ratio formula', 'downside deviation ratio', 'risk adjusted return', 'sortino vs sharpe', 'minimum acceptable return'],
  updated: '2026-12-07',
  inputs: [
    { id: 'ret', label: 'Portfolio return', type: 'number', default: 12, step: 0.1, suffix: '%', info: 'Average annual return of the portfolio or fund over the period you are testing.' },
    { id: 'target', label: 'Target return (MAR)', type: 'number', default: 3, step: 0.1, suffix: '%', info: 'The minimum acceptable return. Many people use the risk-free rate or 0.' },
    { id: 'dd', label: 'Downside deviation', type: 'number', default: 6, min: 0, step: 0.1, suffix: '%', info: 'Standard deviation of returns that fell below the target only, same period as the return. Gains above the target are ignored.' },
  ],
  outputs: [
    { id: 'sortino', label: 'Sortino ratio', format: 'number', precision: 3, primary: true, info: '(Return − target) ÷ downside deviation. Higher means more excess return for each unit of downside risk.' },
    { id: 'excess', label: 'Excess return over target', suffix: 'percentage points', format: 'number', precision: 2, info: 'Portfolio return minus the target return.' },
  ],
  compute: (v) => {
    const r = num(v.ret), t = num(v.target), dd = num(v.dd);
    if (r === null || t === null || dd === null) return { sortino: null };
    if (dd <= 0) return { sortino: null, error: 'Downside deviation must be above 0.' };
    const ex = r - t;
    const s = ex / dd;
    const xs: number[] = [];
    const ys: number[] = [];
    for (let i = 1; i <= 20; i++) {
      const d = (dd * i) / 10;
      xs.push(+d.toFixed(4));
      ys.push(+(ex / d).toFixed(6));
    }
    return {
      sortino: s,
      excess: ex,
      tone: s >= 2 ? 'good' : s >= 1 ? 'ok' : s > 0 ? 'warn' : 'bad',
      badge: s >= 2 ? 'Strong in this sample' : s >= 1 ? 'Decent in this sample' : s > 0 ? 'Low in this sample' : 'Below target',
      note: `A ratio of ${fmt(+s.toFixed(3))} means ${fmt(+s.toFixed(3))} points of excess return per point of downside deviation. It describes past data, not a forecast.`,
      chart: {
        type: 'line',
        title: 'Sortino ratio at different downside deviations',
        x: xs,
        xLabel: 'Downside deviation (%)',
        yLabel: 'Sortino ratio',
        yFormat: { format: 'number' },
        series: [{ name: 'Sortino ratio', values: ys }],
        markers: [{ x: +dd.toFixed(4), label: 'You' }],
      },
      steps: [
        `Excess return = ${fmt(r)} − ${fmt(t)} = ${fmt(+ex.toFixed(6))} points`,
        `Sortino = ${fmt(+ex.toFixed(6))} ÷ ${fmt(dd)} = ${fmt(+s.toFixed(6))}`,
      ],
    };
  },
  content: {
    formula: ['Sortino = (Rp − T) ÷ DD', 'Rp = portfolio return, T = target (minimum acceptable) return, DD = downside deviation'],
    body: [
      'The Sortino ratio is a cousin of the Sharpe ratio. Sharpe divides excess return by all volatility, so a big jump upward counts as risk. Sortino divides by downside deviation only, which measures how far returns fall below your target, so it penalises losses and not welcome surprises.',
      'You pick the target, called the minimum acceptable return. It can be the risk-free rate, zero, or the return you need to meet a goal. Downside deviation is the standard deviation of the shortfalls below that target, taken over the same period as the return. Your fund provider or spreadsheet can supply it.',
      'Use the ratio to compare two investments over the same period and with the same target. It is a backward-looking statistic from a sample of returns, it can be noisy over short periods, and it is not a forecast or advice.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['A fund returns 12% against a 3% target with a downside deviation of 6%. Excess return is 12 − 3 = 9 points, so Sortino = 9 ÷ 6 = 1.5. Another fund with 7% return, the same 2% target and 4% downside deviation scores (7 − 2) ÷ 4 = 1.25.'],
      },
    ],
    faq: [
      { q: 'What is the Sortino ratio for a 12% return, 3% target and 6% downside deviation?', a: '1.5. Excess return is 9 points and 9 ÷ 6 = 1.5.' },
      { q: 'How is Sortino different from Sharpe?', a: 'Sharpe divides excess return by total standard deviation. Sortino divides by downside deviation, which counts only returns below the target.' },
      { q: 'What happens if the return is below the target?', a: 'The ratio turns negative. With a 2% return, 3% target and 6% downside deviation it is −1 ÷ 6 = −0.167.' },
      { q: 'What is a good Sortino ratio?', a: 'There is no official cut-off. This page labels 2 or more strong, 1 to 2 decent and under 1 low, as a rough guide only.' },
      { q: 'Can downside deviation be zero?', a: 'If no return ever fell below the target the ratio is undefined, so the calculator asks for a value above 0.' },
    ],
    sources: [
      { label: 'Sortino, F. A., & Price, L. N. (1994). Performance measurement in a downside risk framework. Journal of Investing 3(3):59-64' },
      { label: 'Sortino ratio (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Sortino_ratio' },
    ],
  },
  related: ['sharpe-ratio', 'treynor-ratio', 'jensens-alpha', 'capm-calculator'],
  examples: [
    // (12 - 3) / 6 = 1.5
    { values: { ret: 12, target: 3, dd: 6 }, expect: { sortino: 1.5, excess: 9 }, tolerance: 1e-9 },
    // (7 - 2) / 4 = 1.25
    { values: { ret: 7, target: 2, dd: 4 }, expect: { sortino: 1.25, excess: 5 }, tolerance: 1e-9 },
    // (2 - 3) / 6 = -0.1666667
    { values: { ret: 2, target: 3, dd: 6 }, expect: { sortino: -0.1666666667 }, tolerance: 1e-9 },
  ],
});
