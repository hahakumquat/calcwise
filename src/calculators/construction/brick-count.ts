import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'brick-count',
  title: 'Brick Count Calculator',
  category: 'construction',
  description: 'How many bricks for a wall? Enter wall size, openings, brick face size with mortar joint and waste to get bricks to buy, pallets and the total brick cost.',
  keywords: ['how many bricks do i need', 'brick calculator', 'bricks per square foot', 'brick wall calculator', 'brick pallet count'],
  updated: '2026-12-01',
  inputs: [
    { id: 'length', label: 'Wall length', type: 'number', suffix: 'ft', default: 20, min: 0, step: 1, info: 'Total length of the wall.' },
    { id: 'height', label: 'Wall height', type: 'number', suffix: 'ft', default: 6, min: 0, step: 0.5, info: 'Height of the wall.' },
    { id: 'openings', label: 'Openings (doors, windows)', type: 'number', suffix: 'sq ft', default: 20, min: 0, step: 1, info: 'Total area you will not cover with brick.' },
    { id: 'brickL', label: 'Brick face length incl. joint', type: 'number', suffix: 'in', default: 8, min: 0.1, step: 0.125, info: 'Brick length plus one mortar joint. A modular brick is about 8 in.' },
    { id: 'brickH', label: 'Brick face height incl. joint', type: 'number', suffix: 'in', default: 2.625, min: 0.1, step: 0.125, info: 'Brick height plus one mortar joint. A modular brick is about 2.625 in.' },
    { id: 'waste', label: 'Waste allowance', type: 'number', suffix: '%', default: 5, min: 0, step: 1, info: 'Cuts and breakage. 5 to 10% is common.' },
    { id: 'price', label: 'Price per brick', type: 'number', prefix: '$', default: 0.85, min: 0, step: 0.05, info: 'From your supplier.' },
    { id: 'pallet', label: 'Bricks per pallet', type: 'number', default: 500, min: 1, step: 50, info: 'Check with your supplier; pallets vary by brick type.' },
  ],
  outputs: [
    { id: 'bricks', label: 'Bricks to buy', format: 'integer', primary: true, info: 'Net area ÷ face area × (1 + waste), rounded up.' },
    { id: 'area', label: 'Wall area to cover', format: 'number', precision: 1, suffix: 'sq ft', info: 'Length × height − openings.' },
    { id: 'base', label: 'Bricks before waste', format: 'integer', info: 'Net area ÷ face area, rounded up.' },
    { id: 'pallets', label: 'Pallets', format: 'integer', info: 'Bricks to buy ÷ bricks per pallet, rounded up.' },
    { id: 'cost', label: 'Brick cost', format: 'currency', info: 'Bricks to buy × price per brick.' },
  ],
  compute: (v) => {
    const l = num(v.length), h = num(v.height), o = num(v.openings), bl = num(v.brickL), bh = num(v.brickH), w = num(v.waste), p = num(v.price), pal = num(v.pallet);
    if ([l, h, o, bl, bh, w, p, pal].some((x) => x === null)) return { bricks: null };
    if (l! <= 0 || h! <= 0 || o! < 0 || bl! <= 0 || bh! <= 0 || w! < 0 || p! < 0 || pal! < 1) return { bricks: null, error: 'Enter a wall length, height and brick size above 0, and openings, waste and price of 0 or more.' };
    const area = l! * h! - o!;
    if (area <= 0) return { bricks: null, error: 'Openings cannot be as large as the whole wall.' };
    const raw = (area * 144) / (bl! * bh!);
    const bricks = Math.ceil(raw * (1 + w! / 100) - 1e-9);
    const base = Math.ceil(raw - 1e-9);
    const pallets = Math.ceil(bricks / pal! - 1e-9);
    const cost = bricks * p!;
    return {
      bricks,
      area,
      base,
      pallets,
      cost,
      chart: {
        type: 'bar',
        title: 'Bricks needed',
        categories: ['Before waste', 'With waste'],
        series: [{ name: 'Bricks', values: [base, bricks] }],
        format: { format: 'integer' },
      },
      tone: 'good',
      badge: `${fmt(bricks)} bricks, ${pallets} ${pallets === 1 ? 'pallet' : 'pallets'}`,
      steps: [
        `Area = ${fmt(l!)} × ${fmt(h!)} − ${fmt(o!)} = ${fmt(+area.toFixed(2))} sq ft`,
        `Bricks = ${fmt(+(area * 144).toFixed(1))} sq in ÷ (${fmt(bl!)} × ${fmt(bh!)}) = ${fmt(+raw.toFixed(2))}`,
        `With ${fmt(w!)}% waste = ${fmt(+(raw * (1 + w! / 100)).toFixed(2))}, rounded up = ${fmt(bricks)}`,
      ],
      note: 'Use the brick size including one mortar joint. Corners, patterns and thicker walls change the count, so confirm with your supplier.',
    };
  },
  content: {
    formula: [
      'Wall area = length × height − openings (sq ft)',
      'Bricks = area × 144 ÷ (face length × face height) × (1 + waste ÷ 100), rounded up',
      'Pallets = bricks ÷ bricks per pallet, rounded up',
    ],
    body: [
      'A single-layer brick wall needs one brick for every face-sized patch of wall. Each patch includes half of the surrounding mortar joints, which is why the face size is the brick size plus one joint.',
      'Add a waste allowance for cuts and breakage, then round up because you cannot buy part of a brick. Enter your own brick price and pallet size to see the cost.',
      'Everything runs in your browser and nothing is stored. See also the concrete block wall and paint calculators.',
    ],
    sections: [],
    faq: [
      { q: 'How many bricks for a 20 ft by 6 ft wall with 20 sq ft of openings?', a: 'The wall area is 20 × 6 − 20 = 100 sq ft, which is 14,400 sq in. Each brick covers 8 × 2.625 = 21 sq in, so you need 685.7, or 686 bricks before waste. With 5% waste that is 720 bricks.' },
      { q: 'How much do 720 bricks cost at $0.85 each?', a: '720 × $0.85 = $612.' },
      { q: 'How many pallets is that?', a: 'At 500 bricks per pallet, 720 ÷ 500 = 1.44, so 2 pallets.' },
      { q: 'Why add a waste allowance?', a: 'Some bricks are cut to fit or break in transit. 5 to 10% is typical, and you can set your own.' },
    ],
    sources: [],
  },
  related: ['concrete-block-wall', 'paint', 'tile'],
  examples: [
    // area 20*6-20 = 100 sq ft = 14400 sq in; face 8*2.625 = 21; raw 685.714 -> 686; *1.05 = 720; pallets ceil(1.44)=2; cost 720*0.85 = 612
    { values: { length: 20, height: 6, openings: 20, brickL: 8, brickH: 2.625, waste: 5, price: 0.85, pallet: 500 }, expect: { bricks: 720, area: 100, base: 686, pallets: 2, cost: 612 }, tolerance: 1e-6 },
    // area 10*4 = 40 sq ft = 5760 sq in; raw 5760/21 = 274.286 -> 275; *1.10 = 301.714 -> 302; pallets 1; cost 302*0.9 = 271.8
    { values: { length: 10, height: 4, openings: 0, brickL: 8, brickH: 2.625, waste: 10, price: 0.9, pallet: 500 }, expect: { bricks: 302, area: 40, base: 275, pallets: 1, cost: 271.8 }, tolerance: 1e-6 },
  ],
});
