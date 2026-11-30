import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'cake-servings',
  title: 'Cake Servings Calculator: Slices From Your Pan',
  category: 'food',
  description: 'Find how many slices you get from a round or rectangular cake pan at your slice size, and how many pans you need for your guest list.',
  keywords: ['cake servings', 'how many servings in a cake pan', 'cake slices calculator', '9x13 cake servings', 'how big a cake for 24 people', 'cake cutting guide'],
  updated: '2026-11-30',
  inputs: [
    { id: 'shape', label: 'Pan shape', type: 'select', segmented: true, default: 'round', options: [{ value: 'round', label: 'Round' }, { value: 'rect', label: 'Rectangle' }], info: 'Round pans use the diameter. Rectangular and square pans use length and width.' },
    { id: 'diameter', label: 'Diameter', type: 'number', suffix: 'in', default: 10, min: 1, step: 0.5, showWhen: { input: 'shape', is: 'round' }, info: 'Measure across the inside of the pan, in inches.' },
    { id: 'length', label: 'Length', type: 'number', suffix: 'in', default: 13, min: 1, step: 0.5, showWhen: { input: 'shape', is: 'rect' }, info: 'The long side of the pan in inches. A standard sheet pan is 13 x 9.' },
    { id: 'width', label: 'Width', type: 'number', suffix: 'in', default: 9, min: 1, step: 0.5, showWhen: { input: 'shape', is: 'rect' }, info: 'The short side of the pan in inches.' },
    { id: 'sliceW', label: 'Slice width', type: 'number', suffix: 'in', default: 2, min: 0.5, step: 0.25, info: 'Width of one slice. Party slices are about 2 x 2 inches; dessert slices are bigger.' },
    { id: 'sliceD', label: 'Slice depth', type: 'number', suffix: 'in', default: 2, min: 0.5, step: 0.25, info: 'Depth of one slice, the other side of the piece.' },
    { id: 'guests', label: 'Guests (optional)', type: 'number', default: 24, min: 1, step: 1, optional: true, info: 'Leave blank to skip the pans-needed figure.' },
  ],
  outputs: [
    { id: 'servings', label: 'Servings per pan', format: 'integer', primary: true, info: 'Pan area divided by slice area, rounded down to whole slices.' },
    { id: 'area', label: 'Pan area', format: 'number', precision: 2, suffix: 'sq in', info: 'Surface area of the cake: pi x (diameter / 2)^2 for round, length x width for a rectangle.' },
    { id: 'pans', label: 'Pans needed for your guests', format: 'integer', info: 'Guests divided by servings per pan, rounded up. Shown when you enter a guest count.' },
  ],
  compute: (v) => {
    const sw = num(v.sliceW), sd = num(v.sliceD), guests = num(v.guests);
    const round = v.shape === 'round';
    const d = num(v.diameter), l = num(v.length), w = num(v.width);
    if (sw === null || sd === null || sw <= 0 || sd <= 0) return { servings: null };
    let area: number;
    if (round) {
      if (d === null || d <= 0) return { servings: null };
      area = Math.PI * (d / 2) ** 2;
    } else {
      if (l === null || w === null || l <= 0 || w <= 0) return { servings: null };
      area = l * w;
    }
    const raw = area / (sw * sd);
    const servings = Math.floor(raw + 1e-9);
    const pans = guests !== null && guests >= 1 && servings >= 1 ? Math.ceil(guests / servings - 1e-9) : null;
    return {
      servings,
      area,
      pans,
      tone: 'good',
      badge: `${servings} slices`,
      chart: {
        type: 'bar',
        title: 'Servings by slice size (same pan)',
        categories: ['Big (3 x 2)', 'Party (2 x 2)', 'Small (2 x 1.5)'],
        series: [{ name: 'Servings', values: [Math.floor(area / 6 + 1e-9), Math.floor(area / 4 + 1e-9), Math.floor(area / 3 + 1e-9)] }],
        format: { format: 'integer' },
      },
      steps: [
        round ? `Area = pi × (${d} ÷ 2)² = ${area.toFixed(2)} sq in` : `Area = ${l} × ${w} = ${area} sq in`,
        `Servings = ${area.toFixed(2)} ÷ (${sw} × ${sd}) = ${raw.toFixed(2)}, rounded down to ${servings}`,
        ...(pans !== null ? [`Pans = ${guests} ÷ ${servings} = ${+(guests! / servings).toFixed(2)}, rounded up to ${pans}`] : []),
      ],
      note: round ? 'Round cakes lose some slices to wedge shape and edge trim, so treat this as an upper bound.' : 'Straight cuts on a rectangular pan get close to this number.',
    };
  },
  content: {
    formula: ['Round area = pi × (diameter ÷ 2)²', 'Rectangle area = length × width', 'Servings = floor(area ÷ (slice width × slice depth))', 'Pans = ceil(guests ÷ servings)'],
    body: [
      'Cake servings come down to area. Divide the surface of the pan by the surface of one slice and round down. A 13 x 9 inch pan is 117 square inches, and with 2 x 2 inch party slices that is 29.25, so 29 slices.',
      'Round cakes are less tidy. A 10 inch round has 78.54 square inches and gives 19 slices at 2 x 2 inches on paper, but wedge-shaped pieces and trimmed edges mean you will usually get a few fewer. Treat the round number as an upper bound.',
      'Slice size changes everything. Cutting the same 13 x 9 pan into 2 x 1.5 inch pieces gives 39 servings. For a dessert course where people expect a bigger piece, go up to 3 x 2 inches and plan on fewer. To swap pans, see the baking pan converter.',
    ],
    faq: [
      { q: 'How many servings are in a 9x13 cake?', a: 'At 2 x 2 inch slices a 13 x 9 pan gives 29 servings (117 ÷ 4 = 29.25). At 2 x 1.5 inches it gives 39.' },
      { q: 'How many servings are in a 10 inch round cake?', a: 'About 19 at 2 x 2 inch slices (78.54 ÷ 4 = 19.63), though wedge cuts and edge trim usually reduce that a little.' },
      { q: 'How many pans for 24 guests?', a: 'One 13 x 9 pan gives 29 servings, so 24 guests need 1 pan. For 60 guests you need ceil(60 ÷ 29) = 3 pans.' },
    ],
  },
  related: ['baking-pan-converter', 'pie-slices-needed', 'party-food-quantity'],
  examples: [
    // pi x 25 = 78.5398; / 4 = 19.63 -> 19; 24 / 19 -> 2 pans
    { values: { shape: 'round', diameter: 10, length: 13, width: 9, sliceW: 2, sliceD: 2, guests: 24 }, expect: { servings: 19, area: 78.5398, pans: 2 }, tolerance: 0.001 },
    // 13 x 9 = 117; / 4 = 29.25 -> 29; 24 guests -> 1 pan
    { values: { shape: 'rect', diameter: 10, length: 13, width: 9, sliceW: 2, sliceD: 2, guests: 24 }, expect: { servings: 29, area: 117, pans: 1 } },
    // 117 / 3 = 39
    { values: { shape: 'rect', diameter: 10, length: 13, width: 9, sliceW: 2, sliceD: 1.5, guests: 24 }, expect: { servings: 39 } },
    // ceil(60 / 29) = 3
    { values: { shape: 'rect', diameter: 10, length: 13, width: 9, sliceW: 2, sliceD: 2, guests: 60 }, expect: { pans: 3 } },
  ],
});
