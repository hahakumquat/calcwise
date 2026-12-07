import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'jensens-alpha',
  title: "Jensen's Alpha Calculator",
  category: 'finance',
  description: "Calculate Jensen's alpha: the return a portfolio earned above (or below) what CAPM predicted for its beta, plus the expected return and market risk premium.",
  keywords: ["jensen's alpha calculator", 'jensen alpha formula', 'portfolio alpha', 'excess return over capm', 'risk adjusted alpha', 'alpha vs beta'],
  updated: '2026-12-07',
  inputs: [
    { id: 'rp', label: 'Portfolio return', type: 'number', suffix: '%', default: 12, step: 0.1, info: 'Average return of the portfolio over the period, in percent. Negative returns are allowed.' },
    { id: 'rf', label: 'Risk-free rate', type: 'number', suffix: '%', default: 3, step: 0.1, info: 'Return on a risk-free asset such as a short-term government bill over the same period, in percent.' },
    { id: 'beta', label: 'Portfolio beta', type: 'number', default: 1.2, step: 0.05, info: 'How much the portfolio moves with the market. 1 moves with the market; above 1 moves more. Negative values are allowed.' },
    { id: 'rm', label: 'Market return', type: 'number', suffix: '%', default: 9, step: 0.1, info: 'Return of the benchmark market index over the same period, in percent.' },
  ],
  outputs: [
    { id: 'alpha', label: "Jensen's alpha", suffix: 'pts', precision: 2, primary: true, info: 'Portfolio return minus the CAPM expected return, in percentage points. Positive means it beat what its beta predicted.' },
    { id: 'expected', label: 'CAPM expected return', suffix: '%', precision: 2, info: 'Risk-free rate + beta × (market return − risk-free rate).' },
    { id: 'premium', label: 'Market risk premium', suffix: '%', precision: 2, info: 'Market return minus the risk-free rate.' },
  ],
  compute: (v) => {
    const rp = num(v.rp), rf = num(v.rf), b = num(v.beta), rm = num(v.rm);
    if (rp === null || rf === null || b === null || rm === null) return { alpha: null };
    const premium = rm - rf;
    const expected = rf + b * premium;
    const alpha = rp - expected;
    const rounded = Math.round(alpha * 100) / 100;
    return {
      alpha,
      expected,
      premium,
      tone: rounded > 0 ? 'good' : rounded === 0 ? 'ok' : 'warn',
      badge: rounded > 0 ? 'Above CAPM expectation' : rounded === 0 ? 'In line with CAPM' : 'Below CAPM expectation',
      note: 'A single-period measure of past performance. It is not a promise of future returns and not investment advice.',
      chart: {
        type: 'bar',
        title: 'Actual vs CAPM expected return (%)',
        categories: ['Portfolio return', 'CAPM expected', 'Alpha'],
        series: [{ name: '%', values: [rp, expected, alpha] }],
        format: { format: 'number' },
      },
      steps: [
        `Market risk premium = ${rm} − ${rf} = ${premium.toFixed(2)}`,
        `Expected return = ${rf} + ${b} × ${premium.toFixed(2)} = ${expected.toFixed(2)}`,
        `Alpha = ${rp} − ${expected.toFixed(2)} = ${alpha.toFixed(2)}`,
      ],
    };
  },
  content: {
    formula: ['Expected return = Rf + β × (Rm − Rf)', "Jensen's alpha = Rp − Expected return"],
    body: [
      "Jensen's alpha tells you whether a portfolio earned more or less than the Capital Asset Pricing Model (CAPM) said it should, given how much market risk (beta) it carried. A positive alpha means the return beat that benchmark; a negative alpha means it fell short.",
      'Enter the portfolio return, the risk-free rate, the portfolio beta and the market return, all for the same period. The calculator works out the CAPM expected return, then subtracts it from the actual return. The result is in percentage points.',
      'Treat it as a backtest measure for one period, not a forecast. Alpha depends on the benchmark and the beta estimate you pick, and a good year can be luck. This is not investment advice.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['A portfolio returned 12% with a risk-free rate of 3%, a beta of 1.2 and a market return of 9%. The market risk premium is 6 points, so the expected return is 3 + 1.2 × 6 = 10.2%. Alpha is 12 − 10.2 = 1.8 percentage points.'],
      },
    ],
    faq: [
      { q: "What is the Jensen's alpha formula?", a: 'Alpha = portfolio return − [risk-free rate + beta × (market return − risk-free rate)].' },
      { q: 'What alpha do I get with a 12% return, 3% risk-free rate, beta of 1.2 and a 9% market return?', a: 'The expected return is 10.2%, so alpha is 1.80 percentage points.' },
      { q: 'What does a negative alpha mean?', a: 'The portfolio returned less than CAPM predicted for its beta. For a 6% return, 2% risk-free rate, beta 0.8 and 8% market return, expected is 6.8% and alpha is −0.80.' },
      { q: 'Can beta be negative?', a: 'Yes. A negative beta means the portfolio tends to move against the market, and the formula still works.' },
      { q: 'Is this investment advice?', a: 'No. It is a measure of past performance over one period.' },
    ],
    sources: [
      { label: 'Jensen, M. C. (1968). The performance of mutual funds in the period 1945-1964. Journal of Finance 23(2):389-416' },
      { label: "Jensen's alpha (Wikipedia)", url: 'https://en.wikipedia.org/wiki/Jensen%27s_alpha' },
    ],
  },
  related: ['capm-calculator', 'sharpe-ratio', 'treynor-ratio', 'portfolio-blended-return'],
  examples: [
    // expected = 3 + 1.2 * (9 - 3) = 10.2; alpha = 12 - 10.2 = 1.8
    { values: { rp: 12, rf: 3, beta: 1.2, rm: 9 }, expect: { alpha: 1.8, expected: 10.2, premium: 6 }, tolerance: 1e-9 },
    // expected = 2 + 0.8 * 6 = 6.8; alpha = 6 - 6.8 = -0.8
    { values: { rp: 6, rf: 2, beta: 0.8, rm: 8 }, expect: { alpha: -0.8, expected: 6.8, premium: 6 }, tolerance: 1e-9 },
  ],
});
