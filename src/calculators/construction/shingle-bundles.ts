import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'shingle-bundles',
  title: 'Shingle Bundles Calculator',
  category: 'construction',
  description: 'Turn a roof area in square feet into roofing squares and the number of shingle bundles to buy, with a waste allowance and your bundles per square.',
  keywords: ['how many bundles of shingles do I need', 'shingle bundles calculator', 'roofing squares calculator', 'bundles per square', 'roof shingle estimator'],
  updated: '2026-12-01',
  inputs: [
    { id: 'area', label: 'Roof area', type: 'number', suffix: 'ft²', default: 1800, min: 0, step: 10, info: 'Total roof surface in square feet, already adjusted for pitch (the sloped surface, not the house footprint). Use the roofing calculator to get this from your footprint and pitch.' },
    { id: 'waste', label: 'Waste allowance', type: 'number', suffix: '%', default: 10, min: 0, step: 1, info: 'Extra shingles for cuts, hips, valleys and mistakes. 10% is a common example; complex roofs often need more. Ask your roofer.' },
    { id: 'bps', label: 'Bundles per square', type: 'number', default: 3, min: 1, step: 1, info: 'A square is 100 ft² of roof. Most 3-tab and architectural shingles come 3 bundles per square, but some products use 4 or 5. Check the label.' },
  ],
  outputs: [
    { id: 'bundles', label: 'Bundles to buy', format: 'integer', primary: true, info: 'Squares with waste × bundles per square, rounded up to whole bundles.' },
    { id: 'squares', label: 'Squares with waste', format: 'number', precision: 2, info: 'Roof area × (1 + waste) ÷ 100. One square covers 100 ft².' },
    { id: 'baseSquares', label: 'Squares, no waste', format: 'number', precision: 2, info: 'Roof area ÷ 100.' },
  ],
  compute: (v) => {
    const area = num(v.area);
    const waste = num(v.waste);
    const bps = num(v.bps);
    if (area === null || waste === null || bps === null) return { bundles: null };
    if (area < 0 || waste < 0) return { bundles: null, error: 'Enter values of 0 or more.' };
    if (bps <= 0) return { bundles: null, error: 'Bundles per square must be more than 0.' };
    const base = area / 100;
    const squares = (base * (1 + waste / 100));
    // Small epsilon so 64.80000000000001 style float noise cannot add a bundle.
    const bundles = Math.ceil(squares * bps - 1e-9);
    return {
      bundles,
      squares,
      baseSquares: base,
      tone: 'ok',
      badge: `${fmt(+squares.toFixed(2))} squares`,
      chart: {
        type: 'bar',
        title: 'Roofing squares',
        categories: ['No waste', 'With waste'],
        series: [{ name: 'Squares', values: [+base.toFixed(2), +squares.toFixed(2)] }],
        format: { format: 'number' },
      },
      steps: [
        `Squares = ${fmt(area)} ft² ÷ 100 = ${fmt(+base.toFixed(3))}`,
        `With waste = ${fmt(+base.toFixed(3))} × (1 + ${fmt(waste)}%) = ${fmt(+squares.toFixed(3))} squares`,
        `Bundles = ${fmt(+squares.toFixed(3))} × ${fmt(bps)} = ${fmt(+(squares * bps).toFixed(3))}, rounded up to ${fmt(bundles)}`,
      ],
      note: 'Covers field shingles only. Starter strips, ridge caps and underlayment are bought separately. Check the bundle label and ask your roofer to confirm.',
    };
  },
  content: {
    formula: ['Squares = roof area ÷ 100', 'Squares with waste = squares × (1 + waste)', 'Bundles = squares with waste × bundles per square, rounded up'],
    body: [
      'Roofers measure in squares: one square is 100 square feet of roof surface. Divide your roof area by 100, add a waste allowance for cuts, hips and valleys, then multiply by the bundles that make up a square. The area must be the sloped roof surface, not the footprint of the house. If you only know the footprint, start with the roofing calculator, and use the roof pitch converter if you need the slope factor.',
      'With the default 1,800 ft² roof, 10% waste and 3 bundles per square, that is 18 squares, 19.8 squares with waste, and 59.4 bundles, so buy 60. Always round up, since you cannot buy part of a bundle.',
      'This counts field shingles only. Starter strips, hip and ridge caps, underlayment, flashing and nails are separate line items. The 10% waste figure is an example, so confirm it and the bundles per square with your roofer or the product label.',
    ],
    sections: [],
    faq: [
      { q: 'How many bundles of shingles are in a square?', a: 'Most shingles use 3 bundles per square, where a square is 100 square feet. Some heavier or specialty products use 4 or 5, so check the label.' },
      { q: 'How many bundles do I need for an 1,800 sq ft roof?', a: 'At 10% waste and 3 bundles per square, 1,800 ft² is 19.8 squares and 59.4 bundles, so you would buy 60 bundles.' },
      { q: 'Is the roof area the same as the house footprint?', a: 'No. A sloped roof has more surface than the footprint under it. Enter the pitch-adjusted roof area, which the roofing calculator can work out from the footprint and pitch.' },
      { q: 'Does this include ridge caps and starter shingles?', a: 'No. It counts field shingles only. Ridge caps, starter strips and underlayment are bought separately.' },
    ],
    sources: [],
  },
  related: ['roofing', 'roof-pitch-converter', 'square-footage'],
  examples: [
    // 1800/100 = 18; ×1.10 = 19.8 squares; ×3 = 59.4 -> 60 bundles
    { values: { area: 1800, waste: 10, bps: 3 }, expect: { bundles: 60, squares: 19.8, baseSquares: 18 }, tolerance: 1e-6 },
    // 2400/100 = 24; ×1.15 = 27.6 squares; ×4 = 110.4 -> 111 bundles
    { values: { area: 2400, waste: 15, bps: 4 }, expect: { bundles: 111, squares: 27.6, baseSquares: 24 }, tolerance: 1e-6 },
    // 1000/100 = 10; no waste; ×3 = 30 exactly -> 30 bundles (no extra bundle)
    { values: { area: 1000, waste: 0, bps: 3 }, expect: { bundles: 30, squares: 10, baseSquares: 10 }, tolerance: 1e-6 },
  ],
});
