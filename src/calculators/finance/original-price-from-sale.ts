import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money, moneyDonut, pct } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'original-price-from-sale',
  title: 'Original Price from Sale Price Calculator',
  category: 'finance',
  description: 'Work backwards from a sale price and the percent off to find the original price and how much you saved, including two stacked discounts.',
  keywords: ['original price from sale price', 'reverse discount', 'what was the original price', 'price before discount', 'reverse percentage', 'sale price calculator'],
  inputs: [
    { id: 'sale', label: 'Sale price', type: 'number', prefix: '$', default: 60, min: 0, info: 'The price you pay after the discount, before tax.' },
    { id: 'discount', label: 'Discount', type: 'number', suffix: '% off', default: 25, min: 0, max: 99.99, step: 1, info: 'The percentage off, e.g. 25 for "25% off".' },
    { id: 'extra', label: 'Second discount (taken after)', type: 'number', suffix: '% off', min: 0, max: 99.99, step: 1, optional: true, placeholder: '0', help: 'e.g. "extra 20% off sale prices". Leave blank if there is only one.', info: 'A second percentage taken off the already-reduced price. Leave blank for a single discount.' },
  ],
  outputs: [
    { id: 'original', label: 'Original price', format: 'currency', primary: true, info: 'The price before any discount: sale price divided by the fraction you paid.' },
    { id: 'saved', label: 'You saved', format: 'currency', info: 'The original price minus the sale price.' },
    { id: 'totalOff', label: 'Real total off', format: 'percent', precision: 2, info: 'The overall percentage off the original price once every discount is combined.' },
  ],
  compute: (v) => {
    const sale = num(v.sale);
    const d = num(v.discount);
    const e = num(v.extra) ?? 0;
    if (sale === null || d === null || sale < 0 || d < 0 || e < 0) return { original: null };
    if (d >= 100 || e >= 100) return { original: null, error: 'A discount of 100% or more cannot be reversed. Enter a percentage below 100.' };
    const fraction = (1 - d / 100) * (1 - e / 100);
    const original = sale / fraction;
    const saved = original - sale;
    return {
      original,
      saved,
      totalOff: 1 - fraction,
      chart: moneyDonut('Original price', [{ label: 'You pay', value: sale }, { label: 'You save', value: saved }], pct(1 - fraction, 0), 'off'),
      steps: [
        e ? `You paid (1 − ${d}%) × (1 − ${e}%) = ${(fraction * 100).toFixed(2)}% of the original` : `You paid 1 − ${d}% = ${(fraction * 100).toFixed(2)}% of the original`,
        `Original = ${money(sale)} ÷ ${fraction.toFixed(4)} = ${money(original)}`,
        `Saved = ${money(original)} − ${money(sale)} = ${money(saved)}`,
      ],
      note: e ? `${d}% off then an extra ${e}% off is ${pct(1 - fraction)} off in total, not ${d + e}%.` : undefined,
    };
  },
  content: {
    formula: ['Original = sale price ÷ (1 − d)', 'With two discounts: original = sale price ÷ ((1 − d1)(1 − d2))', 'Saved = original − sale price'],
    body: [
      'A sale tag shows what you pay, not what the item used to cost. To find the original price, divide the sale price by the share of the price you actually paid. At 25% off you pay 75%, so a $60 sale price means the original was $60 ÷ 0.75 = $80.',
      'The common mistake is adding 25% back on to $60. That gives $75, which is wrong, because the 25% was taken off the larger original price, not off $60.',
      'Stacked discounts multiply. A price of $112 after 30% off and then 20% off means you paid 70% × 80% = 56%, so the original was $112 ÷ 0.56 = $200 and you saved $88. Use the forward stacked discount calculator to check the result.',
      'The figures here are before sales tax. Stores sometimes show a "was" price that was never really charged, so the original you work out is the price implied by the tag, not proof of a real saving.',
    ],
    faq: [
      { q: 'How do I find the original price from a sale price?', a: 'Divide the sale price by one minus the discount as a decimal. A $60 item at 25% off was $60 ÷ 0.75 = $80, so you saved $20.' },
      { q: 'Why can I not just add the percentage back?', a: 'Because the discount was calculated on the original price. Adding 25% to $60 gives $75, but 25% off $75 is only $56.25. Dividing by 0.75 gives the right $80.' },
      { q: 'How do I reverse two discounts?', a: 'Multiply the two fractions you paid and divide by that. For 30% then 20% off, the fraction is 0.70 × 0.80 = 0.56. A sale price of $112 gives $112 ÷ 0.56 = $200.' },
      { q: 'Can the discount be 100%?', a: 'No. At 100% off the sale price is always zero, so the original price cannot be worked out from it. The calculator asks for a percentage below 100.' },
    ],
  },
  related: ['discount', 'percentage', 'black-friday-deal-check', 'sales-tax'],
  examples: [
    // 60 / 0.75 = 80; saved 20; 25% off
    { values: { sale: 60, discount: 25, extra: null }, expect: { original: 80, saved: 20, totalOff: 0.25 }, tolerance: 1e-9 },
    // 112 / (0.7 × 0.8) = 112 / 0.56 = 200; saved 88; 44% off
    { values: { sale: 112, discount: 30, extra: 20 }, expect: { original: 200, saved: 88, totalOff: 0.44 }, tolerance: 1e-9 },
  ],
});
