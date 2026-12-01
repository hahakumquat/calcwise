import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'fish-tank-stocking',
  title: 'Fish Tank Stocking Calculator (Inch Per Gallon)',
  category: 'everyday',
  description: 'How many fish fit in your tank? Enter gallons, fish length and what you already own to get the inch-per-gallon capacity, room left and how many more fish.',
  keywords: ['how many fish in a 20 gallon tank', 'fish tank stocking calculator', 'inch per gallon rule', 'aquarium stocking calculator', 'how many fish can i add'],
  updated: '2026-12-01',
  inputs: [
    { id: 'gallons', label: 'Tank size', type: 'number', suffix: 'gal', default: 20, min: 0, step: 1, info: 'Water volume of the tank in US gallons.' },
    { id: 'rule', label: 'Inches of fish per gallon', type: 'number', default: 1, min: 0, step: 0.1, info: 'The rule of thumb is 1 inch of adult fish per gallon. It is rough; use a lower number for messy, big-bodied or active fish.' },
    { id: 'length', label: 'Adult length of each fish', type: 'number', suffix: 'in', default: 2.5, min: 0.1, step: 0.1, info: 'Full grown length, not the size at the store.' },
    { id: 'owned', label: 'Fish already in the tank', type: 'number', default: 3, min: 0, step: 1, info: 'Assumed to be the same adult length as the new fish.' },
  ],
  outputs: [
    { id: 'more', label: 'More fish you can add', format: 'integer', primary: true, info: 'Room left in inches ÷ adult length, rounded down.' },
    { id: 'capacity', label: 'Capacity', format: 'number', precision: 1, suffix: 'in of fish', info: 'Gallons × inches per gallon.' },
    { id: 'maxFish', label: 'Most fish in an empty tank', format: 'integer', info: 'Capacity ÷ adult length, rounded down.' },
    { id: 'room', label: 'Room left', format: 'number', precision: 1, suffix: 'in', info: 'Capacity minus fish already owned × length.' },
  ],
  compute: (v) => {
    const g = num(v.gallons), r = num(v.rule), l = num(v.length), o = num(v.owned);
    if ([g, r, l, o].some((x) => x === null)) return { more: null };
    if (g! < 0 || r! < 0 || l! <= 0 || o! < 0) return { more: null, error: 'Enter a fish length above 0 and other values of 0 or more.' };
    const capacity = g! * r!;
    const maxFish = Math.floor(capacity / l! + 1e-9);
    const used = o! * l!;
    const room = capacity - used;
    const more = Math.max(0, Math.floor(room / l! + 1e-9));
    const over = room < -1e-9;
    return {
      more, capacity, maxFish, room,
      tone: over ? 'warn' : 'ok',
      badge: over ? 'Tank is over the rule' : `Room for ${more} more`,
      note: `A ${fmt(g!)} gallon tank at ${fmt(r!)} inch per gallon holds ${fmt(+capacity.toFixed(1))} inches of fish, about ${maxFish} fish of ${fmt(l!)} inches. The inch-per-gallon rule is rough: fish shape, activity and filtration matter more than length alone.`,
      chart: {
        type: 'bar',
        title: 'Inches of fish (in)',
        categories: ['Capacity', 'In tank now', 'Room left'],
        series: [{ name: 'Inches', values: [+capacity.toFixed(2), +used.toFixed(2), +Math.max(0, room).toFixed(2)] }],
        format: { format: 'number', precision: 1 },
      },
      steps: [
        `Capacity = ${fmt(g!)} gal × ${fmt(r!)} = ${fmt(+capacity.toFixed(2))} in`,
        `In tank = ${fmt(o!)} × ${fmt(l!)} = ${fmt(+used.toFixed(2))} in; room left = ${fmt(+room.toFixed(2))} in`,
        `More fish = floor(${fmt(+room.toFixed(2))} ÷ ${fmt(l!)}) = ${more}`,
      ],
    };
  },
  content: {
    formula: ['Capacity (in) = gallons × inches per gallon', 'Room left = capacity − fish owned × adult length', 'More fish = floor(room left ÷ adult length)'],
    body: [
      'The inch-per-gallon rule says a tank can hold about one inch of adult fish for every gallon of water. A 20 gallon tank gives 20 inches, which is 8 fish at 2.5 inches each. With 3 already in the tank, 12.5 inches are left, enough for 5 more.',
      'The rule is rough. It ignores body shape, how messy a species is, how active it is, and whether it needs a school. A chunky goldfish needs far more water than a slim tetra of the same length. Treat the answer as an upper limit, not a target, and enter a lower inches-per-gallon number if you want a safer margin.',
      'Use full grown length, add fish slowly, and let your filter catch up between additions. Check the care needs of each species before buying.',
    ],
    sections: [],
    faq: [
      { q: 'How many fish can I put in a 20 gallon tank?', a: 'At 1 inch per gallon and 2.5 inch adult fish, 8 fish. That is 20 inches of fish in total.' },
      { q: 'How many more fish can I add?', a: 'With 3 fish of 2.5 inches already in a 20 gallon tank, 12.5 inches are left, so 5 more fish.' },
      { q: 'Is the inch-per-gallon rule accurate?', a: 'No, it is only a rough guide. Body shape, waste, activity and filtration all change how many fish a tank can really hold.' },
      { q: 'Should I use adult size or current size?', a: 'Adult size. Fish grow, so stocking by their size in the store will overfill the tank later.' },
    ],
    sources: [
      { label: 'Wikipedia: Aquarium', url: 'https://en.wikipedia.org/wiki/Aquarium' },
    ],
  },
  related: ['aquarium-water-change', 'pet-food-duration', 'bird-seed-needed'],
  examples: [
    // capacity 20*1 = 20; max floor(20/2.5)=8; used 3*2.5 = 7.5; room 12.5; more floor(12.5/2.5)=5
    { values: { gallons: 20, rule: 1, length: 2.5, owned: 3 }, expect: { capacity: 20, maxFish: 8, room: 12.5, more: 5 }, tolerance: 1e-9 },
    // capacity 10*1 = 10; max floor(10/3)=3; used 4*3 = 12; room -2; more 0
    { values: { gallons: 10, rule: 1, length: 3, owned: 4 }, expect: { capacity: 10, maxFish: 3, room: -2, more: 0 }, tolerance: 1e-9 },
  ],
});
