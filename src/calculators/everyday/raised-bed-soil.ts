import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { ceilSafe } from '../../lib/helpers/everyday';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'raised-bed-soil',
  title: 'Raised Bed Soil Calculator',
  category: 'everyday',
  description: 'Work out the cubic feet, cubic yards and bags of soil needed to fill a raised garden bed, with an allowance for settling. Enter the bed size and bag size.',
  keywords: ['how much soil for a raised bed', 'raised bed soil calculator', 'cubic feet of soil', 'bags of garden soil', 'cubic yards of soil'],
  updated: '2026-12-01',
  inputs: [
    { id: 'length', label: 'Bed length', type: 'number', suffix: 'ft', default: 8, min: 0, step: 0.5, info: 'Inside length of the bed in feet.' },
    { id: 'width', label: 'Bed width', type: 'number', suffix: 'ft', default: 4, min: 0, step: 0.5, info: 'Inside width of the bed in feet.' },
    { id: 'depth', label: 'Fill depth', type: 'number', suffix: 'in', default: 12, min: 0, step: 1, info: 'How deep the soil will be, in inches.' },
    { id: 'allow', label: 'Settling allowance', type: 'number', suffix: '%', default: 10, min: 0, step: 1, info: 'Extra soil to cover settling. The default is an example; use what suits your mix.' },
    { id: 'bag', label: 'Bag size', type: 'number', suffix: 'ft³', default: 2, min: 0, step: 0.5, info: 'Cubic feet per bag, printed on the bag.' },
  ],
  outputs: [
    { id: 'cuft', label: 'Soil to fill the bed', format: 'number', precision: 2, suffix: 'ft³', primary: true, info: 'Length × width × depth ÷ 12.' },
    { id: 'cuyd', label: 'Cubic yards', format: 'number', precision: 3, suffix: 'yd³', info: 'Cubic feet ÷ 27. Bulk soil is sold by the cubic yard.' },
    { id: 'withAllow', label: 'With settling allowance', format: 'number', precision: 2, suffix: 'ft³', info: 'Cubic feet × (1 + allowance).' },
    { id: 'bags', label: 'Bags to buy', format: 'integer', info: 'Cubic feet with allowance ÷ bag size, rounded up.' },
  ],
  compute: (v) => {
    const L = num(v.length), W = num(v.width), d = num(v.depth), a = num(v.allow), b = num(v.bag);
    if ([L, W, d, a, b].some((x) => x === null)) return { cuft: null };
    if (L! < 0 || W! < 0 || d! < 0 || a! < 0 || b! <= 0) return { cuft: null, error: 'Enter sizes and allowance of 0 or more, and a bag size above 0.' };
    const cuft = (L! * W! * d!) / 12;
    const cuyd = cuft / 27;
    const withAllow = cuft * (1 + a! / 100);
    const bags = ceilSafe(withAllow / b!);
    return {
      cuft,
      cuyd,
      withAllow,
      bags,
      tone: 'ok',
      badge: `${bags} bags of ${fmt(b!)} ft³`,
      chart: {
        type: 'bar',
        title: 'Soil volume in cubic feet',
        categories: ['Bed volume', 'With allowance', 'Bags bought'],
        series: [{ name: 'ft³', values: [+cuft.toFixed(2), +withAllow.toFixed(2), +(bags * b!).toFixed(2)] }],
        format: { format: 'number' },
      },
      steps: [
        `Volume = ${fmt(L!)} × ${fmt(W!)} × ${fmt(d!)} ÷ 12 = ${fmt(+cuft.toFixed(2))} ft³ = ${fmt(+cuyd.toFixed(3))} yd³`,
        `With ${fmt(a!)}% allowance = ${fmt(+withAllow.toFixed(2))} ft³`,
        `Bags = ${fmt(+withAllow.toFixed(2))} ÷ ${fmt(b!)} = ${fmt(+(withAllow / b!).toFixed(2))}, rounded up to ${bags}`,
      ],
      note: cuyd >= 2 ? 'At 2 yd³ or more, bulk delivery is often cheaper than bags. Compare local prices.' : undefined,
    };
  },
  content: {
    formula: ['Cubic feet = length × width × depth in inches ÷ 12', 'Cubic yards = cubic feet ÷ 27', 'Bags = cubic feet × (1 + allowance) ÷ bag size, rounded up'],
    body: [
      'Multiply the inside length and width of the bed in feet by the fill depth in feet (inches divided by 12). An 8 ft by 4 ft bed filled 12 inches deep holds 32 cubic feet, which is 1.185 cubic yards.',
      'Fresh soil and compost settle after watering, so the calculator adds an allowance. The 10% default is an example, not a standard. At 10%, 32 cubic feet becomes 35.2, which is 18 bags of 2 cubic feet.',
      'Bagged soil suits small beds. For several cubic yards, ask a local supplier about bulk delivery. For other materials see the mulch and gravel calculators.',
    ],
    sections: [],
    faq: [
      { q: 'How much soil do I need for an 8x4 raised bed 12 inches deep?', a: '32 cubic feet, or 1.185 cubic yards. With a 10% settling allowance that is 35.2 cubic feet, so 18 bags of 2 cubic feet.' },
      { q: 'How many cubic feet are in a cubic yard?', a: '27. Divide cubic feet by 27 to get cubic yards.' },
      { q: 'Do I need the settling allowance?', a: 'It is optional. Set it to 0 to get the exact volume of the bed. Soil often sinks a little after the first watering, so a small allowance avoids a second trip.' },
      { q: 'Why are bags rounded up?', a: 'You cannot buy part of a bag, so the count is rounded up to the next whole bag.' },
    ],
    sources: [],
  },
  related: ['mulch', 'gravel', 'lawn-seed-fertilizer'],
  examples: [
    // 8*4*12/12 = 32; /27 = 1.185185; *1.1 = 35.2; /2 = 17.6 -> 18
    { values: { length: 8, width: 4, depth: 12, allow: 10, bag: 2 }, expect: { cuft: 32, cuyd: 1.185185, withAllow: 35.2, bags: 18 }, tolerance: 1e-4 },
    // 6*3*10/12 = 15; no allowance; /1.5 = 10 bags exactly
    { values: { length: 6, width: 3, depth: 10, allow: 0, bag: 1.5 }, expect: { cuft: 15, cuyd: 0.555556, withAllow: 15, bags: 10 }, tolerance: 1e-4 },
  ],
});
