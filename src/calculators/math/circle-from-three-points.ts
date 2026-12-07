import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 4) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'circle-from-three-points',
  title: 'Circle from Three Points Calculator',
  category: 'math',
  description: 'Find the center, radius, area and circumference of the circle that passes through three points, with the circumcircle working shown step by step.',
  keywords: ['circle from three points', 'circumcircle calculator', 'center of circle through 3 points', 'circle through three points equation', 'circumcenter calculator', 'radius from three points'],
  updated: '2026-12-07',
  inputs: [
    { id: 'x1', label: 'Point 1, x', type: 'number', default: 1, step: 1, info: 'The x coordinate of the first point.' },
    { id: 'y1', label: 'Point 1, y', type: 'number', default: 1, step: 1, info: 'The y coordinate of the first point.' },
    { id: 'x2', label: 'Point 2, x', type: 'number', default: 5, step: 1, info: 'The x coordinate of the second point.' },
    { id: 'y2', label: 'Point 2, y', type: 'number', default: 1, step: 1, info: 'The y coordinate of the second point.' },
    { id: 'x3', label: 'Point 3, x', type: 'number', default: 4, step: 1, info: 'The x coordinate of the third point.' },
    { id: 'y3', label: 'Point 3, y', type: 'number', default: 4, step: 1, info: 'The y coordinate of the third point.' },
  ],
  outputs: [
    { id: 'r', label: 'Radius', precision: 4, primary: true, info: 'The distance from the center to each of the three points.' },
    { id: 'cx', label: 'Center, x', precision: 4, info: 'The x coordinate of the circumcenter.' },
    { id: 'cy', label: 'Center, y', precision: 4, info: 'The y coordinate of the circumcenter.' },
    { id: 'area', label: 'Area', precision: 4, info: 'The space inside the circle, equal to pi times the radius squared.' },
    { id: 'circumference', label: 'Circumference', precision: 4, info: 'The distance around the circle, equal to 2 times pi times the radius.' },
  ],
  compute: (v) => {
    const x1 = num(v.x1), y1 = num(v.y1), x2 = num(v.x2), y2 = num(v.y2), x3 = num(v.x3), y3 = num(v.y3);
    if (x1 === null || y1 === null || x2 === null || y2 === null || x3 === null || y3 === null) return { r: null };
    const d = 2 * (x1 * (y2 - y3) + x2 * (y3 - y1) + x3 * (y1 - y2));
    if (d === 0) return { r: null, error: 'These three points lie on one straight line (or two are the same), so no circle passes through them.' };
    const a = x1 * x1 + y1 * y1, b = x2 * x2 + y2 * y2, c = x3 * x3 + y3 * y3;
    const cx = (a * (y2 - y3) + b * (y3 - y1) + c * (y1 - y2)) / d;
    const cy = (a * (x3 - x2) + b * (x1 - x3) + c * (x2 - x1)) / d;
    const r = Math.hypot(x1 - cx, y1 - cy);
    const area = Math.PI * r * r;
    const circumference = 2 * Math.PI * r;
    const arc = Array.from({ length: 49 }, (_, k) => {
      const t = (k / 48) * 2 * Math.PI;
      return [cx + r * Math.cos(t), cy + r * Math.sin(t)] as [number, number];
    });
    return {
      r,
      cx,
      cy,
      area,
      circumference,
      note: `The circle is centered at (${fmt(cx)}, ${fmt(cy)}). All three points sit exactly ${fmt(r)} from that center.`,
      chart: {
        type: 'scatter',
        title: 'Circle through your points',
        points: [...arc, [x1, y1], [x2, y2], [x3, y3], [cx, cy]],
        xLabel: 'x',
        yLabel: 'y',
      },
      steps: [
        `d = 2 × (x₁(y₂ − y₃) + x₂(y₃ − y₁) + x₃(y₁ − y₂)) = ${fmt(d)}`,
        `Center x = ${fmt(cx)}, center y = ${fmt(cy)}`,
        `r = distance from center to point 1 = ${fmt(r)}`,
        `Area = π × ${fmt(r)}² = ${fmt(area)}; circumference = 2π × ${fmt(r)} = ${fmt(circumference)}`,
      ],
    };
  },
  content: {
    formula: [
      'd = 2·(x₁(y₂ − y₃) + x₂(y₃ − y₁) + x₃(y₁ − y₂))',
      'cx = ((x₁² + y₁²)(y₂ − y₃) + (x₂² + y₂²)(y₃ − y₁) + (x₃² + y₃²)(y₁ − y₂)) ÷ d',
      'cy = ((x₁² + y₁²)(x₃ − x₂) + (x₂² + y₂²)(x₁ − x₃) + (x₃² + y₃²)(x₂ − x₁)) ÷ d',
      'r = √((x₁ − cx)² + (y₁ − cy)²)',
    ],
    body: [
      'Any three points that are not on a straight line lie on exactly one circle, called the circumcircle of the triangle they form. Its center, the circumcenter, is where the perpendicular bisectors of the triangle\'s sides meet.',
      'Enter the coordinates of the three points. The calculator finds the center and radius, then the area and circumference, and plots the circle with your points on it.',
      'If the three points are collinear, the denominator d is 0 and no circle exists. The calculator tells you when that happens.',
    ],
    sections: [
      { heading: 'Worked example', paragraphs: ['Points (1, 1), (5, 1) and (4, 4) give d = 2 × (1×(1−4) + 5×(4−1) + 4×(1−1)) = 2 × 12 = 24. The center works out to (3, 2). The distance to (1, 1) is √(2² + 1²) = √5 ≈ 2.2361, and the other two points are also √5 away. Area ≈ 15.7080 and circumference ≈ 14.0496.'] },
    ],
    faq: [
      { q: 'How do you find a circle from three points?', a: 'Compute the circumcenter with the formulas above, then take its distance to any one of the points as the radius.' },
      { q: 'What circle passes through (1, 1), (5, 1) and (4, 4)?', a: 'The center is (3, 2) and the radius is √5, about 2.2361.' },
      { q: 'What if the three points are in a line?', a: 'No circle passes through them. The denominator d is 0, and the calculator shows an error.' },
      { q: 'Is the answer unique?', a: 'Yes. Three points not on a line determine exactly one circle.' },
    ],
    sources: [
      { label: 'Circumscribed circle (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Circumscribed_circle' },
      { label: 'Weisstein, E. W., Circumcircle, MathWorld', url: 'https://mathworld.wolfram.com/Circumcircle.html' },
    ],
  },
  related: ['circle', 'distance-midpoint', 'point-to-line-distance', 'arc-length-sector'],
  examples: [
    // d = 24; cx = 3, cy = 2; r = sqrt(5) = 2.2360680; area = 5*pi = 15.7079633; circumference = 2*pi*sqrt5 = 14.0496295
    { values: { x1: 1, y1: 1, x2: 5, y2: 1, x3: 4, y3: 4 }, expect: { r: 2.2360679775, cx: 3, cy: 2, area: 15.707963268, circumference: 14.049629462 }, tolerance: 1e-6 },
    // right triangle (0,0),(6,0),(0,8): hypotenuse is the diameter -> center (3,4), r = 5
    { values: { x1: 0, y1: 0, x2: 6, y2: 0, x3: 0, y3: 8 }, expect: { r: 5, cx: 3, cy: 4, area: 78.539816340, circumference: 31.415926536 }, tolerance: 1e-6 },
  ],
});
