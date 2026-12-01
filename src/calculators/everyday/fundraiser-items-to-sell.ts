import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'fundraiser-items-to-sell',
  title: 'Fundraiser Items to Sell Calculator',
  category: 'everyday',
  description: 'How many items must you sell to hit a fundraising goal? Enter goal, price, cost per item, set-up costs and sellers to get items needed and a target each.',
  keywords: ['fundraiser calculator', 'how many to sell to reach goal', 'bake sale goal', 'fundraising profit per item', 'items to sell per person'],
  updated: '2026-12-01',
  inputs: [
    { id: 'goal', label: 'Money you want to raise', type: 'number', prefix: '$', default: 1500, min: 0, step: 50, info: 'Your net target after all costs.' },
    { id: 'price', label: 'Selling price per item', type: 'number', prefix: '$', default: 10, min: 0, step: 0.5, info: 'What each buyer pays.' },
    { id: 'cost', label: 'Cost per item', type: 'number', prefix: '$', default: 4, min: 0, step: 0.25, info: 'What each item costs you, such as the supplier price.' },
    { id: 'fixed', label: 'Set-up costs', type: 'number', prefix: '$', default: 50, min: 0, step: 5, info: 'One-off costs such as flyers, a table or fees.' },
    { id: 'sellers', label: 'Number of sellers', type: 'number', default: 15, min: 1, step: 1, info: 'Students, volunteers or team members selling.' },
  ],
  outputs: [
    { id: 'items', label: 'Items to sell', format: 'integer', primary: true, info: '(Goal + set-up costs) ÷ (price − cost), rounded up.' },
    { id: 'perSeller', label: 'Items per seller', format: 'integer', info: 'Items ÷ sellers, rounded up.' },
    { id: 'profitEach', label: 'Profit per item', format: 'currency', info: 'Price − cost per item.' },
    { id: 'revenue', label: 'Sales to collect', format: 'currency', info: 'Items × price.' },
    { id: 'netRaised', label: 'Net raised at that many items', format: 'currency', info: 'Items × profit per item − set-up costs.' },
  ],
  compute: (v) => {
    const g = num(v.goal), p = num(v.price), c = num(v.cost), f = num(v.fixed), s = num(v.sellers);
    if ([g, p, c, f, s].some((x) => x === null)) return { items: null };
    if (g! < 0 || p! < 0 || c! < 0 || f! < 0 || s! < 1) return { items: null, error: 'Enter a goal, prices and set-up costs of 0 or more, and at least 1 seller.' };
    const profitEach = p! - c!;
    if (profitEach <= 0) return { items: null, error: 'The price must be higher than the cost per item, or you will never reach the goal.' };
    const items = Math.ceil((g! + f!) / profitEach - 1e-9);
    const perSeller = Math.ceil(items / s! - 1e-9);
    const revenue = items * p!;
    const netRaised = items * profitEach - f!;
    return {
      items,
      perSeller,
      profitEach,
      revenue,
      netRaised,
      chart: {
        type: 'bar',
        title: 'Money in vs costs vs raised',
        categories: ['Sales', 'Item and set-up costs', 'Net raised'],
        series: [{ name: 'Dollars', values: [+revenue.toFixed(2), +(items * c! + f!).toFixed(2), +netRaised.toFixed(2)] }],
        format: { format: 'currency' },
      },
      tone: 'good',
      badge: `Sell ${fmt(items)} items, ${fmt(perSeller)} each`,
      steps: [
        `Profit per item = ${fmt(p!)} − ${fmt(c!)} = ${fmt(+profitEach.toFixed(2))}`,
        `Items = (${fmt(g!)} + ${fmt(f!)}) ÷ ${fmt(+profitEach.toFixed(2))} = ${fmt(+(((g! + f!) / profitEach)).toFixed(2))}, rounded up = ${fmt(items)}`,
        `Per seller = ${fmt(items)} ÷ ${fmt(s!)}, rounded up = ${fmt(perSeller)}`,
      ],
      note: 'Rounding up means you will raise slightly more than the goal. Unsold items and card fees are not included, so add a cushion.',
    };
  },
  content: {
    formula: [
      'Profit per item = price − cost per item',
      'Items to sell = (goal + set-up costs) ÷ profit per item, rounded up',
      'Items per seller = items ÷ sellers, rounded up',
    ],
    body: [
      'Every item you sell only contributes its profit, which is the price minus what it cost you. Set-up costs must be covered first, so they are added to the goal before dividing.',
      'Splitting the total by the number of sellers gives each person a clear target. Enter your real costs and expected number of sellers.',
      'Everything runs in your browser and nothing is stored. See also the lemonade stand profit and craft fair booth profit calculators.',
    ],
    sections: [],
    faq: [
      { q: 'How many items to raise $1,500 at $10 each with $4 cost and $50 set-up?', a: 'Profit per item is $6. ($1,500 + $50) ÷ $6 = 258.3, so you need 259 items.' },
      { q: 'How many per seller with 15 sellers?', a: '259 ÷ 15 = 17.3, so each seller needs to sell 18 items.' },
      { q: 'How much will that raise?', a: '259 × $6 − $50 = $1,504 net, from $2,590 in sales.' },
      { q: 'What if the price is lower than the cost?', a: 'The calculator shows an error because each sale would lose money and the goal could never be reached.' },
    ],
    sources: [],
  },
  related: ['lemonade-stand-profit', 'craft-fair-booth-profit', 'group-gift-split'],
  examples: [
    // profit each 10-4 = 6; (1500+50)/6 = 258.33 -> 259; per seller 259/15 = 17.27 -> 18; revenue 2590; net 259*6-50 = 1504
    { values: { goal: 1500, price: 10, cost: 4, fixed: 50, sellers: 15 }, expect: { items: 259, perSeller: 18, profitEach: 6, revenue: 2590, netRaised: 1504 }, tolerance: 1e-6 },
    // profit each 5-2 = 3; 500/3 = 166.67 -> 167; per seller 167/5 = 33.4 -> 34; revenue 835; net 167*3 = 501
    { values: { goal: 500, price: 5, cost: 2, fixed: 0, sellers: 5 }, expect: { items: 167, perSeller: 34, profitEach: 3, revenue: 835, netRaised: 501 }, tolerance: 1e-6 },
  ],
});
