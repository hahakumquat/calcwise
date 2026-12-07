import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });
const MAX = 8;

const vertexInputs = Array.from({ length: MAX }, (_, k) => {
  const i = k + 1;
  const defaults: Record<number, [number, number]> = { 1: [0, 0], 2: [4, 0], 3: [5, 3], 4: [1, 5] };
  const d = defaults[i];
  const optional = i > 3;
  return [
    { id: `x${i}`, label: `Vertex ${i}, x`, type: 'number' as const, step: 1, ...(d ? { default: d[0] } : {}), ...(optional ? { optional: true } : {}), info: i > 4 ? 'Optional. Leave x and y blank to skip this vertex.' : 'List the vertices in order around the shape.' },
    { id: `y${i}`, label: `Vertex ${i}, y`, type: 'number' as const, step: 1, ...(d ? { default: d[1] } : {}), ...(optional ? { optional: true } : {}), info: i > 4 ? 'Optional. Leave x and y blank to skip this vertex.' : 'List the vertices in order around the shape.' },
  ];
}).flat();

type P = [number, number];
const cross = (a: P, b: P, c: P) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);

/** True when two non-adjacent edges properly cross each other. */
function selfCrosses(p: P[]): boolean {
  const n = p.length;
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      if (j === i + 1 || (i === 0 && j === n - 1)) continue;
      const a = p[i], b = p[(i + 1) % n], c = p[j], d = p[(j + 1) % n];
      const d1 = cross(a, b, c), d2 = cross(a, b, d), d3 = cross(c, d, a), d4 = cross(c, d, b);
      if (d1 * d2 < 0 && d3 * d4 < 0) return true;
    }
  }
  return false;
}

export default defineCalculator({
  slug: 'shoelace-polygon-area',
  title: 'Shoelace Formula Polygon Area Calculator',
  category: 'math',
  description: 'Find the area and perimeter of any polygon from its vertex coordinates with the shoelace formula. Enter up to 8 points in order and see the working.',
  keywords: ['shoelace formula calculator', 'polygon area from coordinates', 'area of polygon with vertices', 'surveyor formula', 'gauss area formula', 'irregular polygon area'],
  updated: '2026-12-07',
  inputs: vertexInputs,
  outputs: [
    { id: 'area', label: 'Area', precision: 4, primary: true, info: '|Σ(xᵢ·yᵢ₊₁ − xᵢ₊₁·yᵢ)| ÷ 2, in square units.' },
    { id: 'perimeter', label: 'Perimeter', precision: 4, info: 'The sum of the edge lengths, including the closing edge back to vertex 1.' },
    { id: 'n', label: 'Vertices used', format: 'integer', info: 'How many complete x, y pairs were entered.' },
  ],
  compute: (v) => {
    const pts: P[] = [];
    for (let i = 1; i <= MAX; i++) {
      const x = num(v[`x${i}`]);
      const y = num(v[`y${i}`]);
      if (x === null && y === null) continue;
      if (x === null || y === null) return { area: null, error: `Vertex ${i} has only one coordinate. Fill in both x and y, or clear both.` };
      pts.push([x, y]);
    }
    if (pts.length < 3) return { area: null, error: 'A polygon needs at least 3 vertices.' };
    const n = pts.length;
    let s = 0;
    let perimeter = 0;
    const steps: string[] = [];
    for (let i = 0; i < n; i++) {
      const [x1, y1] = pts[i];
      const [x2, y2] = pts[(i + 1) % n];
      const term = x1 * y2 - x2 * y1;
      s += term;
      perimeter += Math.hypot(x2 - x1, y2 - y1);
      steps.push(`(${x1}×${y2}) − (${x2}×${y1}) = ${fmt(term, 4)}`);
    }
    const area = Math.abs(s) / 2;
    steps.push(`Sum = ${fmt(s, 4)}; area = |${fmt(s, 4)}| ÷ 2 = ${fmt(area, 4)}`);
    steps.push(`Perimeter = sum of ${n} edge lengths = ${fmt(perimeter, 4)}`);
    const crossing = selfCrosses(pts);
    const closed: P[] = [...pts, pts[0]];
    return {
      area,
      perimeter,
      n,
      tone: crossing ? 'warn' : undefined,
      badge: crossing ? 'Edges cross' : undefined,
      note: crossing
        ? 'Some edges cross each other, so this is a self-crossing shape and the shoelace area is not the area you probably want. Reorder the vertices to go around the outline.'
        : area === 0
          ? 'The area is 0, so the points are in a straight line.'
          : 'Vertices must be listed in order around the shape, either clockwise or anticlockwise.',
      chart: {
        type: 'scatter',
        title: 'Your vertices',
        points: closed,
        xLabel: 'x',
        yLabel: 'y',
      },
      steps,
    };
  },
  content: {
    formula: ['Area = |Σ (xᵢ·yᵢ₊₁ − xᵢ₊₁·yᵢ)| ÷ 2, with the last vertex wrapping back to the first', 'Perimeter = Σ √((xᵢ₊₁ − xᵢ)² + (yᵢ₊₁ − yᵢ)²)'],
    body: [
      'The shoelace formula, also called the surveyor\'s formula or Gauss\'s area formula, gives the area of a simple polygon directly from the coordinates of its corners. Cross-multiply each pair of neighbouring vertices, add the results, take the absolute value and halve it.',
      'List the vertices in order as you walk around the outline, clockwise or anticlockwise. Start anywhere. The calculator wraps from the last vertex back to the first for you.',
      'The formula works for convex and concave polygons. If you enter the points in an order where edges cross, such as a bow-tie, the result is not the area of the shape you meant, so the calculator warns you.',
      'Leave the optional vertex boxes empty to use fewer than 8 points. Units follow your coordinates: if x and y are in metres, the area is in square metres.',
    ],
    sections: [
      { heading: 'Worked example', paragraphs: ['Take (0, 0), (4, 0), (5, 3) and (1, 5). The cross terms are 0×0 − 4×0 = 0, 4×3 − 5×0 = 12, 5×5 − 1×3 = 22 and 1×0 − 0×5 = 0. The sum is 34, so the area is 34 ÷ 2 = 17. The edges measure 4, √10, √20 and √26, so the perimeter is about 16.73.'] },
    ],
    faq: [
      { q: 'What is the shoelace formula?', a: 'Area = |Σ(xᵢ·yᵢ₊₁ − xᵢ₊₁·yᵢ)| ÷ 2, going around the polygon and wrapping the last vertex back to the first.' },
      { q: 'What is the area of the polygon (0,0), (4,0), (5,3), (1,5)?', a: '17 square units, with a perimeter of about 16.73.' },
      { q: 'Does the order of the points matter?', a: 'Yes. List them in order around the outline, clockwise or anticlockwise. A different order can give a different or meaningless area.' },
      { q: 'How many vertices can I use?', a: 'From 3 up to 8 here. Leave the unused optional boxes blank.' },
    ],
    sources: [
      { label: 'Shoelace formula (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Shoelace_formula' },
      { label: 'Weisstein, E. W., Polygon Area, MathWorld', url: 'https://mathworld.wolfram.com/PolygonArea.html' },
    ],
  },
  related: ['polygon-calculator', 'area', 'distance-midpoint', 'triangle'],
  examples: [
    // terms: 0*0-4*0=0; 4*3-5*0=12; 5*5-1*3=22; 1*0-0*5=0 -> sum 34 -> area 17
    // edges: 4, sqrt(10)=3.16228, (5,3)->(1,5): sqrt(16+4)=4.47214, (1,5)->(0,0): sqrt(26)=5.09902 -> 16.73343
    { values: { x1: 0, y1: 0, x2: 4, y2: 0, x3: 5, y3: 3, x4: 1, y4: 5 }, expect: { area: 17, perimeter: 16.733433129, n: 4 }, tolerance: 1e-6 },
    // 3x2 rectangle with 4 points: area 6, perimeter 10
    { values: { x1: 0, y1: 0, x2: 3, y2: 0, x3: 3, y3: 2, x4: 0, y4: 2 }, expect: { area: 6, perimeter: 10, n: 4 }, tolerance: 1e-9 },
    // right triangle with legs 3 and 4 (vertex 4 blank): area 6, perimeter 12
    { values: { x1: 0, y1: 0, x2: 3, y2: 0, x3: 0, y3: 4, x4: null, y4: null }, expect: { area: 6, perimeter: 12, n: 3 }, tolerance: 1e-9 },
  ],
});
