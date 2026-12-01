import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'countertop-area',
  title: 'Countertop Area and Cost Calculator',
  category: 'construction',
  description: 'Add up countertop sections in inches to get square feet, subtract sink cutouts, add a waste allowance and estimate the cost at your price per square foot.',
  keywords: ['how to measure for countertops', 'countertop square feet', 'countertop cost calculator', 'slab square footage', 'granite countertop area'],
  updated: '2026-12-01',
  inputs: [
    { id: 'l1', label: 'Section 1 length', type: 'number', suffix: 'in', default: 96, min: 0, step: 1, info: 'Length of the first run of counter in inches.' },
    { id: 'd1', label: 'Section 1 depth', type: 'number', suffix: 'in', default: 25, min: 0, step: 0.5, info: 'Front to back depth in inches. Standard base cabinets are often about 25 in with overhang.' },
    { id: 'l2', label: 'Section 2 length', type: 'number', suffix: 'in', default: 60, min: 0, step: 1, info: 'Second run in inches. Use 0 if you have none.' },
    { id: 'd2', label: 'Section 2 depth', type: 'number', suffix: 'in', default: 25, min: 0, step: 0.5, info: 'Depth of the second run in inches.' },
    { id: 'l3', label: 'Section 3 length', type: 'number', suffix: 'in', default: 0, min: 0, step: 1, info: 'Third run in inches. Leave at 0 if unused.' },
    { id: 'd3', label: 'Section 3 depth', type: 'number', suffix: 'in', default: 25, min: 0, step: 0.5, info: 'Depth of the third run in inches.' },
    { id: 'cl', label: 'Cutout length', type: 'number', suffix: 'in', default: 30, min: 0, step: 1, info: 'Length of one cutout, such as a sink.' },
    { id: 'cw', label: 'Cutout width', type: 'number', suffix: 'in', default: 18, min: 0, step: 1, info: 'Width of one cutout.' },
    { id: 'cn', label: 'Number of cutouts', type: 'number', default: 1, min: 0, step: 1, info: 'How many cutouts of that size.' },
    { id: 'waste', label: 'Waste allowance', type: 'number', suffix: '%', default: 15, min: 0, step: 1, info: 'Extra material for cuts and seams. The default is an example; ask your fabricator.' },
    { id: 'price', label: 'Price per sq ft', type: 'number', prefix: '$', default: 60, min: 0, step: 1, info: 'Installed price per square foot. Quotes vary.' },
  ],
  outputs: [
    { id: 'gross', label: 'Gross area', format: 'number', precision: 2, suffix: 'ft²', primary: true, info: 'Sum of length × depth for each section, ÷ 144.' },
    { id: 'net', label: 'Net area after cutouts', format: 'number', precision: 2, suffix: 'ft²', info: 'Gross area minus cutouts.' },
    { id: 'order', label: 'Area to order with waste', format: 'number', precision: 2, suffix: 'ft²', info: 'Gross area × (1 + waste).' },
    { id: 'cost', label: 'Estimated cost', format: 'currency', info: 'Gross area × price. Fabricators usually charge on gross area, but quotes vary.' },
  ],
  compute: (v) => {
    const ids = ['l1', 'd1', 'l2', 'd2', 'l3', 'd3', 'cl', 'cw', 'cn', 'waste', 'price'];
    const n: Record<string, number> = {};
    for (const id of ids) {
      const x = num(v[id]);
      if (x === null) return { gross: null };
      if (x < 0) return { gross: null, error: 'Enter values of 0 or more.' };
      n[id] = x;
    }
    const sqIn = n.l1 * n.d1 + n.l2 * n.d2 + n.l3 * n.d3;
    const cutIn = n.cl * n.cw * n.cn;
    if (cutIn > sqIn) return { gross: null, error: 'The cutouts are larger than the counter area.' };
    const gross = sqIn / 144;
    const net = (sqIn - cutIn) / 144;
    const order = gross * (1 + n.waste / 100);
    const cost = gross * n.price;
    return {
      gross,
      net,
      order,
      cost,
      tone: 'ok',
      badge: `${fmt(+order.toFixed(1))} ft² to order`,
      chart: {
        type: 'bar',
        title: 'Area in square feet',
        categories: ['Gross', 'Net', 'To order'],
        series: [{ name: 'ft²', values: [+gross.toFixed(2), +net.toFixed(2), +order.toFixed(2)] }],
        format: { format: 'number' },
      },
      steps: [
        `Gross = ${fmt(sqIn)} in² ÷ 144 = ${fmt(+gross.toFixed(3))} ft²`,
        `Net = (${fmt(sqIn)} − ${fmt(cutIn)}) ÷ 144 = ${fmt(+net.toFixed(3))} ft²`,
        `Order = ${fmt(+gross.toFixed(3))} × (1 + ${fmt(n.waste)}%) = ${fmt(+order.toFixed(3))} ft²`,
        `Cost = ${fmt(+gross.toFixed(3))} × $${fmt(n.price)} = $${fmt(+cost.toFixed(2))}`,
      ],
      note: 'Fabricators usually charge on gross area, cutouts included, but quotes vary. Confirm measurements and pricing with your fabricator.',
    };
  },
  content: {
    formula: ['Gross ft² = sum of (length × depth) in inches ÷ 144', 'Net ft² = gross − cutout area ÷ 144', 'Order area = gross × (1 + waste)', 'Cost = gross × price per ft²'],
    body: [
      'Measure each straight run of counter as length times depth in inches, add them up and divide by 144. Sections of 96 × 25 and 60 × 25 inches give 3,900 in², which is 27.083 ft².',
      'A 30 × 18 inch sink cutout removes 540 in², leaving 23.333 ft² net. Fabricators usually price on the gross area because the cutout piece is not reusable, but quotes vary, so the cost here uses gross area.',
      'The 15% waste allowance is an example for cuts and seams, which gives 31.146 ft² to order. Ask your fabricator what they need. For flooring or tile see the square footage and tile calculators.',
    ],
    sections: [],
    faq: [
      { q: 'How do I measure for countertops?', a: 'Measure each straight run along the wall and front to back in inches, then enter each as a section. Split L-shaped counters into rectangles.' },
      { q: 'How many square feet is 96 x 25 plus 60 x 25 inches?', a: '3,900 square inches divided by 144, which is 27.083 square feet.' },
      { q: 'Are cutouts subtracted from the cost?', a: 'No. The calculator charges on gross area, since fabricators usually do, so it shows net area for reference only. Quotes vary.' },
      { q: 'How much does it cost at $60 per sq ft?', a: '27.083 × $60 = $1,625.00 for the default sections. Your price will differ.' },
    ],
    sources: [],
  },
  related: ['square-footage', 'tile', 'flooring'],
  examples: [
    // gross 3900/144 = 27.083333; net 3360/144 = 23.333333; order 27.083333*1.15 = 31.145833; cost 1625
    { values: { l1: 96, d1: 25, l2: 60, d2: 25, l3: 0, d3: 25, cl: 30, cw: 18, cn: 1, waste: 15, price: 60 }, expect: { gross: 27.083333, net: 23.333333, order: 31.145833, cost: 1625 }, tolerance: 1e-4 },
    // 72*24 = 1728 = 12 ft2; cutouts 2*(20*15) = 600 -> net 1128/144 = 7.833333; waste 10% -> 13.2; cost 12*50 = 600
    { values: { l1: 72, d1: 24, l2: 0, d2: 25, l3: 0, d3: 25, cl: 20, cw: 15, cn: 2, waste: 10, price: 50 }, expect: { gross: 12, net: 7.833333, order: 13.2, cost: 600 }, tolerance: 1e-4 },
  ],
});
