import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'ice-cream-pints-needed',
  title: 'Ice Cream Pints Needed Calculator',
  category: 'food',
  description: 'How much ice cream for a party? Enter guests, scoops each and scoop size to get cups, pints to buy (1 US pint is 2 cups) and the cost at your price per pint.',
  keywords: ['how much ice cream for a party', 'ice cream per person', 'ice cream pints needed', 'ice cream social calculator', 'scoops per pint'],
  updated: '2026-12-01',
  inputs: [
    { id: 'guests', label: 'Guests', type: 'number', default: 24, min: 1, step: 1, info: 'How many people will eat ice cream.' },
    { id: 'scoops', label: 'Scoops per guest', type: 'number', default: 2, min: 0, step: 0.5, info: 'How many scoops each guest will have.' },
    { id: 'size', label: 'Scoop size', type: 'number', suffix: 'cups', default: 0.5, min: 0, step: 0.25, info: 'Half a cup is a typical generous scoop.' },
    { id: 'extra', label: 'Extra for seconds and melting', type: 'number', suffix: '%', default: 10, min: 0, step: 5, info: 'A cushion for seconds and for some melting.' },
    { id: 'price', label: 'Price per pint', type: 'number', prefix: '$', default: 5, min: 0, step: 0.5, info: 'What one pint costs at your shop.' },
  ],
  outputs: [
    { id: 'pints', label: 'Pints to buy', format: 'integer', primary: true, info: 'Cups ÷ 2, rounded up.' },
    { id: 'cups', label: 'Ice cream needed', format: 'number', precision: 1, suffix: 'cups', info: 'Guests × scoops × scoop size, plus extra.' },
    { id: 'cost', label: 'Cost', format: 'currency', info: 'Pints × price per pint.' },
  ],
  compute: (v) => {
    const g = num(v.guests), s = num(v.scoops), z = num(v.size), x = num(v.extra), p = num(v.price);
    if ([g, s, z, x, p].some((q) => q === null)) return { pints: null };
    if (g! < 1 || s! < 0 || z! < 0 || x! < 0 || p! < 0) return { pints: null, error: 'Enter at least 1 guest, and scoops, size, extra and price of 0 or more.' };
    const cups = g! * s! * z! * (1 + x! / 100);
    const pints = Math.ceil(cups / 2 - 1e-9);
    const cost = pints * p!;
    return {
      pints,
      cups,
      cost,
      chart: {
        type: 'bar',
        title: 'Ice cream in cups',
        categories: ['Needed', 'Bought'],
        series: [{ name: 'Cups', values: [+cups.toFixed(2), pints * 2] }],
        format: { format: 'number' },
      },
      tone: 'good',
      badge: `${pints} pints, about $${fmt(+cost.toFixed(2))}`,
      steps: [
        `Cups = ${fmt(g!)} × ${fmt(s!)} × ${fmt(z!)} × (1 + ${fmt(x!)}%) = ${fmt(+cups.toFixed(2))}`,
        `Pints = ${fmt(+cups.toFixed(2))} ÷ 2, rounded up = ${pints}`,
        `Cost = ${pints} × $${fmt(p!)} = $${fmt(+cost.toFixed(2))}`,
      ],
      note: 'Uses US pints of 2 cups. Packaged pints are sold by volume, but some are less than a full pint, so check the label.',
    };
  },
  content: {
    formula: [
      'Cups = guests × scoops per guest × scoop size × (1 + extra ÷ 100)',
      'Pints = cups ÷ 2, rounded up (1 US pint = 2 cups)',
      'Cost = pints × price per pint',
    ],
    body: [
      'For an ice cream social, work in cups. Multiply guests by scoops and scoop size, add a cushion for seconds and for some melting, then divide by two because a US pint is two cups.',
      'Always round up to a whole pint, since you cannot buy part of one. Prices vary by shop, so the cost uses your own price per pint.',
      'Everything runs in your browser and nothing is stored. See also the party food quantity and party ice needed calculators.',
    ],
    sections: [],
    faq: [
      { q: 'How much ice cream for 24 guests at 2 half-cup scoops?', a: '24 × 2 × 0.5 = 24 cups. With 10% extra that is 26.4 cups.' },
      { q: 'How many pints is that?', a: '26.4 ÷ 2 = 13.2, rounded up to 14 pints.' },
      { q: 'How much does that cost at $5 a pint?', a: '14 × $5 = $70.' },
      { q: 'How many cups are in a pint?', a: 'A US pint is 2 cups.' },
    ],
    sources: [],
  },
  related: ['party-food-quantity', 'party-ice-needed', 'pie-slices-needed'],
  examples: [
    // 24*2*.5 = 24; *1.1 = 26.4; /2 = 13.2 -> 14; 14*5 = 70
    { values: { guests: 24, scoops: 2, size: 0.5, extra: 10, price: 5 }, expect: { pints: 14, cups: 26.4, cost: 70 }, tolerance: 1e-6 },
    // 10*1.5*.5 = 7.5 cups; /2 = 3.75 -> 4; 4*4.5 = 18
    { values: { guests: 10, scoops: 1.5, size: 0.5, extra: 0, price: 4.5 }, expect: { pints: 4, cups: 7.5, cost: 18 }, tolerance: 1e-6 },
  ],
});
