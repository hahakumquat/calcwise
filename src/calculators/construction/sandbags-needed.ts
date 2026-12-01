import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'sandbags-needed',
  title: 'Sandbags Needed Calculator',
  category: 'construction',
  description: 'How many sandbags for a wall or barrier? Enter wall length, height, bag size and wall thickness to get bags per layer, layers and the total to fill.',
  keywords: ['how many sandbags do i need', 'sandbag calculator', 'sandbag wall calculator', 'sandbags per foot', 'sandbags needed for a barrier'],
  updated: '2026-12-01',
  inputs: [
    { id: 'length', label: 'Wall length', type: 'number', suffix: 'ft', default: 20, min: 0, step: 1, info: 'Length of the barrier in feet.' },
    { id: 'height', label: 'Wall height', type: 'number', suffix: 'in', default: 12, min: 0, step: 1, info: 'How tall the wall should be, in inches.' },
    { id: 'bagLen', label: 'Length of a filled bag', type: 'number', suffix: 'in', default: 24, min: 1, step: 1, info: 'Measure a filled bag laid flat. Filled bags are shorter than empty ones.' },
    { id: 'bagHt', label: 'Height of a laid bag', type: 'number', suffix: 'in', default: 4, min: 1, step: 0.5, info: 'How much height each layer adds once the bag is in place.' },
    { id: 'across', label: 'Bags across the wall thickness', type: 'number', default: 2, min: 1, step: 1, info: 'Bags laid side by side in each layer. 1 is a single line of bags.' },
    { id: 'spare', label: 'Spare bags', type: 'number', suffix: '%', default: 10, min: 0, step: 5, info: 'A cushion for torn and badly filled bags.' },
    { id: 'price', label: 'Price per bag', type: 'number', prefix: '$', default: 1.5, min: 0, step: 0.25, info: 'Empty bags, or filled bags if you buy them ready.' },
  ],
  outputs: [
    { id: 'bags', label: 'Bags to fill', format: 'integer', primary: true, info: 'Bags per layer × layers × bags across, plus spare, rounded up.' },
    { id: 'perLayer', label: 'Bags per layer', format: 'integer', info: 'Wall length ÷ bag length, rounded up.' },
    { id: 'layers', label: 'Layers', format: 'integer', info: 'Wall height ÷ bag height, rounded up.' },
    { id: 'cost', label: 'Cost of bags', format: 'currency', info: 'Bags × price per bag. Sand or soil is extra.' },
  ],
  compute: (v) => {
    const l = num(v.length), h = num(v.height), bl = num(v.bagLen), bh = num(v.bagHt), a = num(v.across), s = num(v.spare), p = num(v.price);
    if ([l, h, bl, bh, a, s, p].some((q) => q === null)) return { bags: null };
    if (l! <= 0 || h! <= 0 || bl! <= 0 || bh! <= 0 || a! < 1 || s! < 0 || p! < 0) return { bags: null, error: 'Enter a wall length, height, bag length and bag height above 0, at least 1 bag across, and spare and price of 0 or more.' };
    const perLayer = Math.ceil(Math.round(((l! * 12) / bl!) * 1e9) / 1e9);
    const layers = Math.ceil(Math.round((h! / bh!) * 1e9) / 1e9);
    const across = Math.ceil(a!);
    const base = perLayer * layers * across;
    const bags = Math.ceil(Math.round(base * (1 + s! / 100) * 1e9) / 1e9);
    const cost = bags * p!;
    return {
      bags, perLayer, layers, cost,
      tone: 'ok',
      badge: `${fmt(bags)} bags`,
      note: 'This is arithmetic for stacking bags in a simple wall. It is not flood engineering. Stagger the joints, and follow your local emergency management office for flood advice.',
      chart: {
        type: 'bar',
        title: 'Bags',
        categories: ['Before spare', 'Bags to fill'],
        series: [{ name: 'Bags', values: [base, bags] }],
        format: { format: 'integer' },
      },
      steps: [
        `Per layer = ${fmt(l!)} ft × 12 ÷ ${fmt(bl!)} in = ${fmt(+((l! * 12) / bl!).toFixed(2))}, rounded up = ${fmt(perLayer)}`,
        `Layers = ${fmt(h!)} ÷ ${fmt(bh!)} = ${fmt(+(h! / bh!).toFixed(2))}, rounded up = ${fmt(layers)}`,
        `Bags = ${fmt(perLayer)} × ${fmt(layers)} × ${fmt(across)} = ${fmt(base)}`,
        `With ${fmt(s!)}% spare = ${fmt(bags)} bags; cost = ${fmt(bags)} × $${fmt(p!)} = $${fmt(+cost.toFixed(2))}`,
      ],
    };
  },
  content: {
    formula: ['Bags per layer = wall length (in) ÷ filled bag length, rounded up', 'Layers = wall height ÷ laid bag height, rounded up', 'Bags = per layer × layers × bags across, plus spare', 'Cost = bags × price per bag'],
    body: [
      'A sandbag wall is a stack of layers. Count the bags along the length of one layer, multiply by the number of layers it takes to reach the height you want, then by the number of bags side by side. A 20 ft wall of 24 inch bags needs 10 bags per layer. At 4 inches per layer, 12 inches high is 3 layers, and 2 bags across makes 60 bags.',
      'The numbers that matter most are your own bag measurements. Filled bags are shorter and flatter than they look empty, so measure one that you have filled and laid down. Add spare bags for tears and for bags that end up poorly filled.',
      'This only does the counting. It does not say how high or thick a barrier should be for a given flood. For that, ask your local emergency management office. Everything runs in your browser and nothing is stored.',
    ],
    sections: [],
    faq: [
      { q: 'How many sandbags for a 20 ft wall 12 inches high?', a: 'With 24 inch bags, 20 ft is 240 in, so 10 bags per layer. At 4 inches per layer you need 3 layers. With 2 bags across that is 10 × 3 × 2 = 60 bags, and with 10% spare, 66 bags.' },
      { q: 'How much do 66 bags cost at $1.50?', a: '66 × $1.50 = $99. This is for the bags only; sand or soil is extra.' },
      { q: 'How big is a filled sandbag?', a: 'It varies with the bag and how full it is. Measure one you filled, then enter its length and the height it adds to a layer.' },
      { q: 'Is this enough to stop a flood?', a: 'This tool only counts bags. Barrier height and design depend on your situation, so follow local emergency management advice.' },
    ],
    sources: [],
  },
  related: ['gravel', 'square-footage', 'fence-post-concrete'],
  examples: [
    // 20*12/24 = 10 per layer; 12/4 = 3 layers; 10*3*2 = 60; *1.1 = 66; 66*1.5 = 99
    { values: { length: 20, height: 12, bagLen: 24, bagHt: 4, across: 2, spare: 10, price: 1.5 }, expect: { bags: 66, perLayer: 10, layers: 3, cost: 99 }, tolerance: 1e-9 },
    // 10*12/20 = 6; 16/4 = 4; 6*4*1 = 24; spare 0; 24*2 = 48
    { values: { length: 10, height: 16, bagLen: 20, bagHt: 4, across: 1, spare: 0, price: 2 }, expect: { bags: 24, perLayer: 6, layers: 4, cost: 48 }, tolerance: 1e-9 },
  ],
});
