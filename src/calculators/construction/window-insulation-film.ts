import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

const fmt = (n: number, d = 1) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'window-insulation-film',
  title: 'Window Insulation Film Needed',
  category: 'construction',
  description: 'Find how many window insulation film kits to buy for the windows you want to cover, from window sizes and a waste allowance, plus the total cost and spare film.',
  keywords: ['window insulation film calculator', 'how many window insulation kits', 'window shrink film coverage', 'winter window film', 'draft proof windows'],
  updated: '2026-11-30',
  inputs: [
    { id: 'count', label: 'Windows', type: 'number', default: 6, min: 1, step: 1, suffix: 'windows', info: 'Number of windows of this size.' },
    { id: 'w', label: 'Window width', type: 'number', default: 36, min: 1, step: 1, suffix: 'in', info: 'Width of the area the film must cover, in inches. Measure the frame, not just the glass.' },
    { id: 'h', label: 'Window height', type: 'number', default: 60, min: 1, step: 1, suffix: 'in', info: 'Height of the area to cover, in inches.' },
    { id: 'waste', label: 'Waste allowance', type: 'number', default: 10, min: 0, max: 100, step: 1, suffix: '%', info: 'Extra film for trimming and overlap. 10% is a sensible start.' },
    { id: 'kitSqFt', label: 'Film in one kit', type: 'number', default: 84, min: 1, step: 1, suffix: 'sq ft', info: 'Coverage printed on the package. Kits vary a lot, so check yours.' },
    { id: 'price', label: 'Price per kit (optional)', type: 'number', prefix: '$', default: 24, min: 0, step: 0.5, info: 'Leave at 0 to skip the cost.' },
  ],
  outputs: [
    { id: 'kits', label: 'Kits to buy', format: 'integer', primary: true, info: 'Window area × (1 + waste) ÷ film per kit, rounded up.' },
    { id: 'area', label: 'Window area', format: 'number', precision: 1, suffix: 'sq ft', info: 'Windows × width × height ÷ 144.' },
    { id: 'spare', label: 'Spare film', format: 'number', precision: 1, suffix: 'sq ft', info: 'Film in the kits minus the area with waste.' },
    { id: 'cost', label: 'Total cost', format: 'currency', info: 'Kits × price per kit.' },
  ],
  compute: (v) => {
    const n = num(v.count), w = num(v.w), h = num(v.h), ws = num(v.waste), k = num(v.kitSqFt), p = num(v.price) ?? 0;
    if ([n, w, h, ws, k].some((x) => x === null)) return { kits: null };
    if (n! <= 0 || w! <= 0 || h! <= 0 || k! <= 0 || ws! < 0 || p < 0) return { kits: null, error: 'Windows, sizes and kit coverage must be above 0; waste and price cannot be negative.' };
    const area = (n! * w! * h!) / 144;
    const need = area * (1 + ws! / 100);
    const kits = Math.ceil(need / k! - 1e-9);
    const spare = kits * k! - need;
    const cost = kits * p;
    return {
      kits, area, spare, cost,
      tone: 'ok',
      badge: `${kits} kits`,
      note: `${fmt(n!, 0)} windows of ${fmt(w!, 0)} × ${fmt(h!, 0)} in are ${fmt(area)} sq ft. With ${fmt(ws!, 0)}% waste that is ${fmt(need, 2)} sq ft, so ${kits} kits of ${fmt(k!, 0)} sq ft${p > 0 ? ` (${money(cost)})` : ''}.`,
      chart: {
        type: 'bar',
        title: 'Square feet',
        categories: ['Windows', 'With waste', 'In kits'],
        series: [{ name: 'Sq ft', values: [area, need, kits * k!] }],
        format: { format: 'number', precision: 1, suffix: ' sq ft' },
        highlight: 2,
      },
      steps: [
        `Area = ${fmt(n!, 0)} × ${fmt(w!, 0)} × ${fmt(h!, 0)} ÷ 144 = ${fmt(area, 2)} sq ft`,
        `With waste = ${fmt(area, 2)} × (1 + ${fmt(ws!, 0)}%) = ${fmt(need, 2)} sq ft`,
        `Kits = ${fmt(need, 2)} ÷ ${fmt(k!, 0)} = ${fmt(need / k!, 2)}, rounded up to ${kits}`,
        ...(p > 0 ? [`Cost = ${kits} × ${money(p)} = ${money(cost)}`] : []),
      ],
    };
  },
  content: {
    formula: [
      'Area = windows × width × height ÷ 144',
      'Film needed = area × (1 + waste %)',
      'Kits = film needed ÷ film per kit, rounded up',
    ],
    body: [
      'Shrink-to-fit window film traps a layer of still air against the glass, which cuts drafts in winter. Kits are sold by the square foot, so you need the total window area plus a little extra for trimming.',
      'Example: 6 windows of 36 × 60 in are 90 sq ft. With 10% waste that is 99 sq ft. A kit holds 84 sq ft, so you need 2 kits, which leaves 69 sq ft spare. At $24 a kit the total is $48.',
      'Kits are often sold as a set of several windows rather than one roll, so check the package size per window if your windows are large. Measure the area the film will stick to, which is the frame, not only the glass. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'How many kits for 6 windows?', a: 'Six windows of 36 × 60 in total 90 sq ft. With 10% waste it is 99 sq ft, so two 84 sq ft kits.' },
      { q: 'How much waste should I allow?', a: '10% is a common allowance for trimming. Use more if your windows are oddly shaped.' },
      { q: 'How much film for three 30 × 48 inch windows with a 42 sq ft kit?', a: 'Each window is 30 × 48 ÷ 144 = 10 sq ft, so 30 sq ft in all. With 10% waste it is 33 sq ft, which fits in one kit with 9 sq ft left over.' },
      { q: 'How many kits for ten 36 × 60 inch windows with 15% waste?', a: 'The windows total 150 sq ft, or 172.5 sq ft with waste. 172.5 ÷ 84 = 2.05, which rounds up to 3 kits. At $24 a kit that is $72, with 79.5 sq ft spare.' },
      { q: 'Why does a kit that just falls short mean buying another?', a: 'Kits are sold whole, so 2.05 kits of need still means 3 kits. If you are only slightly over, trimming the waste allowance or skipping one small window can save a kit.' },
      { q: 'Does the film cover the whole frame?', a: 'Measure the frame or the area where the tape sticks, since the film must overlap past the glass.' },
    ],
  },
  related: ['draft-sealing-payback', 'pipe-insulation-sleeves', 'thermostat-setback', 'attic-insulation-depth'],
  examples: [
    // 6*36*60/144 = 90; *1.1 = 99; 99/84 = 1.18 -> 2 kits; spare 168-99 = 69; cost 48
    { values: { count: 6, w: 36, h: 60, waste: 10, kitSqFt: 84, price: 24 }, expect: { area: 90, kits: 2, spare: 69, cost: 48 }, tolerance: 1e-9 },
    // 4*24*48/144 = 32; no waste; 32/40 -> 1 kit; spare 8; cost 15
    { values: { count: 4, w: 24, h: 48, waste: 0, kitSqFt: 40, price: 15 }, expect: { area: 32, kits: 1, spare: 8, cost: 15 }, tolerance: 1e-9 },
    // 3*30*48/144 = 30; x 1.1 = 33; 33/42 -> 1 kit; spare 42 - 33 = 9; cost 24
    { values: { count: 3, w: 30, h: 48, waste: 10, kitSqFt: 42, price: 24 }, expect: { area: 30, kits: 1, spare: 9, cost: 24 }, tolerance: 1e-9 },
    // 10*36*60/144 = 150; x 1.15 = 172.5; /84 = 2.05 -> 3 kits; spare 252 - 172.5 = 79.5; cost 72
    { values: { count: 10, w: 36, h: 60, waste: 15, kitSqFt: 84, price: 24 }, expect: { area: 150, kits: 3, spare: 79.5, cost: 72 }, tolerance: 1e-9 },
  ],
});
