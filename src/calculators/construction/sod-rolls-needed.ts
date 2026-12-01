import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'sod-rolls-needed',
  title: 'Sod Calculator: Rolls Needed',
  category: 'construction',
  description: 'How many rolls of sod for your lawn? Enter lawn length, width, waste and roll size to get square feet, rolls to order and the total cost.',
  keywords: ['sod calculator', 'how much sod do i need', 'sod rolls needed', 'sod per square foot', 'how many rolls of sod'],
  updated: '2026-12-01',
  inputs: [
    { id: 'length', label: 'Lawn length', type: 'number', suffix: 'ft', default: 30, min: 0, step: 1, info: 'Length of the area to cover, in feet.' },
    { id: 'width', label: 'Lawn width', type: 'number', suffix: 'ft', default: 20, min: 0, step: 1, info: 'Width of the area to cover, in feet. For an odd shape, split it into rectangles.' },
    { id: 'waste', label: 'Extra for cuts and waste', type: 'number', suffix: '%', default: 5, min: 0, step: 1, info: 'Edges, curves and trimming use extra sod. 5 to 10 percent is a common cushion.' },
    { id: 'roll', label: 'Area per roll', type: 'number', suffix: 'sq ft', default: 10, min: 0, step: 1, info: 'Check your supplier. A roll 2 ft by 5 ft covers 10 sq ft; sizes vary.' },
    { id: 'price', label: 'Price per roll', type: 'number', prefix: '$', default: 5, min: 0, step: 0.25, info: 'What one roll costs, before delivery.' },
  ],
  outputs: [
    { id: 'rolls', label: 'Rolls to order', format: 'integer', primary: true, info: 'Area with extra ÷ area per roll, rounded up.' },
    { id: 'area', label: 'Lawn area', format: 'number', precision: 0, suffix: 'sq ft', info: 'Length × width.' },
    { id: 'areaExtra', label: 'Area with extra', format: 'number', precision: 1, suffix: 'sq ft', info: 'Area × (1 + extra ÷ 100).' },
    { id: 'cost', label: 'Sod cost', format: 'currency', info: 'Rolls × price per roll.' },
  ],
  compute: (v) => {
    const l = num(v.length), w = num(v.width), x = num(v.waste), r = num(v.roll), p = num(v.price);
    if ([l, w, x, r, p].some((q) => q === null)) return { rolls: null };
    if (l! <= 0 || w! <= 0 || r! <= 0 || x! < 0 || p! < 0) return { rolls: null, error: 'Enter a length, width and roll area above 0, and extra and price of 0 or more.' };
    const area = l! * w!;
    const areaExtra = Math.round(area * (1 + x! / 100) * 1e9) / 1e9;
    const rolls = Math.ceil(Math.round((areaExtra / r!) * 1e9) / 1e9);
    const cost = rolls * p!;
    return {
      rolls, area, areaExtra, cost,
      tone: 'good',
      badge: `${fmt(rolls)} rolls, about $${fmt(+cost.toFixed(2))}`,
      note: 'Order a little extra and lay sod the day it arrives. Rolls are usually sold by the roll, the square foot or the pallet, so check how your supplier prices it.',
      chart: {
        type: 'bar',
        title: 'Square feet',
        categories: ['Lawn area', 'With extra', 'Rolls bought'],
        series: [{ name: 'Sq ft', values: [+area.toFixed(1), +areaExtra.toFixed(1), +(rolls * r!).toFixed(1)] }],
        format: { format: 'number', precision: 0 },
      },
      steps: [
        `Area = ${fmt(l!)} × ${fmt(w!)} = ${fmt(+area.toFixed(2))} sq ft`,
        `With ${fmt(x!)}% extra = ${fmt(+areaExtra.toFixed(2))} sq ft`,
        `Rolls = ${fmt(+areaExtra.toFixed(2))} ÷ ${fmt(r!)}, rounded up = ${fmt(rolls)}`,
        `Cost = ${fmt(rolls)} × $${fmt(p!)} = $${fmt(+cost.toFixed(2))}`,
      ],
    };
  },
  content: {
    formula: ['Area = length × width', 'Area with extra = area × (1 + extra ÷ 100)', 'Rolls = area with extra ÷ area per roll, rounded up', 'Cost = rolls × price per roll'],
    body: [
      'Sod is sold in rolls or slabs that cover a set area, so the order is simple arithmetic: lawn area, plus a cushion for cuts, divided by what one roll covers. A 30 ft by 20 ft lawn is 600 square feet. With 5% extra that is 630 square feet, which is 63 rolls of 10 square feet.',
      'Measure the lawn, or break an odd shape into rectangles and add them up. Curves, corners and edges around beds and paths waste more sod than a plain rectangle, so raise the extra percentage for those.',
      'Roll size and price differ by grower and by grass type, so use your supplier figures. Everything runs in your browser and nothing is stored. See also the square footage, mulch and lawn seed calculators.',
    ],
    sections: [],
    faq: [
      { q: 'How many rolls of sod for a 30 ft by 20 ft lawn?', a: '30 × 20 = 600 sq ft. With 5% extra that is 630 sq ft, and at 10 sq ft per roll you need 63 rolls.' },
      { q: 'How much will that cost?', a: 'At $5 per roll, 63 rolls cost $315.' },
      { q: 'How much extra sod should I order?', a: 'A cushion of 5 to 10 percent is common. Use more for curved edges and small, irregular areas.' },
      { q: 'What if my rolls are a different size?', a: 'Change the area per roll. A roll of 2 ft by 5 ft covers 10 sq ft, but some growers sell bigger slabs or rolls.' },
    ],
    sources: [],
  },
  related: ['square-footage', 'mulch', 'lawn-seed-fertilizer'],
  examples: [
    // 30*20 = 600; *1.05 = 630; /10 = 63 rolls; 63*5 = 315
    { values: { length: 30, width: 20, waste: 5, roll: 10, price: 5 }, expect: { rolls: 63, area: 600, areaExtra: 630, cost: 315 }, tolerance: 1e-9 },
    // 25*10 = 250; *1.1 = 275; /10 = 27.5 -> 28 rolls; 28*4 = 112
    { values: { length: 25, width: 10, waste: 10, roll: 10, price: 4 }, expect: { rolls: 28, area: 250, areaExtra: 275, cost: 112 }, tolerance: 1e-9 },
  ],
});
