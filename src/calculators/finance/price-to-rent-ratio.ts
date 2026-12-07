import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'price-to-rent-ratio',
  title: 'Price-to-Rent Ratio Calculator',
  category: 'finance',
  description: 'Divide a home price by a year of comparable rent to get the price-to-rent ratio and gross rental yield, with the usual rule-of-thumb buy-or-rent bands.',
  keywords: ['price to rent ratio calculator', 'price-to-rent ratio', 'rent vs buy ratio', 'is it better to rent or buy', 'gross rental yield', 'home price to annual rent'],
  updated: '2026-12-07',
  popular: false,
  inputs: [
    { id: 'price', label: 'Home price', type: 'number', prefix: '$', default: 400000, min: 0, step: 5000, info: 'The asking or purchase price of the home you are considering.' },
    { id: 'rent', label: 'Monthly rent for a comparable home', type: 'number', prefix: '$', default: 2000, min: 0, step: 50, info: 'What a similar home in the same area would cost to rent each month.' },
  ],
  outputs: [
    { id: 'ratio', label: 'Price-to-rent ratio', format: 'number', precision: 1, primary: true, info: 'Home price ÷ (monthly rent × 12).' },
    { id: 'yield', label: 'Gross rental yield', format: 'percent', precision: 1, info: 'Annual rent ÷ home price, before any costs.' },
    { id: 'annualRent', label: 'Annual rent', format: 'currency', precision: 0, info: 'Monthly rent × 12.' },
  ],
  compute: (v) => {
    const price = num(v.price);
    const rent = num(v.rent);
    if (price === null || rent === null) return { ratio: null };
    if (price <= 0 || rent <= 0) return { ratio: null, error: 'Enter a home price and a monthly rent that are both above 0.' };
    const annualRent = rent * 12;
    const ratio = price / annualRent;
    const yld = annualRent / price;
    let badge: string;
    let tone: 'good' | 'ok' | 'warn';
    let lean: string;
    if (ratio < 15) {
      badge = 'Leans buy';
      tone = 'good';
      lean = 'Under 15 is where the rule of thumb leans toward buying.';
    } else if (ratio <= 20) {
      badge = 'Depends';
      tone = 'ok';
      lean = 'From 15 to 20 the rule of thumb says it depends on your situation.';
    } else {
      badge = 'Leans rent';
      tone = 'warn';
      lean = 'Above 20 is where the rule of thumb leans toward renting.';
    }
    return {
      ratio,
      yield: yld,
      annualRent,
      badge,
      tone,
      note: `${lean} It is a rule of thumb only: it ignores taxes, maintenance, mortgage rates, and how long you will stay.`,
      chart: {
        type: 'scale',
        title: 'Price-to-rent ratio against the rule-of-thumb bands',
        min: 0,
        max: Math.max(30, Math.ceil(ratio / 5) * 5 + 5),
        value: ratio,
        valueLabel: fmt(ratio, 1),
        bands: [
          { from: 0, to: 15, label: 'Leans buy', tone: 'good' },
          { from: 15, to: 20, label: 'Depends', tone: 'ok' },
          { from: 20, to: Math.max(30, Math.ceil(ratio / 5) * 5 + 5), label: 'Leans rent', tone: 'warn' },
        ],
        format: { format: 'number', precision: 1 },
      },
      steps: [
        `Annual rent = $${fmt(rent, 0)} × 12 = $${fmt(annualRent, 0)}`,
        `Price-to-rent = $${fmt(price, 0)} ÷ $${fmt(annualRent, 0)} = ${fmt(ratio, 1)}`,
        `Gross rental yield = $${fmt(annualRent, 0)} ÷ $${fmt(price, 0)} = ${fmt(yld * 100, 1)}%`,
      ],
    };
  },
  content: {
    formula: ['Price-to-rent ratio = home price ÷ (monthly rent × 12)', 'Gross rental yield = (monthly rent × 12) ÷ home price'],
    body: [
      'The price-to-rent ratio compares what a home costs to buy with what it costs to rent for a year. A higher number means buying is expensive relative to renting in that area.',
      'A common rule of thumb reads the result in three bands. Below 15 leans toward buying, 15 to 20 depends on your situation, and above 20 leans toward renting. These are loose guides, not rules, and different markets and rate environments shift where the line sits.',
      'The ratio is a quick first screen. It leaves out property tax, insurance, maintenance, mortgage interest, closing costs, price growth and how long you plan to stay. For a full comparison that includes those, use the rent vs buy calculator.',
      'Use rent for a genuinely comparable home, with similar size, condition and location. Rent for a smaller or older place will make buying look worse than it is.',
    ],
    sections: [
      { heading: 'Worked example', paragraphs: ['A $400,000 home that would rent for $2,000 a month has annual rent of $24,000. The ratio is 400,000 ÷ 24,000 = 16.7, which falls in the 15 to 20 band, so the rule of thumb says it depends. The gross rental yield is 24,000 ÷ 400,000 = 6.0%.'] },
    ],
    faq: [
      { q: 'How do you calculate the price-to-rent ratio?', a: 'Divide the home price by a year of rent. A $400,000 home that rents for $2,000 a month gives 400,000 ÷ 24,000 = 16.7.' },
      { q: 'What is a good price-to-rent ratio?', a: 'As a rule of thumb, under 15 leans toward buying, 15 to 20 depends on your situation, and above 20 leans toward renting. It is a heuristic and ignores taxes, maintenance and mortgage rates.' },
      { q: 'What is gross rental yield?', a: 'It is annual rent divided by the home price, before any costs. At $2,000 a month on a $400,000 home it is 6.0%, which is also 1 ÷ the ratio.' },
      { q: 'Should I decide to buy or rent from this ratio alone?', a: 'No. It is a quick screen. A full comparison needs your mortgage rate, taxes, upkeep, price growth and how long you will stay, which the rent vs buy calculator covers.' },
    ],
    sources: [
      { label: 'Price-to-rent ratio (Investopedia)', url: 'https://www.investopedia.com/terms/p/price-to-rent-ratio.asp' },
    ],
  },
  related: ['rent-vs-buy', 'gross-rent-multiplier', 'home-affordability', 'cap-rate-calculator', 'price-to-sales-ratio'],
  examples: [
    // 400000 / (2000 x 12) = 400000 / 24000 = 16.6667; yield 24000 / 400000 = 0.06
    { values: { price: 400000, rent: 2000 }, expect: { ratio: 16.666666667, yield: 0.06, annualRent: 24000 }, tolerance: 1e-6 },
    // 300000 / (2500 x 12 = 30000) = 10; yield 0.1
    { values: { price: 300000, rent: 2500 }, expect: { ratio: 10, yield: 0.1, annualRent: 30000 }, tolerance: 1e-9 },
  ],
});
