import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'point-to-line-distance',
  title: 'Distance from a Point to a Line Calculator',
  category: 'math',
  description: 'Find the shortest distance from a point to the line Ax + By + C = 0, plus the foot of the perpendicular. Shows the working step by step.',
  keywords: ['distance from point to line calculator', 'point to line distance formula', 'perpendicular distance calculator', 'ax+by+c distance', 'foot of perpendicular', 'shortest distance point line'],
  updated: '2026-12-06',
  inputs: [
    { id: 'A', label: 'A (coefficient of x)', type: 'number', default: 3, step: 1, info: 'In the line Ax + By + C = 0. A and B cannot both be 0.' },
    { id: 'B', label: 'B (coefficient of y)', type: 'number', default: 4, step: 1, info: 'In the line Ax + By + C = 0.' },
    { id: 'C', label: 'C (constant)', type: 'number', default: -10, step: 1, info: 'In the line Ax + By + C = 0. Move everything to the left side first.' },
    { id: 'x0', label: 'Point x', type: 'number', default: 5, step: 1, info: 'The x coordinate of the point.' },
    { id: 'y0', label: 'Point y', type: 'number', default: 4, step: 1, info: 'The y coordinate of the point.' },
  ],
  outputs: [
    { id: 'd', label: 'Distance', precision: 4, primary: true, info: '|A·x₀ + B·y₀ + C| ÷ √(A² + B²).' },
    { id: 'fx', label: 'Foot of perpendicular, x', precision: 4, info: 'The x coordinate of the closest point on the line.' },
    { id: 'fy', label: 'Foot of perpendicular, y', precision: 4, info: 'The y coordinate of the closest point on the line.' },
  ],
  compute: (v) => {
    const A = num(v.A), B = num(v.B), C = num(v.C), x0 = num(v.x0), y0 = num(v.y0);
    if (A === null || B === null || C === null || x0 === null || y0 === null) return { d: null };
    if (A === 0 && B === 0) return { d: null, error: 'A and B cannot both be 0, since that is not a line.' };
    const n2 = A * A + B * B;
    const s = A * x0 + B * y0 + C;
    const d = Math.abs(s) / Math.sqrt(n2);
    const t = s / n2;
    const fx = x0 - A * t, fy = y0 - B * t;
    return {
      d,
      fx,
      fy,
      note: 'The foot of the perpendicular is the point on the line nearest to your point.',
      chart: {
        type: 'bar',
        title: 'Point and foot coordinates',
        categories: ['Point x', 'Point y', 'Foot x', 'Foot y'],
        series: [{ name: 'Value', values: [x0, y0, fx, fy] }],
        format: { format: 'number' },
      },
      steps: [
        `A·x₀ + B·y₀ + C = ${A}×${x0} + ${B}×${y0} + ${C} = ${s}`,
        `d = |${s}| ÷ √(${A}² + ${B}²) = ${d.toFixed(4)}`,
        `t = ${s} ÷ ${n2} = ${t.toFixed(4)}; foot = (${fx.toFixed(4)}, ${fy.toFixed(4)})`,
      ],
    };
  },
  content: {
    formula: ['d = |A·x₀ + B·y₀ + C| ÷ √(A² + B²)', 'Foot = (x₀ − A·t, y₀ − B·t), t = (A·x₀ + B·y₀ + C) ÷ (A² + B²)'],
    body: [
      'The shortest distance from a point to a line is measured along the perpendicular. When the line is written as Ax + By + C = 0, plugging the point into the left side and dividing by the length of the normal vector (A, B) gives that distance.',
      'Enter the line coefficients and the point. The calculator gives the distance and the foot of the perpendicular, the point on the line closest to yours.',
      'If your line is written as y = mx + b, rewrite it as mx − y + b = 0 so A = m, B = −1 and C = b.',
    ],
    sections: [
      { heading: 'Worked example', paragraphs: ['Line 3x + 4y − 10 = 0 and point (5, 4): 3 × 5 + 4 × 4 − 10 = 21, and √(3² + 4²) = 5, so d = 21 ÷ 5 = 4.2. With t = 21 ÷ 25 = 0.84, the foot is (5 − 2.52, 4 − 3.36) = (2.48, 0.64).'] },
    ],
    faq: [
      { q: 'What is the distance from a point to a line formula?', a: 'd = |Ax₀ + By₀ + C| ÷ √(A² + B²) for the line Ax + By + C = 0.' },
      { q: 'What is the distance from (5, 4) to 3x + 4y − 10 = 0?', a: '4.2.' },
      { q: 'How do I use y = mx + b?', a: 'Rewrite it as mx − y + b = 0, so A = m, B = −1, C = b.' },
      { q: 'What does a distance of 0 mean?', a: 'The point lies on the line.' },
    ],
    sources: [
      { label: 'Standard analytic geometry result; see Weisstein, E. W., Point-Line Distance 2-Dimensional, MathWorld' },
    ],
  },
  related: ['distance-midpoint', 'slope', 'system-of-equations'],
  examples: [
    { values: { A: 3, B: 4, C: -10, x0: 5, y0: 4 }, expect: { d: 4.2, fx: 2.48, fy: 0.64 }, tolerance: 1e-9 },
    // |2 + 6 + 4| / √5 = 5.366563; t = 12/5 = 2.4; foot (−0.4, −1.8)
    { values: { A: 1, B: 2, C: 4, x0: 2, y0: 3 }, expect: { d: 5.366563, fx: -0.4, fy: -1.8 }, tolerance: 1e-5 },
  ],
});
