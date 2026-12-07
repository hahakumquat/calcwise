import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'calmar-ratio',
  title: 'Calmar Ratio Calculator',
  category: 'finance',
  description: 'Work out the Calmar ratio from start and end values, years held and maximum drawdown, to see annual growth per unit of worst peak-to-trough loss.',
  keywords: ['calmar ratio calculator', 'calmar ratio formula', 'cagr to max drawdown', 'drawdown adjusted return', 'calmar vs sharpe', 'risk adjusted return'],
  updated: '2026-12-07',
  inputs: [
    { id: 'start', label: 'Start value', type: 'number', default: 10000, min: 0, step: 100, info: 'Value of the portfolio or fund at the start of the period.' },
    { id: 'end', label: 'End value', type: 'number', default: 16000, min: 0, step: 100, info: 'Value at the end of the period, including reinvested income.' },
    { id: 'years', label: 'Years', type: 'number', default: 4, min: 0, step: 0.5, suffix: 'years', info: 'Length of the period. Calmar is often measured over 3 years.' },
    { id: 'dd', label: 'Maximum drawdown', type: 'number', default: 25, min: 0, max: 100, step: 0.5, suffix: '%', info: 'The largest peak-to-trough fall in value during the period, as a positive percentage.' },
  ],
  outputs: [
    { id: 'calmar', label: 'Calmar ratio', format: 'number', precision: 3, primary: true, info: 'CAGR ÷ maximum drawdown. Higher means more annual growth for each unit of worst-case loss.' },
    { id: 'cagr', label: 'Annualised return (CAGR)', format: 'percent', precision: 2, info: '(End ÷ Start) raised to 1 ÷ years, minus 1.' },
  ],
  compute: (v) => {
    const s = num(v.start), e = num(v.end), y = num(v.years), dd = num(v.dd);
    if (s === null || e === null || y === null || dd === null) return { calmar: null };
    if (s <= 0 || e <= 0) return { calmar: null, error: 'Start and end values must be above 0.' };
    if (y <= 0) return { calmar: null, error: 'Years must be above 0.' };
    if (dd <= 0 || dd > 100) return { calmar: null, error: 'Maximum drawdown must be above 0% and at most 100%.' };
    const cagr = Math.pow(e / s, 1 / y) - 1;
    const c = cagr / (dd / 100);
    const xs: number[] = [];
    const ys: number[] = [];
    for (let i = 1; i <= 20; i++) {
      const d = (dd * i) / 10;
      if (d > 100) break;
      xs.push(+d.toFixed(4));
      ys.push(+(cagr / (d / 100)).toFixed(6));
    }
    return {
      calmar: c,
      cagr,
      tone: c >= 1 ? 'good' : c >= 0.5 ? 'ok' : c > 0 ? 'warn' : 'bad',
      badge: c >= 1 ? 'Strong in this sample' : c >= 0.5 ? 'Decent in this sample' : c > 0 ? 'Low in this sample' : 'Negative return',
      note: `Annual growth of ${fmt(+(cagr * 100).toFixed(2))}% against a ${fmt(dd)}% worst fall gives ${fmt(+c.toFixed(3))}. It describes past data, not a forecast.`,
      chart: {
        type: 'line',
        title: 'Calmar ratio at different maximum drawdowns',
        x: xs,
        xLabel: 'Maximum drawdown (%)',
        yLabel: 'Calmar ratio',
        yFormat: { format: 'number' },
        series: [{ name: 'Calmar ratio', values: ys }],
        markers: [{ x: +dd.toFixed(4), label: 'You' }],
      },
      steps: [
        `CAGR = (${fmt(e)} ÷ ${fmt(s)})^(1 ÷ ${fmt(y)}) − 1 = ${fmt(+(cagr * 100).toFixed(4))}%`,
        `Calmar = ${fmt(+(cagr * 100).toFixed(4))}% ÷ ${fmt(dd)}% = ${fmt(+c.toFixed(6))}`,
      ],
    };
  },
  content: {
    formula: ['Calmar = CAGR ÷ maximum drawdown', 'CAGR = (End ÷ Start)^(1 ÷ years) − 1'],
    body: [
      'The Calmar ratio compares how fast an investment grew each year with the worst fall it suffered on the way. It answers a simple question: how much annual growth did you earn for the deepest hole you had to sit through?',
      'Enter the start and end values, the number of years and the maximum drawdown, the biggest drop from a peak to a later low. The calculator turns the start and end values into a compound annual growth rate (CAGR) and divides it by the drawdown.',
      'Use it to compare funds over the same period. It rests on a single worst event, so it can swing a lot between periods. It is a backward-looking statistic, not a forecast or advice.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['A portfolio grows from 10,000 to 16,000 in 4 years with a 25% maximum drawdown. CAGR = 1.6^(1/4) − 1 = 12.47%. Calmar = 12.47% ÷ 25% = 0.499. A second portfolio going from 50,000 to 80,000 over 5 years with a 30% drawdown has CAGR 9.86% and Calmar 0.329.'],
      },
    ],
    faq: [
      { q: 'What is the Calmar ratio for 10,000 growing to 16,000 in 4 years with a 25% drawdown?', a: 'About 0.499. CAGR is 12.47% and 12.47% ÷ 25% = 0.499.' },
      { q: 'How is Calmar different from Sharpe and Sortino?', a: 'Sharpe and Sortino use volatility. Calmar uses only the single largest peak-to-trough drawdown, so it is simpler but depends on one event.' },
      { q: 'What happens if the investment lost money?', a: 'CAGR is negative, so the ratio is negative. Selling 16,000 down to 10,000 over 4 years gives a CAGR of about −11.1%.' },
      { q: 'What is a good Calmar ratio?', a: 'There is no official cut-off. This page labels 1 or more strong, 0.5 to 1 decent and under 0.5 low, as a rough guide only.' },
      { q: 'Can maximum drawdown be zero?', a: 'If value never fell the ratio is undefined, so the calculator asks for a drawdown above 0% and at most 100%.' },
    ],
    sources: [
      { label: 'Young, T. W. (1991). Calmar Ratio: A Smoother Tool. Futures magazine' },
      { label: 'Calmar ratio (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Calmar_ratio' },
    ],
  },
  related: ['sortino-ratio', 'sharpe-ratio', 'cagr-calculator', 'treynor-ratio'],
  examples: [
    // CAGR = 1.6^0.25 - 1 = 0.12468265; /0.25 = 0.4987306
    { values: { start: 10000, end: 16000, years: 4, dd: 25 }, expect: { calmar: 0.4987306015227926, cagr: 0.12468265038069815 }, tolerance: 1e-9 },
    // CAGR = 1.6^0.2 - 1 = 0.09856054; /0.30 = 0.3285351
    { values: { start: 50000, end: 80000, years: 5, dd: 30 }, expect: { calmar: 0.3285351443537262, cagr: 0.09856054330611785 }, tolerance: 1e-9 },
  ],
});
