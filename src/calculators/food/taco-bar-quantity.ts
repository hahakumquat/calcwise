import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'taco-bar-quantity',
  title: 'Taco Bar Quantity Calculator',
  category: 'food',
  description: 'Plan a taco bar: enter guests and tacos each to get total tacos, pounds of cooked meat, packs of tortillas and pounds of cheese, using your own portion sizes.',
  keywords: ['taco bar calculator', 'how much meat for tacos', 'tacos per person', 'taco party quantity', 'how many tortillas for a taco bar'],
  updated: '2026-12-01',
  inputs: [
    { id: 'guests', label: 'Guests', type: 'number', default: 20, min: 1, step: 1, info: 'How many people are coming.' },
    { id: 'each', label: 'Tacos per guest', type: 'number', default: 3, min: 0, step: 0.5, info: 'How many tacos each guest will eat.' },
    { id: 'meat', label: 'Cooked meat per taco', type: 'number', suffix: 'oz', default: 2, min: 0, step: 0.5, info: 'Your own portion size.' },
    { id: 'cheese', label: 'Cheese per taco', type: 'number', suffix: 'oz', default: 0.5, min: 0, step: 0.25, info: 'Your own portion of shredded cheese per taco.' },
    { id: 'pack', label: 'Tortillas per pack', type: 'number', default: 10, min: 1, step: 1, info: 'Read the pack label.' },
  ],
  outputs: [
    { id: 'tacos', label: 'Total tacos', format: 'integer', primary: true, info: 'Guests × tacos per guest, rounded up.' },
    { id: 'meatLb', label: 'Cooked meat', format: 'number', precision: 2, suffix: 'lb', info: 'Tacos × ounces of meat ÷ 16.' },
    { id: 'packs', label: 'Packs of tortillas', format: 'integer', info: 'Tacos ÷ tortillas per pack, rounded up.' },
    { id: 'cheeseLb', label: 'Cheese', format: 'number', precision: 2, suffix: 'lb', info: 'Tacos × ounces of cheese ÷ 16.' },
  ],
  compute: (v) => {
    const g = num(v.guests), e = num(v.each), m = num(v.meat), c = num(v.cheese), p = num(v.pack);
    if ([g, e, m, c, p].some((x) => x === null)) return { tacos: null };
    if (g! < 1 || e! < 0 || m! < 0 || c! < 0 || p! < 1) return { tacos: null, error: 'Enter at least 1 guest and 1 tortilla per pack, and portions of 0 or more.' };
    const tacos = Math.ceil(g! * e! - 1e-9);
    const meatLb = tacos * m! / 16;
    const cheeseLb = tacos * c! / 16;
    const packs = Math.ceil(tacos / p! - 1e-9);
    return {
      tacos,
      meatLb,
      packs,
      cheeseLb,
      chart: {
        type: 'bar',
        title: 'Pounds to buy',
        categories: ['Cooked meat', 'Cheese'],
        series: [{ name: 'Pounds', values: [+meatLb.toFixed(2), +cheeseLb.toFixed(2)] }],
        format: { format: 'number' },
      },
      tone: 'good',
      badge: `${fmt(+meatLb.toFixed(2))} lb meat, ${packs} packs`,
      steps: [
        `Tacos = ${fmt(g!)} × ${fmt(e!)} = ${tacos}`,
        `Meat = ${tacos} × ${fmt(m!)} oz ÷ 16 = ${fmt(+meatLb.toFixed(2))} lb`,
        `Tortilla packs = ${tacos} ÷ ${fmt(p!)}, rounded up = ${packs}`,
        `Cheese = ${tacos} × ${fmt(c!)} oz ÷ 16 = ${fmt(+cheeseLb.toFixed(2))} lb`,
      ],
      note: 'Portions are your own. Meat weight is cooked; raw meat shrinks as it cooks, so buy more raw than this. Add a bit extra if guests are hungry.',
    };
  },
  content: {
    formula: [
      'Total tacos = guests × tacos per guest',
      'Meat (lb) = tacos × ounces per taco ÷ 16',
      'Tortilla packs = tacos ÷ tortillas per pack, rounded up',
    ],
    body: [
      'A taco bar is easy to scale once you decide the portions. Set how many tacos each guest will eat, how much meat and cheese goes in one, and the calculator multiplies it out.',
      'Pounds are of cooked meat. If you are buying raw, raw weight is higher because meat loses water as it cooks.',
      'Everything runs in your browser and nothing is stored. See also the party food quantity and game day dip calculators.',
    ],
    sections: [],
    faq: [
      { q: 'How many tacos for 20 guests at 3 each?', a: '20 × 3 = 60 tacos.' },
      { q: 'How much cooked meat is that at 2 oz a taco?', a: '60 × 2 ÷ 16 = 7.5 pounds of cooked meat.' },
      { q: 'How many tortilla packs of 10?', a: '60 ÷ 10 = 6 packs.' },
      { q: 'How much cheese at half an ounce a taco?', a: '60 × 0.5 ÷ 16 = 1.88 pounds.' },
    ],
    sources: [],
  },
  related: ['party-food-quantity', 'game-day-dip-amount', 'recipe-cost'],
  examples: [
    // 20*3 = 60 tacos; 60*2/16 = 7.5; 60/10 = 6; 60*.5/16 = 1.875
    { values: { guests: 20, each: 3, meat: 2, cheese: 0.5, pack: 10 }, expect: { tacos: 60, meatLb: 7.5, packs: 6, cheeseLb: 1.875 }, tolerance: 1e-6 },
    // 8*2.5 = 20; 20*3/16 = 3.75; ceil(20/8) = 3; 20*.25/16 = 0.3125
    { values: { guests: 8, each: 2.5, meat: 3, cheese: 0.25, pack: 8 }, expect: { tacos: 20, meatLb: 3.75, packs: 3, cheeseLb: 0.3125 }, tolerance: 1e-6 },
  ],
});
