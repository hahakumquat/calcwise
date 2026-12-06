import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const FUNCS: Record<string, { label: string; f: (x: number) => number; d: (x: number) => number }> = {
  sq2: { label: 'x² − 2', f: (x) => x * x - 2, d: (x) => 2 * x },
  cubic: { label: 'x³ − x − 2', f: (x) => x ** 3 - x - 2, d: (x) => 3 * x * x - 1 },
  cosx: { label: 'cos x − x', f: (x) => Math.cos(x) - x, d: (x) => -Math.sin(x) - 1 },
  exp3: { label: 'eˣ − 3', f: (x) => Math.exp(x) - 3, d: (x) => Math.exp(x) },
};

export default defineCalculator({
  slug: 'newtons-method',
  title: "Newton's Method Calculator (Root Finder)",
  category: 'math',
  description: "Find a root of a function with Newton's method. Pick a function and a starting guess, then see each iterate and how fast the error shrinks.",
  keywords: ["newton's method calculator", 'newton raphson calculator', 'root finding calculator', 'newton raphson method', 'find zero of function', 'iterative root approximation'],
  updated: '2026-12-06',
  inputs: [
    {
      id: 'fn',
      label: 'Function f(x)',
      type: 'select',
      default: 'sq2',
      options: Object.entries(FUNCS).map(([value, d]) => ({ value, label: d.label })),
      info: 'The equation f(x) = 0 to solve. The derivative is built in.',
    },
    { id: 'x0', label: 'Starting guess (x₀)', type: 'number', default: 1, step: 0.1, info: 'Where the iteration begins. A guess near the root converges fastest.' },
    { id: 'n', label: 'Iterations', type: 'number', default: 5, min: 1, max: 50, step: 1, info: 'How many Newton steps to take, from 1 to 50.' },
  ],
  outputs: [
    { id: 'root', label: 'Estimated root', precision: 10, primary: true, info: 'The last iterate xₙ.' },
    { id: 'fx', label: 'f(root)', precision: 10, info: 'The function value at the estimate. Close to 0 means it converged.' },
    { id: 'step', label: 'Last step size', precision: 10, info: 'The distance moved in the final iteration.' },
  ],
  compute: (v) => {
    const x0 = num(v.x0), n = num(v.n);
    const d = FUNCS[String(v.fn)];
    if (x0 === null || n === null || !d) return { root: null };
    if (!Number.isInteger(n) || n < 1 || n > 50) return { root: null, error: 'Iterations must be a whole number from 1 to 50.' };
    let x = x0;
    const xs = [x];
    let step = 0;
    for (let i = 0; i < n; i++) {
      const dv = d.d(x);
      if (Math.abs(dv) < 1e-12) return { root: null, error: `The derivative is 0 at x = ${x.toPrecision(6)}, so Newton’s method cannot continue. Try another starting guess.` };
      const nx = x - d.f(x) / dv;
      step = Math.abs(nx - x);
      x = nx;
      if (!Number.isFinite(x)) return { root: null, error: 'The iteration diverged. Try a different starting guess.' };
      xs.push(x);
    }
    return {
      root: x,
      fx: d.f(x),
      step,
      note: 'Newton’s method can fail or jump to another root when the start is far from a root or the slope is near 0.',
      chart: {
        type: 'line',
        title: 'Iterates',
        x: xs.map((_, i) => i),
        xLabel: 'Iteration',
        yLabel: 'x',
        series: [{ name: 'xₙ', values: xs }],
      },
      steps: xs.slice(0, 8).map((xv, i) => `x${i} = ${xv.toPrecision(10)}`),
    };
  },
  content: {
    formula: ['xₙ₊₁ = xₙ − f(xₙ) ÷ f′(xₙ)'],
    body: [
      'Newton’s method finds a root of an equation by repeatedly replacing the guess with the point where the tangent line at the guess crosses zero. Near a simple root the number of correct digits roughly doubles with every step.',
      'Choose one of the built-in functions, enter a starting guess and a number of iterations. The calculator shows the final estimate, how close the function value is to zero, and the iterates on a chart.',
      'The method can fail: if the slope is zero at an iterate it cannot continue, and a poor start can wander to a different root or diverge. The calculator reports these cases.',
    ],
    sections: [
      { heading: 'Worked example', paragraphs: ['For f(x) = x² − 2 starting at x₀ = 1: x₁ = 1.5, x₂ = 1.416667, x₃ = 1.414216, x₄ = 1.41421356. The true value is √2 = 1.41421356, reached in a handful of steps.'] },
    ],
    faq: [
      { q: 'What is Newton’s method?', a: 'An iterative way to solve f(x) = 0 using xₙ₊₁ = xₙ − f(xₙ) ÷ f′(xₙ).' },
      { q: 'What does it give for x² − 2 from x₀ = 1?', a: 'It goes 1.5, 1.416667, 1.414216, … and settles on √2 = 1.41421356.' },
      { q: 'Why can it fail?', a: 'If f′ is zero at an iterate the step is undefined, and a poor starting guess may diverge or find a different root.' },
      { q: 'How fast does it converge?', a: 'Quadratically near a simple root: the number of correct digits roughly doubles each step.' },
    ],
    sources: [
      { label: 'Burden, R. L., Faires, J. D. Numerical Analysis, section 2.3 (Newton’s Method and Its Extensions)' },
    ],
  },
  related: ['square-root', 'quadratic'],
  examples: [
    { values: { fn: 'sq2', x0: 1, n: 5 }, expect: { root: 1.4142135623730951, fx: 0 }, tolerance: 1e-9 },
    // cos x = x (the Dottie number 0.7390851332) from x0 = 1 after 4 steps
    { values: { fn: 'cosx', x0: 1, n: 4 }, expect: { root: 0.7390851332151607 }, tolerance: 1e-9 },
    // e^x = 3 → ln 3 = 1.0986122887 after 3 steps
    { values: { fn: 'exp3', x0: 1, n: 3 }, expect: { root: 1.0986122887476075 }, tolerance: 1e-9 },
  ],
});
