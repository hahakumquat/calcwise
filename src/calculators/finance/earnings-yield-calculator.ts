import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'earnings-yield-calculator',
  title: 'Earnings Yield Calculator',
  category: 'finance',
  description: 'Calculate a stock\'s earnings yield from earnings per share and price, and compare it with a bond yield or another benchmark rate.',
  keywords: ['earnings yield calculator', 'earnings yield formula', 'earnings yield vs bond yield', 'inverse of p/e ratio', 'eps divided by price'],
  updated: '2026-12-07',
  inputs: [
    { id: 'eps', label: 'Earnings per share', type: 'number', default: 5, step: 0.01, prefix: '$', info: 'Trailing or forecast earnings per share.' },
    { id: 'price', label: 'Share price', type: 'number', default: 80, min: 0, step: 0.5, prefix: '$', info: 'Current market price of one share.' },
    { id: 'bench', label: 'Benchmark yield', type: 'number', default: 4.5, step: 0.1, suffix: '%', info: 'A bond or savings yield to compare with, for example a 10-year Treasury yield.' },
  ],
  outputs: [
    { id: 'ey', label: 'Earnings yield', format: 'percent', precision: 2, primary: true, info: 'Earnings per share ÷ price.' },
    { id: 'pe', label: 'Equivalent P/E', format: 'number', precision: 2, info: 'Price ÷ earnings per share, the inverse of the yield.' },
    { id: 'spread', label: 'Spread over benchmark', format: 'percent', precision: 2, info: 'Earnings yield minus the benchmark yield.' },
  ],
  compute: (v) => {
    const eps = num(v.eps), price = num(v.price), bench = num(v.bench);
    if (eps === null || price === null || bench === null) return { ey: null };
    if (price <= 0) return { ey: null, error: 'Share price must be above $0.' };
    const ey = eps / price;
    const spread = ey - bench / 100;
    return {
      ey,
      pe: eps > 0 ? price / eps : null,
      spread,
      tone: spread > 0 ? 'good' : 'ok',
      badge: spread > 0 ? 'Above the benchmark yield' : 'At or below the benchmark yield',
      note: `Earnings of $${fmt(eps)} on a $${fmt(price)} share is an earnings yield of ${fmt(+(ey * 100).toFixed(3))}%. Earnings are not cash paid to you, so this is a valuation yardstick, not income.`,
      chart: {
        type: 'bar',
        title: 'Earnings yield vs benchmark (%)',
        categories: ['Earnings yield', 'Benchmark'],
        series: [{ name: 'Yield', values: [+(ey * 100).toFixed(4), bench] }],
        format: { format: 'number', precision: 2 },
      },
      steps: [
        `Earnings yield = $${fmt(eps)} ÷ $${fmt(price)} = ${fmt(+(ey * 100).toFixed(4))}%`,
        `Spread = ${fmt(+(ey * 100).toFixed(4))}% − ${fmt(bench)}% = ${fmt(+(spread * 100).toFixed(4))}%`,
      ],
    };
  },
  content: {
    formula: ['Earnings yield = EPS ÷ price', 'P/E = 1 ÷ earnings yield'],
    body: [
      'Earnings yield is earnings per share divided by the share price: the P/E ratio turned upside down. Expressing it as a percentage makes it easy to set beside bond yields or savings rates.',
      'Enter earnings per share, the price and a benchmark yield. The spread shows how much more or less the stock earns per dollar than the benchmark pays. Earnings can be reinvested or fall, and bond coupons are contractual, so a positive spread is not a guarantee of anything and this is not advice.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['EPS $5 and a price of $80 give an earnings yield of 5 ÷ 80 = 6.25%, equal to a P/E of 16. Against a 4.5% benchmark the spread is 1.75 points. EPS $3 at $60 gives 5% and a P/E of 20.'],
      },
    ],
    faq: [
      { q: 'What is the earnings yield for EPS $5 and price $80?', a: '6.25%, which is a P/E of 16.' },
      { q: 'How does it relate to the P/E ratio?', a: 'It is the inverse. A P/E of 20 is an earnings yield of 5%, and a P/E of 16 is 6.25%.' },
      { q: 'Is earnings yield the same as dividend yield?', a: 'No. Earnings include profit the company keeps, so earnings yield is usually higher than dividend yield.' },
      { q: 'What if earnings are negative?', a: 'The yield is negative and the equivalent P/E is left blank, since a P/E for a loss is not meaningful.' },
      { q: 'Which benchmark should I use?', a: 'Commonly a government bond yield of similar maturity. Any rate works as a comparison; the choice is yours.' },
    ],
    sources: [
      { label: 'Earnings yield (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Earnings_yield' },
      { label: 'Investor.gov: Price-to-earnings ratio', url: 'https://www.investor.gov/introduction-investing/investing-basics/glossary/price-earnings-ratio' },
    ],
  },
  related: ['pe-ratio-calculator', 'peg-ratio-calculator', 'eps-calculator', 'dividend-calculator'],
  examples: [
    // 5/80 = 0.0625; P/E 16; spread 0.0625-0.045 = 0.0175
    { values: { eps: 5, price: 80, bench: 4.5 }, expect: { ey: 0.0625, pe: 16, spread: 0.0175 }, tolerance: 1e-9 },
    // 3/60 = 0.05; P/E 20; spread 0.05-0.04 = 0.01
    { values: { eps: 3, price: 60, bench: 4 }, expect: { ey: 0.05, pe: 20, spread: 0.01 }, tolerance: 1e-9 },
  ],
});
