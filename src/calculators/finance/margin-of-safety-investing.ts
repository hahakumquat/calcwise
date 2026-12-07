import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'margin-of-safety-investing',
  title: 'Margin of Safety Calculator (Investing)',
  category: 'finance',
  description: 'Work out the margin of safety of a stock from your estimate of its intrinsic value and the current price, and the price that gives the margin you want.',
  keywords: ['margin of safety calculator', 'margin of safety investing', 'intrinsic value discount', 'value investing margin of safety', 'graham margin of safety'],
  updated: '2026-12-07',
  inputs: [
    { id: 'iv', label: 'Intrinsic value per share', type: 'number', default: 100, min: 0, step: 0.5, prefix: '$', info: 'Your own estimate of what one share is worth.' },
    { id: 'price', label: 'Current price', type: 'number', default: 70, min: 0, step: 0.5, prefix: '$', info: 'Market price of one share.' },
    { id: 'target', label: 'Margin you want', type: 'number', default: 30, min: 0, max: 99, step: 1, suffix: '%', info: 'The discount to intrinsic value you require before buying.' },
  ],
  outputs: [
    { id: 'mos', label: 'Margin of safety', format: 'percent', precision: 1, primary: true, info: '(Intrinsic value − price) ÷ intrinsic value.' },
    { id: 'buy', label: 'Price for your target margin', format: 'currency', precision: 2, info: 'Intrinsic value × (1 − target margin).' },
  ],
  compute: (v) => {
    const iv = num(v.iv), price = num(v.price), target = num(v.target);
    if (iv === null || price === null || target === null) return { mos: null };
    if (iv <= 0) return { mos: null, error: 'Intrinsic value must be above $0.' };
    if (price < 0) return { mos: null, error: 'Price cannot be negative.' };
    if (target < 0 || target >= 100) return { mos: null, error: 'Target margin must be from 0% to under 100%.' };
    const mos = (iv - price) / iv;
    const buy = iv * (1 - target / 100);
    return {
      mos,
      buy,
      tone: mos >= target / 100 ? 'good' : mos > 0 ? 'ok' : 'bad',
      badge: mos >= target / 100 ? 'Meets your target margin' : mos > 0 ? 'Below your target margin' : 'Priced above your estimate',
      note: `At $${fmt(price)} against an estimated value of $${fmt(iv)}, the margin of safety is ${fmt(+(mos * 100).toFixed(2))}%. The result is only as good as the value estimate.`,
      chart: {
        type: 'bar',
        title: 'Estimated value, your target price and the market price ($)',
        categories: ['Intrinsic value', 'Target price', 'Current price'],
        series: [{ name: 'Per share', values: [iv, buy, price] }],
        format: { format: 'currency', precision: 2 },
      },
      steps: [
        `Margin of safety = ($${fmt(iv)} − $${fmt(price)}) ÷ $${fmt(iv)} = ${fmt(+(mos * 100).toFixed(4))}%`,
        `Price for a ${fmt(target)}% margin = $${fmt(iv)} × (1 − ${fmt(target)}%) = $${fmt(+buy.toFixed(4))}`,
      ],
    };
  },
  content: {
    formula: ['Margin of safety = (intrinsic value − price) ÷ intrinsic value', 'Target price = intrinsic value × (1 − target margin)'],
    body: [
      'Margin of safety is the value-investing idea of buying only when the price is well below your estimate of what a business is worth, so that errors in the estimate do not turn into losses. It was popularised by Benjamin Graham.',
      'Enter your intrinsic value estimate, the current price and the discount you demand. The margin is expressed as a share of intrinsic value, and a negative margin means the stock trades above your estimate.',
      'The calculator does not estimate intrinsic value for you, and it is not advice. A precise margin built on a shaky estimate is still shaky.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['Intrinsic value $100 and price $70 give a margin of safety of (100 − 70) ÷ 100 = 30%. For a 30% target the buy price is 100 × 0.70 = $70. If the price is $60 against a value of $50, the margin is −20%.'],
      },
    ],
    faq: [
      { q: 'What is the margin of safety at a $70 price and $100 intrinsic value?', a: '30%, from (100 − 70) ÷ 100.' },
      { q: 'What price gives a 30% margin on $100 of value?', a: '$70, which is $100 × (1 − 0.30).' },
      { q: 'Can the margin be negative?', a: 'Yes. A $60 price against $50 of value gives −20%, meaning it trades above your estimate.' },
      { q: 'Is the margin measured against price or value?', a: 'Against intrinsic value here, the usual convention. Measured against price, $70 versus $100 would be 42.9% upside instead.' },
      { q: 'How do I get intrinsic value?', a: 'From your own analysis, such as discounted cash flow. This page takes it as an input and does not produce one.' },
    ],
    sources: [
      { label: 'Margin of safety (financial) (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Margin_of_safety_(financial)' },
      { label: 'Graham, B. (1949). The Intelligent Investor. Harper' },
    ],
  },
  related: ['gordon-growth-model', 'pe-ratio-calculator', 'price-to-book-ratio-calculator', 'peg-ratio-calculator'],
  examples: [
    // (100-70)/100 = 0.3; 100*(1-0.3) = 70
    { values: { iv: 100, price: 70, target: 30 }, expect: { mos: 0.3, buy: 70 }, tolerance: 1e-9 },
    // (50-60)/50 = -0.2; 50*(1-0.2) = 40
    { values: { iv: 50, price: 60, target: 20 }, expect: { mos: -0.2, buy: 40 }, tolerance: 1e-9 },
  ],
});
