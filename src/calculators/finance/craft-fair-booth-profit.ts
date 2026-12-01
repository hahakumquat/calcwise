import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const money = (n: number) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default defineCalculator({
  slug: 'craft-fair-booth-profit',
  title: 'Craft Fair Booth Profit Calculator',
  category: 'finance',
  description: 'Is a craft fair booth worth it? Enter booth fee, costs, price and items sold to see profit, margin and how many items you must sell to break even.',
  keywords: ['craft fair booth profit', 'is a craft fair booth worth it', 'booth break even calculator', 'craft show profit calculator', 'farmers market booth profit', 'vendor booth break even units'],
  updated: '2026-12-01',
  inputs: [
    { id: 'booth', label: 'Booth fee', type: 'number', default: 75, min: 0, max: 100000, step: 5, prefix: '$', info: 'What the event charges for your space.' },
    { id: 'travel', label: 'Travel and setup', type: 'number', default: 12, min: 0, max: 100000, step: 1, prefix: '$', info: 'Gas, parking, table rental, bags and anything else for the day.' },
    { id: 'price', label: 'Price per item', type: 'number', default: 18, min: 0, max: 100000, step: 0.5, prefix: '$', info: 'Your average selling price.' },
    { id: 'cost', label: 'Cost per item', type: 'number', default: 6.5, min: 0, max: 100000, step: 0.25, prefix: '$', info: 'Materials and packaging for one item.' },
    { id: 'sold', label: 'Items sold', type: 'number', default: 28, min: 0, max: 1000000, step: 1, info: 'How many items you sold, or expect to sell.' },
    { id: 'fee', label: 'Card fee', type: 'number', default: 2.6, min: 0, max: 20, step: 0.1, suffix: '%', info: 'The percentage your card reader takes from each sale. Use 0 for cash only.' },
  ],
  outputs: [
    { id: 'profit', label: 'Profit', format: 'currency', precision: 2, primary: true, info: 'Revenue minus card fees, cost of goods, booth fee and travel.' },
    { id: 'revenue', label: 'Revenue', format: 'currency', precision: 2, info: 'Items sold times price.' },
    { id: 'goods', label: 'Cost of goods', format: 'currency', precision: 2, info: 'Items sold times cost per item.' },
    { id: 'fees', label: 'Card fees', format: 'currency', precision: 2, info: 'Revenue times the card fee percentage.' },
    { id: 'margin', label: 'Profit margin', format: 'percent', precision: 2, info: 'Profit divided by revenue.' },
    { id: 'breakEven', label: 'Break-even items', format: 'integer', info: 'Fixed costs divided by profit per item after card fee, rounded up.' },
  ],
  compute: (v) => {
    const booth = num(v.booth), travel = num(v.travel), price = num(v.price), cost = num(v.cost), sold = num(v.sold), feePct = num(v.fee);
    if (booth === null || travel === null || price === null || cost === null || sold === null || feePct === null) return { profit: null, note: 'Fill in every field.' };
    if ([booth, travel, price, cost, sold, feePct].some((x) => x < 0)) return { profit: null, error: 'Values cannot be negative.' };
    const fee = feePct / 100;
    const revenue = sold * price;
    const fees = revenue * fee;
    const goods = sold * cost;
    const fixed = booth + travel;
    const profit = revenue - fees - goods - fixed;
    const unit = price * (1 - fee) - cost;
    const be = unit > 0 ? Math.ceil(fixed / unit - 1e-9) : null;
    return {
      profit, revenue, goods, fees,
      margin: revenue > 0 ? profit / revenue : null,
      breakEven: be,
      tone: profit > 0 ? 'good' : profit === 0 ? 'ok' : 'bad',
      badge: profit > 0 ? 'Worth it' : profit === 0 ? 'Break-even' : 'Loss',
      note: unit <= 0 ? 'Each item earns nothing after cost and card fee, so you can never break even at this price.' : 'Sales tax and income tax are not modelled. Check your local rules.',
      chart: {
        type: 'bar', title: 'Where the money goes ($)', categories: ['Revenue', 'Goods', 'Card fees', 'Booth + travel', 'Profit'],
        series: [{ name: 'Amount', values: [revenue, goods, fees, fixed, Math.max(profit, 0)] }], format: { format: 'currency' }, horizontal: true,
      },
      steps: [
        `Revenue = ${sold} × ${money(price)} = ${money(revenue)}`,
        `Card fees = ${money(revenue)} × ${feePct}% = ${money(fees)}; goods = ${sold} × ${money(cost)} = ${money(goods)}`,
        `Profit = ${money(revenue)} − ${money(fees)} − ${money(goods)} − ${money(booth)} − ${money(travel)} = ${money(profit)}`,
        be !== null ? `Break-even = ${money(fixed)} ÷ ${money(unit)} per item = ${+(fixed / unit).toFixed(3)} → ${be} items` : 'No break-even: profit per item is zero or negative.',
      ],
    };
  },
  content: {
    formula: ['Profit = items × price × (1 − card fee) − items × cost − booth fee − travel', 'Margin = profit ÷ revenue', 'Break-even items = (booth fee + travel) ÷ (price × (1 − card fee) − cost), rounded up'],
    body: [
      'A booth fee feels cheap until you count materials, card fees and the gas to get there. Enter your costs and how many items you sold, and this calculator shows the real profit for the day and the number of sales you need to cover the booth.',
      'At $18 an item with a $6.50 cost, 28 sales bring in $504.00. Card fees at 2.6% take $13.10 and goods cost $182.00. After a $75 booth and $12 travel, profit is $221.90, a margin of 44.03%.',
      'Each item earns $18 × 0.974 − $6.50 = $11.03 after fees, so you need $87 ÷ $11.03 = 7.89, which rounds up to 8 items, to break even. Sales tax and income tax are not modelled, so check your local rules. To price your items, try the markup calculator.',
    ],
    faq: [
      { q: 'How many items do I need to sell to break even?', a: 'With the default numbers, 8 items. Fixed costs of $87 divided by $11.03 earned per item is 7.89, rounded up.' },
      { q: 'What is the profit on 28 items?', a: '$221.90 with the default inputs, a margin of 44.03% on $504.00 of revenue.' },
      { q: 'Should I count my time?', a: 'This tool does not. Divide the profit by the hours you spent to see your hourly rate.' },
      { q: 'Does it include tax?', a: 'No. Sales tax and income tax vary, so check your local rules.' },
    ],
    sources: [],
  },
  related: ['markup', 'break-even', 'side-hustle-goal'],
  examples: [
    // revenue 28*18 = 504; fees 504*0.026 = 13.104; goods 28*6.5 = 182; profit 504-13.104-182-75-12 = 221.896
    // margin 221.896/504 = 0.44027; unit 18*0.974-6.5 = 11.032; 87/11.032 = 7.886 -> 8
    { values: { booth: 75, travel: 12, price: 18, cost: 6.5, sold: 28, fee: 2.6 }, expect: { revenue: 504, goods: 182, fees: 13.104, profit: 221.896, margin: 221.896 / 504, breakEven: 8 }, tolerance: 1e-9 },
    // revenue 100, no fees, goods 40, fixed 50 -> profit 10; unit 10-4 = 6; 50/6 = 8.33 -> 9
    { values: { booth: 40, travel: 10, price: 10, cost: 4, sold: 10, fee: 0 }, expect: { profit: 10, breakEven: 9 }, tolerance: 1e-9 },
  ],
});
