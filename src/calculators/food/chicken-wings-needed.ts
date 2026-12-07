import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'chicken-wings-needed',
  title: 'Chicken Wings Per Person Calculator',
  category: 'food',
  description: 'How many chicken wings per person? Enter guests, wings each, extra and wings per pound to get wings to cook, pounds of raw wings to buy and the cost.',
  keywords: ['how many chicken wings per person', 'chicken wings calculator', 'wings for a party', 'pounds of wings per person', 'game day wings amount'],
  updated: '2026-12-01',
  inputs: [
    { id: 'guests', label: 'Guests', type: 'number', default: 12, min: 1, step: 1, info: 'How many people will eat wings.' },
    { id: 'each', label: 'Wings per guest', type: 'number', default: 8, min: 0, step: 1, info: 'Single pieces (drumettes and flats) each guest eats. Lower it if there are lots of other dishes.' },
    { id: 'extra', label: 'Extra for seconds', type: 'number', suffix: '%', default: 10, min: 0, step: 5, info: 'A cushion for hungry guests.' },
    { id: 'perLb', label: 'Wing pieces per pound', type: 'number', default: 8, min: 1, step: 1, info: 'Raw pieces in a pound. Check your pack; it varies with wing size.' },
    { id: 'price', label: 'Price per pound', type: 'number', prefix: '$', default: 4, min: 0, step: 0.25, info: 'What you pay for the raw wings.' },
  ],
  outputs: [
    { id: 'pounds', label: 'Pounds of wings to buy', format: 'number', precision: 2, suffix: 'lb', primary: true, info: 'Wings to cook ÷ pieces per pound.' },
    { id: 'wings', label: 'Wing pieces to cook', format: 'integer', info: 'Guests × each × (1 + extra), rounded up.' },
    { id: 'cost', label: 'Wing cost', format: 'currency', info: 'Pounds × price per pound.' },
  ],
  compute: (v) => {
    const g = num(v.guests), e = num(v.each), x = num(v.extra), pl = num(v.perLb), p = num(v.price);
    if ([g, e, x, pl, p].some((q) => q === null)) return { pounds: null };
    if (g! < 1 || e! < 0 || x! < 0 || pl! < 1 || p! < 0) return { pounds: null, error: 'Enter at least 1 guest and 1 piece per pound, and wings each, extra and price of 0 or more.' };
    const base = Math.round(g! * e! * 1e9) / 1e9;
    const need = Math.round(g! * e! * (1 + x! / 100) * 1e9) / 1e9;
    const wings = Math.ceil(need);
    const pounds = wings / pl!;
    const cost = pounds * p!;
    return {
      pounds, wings, cost,
      tone: 'good',
      badge: `${fmt(+pounds.toFixed(2))} lb, ${fmt(wings)} wings`,
      note: 'Weights are raw. Buy by the raw weight shown here, and cook wings to a safe internal temperature of 165°F.',
      chart: {
        type: 'bar',
        title: 'Wing pieces',
        categories: ['Before extra', 'Wings to cook'],
        series: [{ name: 'Wings', values: [Math.ceil(base), wings] }],
        format: { format: 'integer' },
      },
      steps: [
        `Wings = ${fmt(g!)} × ${fmt(e!)} × (1 + ${fmt(x!)}%) = ${fmt(+need.toFixed(2))}, rounded up = ${fmt(wings)}`,
        `Pounds = ${fmt(wings)} ÷ ${fmt(pl!)} = ${fmt(+pounds.toFixed(2))} lb`,
        `Cost = ${fmt(+pounds.toFixed(2))} lb × $${fmt(p!)} = $${fmt(+cost.toFixed(2))}`,
      ],
    };
  },
  content: {
    formula: ['Wings = guests × wings each × (1 + extra ÷ 100), rounded up', 'Pounds = wings ÷ wing pieces per pound', 'Cost = pounds × price per pound'],
    body: [
      'Wings run out fast. Work out how many pieces each guest will eat, add a cushion, then turn the total into pounds using how many raw pieces come in a pound. Twelve guests at 8 wings each is 96. With 10% extra that is 105.6, rounded up to 106 wings, which is 13.25 lb at 8 pieces per pound.',
      'Wing size varies, so count pieces in your pack if you can. Whole wings are heavier per piece than drumettes and flats, and a bone-in wing loses some weight when it cooks. This tool works from raw weight.',
      'Everything runs in your browser and nothing is stored. See also the party food quantity, game day dip and burger meat calculators.',
    ],
    sections: [],
    faq: [
      { q: 'How many wings for 12 guests at 8 each?', a: '12 × 8 = 96 wings. With 10% extra that is 105.6, rounded up to 106 pieces.' },
      { q: 'How many pounds is that?', a: 'At 8 raw pieces per pound, 106 ÷ 8 = 13.25 lb.' },
      { q: 'What does that cost at $4 per pound?', a: '13.25 × $4 = $53.' },
      { q: 'How many wings per person is normal?', a: 'It depends on the menu. Enter your own number; lower it if there are many sides and raise it if wings are the main dish.' },
    ],
    sources: [
      { label: 'USDA FSIS: Safe minimum internal temperature chart', url: 'https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/safe-temperature-chart' },
    ],
  },
  related: ['party-food-quantity', 'game-day-dip-amount', 'burger-meat-needed', 'popcorn-kernels-needed'],
  examples: [
    // 12*8 = 96; *1.1 = 105.6 -> 106; 106/8 = 13.25; 13.25*4 = 53
    { values: { guests: 12, each: 8, extra: 10, perLb: 8, price: 4 }, expect: { pounds: 13.25, wings: 106, cost: 53 }, tolerance: 1e-9 },
    // 6*10 = 60; 60/10 = 6 lb; 6*5 = 30
    { values: { guests: 6, each: 10, extra: 0, perLb: 10, price: 5 }, expect: { pounds: 6, wings: 60, cost: 30 }, tolerance: 1e-9 },
  ],
});
