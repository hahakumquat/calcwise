import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'deck-footing-concrete',
  title: 'Deck Footing Concrete Calculator',
  metaDescription: 'How many bags of concrete for deck footings? Enter footing count, diameter, depth, bag yield and waste to get bags to buy, cubic feet and cubic yards.',
  category: 'construction',
  description: 'Work out how many bags of concrete your deck footings need from the number of footings, diameter, depth and bag yield.',
  keywords: ['deck footing concrete calculator', 'how many bags of concrete for deck footings', 'concrete for deck piers', 'sonotube concrete', 'footing bags'],
  updated: '2026-12-11',
  inputs: [
    { id: 'n', label: 'Number of footings', type: 'number', default: 8, min: 1, step: 1, info: 'Round footings or piers to pour.' },
    { id: 'diam', label: 'Diameter', type: 'number', suffix: 'in', default: 12, min: 0.1, step: 1, info: 'Width of each round hole or tube form.' },
    { id: 'depth', label: 'Depth', type: 'number', suffix: 'in', default: 36, min: 0.1, step: 1, info: 'Depth of concrete in each footing. Local frost depth and code decide the real figure.' },
    { id: 'yield', label: 'Bag yield', type: 'number', suffix: 'cu ft', default: 0.45, min: 0.01, step: 0.05, info: 'Printed on the bag. A 60 lb bag is about 0.45 cu ft, an 80 lb bag about 0.6 cu ft.' },
    { id: 'waste', label: 'Waste allowance', type: 'number', suffix: '%', default: 0, min: 0, step: 1, info: 'Spillage and uneven holes. 5 to 10% is common.' },
  ],
  outputs: [
    { id: 'bags', label: 'Bags to buy', format: 'integer', primary: true, info: 'Total concrete ÷ bag yield, with waste, rounded up.' },
    { id: 'cuFtEach', label: 'Concrete per footing', format: 'number', precision: 2, suffix: 'cu ft', info: 'π × (diameter ÷ 2)² × depth, converted to cubic feet.' },
    { id: 'total', label: 'Concrete in total', format: 'number', precision: 2, suffix: 'cu ft', info: 'Concrete per footing × number of footings.' },
    { id: 'cuYd', label: 'Total in cubic yards', format: 'number', precision: 2, suffix: 'cu yd', info: 'Total cubic feet ÷ 27. Handy for ordering ready-mix.' },
  ],
  compute: (v) => {
    const n = num(v.n), d = num(v.diam), dp = num(v.depth), y = num(v.yield), w = num(v.waste);
    if ([n, d, dp, y, w].some((x) => x === null)) return { bags: null };
    if (n! < 1 || d! <= 0 || dp! <= 0 || y! <= 0 || w! < 0) return { bags: null, error: 'Enter at least 1 footing, a diameter, depth and bag yield above 0, and a waste of 0 or more.' };
    const rFt = d! / 24;
    const cuFtEach = Math.PI * rFt * rFt * (dp! / 12);
    const total = cuFtEach * n!;
    const exact = (total / y!) * (1 + w! / 100);
    const bags = Math.ceil(exact - 1e-9);
    return {
      bags,
      cuFtEach,
      total,
      cuYd: total / 27,
      tone: 'good',
      badge: `${fmt(bags)} bags`,
      note: `${fmt(n!)} footings need ${fmt(+total.toFixed(2))} cu ft, which is ${fmt(+exact.toFixed(2))} bags${w! > 0 ? ` with ${fmt(w!)}% waste` : ''}, rounded up to ${fmt(bags)}. Check the yield printed on your bag and your local code for footing size and depth.`,
      chart: {
        type: 'bar' as const,
        title: 'Bags needed',
        categories: ['Exact', 'To buy'],
        series: [{ name: 'Bags', values: [exact, bags] }],
        format: { format: 'number', precision: 1 },
      },
      steps: [
        `Each footing = π × (${fmt(+(d! / 2).toFixed(2))} ÷ 12)² × ${fmt(+(dp! / 12).toFixed(3))} ft = ${fmt(+cuFtEach.toFixed(3))} cu ft`,
        `Total = ${fmt(+cuFtEach.toFixed(3))} × ${fmt(n!)} = ${fmt(+total.toFixed(2))} cu ft = ${fmt(+(total / 27).toFixed(3))} cu yd`,
        `Bags = ${fmt(+total.toFixed(2))} ÷ ${fmt(y!)} × ${fmt(1 + w! / 100)} = ${fmt(+exact.toFixed(2))}, rounded up = ${fmt(bags)}`,
      ],
    };
  },
  content: {
    formula: [
      'Concrete per footing (cu ft) = π × (diameter ÷ 2 ÷ 12)² × depth ÷ 12',
      'Total = concrete per footing × number of footings; cubic yards = total ÷ 27',
      'Bags = total ÷ bag yield × (1 + waste ÷ 100), rounded up',
    ],
    body: [
      'A round deck footing is a cylinder, so its volume is the area of the circle times the depth. Work in feet so the answer comes out in cubic feet: divide the diameter and the depth in inches by 12.',
      'Divide the total by the yield printed on your bag and round up to whole bags. A 60 lb bag yields about 0.45 cu ft and an 80 lb bag about 0.6 cu ft, but brands differ, so enter the figure on yours. The cubic yard figure is useful if you are ordering ready-mix instead.',
      'Footing size and depth depend on your soil, frost line and local building code, so confirm them with your building department. The calculator only does the volume. Everything runs in your browser and nothing is stored. See also the concrete, fence post concrete and deck boards calculators.',
    ],
    sections: [],
    faq: [
      { q: 'How many bags of concrete for eight 12 in by 36 in deck footings?', a: 'Each footing is π × 0.5² × 3 = 2.356 cu ft, so eight is 18.85 cu ft. At 0.45 cu ft a bag that is 41.89 bags, so buy 42 (0.70 cu yd).' },
      { q: 'How much more do I need with 10% waste?', a: 'The same eight footings come to 41.89 × 1.1 = 46.08 bags, so buy 47.' },
      { q: 'How many 80 lb bags instead?', a: 'An 80 lb bag yields about 0.6 cu ft, so 18.85 cu ft is 31.42 bags and you would buy 32.' },
      { q: 'Does this include a gravel base or a flared bottom?', a: 'No. It treats each footing as a straight cylinder. Enter only the depth you will fill with concrete.' },
    ],
    sources: [
      { label: 'Cylinder volume (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Cylinder' },
      { label: 'Cubic yard (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Cubic_yard' },
      { label: 'Deck (building) (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Deck_(building)' },
    ],
  },
  related: ['concrete', 'fence-post-concrete', 'deck-boards'],
  examples: [
    // each pi*0.5^2*3 = 2.356194 cu ft; total 18.849556; /27 = 0.698132; /0.45 = 41.888 -> 42
    { values: { n: 8, diam: 12, depth: 36, yield: 0.45, waste: 0 }, expect: { bags: 42, cuFtEach: 2.356194490192345, total: 18.84955592153876, cuYd: 0.6981317008 }, tolerance: 1e-6 },
    // same, 10% waste: 41.8879*1.1 = 46.0767 -> 47
    { values: { n: 8, diam: 12, depth: 36, yield: 0.45, waste: 10 }, expect: { bags: 47 }, tolerance: 1e-6 },
    // yield 0.6: 18.849556/0.6 = 31.416 -> 32
    { values: { n: 8, diam: 12, depth: 36, yield: 0.6, waste: 0 }, expect: { bags: 32 }, tolerance: 1e-6 },
    // 6 footings 10 in x 42 in: each pi*(5/12)^2*3.5 = 1.908... ; total 11.4538; /0.6 = 19.09 -> 20
    { values: { n: 6, diam: 10, depth: 42, yield: 0.6, waste: 0 }, expect: { bags: 20, cuFtEach: 1.9089, total: 11.4538 }, tolerance: 1e-3 },
  ],
});
