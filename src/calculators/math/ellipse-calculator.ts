import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

const perim = (a: number, b: number) => {
  const h = Math.pow((a - b) / (a + b), 2);
  return Math.PI * (a + b) * (1 + (3 * h) / (10 + Math.sqrt(4 - 3 * h)));
};

export default defineCalculator({
  slug: 'ellipse-calculator',
  title: 'Ellipse Calculator',
  category: 'math',
  description: 'Find the area, perimeter (Ramanujan approximation) and eccentricity of an ellipse from its two semi-axes, with the worked formulas shown step by step.',
  keywords: ['ellipse calculator', 'area of an ellipse', 'perimeter of an ellipse', 'ellipse circumference', 'ramanujan approximation', 'ellipse eccentricity'],
  updated: '2026-12-07',
  inputs: [
    { id: 'a', label: 'Semi-axis a', type: 'number', default: 5, min: 0, step: 0.1, info: 'Half the width of the ellipse, from the centre to the edge along one axis.' },
    { id: 'b', label: 'Semi-axis b', type: 'number', default: 3, min: 0, step: 0.1, info: 'Half the height of the ellipse, from the centre to the edge along the other axis.' },
  ],
  outputs: [
    { id: 'area', label: 'Area', format: 'number', precision: 4, primary: true, info: 'π × a × b. Exact.' },
    { id: 'perimeter', label: 'Perimeter (approximate)', format: 'number', precision: 4, info: 'Ramanujan\'s second approximation. There is no exact closed form, but this is accurate to a tiny fraction of a percent.' },
    { id: 'ecc', label: 'Eccentricity', format: 'number', precision: 4, info: '√(1 − b² ÷ a²) using the longer semi-axis as a. 0 is a circle, close to 1 is very flat.' },
  ],
  compute: (v) => {
    const a0 = num(v.a), b0 = num(v.b);
    if (a0 === null || b0 === null) return { area: null };
    if (a0 <= 0 || b0 <= 0) return { area: null, error: 'Both semi-axes must be above 0.' };
    const a = Math.max(a0, b0), b = Math.min(a0, b0);
    const area = Math.PI * a * b;
    const p = perim(a, b);
    const e = Math.sqrt(1 - (b * b) / (a * a));
    const xs: number[] = [];
    const ys: number[] = [];
    for (let i = 1; i <= 20; i++) {
      const bb = (a * i) / 20;
      xs.push(+bb.toFixed(4));
      ys.push(+perim(a, bb).toFixed(6));
    }
    return {
      area,
      perimeter: p,
      ecc: e,
      tone: 'ok',
      badge: e === 0 ? 'A circle' : e < 0.5 ? 'Nearly round' : 'Clearly elongated',
      note: `With semi-axes ${fmt(a)} and ${fmt(b)}, the area is ${fmt(+area.toFixed(4))} and the perimeter is about ${fmt(+p.toFixed(4))} (Ramanujan approximation).`,
      chart: {
        type: 'line',
        title: `Perimeter as b varies (a = ${fmt(a)})`,
        x: xs,
        xLabel: 'Semi-axis b',
        yLabel: 'Perimeter (approx.)',
        yFormat: { format: 'number' },
        series: [{ name: 'Perimeter', values: ys }],
        markers: [{ x: +b.toFixed(4), label: 'You' }],
      },
      steps: [
        `Area = π × ${fmt(a)} × ${fmt(b)} = ${fmt(+area.toFixed(6))}`,
        `h = ((a − b) ÷ (a + b))² = ${fmt(+Math.pow((a - b) / (a + b), 2).toFixed(8))}`,
        `Perimeter ≈ π(a + b)(1 + 3h ÷ (10 + √(4 − 3h))) = ${fmt(+p.toFixed(6))}`,
        `Eccentricity = √(1 − ${fmt(b)}² ÷ ${fmt(a)}²) = ${fmt(+e.toFixed(6))}`,
      ],
    };
  },
  content: {
    formula: ['Area = π a b', 'h = ((a − b) ÷ (a + b))²', 'Perimeter ≈ π(a + b)(1 + 3h ÷ (10 + √(4 − 3h)))', 'Eccentricity = √(1 − b² ÷ a²), a ≥ b'],
    body: [
      'An ellipse is a stretched circle. Its size is set by two semi-axes: half the longest width and half the shortest width. The area has a simple exact formula, π times the two semi-axes.',
      'The perimeter is different. No exact closed formula exists using ordinary functions, so this page uses Ramanujan\'s second approximation, which is very accurate for the shapes most people meet. Treat the perimeter as approximate.',
      'Eccentricity measures how flat the ellipse is: 0 for a circle, approaching 1 as it flattens. The calculator treats the longer semi-axis as a, so the order you type them in does not matter.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['Semi-axes 5 and 3. Area = π × 5 × 3 = 47.1239. h = (2 ÷ 8)² = 0.0625, so the perimeter ≈ π × 8 × (1 + 0.1875 ÷ (10 + √3.8125)) = 25.5270. Eccentricity = √(1 − 9 ÷ 25) = 0.8. For semi-axes 10 and 4: area 125.6637, perimeter about 46.0262, eccentricity 0.9165.'],
      },
    ],
    faq: [
      { q: 'What is the area of an ellipse with semi-axes 5 and 3?', a: 'About 47.1239, from π × 5 × 3.' },
      { q: 'Is the perimeter exact?', a: 'No. It uses Ramanujan\'s second approximation, which is extremely close but not exact. For semi-axes 5 and 3 it gives about 25.5270.' },
      { q: 'What is the eccentricity of an ellipse with semi-axes 5 and 3?', a: '0.8, because √(1 − 3² ÷ 5²) = √0.64 = 0.8.' },
      { q: 'Do I enter semi-axes or full diameters?', a: 'Semi-axes, which are half the full widths. If you know the full width and height, halve each first.' },
      { q: 'What if both semi-axes are equal?', a: 'The shape is a circle. The perimeter becomes 2πr, the area πr² and the eccentricity 0.' },
    ],
    sources: [
      { label: 'Ramanujan, S. (1914). Modular equations and approximations to π. Quarterly Journal of Mathematics 45' },
      { label: 'Ellipse (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Ellipse' },
    ],
  },
  related: ['circle', 'area', 'ellipsoid-calculator', 'volume'],
  examples: [
    // area = pi*15; h = 0.0625; P = pi*8*(1+0.1875/(10+sqrt(3.8125))); e = sqrt(1-9/25) = 0.8
    { values: { a: 5, b: 3 }, expect: { area: 47.12388980384689, perimeter: 25.526998862788762, ecc: 0.8 }, tolerance: 1e-9 },
    // area = pi*40; e = sqrt(1-16/100) = 0.9165151
    { values: { a: 10, b: 4 }, expect: { area: 125.66370614359172, perimeter: 46.02622490078541, ecc: 0.916515138991168 }, tolerance: 1e-9 },
  ],
});
