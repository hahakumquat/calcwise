import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'annualized-volatility',
  title: 'Annualized Volatility Calculator',
  category: 'finance',
  description: 'Scale a daily, weekly or monthly standard deviation of returns to annualized volatility with the square-root-of-time rule, using 252 trading days by default.',
  keywords: ['annualized volatility calculator', 'annualize standard deviation', 'daily volatility to annual', 'square root of time rule', 'volatility 252 trading days'],
  updated: '2026-12-07',
  inputs: [
    { id: 'sd', label: 'Periodic standard deviation', type: 'number', default: 1.2, min: 0, step: 0.1, suffix: '%', info: 'Standard deviation of returns over one period, such as one day, as a percentage.' },
    { id: 'days', label: 'Periods per year', type: 'number', default: 252, min: 1, step: 1, info: 'Use 252 for daily returns, 52 for weekly, 12 for monthly.' },
  ],
  outputs: [
    { id: 'vol', label: 'Annualized volatility', format: 'percent', precision: 2, primary: true, info: 'Periodic standard deviation × √(periods per year).' },
    { id: 'factor', label: 'Scaling factor', format: 'number', precision: 4, info: 'Square root of the periods per year.' },
  ],
  compute: (v) => {
    const sd = num(v.sd), n = num(v.days);
    if (sd === null || n === null) return { vol: null };
    if (sd < 0) return { vol: null, error: 'Standard deviation cannot be negative.' };
    if (n < 1) return { vol: null, error: 'Periods per year must be at least 1.' };
    const f = Math.sqrt(n);
    const vol = sd * f;
    const xs: number[] = [];
    const ys: number[] = [];
    const steps = 20;
    for (let i = 1; i <= steps; i++) {
      const p = (n * i) / steps;
      xs.push(+p.toFixed(2));
      ys.push(+(sd * Math.sqrt(p)).toFixed(6));
    }
    return {
      vol: vol / 100,
      factor: f,
      tone: vol >= 30 ? 'bad' : vol >= 15 ? 'warn' : 'good',
      badge: vol >= 30 ? 'Very volatile' : vol >= 15 ? 'Moderately volatile' : 'Lower volatility',
      note: `${fmt(sd)}% per period over ${fmt(n)} periods scales to ${fmt(+vol.toFixed(2))}% a year. The rule assumes returns are independent and identically distributed.`,
      chart: {
        type: 'line',
        title: 'Volatility grows with the square root of time',
        x: xs,
        xLabel: 'Periods',
        yLabel: 'Volatility (%)',
        yFormat: { format: 'number' },
        series: [{ name: 'Volatility', values: ys }],
        markers: [{ x: +n.toFixed(2), label: 'One year' }],
      },
      steps: [
        `√${fmt(n)} = ${fmt(+f.toFixed(6))}`,
        `Annualized volatility = ${fmt(sd)}% × ${fmt(+f.toFixed(6))} = ${fmt(+vol.toFixed(6))}%`,
      ],
    };
  },
  content: {
    formula: ['Annualized volatility = periodic standard deviation × √(periods per year)'],
    body: [
      'Volatility is usually quoted per year so assets can be compared. If you have the standard deviation of daily, weekly or monthly returns, the square-root-of-time rule scales it up to a year.',
      'Enter the standard deviation of your periodic returns and how many such periods fit in a year: 252 trading days, 52 weeks or 12 months.',
      'The rule assumes returns are independent from one period to the next and have the same distribution. Real markets cluster volatility, so treat the result as an estimate, not a forecast.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['A stock has a daily standard deviation of 1.2%. With 252 trading days, √252 = 15.8745, so annualized volatility = 1.2% × 15.8745 = 19.05%. A daily standard deviation of 0.8% gives 0.8% × 15.8745 = 12.70%.'],
      },
    ],
    faq: [
      { q: 'What is the annualized volatility of a 1.2% daily standard deviation?', a: 'About 19.05%. √252 is 15.8745 and 1.2% × 15.8745 = 19.05%.' },
      { q: 'Why 252 days?', a: 'A year has about 252 trading days once weekends and market holidays are removed. Some analysts use 250 or 260.' },
      { q: 'How do I annualize weekly or monthly volatility?', a: 'Change periods per year to 52 for weekly or 12 for monthly returns. The calculator multiplies by √52 or √12.' },
      { q: 'Why the square root and not a straight multiple?', a: 'Variance adds across independent periods, so standard deviation, its square root, grows with the square root of time.' },
      { q: 'Is the result a forecast?', a: 'No. It rescales past variability and assumes independent, identically distributed returns, which real markets only roughly satisfy.' },
    ],
    sources: [
      { label: 'Hull, J. C. Options, Futures, and Other Derivatives, chapter on volatility' },
      { label: 'Volatility (finance) (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Volatility_(finance)' },
    ],
  },
  related: ['standard-deviation', 'sharpe-ratio', 'sortino-ratio', 'calmar-ratio'],
  examples: [
    // 1.2 * sqrt(252) = 19.04940944 %
    { values: { sd: 1.2, days: 252 }, expect: { vol: 0.1904940943966505, factor: 15.874507866387544 }, tolerance: 1e-9 },
    // 0.8 * sqrt(252) = 12.69960629 %
    { values: { sd: 0.8, days: 252 }, expect: { vol: 0.12699606293110037 }, tolerance: 1e-9 },
  ],
});
