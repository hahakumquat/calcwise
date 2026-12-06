import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money, moneyDonut } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'sales-tax',
  title: 'Sales Tax Calculator',
  category: 'finance',
  description: 'Add sales tax to a price, or back the tax out of a total that already includes it.',
  keywords: ['sales tax', 'tax on purchase', 'price with tax', 'reverse sales tax', 'before tax price', 'VAT', 'GST'],
  popular: true,
  inputs: [
    {
      id: 'mode',
      info: 'Add tax to a pre-tax price, or work out the pre-tax price from a total that already includes tax.',
      label: 'I want to',
      type: 'select',
      segmented: true,
      default: 'add',
      options: [
        { value: 'add', label: 'Add tax to a price' },
        { value: 'remove', label: 'Remove tax from a total' },
      ],
    },
    { id: 'price', label: 'Price before tax', type: 'number', prefix: '$', default: 100, min: 0, showWhen: { input: 'mode', is: 'add' }, info: 'The sticker or shelf price of the item, before any sales tax is added.' },
    { id: 'paid', label: 'Total including tax', type: 'number', prefix: '$', default: 108.25, min: 0, showWhen: { input: 'mode', is: 'remove' }, info: 'The amount you paid or the receipt total, which already includes sales tax.' },
    { id: 'rate', label: 'Sales tax rate', type: 'number', suffix: '%', default: 8.25, min: 0, max: 100, step: 0.025, info: 'Your combined state and local sales tax rate. Receipts and state revenue websites show it.' },
  ],
  outputs: [
    { id: 'total', label: 'Total with tax', format: 'currency', primary: true, showWhen: { input: 'mode', is: 'add' }, info: 'What you pay at the register: the price plus sales tax.' },
    { id: 'beforeTax', label: 'Price before tax', format: 'currency', primary: true, showWhen: { input: 'mode', is: 'remove' }, info: 'The item price before sales tax was added to your total.' },
    { id: 'tax', label: 'Sales tax', format: 'currency', info: 'The dollar amount of sales tax included in, or added to, the price.' },
    { id: 'taxShare', label: 'Tax as a share of the total', format: 'percent', precision: 2, info: 'How much of the total you pay is tax: rate ÷ (1 + rate). It is lower than the tax rate because the rate is measured against the pre-tax price.' },
  ],
  compute: (v) => {
    const remove = v.mode === 'remove';
    const amount = remove ? num(v.paid) : num(v.price);
    const rate = num(v.rate);
    if (amount === null || rate === null || amount < 0 || rate < 0) return remove ? { beforeTax: null } : { total: null };
    const r = rate / 100;
    const donut = (price: number, tax: number) => moneyDonut('Total paid', [{ label: 'Price', value: price }, { label: 'Sales tax', value: tax }], money(price + tax), 'total');
    if (remove) {
      const beforeTax = amount / (1 + r);
      const tax = amount - beforeTax;
      return {
        beforeTax,
        tax,
        taxShare: amount > 0 ? tax / amount : null,
        chart: donut(beforeTax, tax),
        steps: [`Price before tax = ${money(amount)} ÷ (1 + ${rate}%) = ${money(beforeTax)}`, `Tax = ${money(amount)} − ${money(beforeTax)} = ${money(tax)}`],
        note: `${money(amount)} includes ${money(tax)} of tax; the item price is ${money(beforeTax)}.`,
      };
    }
    const tax = amount * r;
    return {
      total: amount + tax,
      tax,
      taxShare: amount > 0 ? tax / (amount + tax) : null,
      chart: donut(amount, tax),
      steps: [`Tax = ${money(amount)} × ${rate}% = ${money(tax)}`, `Total = ${money(amount)} + ${money(tax)} = ${money(amount + tax)}`],
      note: `You will pay ${money(amount + tax)} including ${money(tax)} of sales tax.`,
    };
  },
  content: {
    formula: ['Tax = price × rate', 'Total = price × (1 + rate)', 'Price before tax = total ÷ (1 + rate)'],
    body: [
      'Sales tax in the United States is set by states, counties and cities, and the combined rate where you shop is what applies. State rates range from 0% to 7.25%, and local add-ons push combined rates above 9% in some places. Five states — Alaska, Delaware, Montana, New Hampshire and Oregon — have no statewide sales tax, though Alaska allows local ones.',
      'To back the tax out of a receipt total, divide by one plus the rate rather than subtracting the rate from the total. Subtracting 8% from $108 gives $99.36, but the real pre-tax price is $108 ÷ 1.08 = $100.',
      'Many states exempt or reduce tax on groceries, prescription drugs and clothing, so the right rate depends on what you are buying. The same calculation works for VAT or GST in other countries.',
      'Worked example with the default inputs: a $100 price at 8.25% carries $100 × 0.0825 = $8.25 of tax, so you pay $108.25. In the other direction, a $108.25 receipt divided by 1.0825 gives the $100.00 price back. Tax is 7.62% of what you pay, lower than the 8.25% rate because the rate is measured against the pre-tax price.',
      'Next step: to take a sale price off first, use the discount calculator. To work out how much a markup adds, use the markup calculator, and to add a tip on top, use the tip calculator.',
    ],
    faq: [
      { q: 'How do I find my local sales tax rate?', a: 'Your state revenue department publishes rates by address or ZIP code. Receipts from local stores also show the combined rate.' },
      { q: 'Is sales tax charged on online purchases?', a: 'Usually yes. Since 2018 states can require online sellers to collect sales tax based on where the item is shipped, and all states with a sales tax now do.' },
      { q: 'Is sales tax deductible?', a: 'If you itemize on your federal return you can deduct either state income tax or sales tax, within the overall cap on state and local tax deductions.' },
      { q: 'What do the default inputs give?', a: 'A $100 price at an 8.25% rate has $8.25 of sales tax, so the total is $108.25. In remove mode, a $108.25 total at 8.25% gives a $100.00 price and the same $8.25 of tax.' },
      { q: 'How do I take the tax out of a $216.50 receipt?', a: 'Divide by 1.0825: $216.50 ÷ 1.0825 = $200.00, so $16.50 of the total is tax. Subtracting 8.25% of the total instead would give $198.64, which is wrong because the tax was added to the price, not to the total.' },
      { q: 'What share of my receipt is tax?', a: 'Tax share = rate ÷ (1 + rate). On a $100 price at 8.25%, the total is $108.25 and the tax is $8.25, so tax is 8.25 ÷ 108.25 = 7.62% of what you pay. Removing tax from a $108.25 total gives the same 7.62%.' },
    ],
  },
  related: ['discount', 'percentage', 'auto-loan', 'markup'],
  examples: [
    { values: { mode: 'add', price: 100, paid: null, rate: 8.25 }, expect: { total: 108.25, tax: 8.25 } },
    { values: { mode: 'remove', price: null, paid: 108, rate: 8 }, expect: { beforeTax: 100, tax: 8 } },
    // 8.25 / 108.25 = 0.076212; remove mode with paid 108.25 gives the same share
    { values: { mode: 'add', price: 100, paid: null, rate: 8.25 }, expect: { taxShare: 0.0762 }, tolerance: 0.0001 },
    { values: { mode: 'remove', price: null, paid: 108.25, rate: 8.25 }, expect: { taxShare: 0.0762 }, tolerance: 0.0001 },
    // $200 at 8.25%: tax 200 x 0.0825 = 16.50; total 216.50
    { values: { mode: 'add', price: 200, paid: null, rate: 8.25 }, expect: { total: 216.5, tax: 16.5 } },
    // $216.50 / 1.0825 = 200.00; tax 216.50 - 200 = 16.50
    { values: { mode: 'remove', price: null, paid: 216.5, rate: 8.25 }, expect: { beforeTax: 200, tax: 16.5 }, tolerance: 1e-6 },
  ],
});
