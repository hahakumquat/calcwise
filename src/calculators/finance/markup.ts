import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { moneyDonut } from '../../lib/helpers/finance';
import { money, pct } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'markup',
  title: 'Markup Calculator',
  category: 'finance',
  description: 'Find the selling price from cost and markup percentage, plus the profit and resulting margin.',
  keywords: ['markup', 'markup percentage', 'pricing', 'selling price', 'cost plus pricing', 'wholesale to retail'],
  inputs: [
    { id: 'cost', label: 'Cost', type: 'number', prefix: '$', default: 50, min: 0, info: 'What the item costs you, including purchase price and any per-item costs such as shipping.' },
    { id: 'markup', label: 'Markup', type: 'number', suffix: '%', default: 40, min: 0, step: 1, info: 'The percentage added on top of cost. A 100% markup doubles the price.' },
    { id: 'fixed', label: 'Fixed costs (optional)', type: 'number', prefix: '$', min: 0, optional: true, placeholder: '500', info: 'Costs you pay no matter how many you sell, such as a booth fee or tools. Leave blank to skip the break-even figure.' },
    { id: 'targetMargin', label: 'Target margin (optional)', type: 'number', suffix: '%', min: 0, optional: true, placeholder: '40', info: 'The profit margin you want, as a share of the selling price. Must be under 100. Leave blank to skip.' },
  ],
  outputs: [
    { id: 'price', label: 'Selling price', format: 'currency', primary: true, info: 'The selling price after adding the markup to cost.' },
    { id: 'profit', label: 'Profit', format: 'currency', info: 'The dollar amount the markup adds per item.' },
    { id: 'margin', label: 'Profit margin', format: 'percent', precision: 2, info: 'The same profit as a share of the selling price. It is always lower than the markup.' },
    { id: 'breakEvenUnits', label: 'Units to cover fixed costs', format: 'integer', info: 'Fixed costs divided by profit per item, rounded up. Shown when you enter fixed costs and the profit is above zero.' },
    { id: 'maxDiscount', label: 'Biggest discount before a loss', format: 'percent', precision: 2, info: 'The discount that takes your profit per item to zero: profit ÷ selling price. It equals the profit margin.' },
    { id: 'priceForMargin', label: 'Price for target margin', format: 'currency', info: 'The selling price that gives your target margin: cost ÷ (1 − margin).' },
    { id: 'markupForMargin', label: 'Markup for target margin', format: 'percent', precision: 2, info: 'The markup on cost needed for your target margin: margin ÷ (1 − margin).' },
  ],
  compute: (v) => {
    const tm = num(v.targetMargin);
    if (tm !== null && (tm < 0 || tm >= 100)) return { price: null, error: 'Target margin must be at least 0% and under 100%.' };
    const cost = num(v.cost);
    const m = num(v.markup);
    if (cost === null || m === null || cost < 0 || m <= -100) return { price: null };
    const profit = (cost * m) / 100;
    const price = cost + profit;
    const fixed = num(v.fixed);
    const g = tm !== null ? tm / 100 : null;
    return {
      price,
      priceForMargin: g !== null ? cost / (1 - g) : null,
      markupForMargin: g !== null ? g / (1 - g) : null,
      profit,
      breakEvenUnits: fixed !== null && fixed >= 0 && profit > 0 ? Math.ceil(fixed / profit - 1e-9) : null,
      maxDiscount: price > 0 ? profit / price : null,
      margin: price > 0 ? profit / price : null,
      chart: moneyDonut('Selling price', [{ label: 'Cost', value: cost }, { label: 'Markup (profit)', value: profit }], money(price), 'price'),
      steps: [`Profit = ${money(cost)} × ${m}% = ${money(profit)}`, `Price = ${money(cost)} + ${money(profit)} = ${money(price)}`, ...(price > 0 ? [`Margin = ${money(profit)} ÷ ${money(price)} = ${pct(profit / price)}`] : [])],
    };
  },
  content: {
    formula: ['Price = cost × (1 + markup)', 'Profit = cost × markup', 'Margin = markup ÷ (1 + markup)'],
    body: [
      'Markup is the amount added on top of cost to set a selling price, expressed as a percentage of the cost. It is the natural way to price when you know what something costs you: a $50 item with a 40% markup sells for $70.',
      'Markup always overstates your margin. The same $20 profit is 40% of the $50 cost but only 28.6% of the $70 price. Retailers often quote "keystone" pricing — a 100% markup, doubling the cost — which works out to a 50% margin.',
      'When setting prices, make sure the markup covers not just the item cost but its share of overhead such as rent, wages, shipping and payment fees. Use the break-even calculator to check how many sales you need at a given price.',
    ],
    faq: [
      { q: 'How do I convert markup to margin?', a: 'Margin = markup ÷ (1 + markup). A 25% markup gives 0.25 ÷ 1.25 = 20% margin. To go the other way, markup = margin ÷ (1 − margin).' },
      { q: 'What markup do I need for a 50% margin?', a: 'A 100% markup — selling at double the cost.' },
      { q: 'Why does a 40% margin need a 66.7% markup, not 40%?', a: 'Margin is measured against the selling price, markup against the cost. To keep 40% of the price as profit, cost must be the other 60%, so price = cost ÷ 0.6. On a $50 cost that is $83.33, a $33.33 profit, which is 66.7% of cost. Enter a target margin of 40% above to see it.' },
      { q: 'How big a sale can I run?', a: 'No bigger than your profit as a share of the price, which is your margin. At a $50 cost and 40% markup the price is $70 and the profit $20, so a discount above 20 ÷ 70 = 28.57% sells below cost. A 25% sale still leaves a profit. Enter fixed costs to see how many sales cover them: $500 ÷ $20 = 25 units.' },
    ],
  },
  related: ['profit-margin', 'break-even', 'discount', 'sales-tax'],
  examples: [
    { values: { cost: 50, markup: 40 }, expect: { price: 70, profit: 20, margin: 0.2857142857 } },
    // 50 / 0.6 = 83.3333; 0.4 / 0.6 = 0.66667
    { values: { cost: 50, markup: 40, targetMargin: 40 }, expect: { price: 70, priceForMargin: 83.333333333, markupForMargin: 0.6666666667 } },
    // 80 / 0.75 = 106.6667; 0.25 / 0.75 = 0.33333
    { values: { cost: 80, markup: 40, targetMargin: 25 }, expect: { priceForMargin: 106.666666667, markupForMargin: 0.3333333333 } },
    // profit 20; 500 / 20 = 25 units; 20 / 70 = 0.285714
    { values: { cost: 50, markup: 40, fixed: 500 }, expect: { breakEvenUnits: 25, maxDiscount: 0.2857 }, tolerance: 0.0001 },
    { values: { cost: 30, markup: 100 }, expect: { price: 60, margin: 0.5 } },
  ],
});
