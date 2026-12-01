import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'game-day-dip-amount',
  title: 'Game Day Dip and Chips Calculator',
  category: 'food',
  description: 'Work out how many tubs of dip and bags of chips to buy for a game day crowd, from guests, dips on the table, tub size and chip bag size.',
  keywords: ['how much dip for a party', 'super bowl dip amount', 'how many bags of chips for 20 people', 'chips and dip per person', 'game day snack quantity'],
  updated: '2026-12-01',
  inputs: [
    { id: 'guests', label: 'Guests', type: 'number', default: 20, min: 1, step: 1, info: 'How many people are eating.' },
    { id: 'tbsp', label: 'Dip per guest in total', type: 'number', suffix: 'tbsp', default: 4, min: 0.5, step: 0.5, info: 'Tablespoons of dip each guest eats across all the dips.' },
    { id: 'dips', label: 'Number of dips', type: 'number', default: 2, min: 1, step: 1, info: 'Different dips on the table. Each one needs whole tubs.' },
    { id: 'tub', label: 'Tub size', type: 'number', suffix: 'oz', default: 16, min: 1, step: 1, info: 'Ounces in one tub of dip.' },
    { id: 'chipoz', label: 'Chips per guest', type: 'number', suffix: 'oz', default: 2, min: 0.5, step: 0.5, info: 'Ounces of chips each guest eats.' },
    { id: 'bag', label: 'Chip bag size', type: 'number', suffix: 'oz', default: 13, min: 1, step: 1, info: 'Ounces in one bag of chips.' },
  ],
  outputs: [
    { id: 'tubs', label: 'Tubs of dip to buy', format: 'integer', primary: true, info: 'Tubs per dip, rounded up, × number of dips.' },
    { id: 'perDip', label: 'Tubs per dip', format: 'integer', info: 'Ounces per dip ÷ tub size, rounded up.' },
    { id: 'dipOz', label: 'Dip needed', format: 'number', precision: 1, suffix: 'oz', info: 'Total tablespoons ÷ 2, since 1 tbsp is 0.5 fl oz.' },
    { id: 'chipTotal', label: 'Chips needed', format: 'number', precision: 1, suffix: 'oz', info: 'Guests × ounces of chips each.' },
    { id: 'bags', label: 'Bags of chips to buy', format: 'integer', info: 'Chip ounces ÷ bag size, rounded up.' },
  ],
  compute: (v) => {
    const g = num(v.guests), t = num(v.tbsp), d = num(v.dips), tub = num(v.tub), c = num(v.chipoz), b = num(v.bag);
    if ([g, t, d, tub, c, b].some((x) => x === null)) return { tubs: null };
    if (g! < 1 || t! <= 0 || d! < 1 || tub! <= 0 || c! <= 0 || b! <= 0) {
      return { tubs: null, error: 'Enter guests and dips of at least 1, and amounts above 0.' };
    }
    const totalTbsp = g! * t!;
    const dipOz = totalTbsp / 2;
    const perDipOz = dipOz / d!;
    const perDip = Math.ceil(perDipOz / tub! - 1e-9);
    const tubs = perDip * d!;
    const chipTotal = g! * c!;
    const bags = Math.ceil(chipTotal / b! - 1e-9);
    return {
      tubs,
      perDip,
      dipOz,
      chipTotal,
      bags,
      tone: 'ok',
      badge: `${fmt(tubs)} tubs, ${fmt(bags)} bags`,
      chart: {
        type: 'bar',
        title: 'Dip and chips, ounces',
        categories: ['Dip needed', 'Dip you buy', 'Chips needed', 'Chips you buy'],
        series: [{ name: 'Ounces', values: [+dipOz.toFixed(1), +(tubs * tub!).toFixed(1), +chipTotal.toFixed(1), +(bags * b!).toFixed(1)] }],
        format: { format: 'number' },
      },
      steps: [
        `Dip = ${fmt(g!)} guests × ${fmt(t!)} tbsp = ${fmt(totalTbsp)} tbsp = ${fmt(+dipOz.toFixed(2))} oz`,
        `Per dip = ${fmt(+dipOz.toFixed(2))} ÷ ${fmt(d!)} = ${fmt(+perDipOz.toFixed(2))} oz, so ${fmt(perDip)} tub${perDip === 1 ? '' : 's'} of ${fmt(tub!)} oz`,
        `Tubs in all = ${fmt(perDip)} × ${fmt(d!)} = ${fmt(tubs)}`,
        `Chips = ${fmt(g!)} × ${fmt(c!)} oz = ${fmt(+chipTotal.toFixed(2))} oz`,
        `Bags = ${fmt(+chipTotal.toFixed(2))} ÷ ${fmt(b!)} = ${fmt(+(chipTotal / b!).toFixed(2))}, rounded up to ${fmt(bags)}`,
      ],
      note: 'Appetites vary and dip often runs out first. Add a tub or a bag if the game is long or the crowd is hungry.',
    };
  },
  content: {
    formula: [
      'Dip (oz) = guests × tablespoons each ÷ 2 (1 tbsp = 0.5 fl oz)',
      'Tubs per dip = ceil(dip oz ÷ number of dips ÷ tub size)',
      'Tubs in all = tubs per dip × number of dips',
      'Bags of chips = ceil(guests × chip oz ÷ bag size)',
    ],
    body: [
      'Buying for a game day crowd comes down to two numbers: how many tubs of dip and how many bags of chips. Enter your guest count and the sizes on the shelf and it rounds up to whole packages.',
      'Each dip is rounded up on its own, because you cannot buy half a tub of salsa and a half-tub of queso. That is why more dips can mean more tubs than the raw ounces suggest.',
      'Everything runs in your browser and nothing is stored. For the rest of the spread, try the party food quantity calculator.',
    ],
    sections: [],
    faq: [
      { q: 'How much dip do I need for 20 guests?', a: '20 guests × 4 tablespoons is 80 tablespoons, which is 40 ounces.' },
      { q: 'How many tubs is that with two dips?', a: '40 oz ÷ 2 dips is 20 oz each, so 2 tubs of 16 oz per dip, 4 tubs in all.' },
      { q: 'How many chips do I need?', a: '20 guests × 2 oz is 40 oz of chips.' },
      { q: 'How many bags is that?', a: '40 ÷ 13 is 3.08, which rounds up to 4 bags.' },
    ],
    sources: [],
  },
  related: ['party-food-quantity', 'party-drinks', 'cake-servings'],
  examples: [
    // 80 tbsp, 40 oz, 20 per dip, ceil(1.25)=2, 4 tubs, 40 oz chips, ceil(3.077)=4
    { values: { guests: 20, tbsp: 4, dips: 2, tub: 16, chipoz: 2, bag: 13 }, expect: { dipOz: 40, perDip: 2, tubs: 4, chipTotal: 40, bags: 4 }, tolerance: 1e-6 },
    // 10*3=30 tbsp=15 oz; 1 dip; ceil(15/8)=2; chips 10*1.5=15; ceil(15/15)=1
    { values: { guests: 10, tbsp: 3, dips: 1, tub: 8, chipoz: 1.5, bag: 15 }, expect: { dipOz: 15, perDip: 2, tubs: 2, chipTotal: 15, bags: 1 }, tolerance: 1e-6 },
  ],
});
