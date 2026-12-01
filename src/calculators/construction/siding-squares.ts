import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';
import { ceilSafe } from '../../lib/helpers/everyday';

export default defineCalculator({
  slug: 'siding-squares',
  title: 'Siding Squares Calculator',
  category: 'construction',
  description: 'Work out how many squares of siding a house needs from its perimeter, wall height, window and door area, gables and a waste allowance.',
  keywords: ['how much siding do I need', 'siding squares calculator', 'siding calculator', 'squares of siding', 'siding square footage'],
  updated: '2026-12-01',
  inputs: [
    { id: 'perimeter', label: 'House perimeter', type: 'number', suffix: 'ft', default: 120, min: 0, step: 1, info: 'Total distance around the outside walls to be sided, in feet.' },
    { id: 'height', label: 'Wall height', type: 'number', suffix: 'ft', default: 9, min: 0, step: 0.5, info: 'Height from the bottom of the siding to the eave, in feet. Add a foot or so for a foundation overlap if you wish.' },
    { id: 'openings', label: 'Windows and doors (total area)', type: 'number', suffix: 'ft²', default: 190, min: 0, step: 5, help: 'Add up every opening.', info: 'Combined area of windows, doors and any other openings that will not be sided, in square feet.' },
    { id: 'gables', label: 'Gable area', type: 'number', suffix: 'ft²', default: 0, min: 0, step: 5, info: 'Triangular gable ends, if sided. Each is ½ × base × height. Leave 0 if none.' },
    { id: 'waste', label: 'Waste allowance', type: 'number', suffix: '%', default: 10, min: 0, step: 1, info: 'Extra for cuts, trimming and mistakes. 10% is an example; use more for many corners or diagonal cuts.' },
  ],
  outputs: [
    { id: 'squares', label: 'Squares to order', format: 'integer', primary: true, suffix: 'squares', info: 'Area to order ÷ 100, rounded up to a whole square. One square covers 100 sq ft.' },
    { id: 'exact', label: 'Squares before rounding', format: 'number', precision: 2, info: 'Area to order ÷ 100.' },
    { id: 'net', label: 'Net wall area', format: 'number', precision: 0, suffix: 'ft²', info: 'Perimeter × height + gables − openings.' },
    { id: 'order', label: 'Area with waste', format: 'number', precision: 0, suffix: 'ft²', info: 'Net wall area × (1 + waste).' },
  ],
  compute: (v) => {
    const perimeter = num(v.perimeter);
    const height = num(v.height);
    const openings = num(v.openings);
    const gables = num(v.gables) ?? 0;
    const waste = num(v.waste) ?? 0;
    if (perimeter === null || height === null || openings === null) return { squares: null };
    if (perimeter < 0 || height < 0 || openings < 0 || gables < 0 || waste < 0) return { squares: null, error: 'Enter values of 0 or more.' };
    const gross = perimeter * height + gables;
    const net = gross - openings;
    if (net < 0) return { squares: null, error: 'Openings are larger than the wall area. Check your numbers.' };
    const order = net * (1 + waste / 100);
    const exact = order / 100;
    const squares = ceilSafe(exact);
    return {
      squares,
      exact,
      net,
      order,
      tone: 'ok',
      badge: `${fmt(squares)} ${squares === 1 ? 'square' : 'squares'}`,
      chart: {
        type: 'donut',
        title: 'Siding area',
        slices: [
          { label: 'Net wall area', value: +net.toFixed(2) },
          { label: 'Waste allowance', value: +(order - net).toFixed(2) },
        ],
        centerValue: fmt(squares),
        centerLabel: 'squares',
      },
      steps: [
        `Gross wall area = ${fmt(perimeter)} × ${fmt(height)} + ${fmt(gables)} = ${fmt(+gross.toFixed(2))} ft²`,
        `Net = ${fmt(+gross.toFixed(2))} − ${fmt(openings)} = ${fmt(+net.toFixed(2))} ft²`,
        `With waste = ${fmt(+net.toFixed(2))} × (1 + ${fmt(waste)}%) = ${fmt(+order.toFixed(2))} ft²`,
        `Squares = ${fmt(+order.toFixed(2))} ÷ 100 = ${fmt(+exact.toFixed(3))}, rounded up to ${fmt(squares)}`,
      ],
      note: 'Lap or panel siding only. Corner trim, J-channel, starter strip and soffit are bought separately.',
    };
  },
  content: {
    formula: ['Net area = perimeter × wall height + gables − openings', 'Area to order = net area × (1 + waste)', 'Squares = area to order ÷ 100, rounded up'],
    body: [
      'Siding is sold by the square, and one square covers 100 square feet of wall. To find how many you need, multiply the house perimeter by the wall height, add any gable ends, subtract the windows and doors, then add a waste allowance for cuts.',
      'For the default 120 ft perimeter and 9 ft walls, the gross wall area is 1,080 ft². After subtracting 190 ft² of openings the net is 890 ft². With 10% waste you need 979 ft², which is 9.79 squares, so order 10.',
      'Panels, lap siding and the pieces that finish the job are priced differently. Corner trim, J-channel and starter strip are separate lengths, so count them on their own. For roofs, which also use squares, see the roofing calculator.',
    ],
    sections: [],
    faq: [
      { q: 'How many squares of siding for a 120 ft perimeter house?', a: 'With 9 ft walls, 190 ft² of windows and doors, no gables and 10% waste, you need 9.79 squares, so order 10.' },
      { q: 'How much is a square of siding?', a: 'A square is 100 square feet of coverage. Check the product label, since the coverage of a box or bundle varies by profile.' },
      { q: 'Should I subtract windows and doors?', a: 'Usually yes, since you do not side them. Many installers subtract only large openings, because small ones save little siding and add cuts.' },
      { q: 'Does this include trim and J-channel?', a: 'No. Corner posts, J-channel, starter strip and trim are separate linear items. Count them from the openings and corners.' },
    ],
    sources: [],
  },
  related: ['square-footage', 'roofing', 'paint'],
  examples: [
    // gross = 120 x 9 = 1080; net = 890; x1.10 = 979; /100 = 9.79 -> 10
    { values: { perimeter: 120, height: 9, openings: 190, gables: 0, waste: 10 }, expect: { squares: 10, exact: 9.79, net: 890, order: 979 }, tolerance: 1e-6 },
    // gross = 150 x 8 + 100 = 1300; net = 1050; x1.15 = 1207.5; /100 = 12.075 -> 13
    { values: { perimeter: 150, height: 8, openings: 250, gables: 100, waste: 15 }, expect: { squares: 13, exact: 12.075, net: 1050, order: 1207.5 }, tolerance: 1e-6 },
    // 100 x 10 = 1000, no waste: exactly 10 squares
    { values: { perimeter: 100, height: 10, openings: 0, gables: 0, waste: 0 }, expect: { squares: 10, exact: 10, net: 1000, order: 1000 }, tolerance: 1e-6 },
  ],
});
