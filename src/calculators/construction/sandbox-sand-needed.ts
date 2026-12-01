import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'sandbox-sand-needed',
  title: 'Sandbox Sand Calculator',
  category: 'construction',
  description: 'How much sand do you need to fill a sandbox? Enter length, width and depth to get cubic feet, cubic yards, bags to buy and the cost at your bag price.',
  keywords: ['how much sand for a sandbox', 'sandbox sand calculator', 'bags of sand needed', 'sandbox cubic feet', 'play sand bags'],
  updated: '2026-12-01',
  inputs: [
    { id: 'length', label: 'Sandbox length', type: 'number', suffix: 'ft', default: 4, min: 0, step: 0.5, info: 'Inside length of the box in feet.' },
    { id: 'width', label: 'Sandbox width', type: 'number', suffix: 'ft', default: 4, min: 0, step: 0.5, info: 'Inside width of the box in feet.' },
    { id: 'depth', label: 'Sand depth', type: 'number', suffix: 'in', default: 6, min: 0, step: 1, info: 'How deep you want the sand.' },
    { id: 'waste', label: 'Extra for spillage and settling', type: 'number', suffix: '%', default: 10, min: 0, step: 5, info: 'A cushion for spillage and for the sand settling.' },
    { id: 'bagSize', label: 'Bag size', type: 'number', suffix: 'cu ft', default: 0.5, min: 0, step: 0.1, info: 'Read the volume on the bag label.' },
    { id: 'bagPrice', label: 'Price per bag', type: 'number', prefix: '$', default: 6, min: 0, step: 0.5, info: 'What one bag costs at your shop.' },
  ],
  outputs: [
    { id: 'bags', label: 'Bags to buy', format: 'integer', primary: true, info: 'Cubic feet with extra ÷ bag size, rounded up.' },
    { id: 'cuft', label: 'Sand needed', format: 'number', precision: 2, suffix: 'cu ft', info: 'Length × width × depth ÷ 12, plus extra.' },
    { id: 'cuyd', label: 'Sand needed', format: 'number', precision: 3, suffix: 'cu yd', info: 'Cubic feet ÷ 27.' },
    { id: 'cost', label: 'Cost in bags', format: 'currency', info: 'Bags × price per bag.' },
  ],
  compute: (v) => {
    const l = num(v.length), w = num(v.width), d = num(v.depth), x = num(v.waste), b = num(v.bagSize), p = num(v.bagPrice);
    if ([l, w, d, x, b, p].some((q) => q === null)) return { bags: null };
    if (l! <= 0 || w! <= 0 || d! <= 0 || x! < 0 || b! <= 0 || p! < 0) return { bags: null, error: 'Enter a length, width, depth and bag size above 0, and extra and price of 0 or more.' };
    const base = l! * w! * d! / 12;
    const cuft = base * (1 + x! / 100);
    const bags = Math.ceil(cuft / b! - 1e-9);
    const cost = bags * p!;
    return {
      bags,
      cuft,
      cuyd: cuft / 27,
      cost,
      chart: {
        type: 'bar',
        title: 'Sand volume',
        categories: ['Box volume', 'With extra', 'Bags bought'],
        series: [{ name: 'Cubic feet', values: [+base.toFixed(2), +cuft.toFixed(2), +(bags * b!).toFixed(2)] }],
        format: { format: 'number' },
      },
      tone: 'good',
      badge: `${bags} bags, about $${fmt(+cost.toFixed(2))}`,
      steps: [
        `Volume = ${fmt(l!)} × ${fmt(w!)} × ${fmt(d!)} ÷ 12 = ${fmt(+base.toFixed(3))} cu ft`,
        `With ${fmt(x!)}% extra = ${fmt(+cuft.toFixed(3))} cu ft (${fmt(+(cuft / 27).toFixed(3))} cu yd)`,
        `Bags = ${fmt(+cuft.toFixed(3))} ÷ ${fmt(b!)}, rounded up = ${bags}`,
        `Cost = ${bags} × $${fmt(p!)} = $${fmt(+cost.toFixed(2))}`,
      ],
      note: 'A rectangular box only. For a round or odd shape, use the area of your shape in place of length × width. Bag volumes vary by brand, so use the label.',
    };
  },
  content: {
    formula: [
      'Cubic feet = length (ft) × width (ft) × depth (in) ÷ 12, plus extra',
      'Cubic yards = cubic feet ÷ 27',
      'Bags = cubic feet ÷ bag size, rounded up',
    ],
    body: [
      'Filling a sandbox is a volume job. Multiply length by width by depth in feet, then add a little for spillage and for the sand compacting over the first weeks.',
      'Bagged sand is sold by volume printed on the bag, so divide your cubic feet by that number and round up. Buying in bulk is priced per cubic yard, which is why that figure is shown too.',
      'Prices vary by shop and region, so the cost uses your own bag price. Everything runs in your browser and nothing is stored. See also the gravel and mulch calculators.',
    ],
    sections: [],
    faq: [
      { q: 'How much sand fills a 4 ft by 4 ft sandbox 6 inches deep?', a: '4 × 4 × 6 ÷ 12 = 8 cubic feet. With 10% extra that is 8.8 cubic feet.' },
      { q: 'How many 0.5 cubic foot bags is that?', a: '8.8 ÷ 0.5 = 17.6, rounded up to 18 bags.' },
      { q: 'How much does that cost?', a: 'At $6 a bag, 18 bags cost $108.' },
      { q: 'How many cubic yards is 8.8 cubic feet?', a: '8.8 ÷ 27 = 0.326 cubic yards.' },
    ],
    sources: [],
  },
  related: ['gravel', 'mulch', 'raised-bed-soil'],
  examples: [
    // 4*4*6/12 = 8; *1.1 = 8.8; /0.5 = 17.6 -> 18 bags; 8.8/27 = 0.325926; 18*6 = 108
    { values: { length: 4, width: 4, depth: 6, waste: 10, bagSize: 0.5, bagPrice: 6 }, expect: { bags: 18, cuft: 8.8, cuyd: 0.325926, cost: 108 }, tolerance: 1e-4 },
    // 6*5*4/12 = 10; no extra; 10/0.5 = 20 bags; 10/27 = 0.370370; 20*4 = 80
    { values: { length: 6, width: 5, depth: 4, waste: 0, bagSize: 0.5, bagPrice: 4 }, expect: { bags: 20, cuft: 10, cuyd: 0.37037, cost: 80 }, tolerance: 1e-4 },
  ],
});
