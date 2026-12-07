import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const GAL_PER_FT3 = 7.48052;

export default defineCalculator({
  slug: 'leaf-bag-count',
  title: 'Leaf Bag Calculator',
  category: 'everyday',
  description: 'Work out how many yard waste bags your fallen leaves will fill, from lawn area, leaf depth and bag size, plus what the bags cost.',
  keywords: ['how many leaf bags do i need', 'leaf bag calculator', 'yard waste bags needed', 'how many bags of leaves per lawn', 'leaf volume calculator'],
  updated: '2026-12-04',
  inputs: [
    { id: 'area', label: 'Area covered by leaves', type: 'number', suffix: 'sq ft', default: 2000, min: 0, step: 50, info: 'Length × width of the yard or beds under the leaves.' },
    { id: 'depth', label: 'Average leaf depth', type: 'number', suffix: 'in', default: 3, min: 0, step: 0.5, info: 'Loose, uncompacted depth.' },
    { id: 'bag', label: 'Bag size', type: 'number', suffix: 'gal', default: 30, min: 1, step: 1, info: 'Common paper yard bags are 30 gallons.' },
    { id: 'squash', label: 'Packing ratio', type: 'number', default: 2, min: 1, step: 0.25, info: 'How many loose volumes fit in one bag volume. Stuffing by hand is about 2; shredded leaves can be 4 or more.' },
    { id: 'price', label: 'Price per bag', type: 'number', prefix: '$', default: 0.5, min: 0, step: 0.05, info: 'Leave at 0 if your town supplies bags.' },
  ],
  outputs: [
    { id: 'bags', label: 'Bags needed', format: 'integer', primary: true, info: 'Rounded up to whole bags.' },
    { id: 'volume', label: 'Loose leaf volume', format: 'number', suffix: 'cu ft', info: 'Area × depth.' },
    { id: 'cost', label: 'Cost of bags', format: 'currency', info: 'Bags × price.' },
  ],
  compute: (v) => {
    const a = num(v.area), d = num(v.depth), b = num(v.bag), s = num(v.squash), p = num(v.price);
    if ([a, d, b, s, p].some((x) => x === null)) return { bags: null };
    const A = a as number, D = d as number, B = b as number, S = s as number, P = p as number;
    if (A < 0 || D < 0 || P < 0) return { bags: null, error: 'Enter amounts of zero or more.' };
    if (B <= 0 || S < 1) return { bags: null, error: 'Bag size must be above zero and the packing ratio at least 1.' };
    const volume = (A * D) / 12;
    const bagFt3 = (B / GAL_PER_FT3) * S;
    const raw = volume / bagFt3;
    const bags = Math.ceil(raw - 1e-9);
    const cost = bags * P;
    return {
      bags, volume, cost,
      tone: 'ok',
      chart: { type: 'bar' as const, title: 'Bags by packing ratio', categories: ['No packing', 'Your ratio', 'Shredded (4×)'], series: [{ name: 'Bags', values: [Math.ceil(volume / (B / GAL_PER_FT3) - 1e-9), bags, Math.ceil(volume / ((B / GAL_PER_FT3) * 4) - 1e-9)] }], format: { format: 'integer' as const }, highlight: 1 },
      badge: `${fmt(raw, 1)} bags before rounding up`,
      note: 'Wet leaves pack tighter and weigh more, so fill bags only as full as you can lift.',
      steps: [
        `Loose volume = ${fmt(A, 0)} × ${fmt(D, 1)} ÷ 12 = ${fmt(volume, 1)} cu ft`,
        `One bag holds ${fmt(B, 0)} ÷ ${GAL_PER_FT3} × ${fmt(S, 2)} = ${fmt(bagFt3, 2)} cu ft of loose leaves`,
        `Bags = ${fmt(volume, 1)} ÷ ${fmt(bagFt3, 2)} = ${fmt(raw, 2)}, rounded up to ${bags}`,
      ],
    };
  },
  content: {
    formula: ['Loose volume (cu ft) = area (sq ft) × depth (in) ÷ 12', 'Bag volume (cu ft) = gallons ÷ 7.48052', 'Bags = loose volume ÷ (bag volume × packing ratio), rounded up'],
    body: [
      'Raking is the easy part to guess and the bag count is the part that surprises people. This estimates the number of bags from the area, the depth of leaves and the size of bag.',
      'The packing ratio is your own estimate and the biggest source of error. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'How many 30-gallon bags for a 2,000 sq ft yard?', a: 'At 3 inches deep, loose volume is 500 cu ft. A 30-gallon bag is 4.01 cu ft, or 8.02 cu ft at a packing ratio of 2, so you need 63 bags.' },
      { q: 'What packing ratio should I use?', a: 'About 2 for leaves stuffed by hand. Mulching with a mower first can raise it to 4 or more.' },
      { q: 'Can I skip the bags?', a: 'Often. Mulching leaves into the lawn or composting them needs no bags.' },
      { q: 'Does it include bag costs?', a: 'Yes, at the price you enter. Set it to 0 if bags are free.' },
    ],
  },
  related: ['mulch', 'lawn-seed-fertilizer', 'lawn-mowing-diy-vs-service', 'weekday-count-in-year'],
  examples: [
    // 2000*3/12=500; 30/7.48052=4.010416; *2=8.020832; 500/8.020832=62.34 -> 63; cost 31.5
    { values: { area: 2000, depth: 3, bag: 30, squash: 2, price: 0.5 }, expect: { bags: 63, volume: 500, cost: 31.5 }, tolerance: 1e-6 },
    // 600*4/12=200; 200/4.010416=49.87 -> 50 bags
    { values: { area: 600, depth: 4, bag: 30, squash: 1, price: 0 }, expect: { bags: 50, volume: 200, cost: 0 }, tolerance: 1e-6 },
  ],
});
