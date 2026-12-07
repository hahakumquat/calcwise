import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'information-ratio',
  title: 'Information Ratio Calculator',
  category: 'finance',
  description: 'Calculate the information ratio from portfolio return, benchmark return and tracking error, to see active return earned per unit of active risk.',
  keywords: ['information ratio calculator', 'information ratio formula', 'active return per tracking error', 'portfolio vs benchmark', 'risk adjusted return', 'tracking error'],
  updated: '2026-12-07',
  inputs: [
    { id: 'rp', label: 'Portfolio return', type: 'number', default: 12, step: 0.1, suffix: '%', info: 'Annualised return of the portfolio or fund over the period.' },
    { id: 'rb', label: 'Benchmark return', type: 'number', default: 9, step: 0.1, suffix: '%', info: 'Annualised return of the benchmark index over the same period.' },
    { id: 'te', label: 'Tracking error', type: 'number', default: 4, min: 0, step: 0.1, suffix: '%', info: 'Annualised standard deviation of the portfolio return minus the benchmark return.' },
  ],
  outputs: [
    { id: 'ir', label: 'Information ratio', format: 'number', precision: 3, primary: true, info: '(Portfolio return − benchmark return) ÷ tracking error.' },
    { id: 'active', label: 'Active return', format: 'percent', precision: 2, info: 'Portfolio return minus benchmark return.' },
  ],
  compute: (v) => {
    const rp = num(v.rp), rb = num(v.rb), te = num(v.te);
    if (rp === null || rb === null || te === null) return { ir: null };
    if (te <= 0) return { ir: null, error: 'Tracking error must be above 0%.' };
    const active = rp - rb;
    const ir = active / te;
    const xs: number[] = [];
    const ys: number[] = [];
    for (let i = 1; i <= 20; i++) {
      const t = (te * i) / 10;
      xs.push(+t.toFixed(4));
      ys.push(+(active / t).toFixed(6));
    }
    return {
      ir,
      active: active / 100,
      tone: ir >= 0.5 ? 'good' : ir > 0 ? 'ok' : 'bad',
      badge: ir >= 0.5 ? 'Good active skill in this sample' : ir > 0 ? 'Small edge over benchmark' : 'Behind the benchmark',
      note: `An active return of ${fmt(+active.toFixed(4))}% on ${fmt(te)}% tracking error gives an information ratio of ${fmt(+ir.toFixed(3))}. It describes past data, not a forecast.`,
      chart: {
        type: 'line',
        title: 'Information ratio at different tracking errors',
        x: xs,
        xLabel: 'Tracking error (%)',
        yLabel: 'Information ratio',
        yFormat: { format: 'number' },
        series: [{ name: 'Information ratio', values: ys }],
        markers: [{ x: +te.toFixed(4), label: 'You' }],
      },
      steps: [
        `Active return = ${fmt(rp)}% − ${fmt(rb)}% = ${fmt(+active.toFixed(6))}%`,
        `IR = ${fmt(+active.toFixed(6))}% ÷ ${fmt(te)}% = ${fmt(+ir.toFixed(6))}`,
      ],
    };
  },
  content: {
    formula: ['Information ratio = (Rp − Rb) ÷ tracking error'],
    body: [
      'The information ratio measures how much extra return a manager earned over a benchmark for each unit of risk taken relative to that benchmark. It rewards steady outperformance and penalises erratic outperformance.',
      'Enter the portfolio return, the benchmark return and the tracking error, which is the standard deviation of the return difference. Use the same period and the same annualisation for all three.',
      'It is a backward-looking statistic, so it is not a forecast or advice. Short samples make it noisy.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['A fund returns 12% while its benchmark returns 9%, with 4% tracking error. Active return = 12% − 9% = 3%, so IR = 3 ÷ 4 = 0.75. A second fund returning 8% against a 10% benchmark with 5% tracking error has active return −2% and IR = −2 ÷ 5 = −0.4.'],
      },
    ],
    faq: [
      { q: 'What is the information ratio for a 12% return, 9% benchmark and 4% tracking error?', a: '0.75. Active return is 3% and 3% ÷ 4% = 0.75.' },
      { q: 'What does a negative information ratio mean?', a: 'The portfolio returned less than its benchmark. A fund returning 8% against 10% with 5% tracking error scores −0.4.' },
      { q: 'How is it different from the Sharpe ratio?', a: 'Sharpe compares return above the risk-free rate with total volatility. The information ratio compares return above a benchmark with tracking error.' },
      { q: 'What is a good information ratio?', a: 'There is no official cut-off. This page labels 0.5 or more as good, above 0 as a small edge and 0 or below as behind, as a rough guide only.' },
      { q: 'Can tracking error be zero?', a: 'A tracking error of zero would mean the portfolio copies the benchmark exactly and the ratio is undefined, so the calculator asks for a value above 0%.' },
    ],
    sources: [
      { label: 'Grinold, R. C. and Kahn, R. N. (2000). Active Portfolio Management, 2nd ed. McGraw-Hill' },
      { label: 'Information ratio (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Information_ratio' },
    ],
  },
  related: ['sharpe-ratio', 'sortino-ratio', 'treynor-ratio', 'jensens-alpha'],
  examples: [
    // (12 - 9) / 4 = 0.75
    { values: { rp: 12, rb: 9, te: 4 }, expect: { ir: 0.75, active: 0.03 }, tolerance: 1e-9 },
    // (8 - 10) / 5 = -0.4
    { values: { rp: 8, rb: 10, te: 5 }, expect: { ir: -0.4, active: -0.02 }, tolerance: 1e-9 },
  ],
});
