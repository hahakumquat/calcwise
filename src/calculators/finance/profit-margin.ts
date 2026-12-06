import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { CURRENCY, moneyDonut } from '../../lib/helpers/finance';
import { money, pct } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'profit-margin',
  title: 'Profit Margin Calculator',
  category: 'finance',
  description: 'Calculate gross profit, profit margin and markup from an item\'s cost and selling price.',
  keywords: ['profit margin', 'gross margin', 'margin percentage', 'gross profit', 'margin vs markup'],
  inputs: [
    { id: 'cost', label: 'Cost', type: 'number', prefix: '$', default: 60, min: 0, info: 'What the item costs you to buy or make (cost of goods sold). Include other expenses for a net margin.' },
    { id: 'price', label: 'Selling price (revenue)', type: 'number', prefix: '$', default: 100, min: 0, info: 'What you sell the item for, or total revenue.' },
    { id: 'discount', label: 'Discount to test', type: 'number', suffix: '% off price', min: 0, max: 100, step: 5, optional: true, placeholder: '0', info: 'Optional. A percentage off the selling price, to see what it does to your margin and how many more units you must sell to earn the same total profit.' },
  ],
  outputs: [
    { id: 'margin', label: 'Profit margin', format: 'percent', precision: 2, primary: true, info: 'The share of the selling price you keep as profit.' },
    { id: 'profit', label: 'Profit', format: 'currency', info: 'Selling price minus cost.' },
    { id: 'markup', label: 'Markup', format: 'percent', precision: 2, info: 'Profit as a share of cost — the same profit measured against what you paid.' },
    { id: 'discountedMargin', label: 'Margin after discount', format: 'percent', precision: 2, info: 'Profit margin at the discounted price. Appears when you enter a discount.' },
    { id: 'extraUnitsNeeded', label: 'Extra sales needed', format: 'text', info: 'How much more volume you must sell at the discounted price to keep total profit equal. "Never recovers" if the discounted price is at or below cost.' },
  ],
  compute: (v) => {
    const cost = num(v.cost);
    const price = num(v.price);
    if (cost === null || price === null || cost < 0 || price <= 0) return { margin: null };
    const profit = price - cost;
    const margin = profit / price;
    const markup = cost > 0 ? profit / cost : null;
    const d = num(v.discount);
    let discountedMargin: number | null = null;
    let extra: string | null = null;
    const extraSteps: string[] = [];
    if (d !== null && d > 0 && d <= 100) {
      const dp = price * (1 - d / 100);
      const dProfit = dp - cost;
      discountedMargin = dp > 0 ? dProfit / dp : null;
      if (profit <= 0) extra = 'Not applicable (no profit to protect)';
      else if (dProfit <= 0) extra = 'Never recovers';
      else extra = `${pct(profit / dProfit - 1, 1)} more units`;
      extraSteps.push(`At ${d}% off the price is ${money(dp)}, profit ${money(dProfit)}${discountedMargin !== null ? `, margin ${pct(discountedMargin)}` : ''}`);
      if (profit > 0 && dProfit > 0) extraSteps.push(`Units needed = ${money(profit)} ÷ ${money(dProfit)} − 1 = ${pct(profit / dProfit - 1)} more`);
    }
    return {
      margin,
      discountedMargin,
      extraUnitsNeeded: extra,
      profit,
      markup,
      chart: profit > 0 ? moneyDonut('Selling price', [{ label: 'Cost', value: cost }, { label: 'Profit', value: profit }], pct(margin, 1), 'margin') : { type: 'bar', title: 'Cost vs selling price', categories: ['Cost', 'Selling price'], series: [{ name: 'Amount', values: [cost, price] }], format: CURRENCY },
      steps: [
        `Profit = ${money(price)} − ${money(cost)} = ${money(profit)}`,
        `Margin = ${money(profit)} ÷ ${money(price)} = ${pct(margin)}`,
        ...(markup !== null ? [`Markup = ${money(profit)} ÷ ${money(cost)} = ${pct(markup)}`] : []),
        ...extraSteps,
      ],
      note: profit < 0 ? 'You are selling below cost — this is a loss.' : `You keep ${money(profit)} of every ${money(price)} sale.`,
    };
  },
  content: {
    formula: ['Profit = price − cost', 'Margin = profit ÷ price', 'Markup = profit ÷ cost'],
    body: [
      'Profit margin tells you what share of each sale you keep as profit. If you sell something for $100 that cost you $60, you keep $40 — a 40% margin. Because margin is measured against the selling price, it can never exceed 100%.',
      'Margin and markup describe the same profit from different starting points. Markup compares profit with cost (the $40 profit is 66.7% of the $60 cost), so it is always the larger number. Mixing the two up is a common pricing mistake: adding a 40% markup gives only a 28.6% margin.',
      'Worked example with the default inputs: a $60 cost and a $100 price leave $40 of profit. Margin is $40 ÷ $100 = 40.00%, and markup is $40 ÷ $60 = 66.67%. The same $40 looks bigger against the cost than against the price, which is why markup is always the larger number.',
      'Entering cost of goods sold gives gross margin. To find net margin, include every expense — rent, salaries, marketing, taxes — in the cost figure. Typical gross margins vary widely: grocery stores run on thin margins, while software companies often exceed 70%.',
      'Next step: to turn a markup into a price, use the markup calculator. To find how many units cover your fixed costs, use the break-even calculator, and to test a sale price, use the discount calculator or the discount field above.',
    ],
    faq: [
      { q: 'How do I set a price for a target margin?', a: 'Divide cost by (1 − target margin). For a 40% margin on a $60 cost: $60 ÷ 0.6 = $100.' },
      { q: 'What price gives a 30% margin on a $60 cost?', a: '$60 ÷ (1 − 0.30) = $85.71. Check: profit is $25.71, and $25.71 ÷ $85.71 = 30%. The markup on that price is 42.86%, not 30%.' },
      { q: 'If I add a 50% markup, what is my margin?', a: 'On a $60 cost, a 50% markup gives a $90 price and $30 profit. Margin is $30 ÷ $90 = 33.33%, not 50%. A 100% markup always gives a 50% margin.' },
      { q: 'What is a good profit margin?', a: 'It depends on the industry. A 10% net margin is often considered healthy for a small business, but retail and restaurants frequently run lower and software or consulting higher.' },
      { q: 'How many more sales does a discount need?', a: 'Divide your current profit per unit by the profit per unit after the discount, then subtract 1. With a $60 cost and $100 price, 10% off leaves $30 profit instead of $40, so you need 40 ÷ 30 − 1 = 33.3% more units; 20% off leaves $20, so you need 100% more.' },
    ],
  },
  related: ['markup', 'break-even', 'roi', 'discount'],
  examples: [
    { values: { cost: 60, price: 100 }, expect: { margin: 0.4, profit: 40, markup: 0.6666666667 } },
    { values: { cost: 120, price: 100 }, expect: { margin: -0.2, profit: -20 } },
    // 10% off: price 90, profit 30, margin 1/3; units 40/30 - 1 = 33.3% more
    { values: { cost: 60, price: 100, discount: 10 }, expect: { margin: 0.4, discountedMargin: 0.3333333333, extraUnitsNeeded: '33.3% more units' } },
    // 20% off: price 80, profit 20, margin 25%; units 40/20 - 1 = 100% more
    { values: { cost: 60, price: 100, discount: 20 }, expect: { discountedMargin: 0.25, extraUnitsNeeded: '100% more units' } },
    // 100 - 80 = 20; 20 / 100 = 0.2; 20 / 80 = 0.25
    { values: { cost: 80, price: 100 }, expect: { margin: 0.2, profit: 20, markup: 0.25 } },
    // 150 - 60 = 90; 90 / 150 = 0.6; 90 / 60 = 1.5 (markup can exceed 100%)
    { values: { cost: 60, price: 150 }, expect: { margin: 0.6, profit: 90, markup: 1.5 } },
    { values: { cost: 60, price: 100, discount: 40 }, expect: { discountedMargin: 0, extraUnitsNeeded: 'Never recovers' } },
  ],
});
