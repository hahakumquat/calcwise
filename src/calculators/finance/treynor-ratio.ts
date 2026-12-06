import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'treynor-ratio',
  title: 'Treynor Ratio Calculator',
  category: 'finance',
  description: 'Calculate the Treynor ratio: excess return over the risk-free rate per unit of market risk (beta). Compare portfolios on risk-adjusted return.',
  keywords: ['treynor ratio calculator', 'treynor ratio formula', 'risk adjusted return', 'excess return per beta', 'portfolio performance measure', 'treynor vs sharpe'],
  updated: '2026-12-06',
  inputs: [
    { id: 'rp', label: 'Portfolio return', type: 'number', suffix: '%', default: 12, step: 0.1, info: 'Average annual return of the portfolio, in percent.' },
    { id: 'rf', label: 'Risk-free rate', type: 'number', suffix: '%', default: 3, step: 0.1, info: 'Return on a risk-free asset such as a short-term government bill, in percent.' },
    { id: 'beta', label: 'Portfolio beta', type: 'number', default: 1.5, step: 0.05, info: 'How much the portfolio moves with the market. 1 moves with the market; above 1 moves more.' },
  ],
  outputs: [
    { id: 'treynor', label: 'Treynor ratio', suffix: 'pts per beta', precision: 2, primary: true, info: '(portfolio return − risk-free rate) ÷ beta. Higher is better.' },
    { id: 'excess', label: 'Excess return', suffix: '%', precision: 2, info: 'Portfolio return minus the risk-free rate.' },
  ],
  compute: (v) => {
    const rp = num(v.rp), rf = num(v.rf), b = num(v.beta);
    if (rp === null || rf === null || b === null) return { treynor: null };
    if (b === 0) return { treynor: null, error: 'Beta cannot be 0, since the ratio divides by it.' };
    const ex = rp - rf;
    const t = ex / b;
    return {
      treynor: t,
      excess: ex,
      note: b < 0 ? 'A negative beta flips the meaning of the ratio, so compare it with care. Not investment advice.' : 'Past returns do not predict future returns. Not investment advice.',
      chart: {
        type: 'bar',
        title: 'Return breakdown (%)',
        categories: ['Portfolio return', 'Risk-free rate', 'Excess return'],
        series: [{ name: '%', values: [rp, rf, ex] }],
        format: { format: 'number' },
      },
      steps: [`Excess = ${rp} − ${rf} = ${ex.toFixed(2)}`, `Treynor = ${ex.toFixed(2)} ÷ ${b} = ${t.toFixed(2)}`],
    };
  },
  content: {
    formula: ['Treynor ratio = (Rp − Rf) ÷ β'],
    body: [
      'The Treynor ratio measures how much return a portfolio earned above the risk-free rate for each unit of market risk it took, where market risk is beta. It lets you compare portfolios with different betas.',
      'Enter the portfolio return, the risk-free rate and the beta. The result is in percentage points of excess return per unit of beta, and a higher number means a better reward for the market risk taken.',
      'It only counts market (systematic) risk, so it suits well-diversified portfolios. The Sharpe ratio uses total volatility instead. This is not investment advice.',
    ],
    sections: [
      { heading: 'Worked example', paragraphs: ['A portfolio returned 12% with a risk-free rate of 3% and a beta of 1.5. Excess return is 9 points, so the Treynor ratio is 9 ÷ 1.5 = 6.0.'] },
    ],
    faq: [
      { q: 'What is the Treynor ratio formula?', a: '(Portfolio return − risk-free rate) ÷ beta.' },
      { q: 'What does a Treynor ratio of 6 mean?', a: 'The portfolio earned 6 percentage points of excess return for each unit of beta.' },
      { q: 'How is it different from the Sharpe ratio?', a: 'Treynor divides by beta (market risk only); Sharpe divides by standard deviation (total risk).' },
      { q: 'Is this investment advice?', a: 'No. It is a performance measure based on past data.' },
    ],
    sources: [
      { label: 'Treynor, J. L. (1965). How to rate management of investment funds. Harvard Business Review 43(1):63-75' },
    ],
  },
  related: ['sharpe-ratio', 'capm-calculator', 'portfolio-blended-return'],
  examples: [
    { values: { rp: 12, rf: 3, beta: 1.5 }, expect: { treynor: 6, excess: 9 }, tolerance: 1e-9 },
    // (14 − 3) / 0.8 = 13.75
    { values: { rp: 14, rf: 3, beta: 0.8 }, expect: { treynor: 13.75, excess: 11 }, tolerance: 1e-9 },
  ],
});
