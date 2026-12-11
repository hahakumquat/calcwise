import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const MAX = 60;
const fb = (n: bigint) => n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');

/** C(n, k) with BigInt; each step stays an exact integer. */
function choose(n: number, k: number): bigint {
  const kk = Math.min(k, n - k);
  let r = 1n;
  for (let i = 1; i <= kk; i++) r = (r * BigInt(n - kk + i)) / BigInt(i);
  return r;
}

export default defineCalculator({
  slug: 'lattice-paths',
  title: 'Lattice Path Counter (Grid Paths)',
  category: 'math',
  description: 'Count the shortest paths across a grid moving only right and up. Enter the width and height to get C(w + h, w), the exact number of routes.',
  keywords: ['lattice paths calculator', 'how many paths in a grid', 'grid paths right and up', 'number of routes in a grid', 'lattice path combinations'],
  updated: '2026-12-11',
  inputs: [
    { id: 'w', label: 'Grid width (right steps)', type: 'number', default: 10, min: 0, max: MAX, step: 1, info: 'Number of steps to the right, a whole number from 0 to 60. A 10 by 10 block grid is 10.' },
    { id: 'h', label: 'Grid height (up steps)', type: 'number', default: 10, min: 0, max: MAX, step: 1, info: 'Number of steps up, a whole number from 0 to 60.' },
  ],
  outputs: [
    { id: 'paths', label: 'Shortest paths', format: 'text', primary: true, info: 'C(w + h, w): the number of ways to arrange w right steps among w + h steps. Exact, using big integers.' },
    { id: 'length', label: 'Steps in every path', format: 'integer', info: 'Width plus height. Every shortest path takes exactly this many steps.' },
  ],
  compute: (v) => {
    const w = num(v.w), h = num(v.h);
    if (w === null || h === null) return { paths: null };
    if (!Number.isInteger(w) || !Number.isInteger(h) || w < 0 || h < 0 || w > MAX || h > MAX) {
      return { paths: null, error: `Enter whole numbers from 0 to ${MAX} for the width and height.` };
    }
    const total = w + h;
    const paths = choose(total, w);
    const cats: string[] = [];
    const vals: number[] = [];
    for (let k = 0; k <= Math.min(h, 8); k++) {
      cats.push(`${w} × ${k}`);
      vals.push(Number(choose(w + k, w)));
    }
    return {
      paths: fb(paths),
      length: total,
      tone: 'ok',
      badge: `${fb(paths)} routes`,
      note: `A ${w} by ${h} grid has ${fb(paths)} shortest paths from the bottom-left corner to the top-right corner, each ${total} steps long.`,
      chart: {
        type: 'bar',
        title: `Paths as the height grows (width ${w})`,
        categories: cats,
        series: [{ name: 'Paths', values: vals }],
        format: { format: 'number' },
      },
      steps: [`Total steps = ${w} + ${h} = ${total}`, `Paths = C(${total}, ${w}) = ${fb(paths)}`],
    };
  },
  content: {
    formula: ['Paths = C(w + h, w) = (w + h)! ÷ (w! × h!)'],
    body: [
      'A lattice path walks along grid lines from the bottom-left corner to the top-right corner using only right and up steps. Every shortest path has w right steps and h up steps, so it is a choice of which of the w + h steps go right.',
      'That choice is the binomial coefficient C(w + h, w). The count grows fast: a 10 by 10 grid already has 184,756 paths and a 20 by 20 grid has over 137 billion. This calculator uses exact big integers, so nothing is rounded.',
      'Width and height count steps (blocks), not grid points. A grid of 3 by 3 squares has 4 by 4 points but width 3 and height 3.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['For a 5 by 5 grid, paths = C(10, 5) = 10! ÷ (5! × 5!) = 252. For a 10 by 10 grid, paths = C(20, 10) = 184,756.'],
      },
    ],
    faq: [
      { q: 'How many paths are there in a 5 by 5 grid?', a: 'C(10, 5) = 252 shortest paths using only right and up steps.' },
      { q: 'How many paths are there in a 10 by 10 grid?', a: 'C(20, 10) = 184,756.' },
      { q: 'Does width mean points or squares?', a: 'Squares (steps). A grid with 11 by 11 points has width 10 and height 10.' },
      { q: 'Why is the answer a binomial coefficient?', a: 'A path is a sequence of w + h steps, and you only choose which w of them go right. The rest go up.' },
      { q: 'Does this handle obstacles?', a: 'No. It counts every shortest right-and-up path on an open grid.' },
    ],
    sources: [
      { label: 'Lattice path (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Lattice_path' },
      { label: 'Weisstein, E. W. Lattice Path. MathWorld', url: 'https://mathworld.wolfram.com/LatticePath.html' },
    ],
  },
  related: ['permutation-combination', 'tower-of-hanoi-moves', 'catalan-number', 'pascals-triangle-row'],
  examples: [
    // C(10,5) = 252
    { values: { w: 5, h: 5 }, expect: { paths: '252', length: 10 }, tolerance: 1e-9 },
    // C(20,10) = 184,756
    { values: { w: 10, h: 10 }, expect: { paths: '184,756', length: 20 }, tolerance: 1e-9 },
  ],
});
