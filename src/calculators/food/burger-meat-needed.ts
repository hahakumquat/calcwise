import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'burger-meat-needed',
  title: 'Burger Meat Needed Calculator',
  category: 'food',
  description: 'How much ground beef for a burger night? Enter guests, burgers each, raw patty weight and extra to get patties to make, pounds of meat to buy and the cost.',
  keywords: ['how much ground beef for burgers', 'burger patties per pound', 'burger calculator', 'cookout burger meat', 'pounds of ground beef per person'],
  updated: '2026-12-01',
  inputs: [
    { id: 'guests', label: 'Guests', type: 'number', default: 12, min: 1, step: 1, info: 'How many people will eat burgers.' },
    { id: 'each', label: 'Burgers per guest', type: 'number', default: 1.5, min: 0, step: 0.5, info: 'Average burgers each guest eats.' },
    { id: 'extra', label: 'Extra for seconds', type: 'number', suffix: '%', default: 10, min: 0, step: 5, info: 'A cushion for guests who go back for more.' },
    { id: 'oz', label: 'Raw patty weight', type: 'number', suffix: 'oz', default: 6, min: 0.5, step: 0.5, info: 'Weight of each patty before cooking. 4 to 8 oz is common.' },
    { id: 'price', label: 'Price per pound', type: 'number', prefix: '$', default: 6, min: 0, step: 0.25, info: 'What you pay for the ground meat.' },
  ],
  outputs: [
    { id: 'pounds', label: 'Pounds of meat to buy', format: 'number', precision: 2, suffix: 'lb', primary: true, info: 'Patties × raw ounces ÷ 16.' },
    { id: 'patties', label: 'Patties to make', format: 'integer', info: 'Guests × each × (1 + extra), rounded up.' },
    { id: 'cost', label: 'Meat cost', format: 'currency', info: 'Pounds × price per pound.' },
  ],
  compute: (v) => {
    const g = num(v.guests), e = num(v.each), x = num(v.extra), oz = num(v.oz), p = num(v.price);
    if ([g, e, x, oz, p].some((q) => q === null)) return { pounds: null };
    if (g! < 1 || e! < 0 || x! < 0 || oz! <= 0 || p! < 0) return { pounds: null, error: 'Enter at least 1 guest and a patty weight above 0, and burgers each, extra and price of 0 or more.' };
    const need = Math.round(g! * e! * (1 + x! / 100) * 1e9) / 1e9;
    const patties = Math.ceil(need - 1e-9);
    const pounds = (patties * oz!) / 16;
    const cost = pounds * p!;
    return {
      pounds,
      patties,
      cost,
      chart: {
        type: 'bar',
        title: 'Burgers needed',
        categories: ['Before extra', 'Patties to make'],
        series: [{ name: 'Burgers', values: [Math.ceil(Math.round(g! * e! * 1e9) / 1e9 - 1e-9), patties] }],
        format: { format: 'integer' },
      },
      tone: 'good',
      badge: `${fmt(+pounds.toFixed(2))} lb, ${fmt(patties)} patties`,
      steps: [
        `Burgers = ${fmt(g!)} × ${fmt(e!)} × (1 + ${fmt(x!)}%) = ${fmt(+need.toFixed(2))}, rounded up = ${fmt(patties)}`,
        `Meat = ${fmt(patties)} × ${fmt(oz!)} oz ÷ 16 = ${fmt(+pounds.toFixed(2))} lb`,
        `Cost = ${fmt(+pounds.toFixed(2))} lb × $${fmt(p!)} = $${fmt(+cost.toFixed(2))}`,
      ],
      note: 'Weights are raw. Patties shrink as they cook, so this is the amount to buy, not the cooked weight.',
    };
  },
  content: {
    formula: [
      'Patties = guests × burgers each × (1 + extra ÷ 100), rounded up',
      'Pounds = patties × raw patty ounces ÷ 16',
      'Cost = pounds × price per pound',
    ],
    body: [
      'Burger night is easy to plan once you know how many patties you need and how heavy each one is. This tool rounds the patty count up, then converts to pounds of raw meat.',
      'Use your own patty weight and price. Pre-formed patties and bulk packs may be sold by weight or by count, so check the label.',
      'Everything runs in your browser and nothing is stored. See also the party food quantity and taco bar calculators.',
    ],
    sections: [],
    faq: [
      { q: 'How much ground beef for 12 guests at 1.5 burgers each?', a: '12 × 1.5 = 18 burgers, and with 10% extra that is 19.8, rounded up to 20 patties.' },
      { q: 'How many pounds is that at 6 oz per patty?', a: '20 × 6 = 120 oz, and 120 ÷ 16 = 7.5 lb of raw meat.' },
      { q: 'What does that cost at $6 per pound?', a: '7.5 × $6 = $45.' },
      { q: 'Is the weight raw or cooked?', a: 'Raw. Patties lose weight as they cook, so buy by the raw weight shown here.' },
    ],
    sources: [],
  },
  related: ['party-food-quantity', 'taco-bar-quantity', 'hot-dog-bun-packs', 'gravy-amount-needed'],
  examples: [
    // 12*1.5 = 18; *1.1 = 19.8 -> 20 patties; 20*6/16 = 7.5 lb; 7.5*6 = 45
    { values: { guests: 12, each: 1.5, extra: 10, oz: 6, price: 6 }, expect: { pounds: 7.5, patties: 20, cost: 45 }, tolerance: 1e-6 },
    // 8*1 = 8 patties; 8*4/16 = 2 lb; 2*5 = 10
    { values: { guests: 8, each: 1, extra: 0, oz: 4, price: 5 }, expect: { pounds: 2, patties: 8, cost: 10 }, tolerance: 1e-6 },
  ],
});
