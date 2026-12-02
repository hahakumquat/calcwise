import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const comp = (id: string, label: string, def: number) =>
  ({ id, label, type: 'number' as const, default: def, step: 0.1, info: `The ${label.slice(-1)}-component of the vector. Use 0 for a 2D vector.` });

export default defineCalculator({
  slug: 'vector-calculator',
  title: 'Vector Dot and Cross Product Calculator',
  category: 'math',
  description: 'Enter two 3D vectors to get the dot product, cross product, each length and the angle between them. For 2D vectors, set z to 0.',
  keywords: ['dot product calculator', 'cross product calculator', 'vector calculator', 'angle between two vectors', 'vector magnitude', '3d vector'],
  updated: '2026-12-02',
  inputs: [
    comp('ax', 'Vector A: x', 1), comp('ay', 'Vector A: y', 2), comp('az', 'Vector A: z', 3),
    comp('bx', 'Vector B: x', 4), comp('by', 'Vector B: y', 5), comp('bz', 'Vector B: z', 6),
  ],
  outputs: [
    { id: 'dot', label: 'Dot product A · B', format: 'number', precision: 4, primary: true, info: 'ax·bx + ay·by + az·bz. A single number; zero means the vectors are perpendicular.' },
    { id: 'angle', label: 'Angle between vectors', format: 'number', precision: 4, suffix: '°', info: 'arccos of the dot product divided by the product of the lengths, from 0° to 180°.' },
    { id: 'magA', label: 'Length of A', format: 'number', precision: 4, info: 'The square root of ax² + ay² + az².' },
    { id: 'magB', label: 'Length of B', format: 'number', precision: 4, info: 'The square root of bx² + by² + bz².' },
    { id: 'crossX', label: 'Cross product x', format: 'number', precision: 4, info: 'ay·bz − az·by.' },
    { id: 'crossY', label: 'Cross product y', format: 'number', precision: 4, info: 'az·bx − ax·bz.' },
    { id: 'crossZ', label: 'Cross product z', format: 'number', precision: 4, info: 'ax·by − ay·bx.' },
    { id: 'crossMag', label: 'Length of A × B', format: 'number', precision: 4, info: 'Equals the area of the parallelogram the two vectors span.' },
  ],
  compute: (v) => {
    const [ax, ay, az, bx, by, bz] = ['ax', 'ay', 'az', 'bx', 'by', 'bz'].map((k) => num(v[k]));
    if ([ax, ay, az, bx, by, bz].some((x) => x === null)) return { dot: null };
    const [a1, a2, a3, b1, b2, b3] = [ax, ay, az, bx, by, bz] as number[];
    const dot = a1 * b1 + a2 * b2 + a3 * b3;
    const magA = Math.hypot(a1, a2, a3), magB = Math.hypot(b1, b2, b3);
    const cx = a2 * b3 - a3 * b2, cy = a3 * b1 - a1 * b3, cz = a1 * b2 - a2 * b1;
    const crossMag = Math.hypot(cx, cy, cz);
    const base = { dot, magA, magB, crossX: cx, crossY: cy, crossZ: cz, crossMag };
    if (magA === 0 || magB === 0) return { ...base, angle: null, note: 'The angle is undefined when a vector has length 0.' };
    const cos = Math.max(-1, Math.min(1, dot / (magA * magB)));
    const angle = (Math.acos(cos) * 180) / Math.PI;
    const eps = 1e-9 * magA * magB;
    const badge = Math.abs(dot) <= eps ? 'Perpendicular (dot = 0)' : crossMag <= eps ? 'Parallel (cross = 0)' : `${angle.toFixed(2)}° apart`;
    return {
      ...base, angle,
      tone: 'ok',
      badge,
      chart: {
        type: 'bar',
        title: 'Components',
        categories: ['x', 'y', 'z'],
        series: [
          { name: 'A', values: [a1, a2, a3] },
          { name: 'B', values: [b1, b2, b3] },
          { name: 'A × B', values: [cx, cy, cz] },
        ],
        format: { format: 'number' },
      },
      steps: [
        `A · B = (${a1})(${b1}) + (${a2})(${b2}) + (${a3})(${b3}) = ${+dot.toFixed(6)}`,
        `|A| = ${+magA.toFixed(6)}, |B| = ${+magB.toFixed(6)}`,
        `cos θ = ${+dot.toFixed(6)} ÷ (${+magA.toFixed(6)} × ${+magB.toFixed(6)}) = ${+cos.toFixed(6)}, so θ = ${angle.toFixed(4)}°`,
        `A × B = (${a2}·${b3} − ${a3}·${b2}, ${a3}·${b1} − ${a1}·${b3}, ${a1}·${b2} − ${a2}·${b1}) = (${+cx.toFixed(6)}, ${+cy.toFixed(6)}, ${+cz.toFixed(6)})`,
      ],
    };
  },
  content: {
    formula: [
      'A · B = ax·bx + ay·by + az·bz = |A| |B| cos θ',
      'A × B = (ay·bz − az·by, az·bx − ax·bz, ax·by − ay·bx)',
      '|A| = √(ax² + ay² + az²)',
      'θ = arccos( (A · B) ÷ (|A| |B|) )',
    ],
    body: [
      'The dot product multiplies matching components and adds them. The result is a single number that tells you how much two vectors point the same way: positive when they lean together, zero when they are perpendicular, negative when they point apart.',
      'The cross product of two 3D vectors is a new vector perpendicular to both. Its length equals the area of the parallelogram they span, and it is zero when the vectors are parallel. Swapping the order flips its sign.',
      'For 2D vectors, set both z values to 0. The dot product and angle then work as usual, and the cross product has only a z-component.',
    ],
    faq: [
      { q: 'What is the dot product of (1, 2, 3) and (4, 5, 6)?', a: '1×4 + 2×5 + 3×6 = 4 + 10 + 18 = 32.' },
      { q: 'What is their cross product?', a: '(2×6 − 3×5, 3×4 − 1×6, 1×5 − 2×4) = (−3, 6, −3), which has length √54 ≈ 7.3485.' },
      { q: 'What is the angle between them?', a: 'The lengths are √14 ≈ 3.7417 and √77 ≈ 8.7750, so cos θ = 32 ÷ 32.8329 ≈ 0.9746 and θ ≈ 12.93°.' },
      { q: 'How do I tell if two vectors are perpendicular?', a: 'Their dot product is 0. For example (1, 0, 0) · (0, 1, 0) = 0, an angle of 90°.' },
      { q: 'Why is the angle blank for a zero vector?', a: 'A vector of length 0 has no direction, and the formula would divide by zero.' },
    ],
    sources: [
      { label: 'Paul’s Online Math Notes: Cross Product', url: 'https://tutorial.math.lamar.edu/classes/calcii/crossproduct.aspx' },
    ],
  },
  related: ['pythagorean-theorem', 'distance-midpoint', 'matrix-calculator', 'triangle'],
  examples: [
    { values: { ax: 1, ay: 2, az: 3, bx: 4, by: 5, bz: 6 }, expect: { dot: 32, magA: 3.7416574, magB: 8.7749644, angle: 12.9331545, crossX: -3, crossY: 6, crossZ: -3, crossMag: 7.3484692 }, tolerance: 1e-5 },
    // perpendicular: dot 0, angle 90, cross z = 1
    { values: { ax: 1, ay: 0, az: 0, bx: 0, by: 1, bz: 0 }, expect: { dot: 0, angle: 90, crossZ: 1 }, tolerance: 1e-9 },
  ],
});
