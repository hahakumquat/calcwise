import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const FUNCS: Record<string, { label: string; f: (x: number) => number; exact: (a: number, b: number) => number; needsPositive?: boolean }> = {
  square: { label: 'x²', f: (x) => x * x, exact: (a, b) => (b ** 3 - a ** 3) / 3 },
  cube: { label: 'x³', f: (x) => x ** 3, exact: (a, b) => (b ** 4 - a ** 4) / 4 },
  sin: { label: 'sin(x)', f: Math.sin, exact: (a, b) => Math.cos(a) - Math.cos(b) },
  exp: { label: 'eˣ', f: Math.exp, exact: (a, b) => Math.exp(b) - Math.exp(a) },
  recip: { label: '1/x', f: (x) => 1 / x, exact: (a, b) => Math.log(b) - Math.log(a), needsPositive: true },
};

export default defineCalculator({
  slug: 'trapezoidal-rule',
  title: 'Trapezoidal Rule Calculator (Integration)',
  category: 'math',
  description: 'Estimate a definite integral with the trapezoidal rule and compare it with the exact value. Pick a function, bounds and the number of trapezoids.',
  keywords: ['trapezoidal rule calculator', 'trapezoid rule integration', 'numerical integration calculator', 'approximate definite integral', 'trapezoid rule error', 'composite trapezoidal rule'],
  updated: '2026-12-06',
  inputs: [
    {
      id: 'fn',
      label: 'Function f(x)',
      type: 'select',
      default: 'square',
      options: Object.entries(FUNCS).map(([value, d]) => ({ value, label: d.label })),
      info: 'The function to integrate. 1/x needs both bounds above 0.',
    },
    { id: 'a', label: 'Lower bound (a)', type: 'number', default: 0, step: 0.1, info: 'Where the integral starts.' },
    { id: 'b', label: 'Upper bound (b)', type: 'number', default: 2, step: 0.1, info: 'Where the integral ends. It must be above the lower bound.' },
    { id: 'n', label: 'Trapezoids (n)', type: 'number', default: 4, min: 1, max: 10000, step: 1, info: 'Number of equal slices, from 1 to 10,000. More slices give a closer estimate.' },
  ],
  outputs: [
    { id: 'trap', label: 'Trapezoid estimate', precision: 5, primary: true, info: 'h × [f(a) ÷ 2 + f(x₁) + … + f(xₙ₋₁) + f(b) ÷ 2].' },
    { id: 'exact', label: 'Exact value', precision: 5, info: 'The integral worked out from its antiderivative.' },
    { id: 'err', label: 'Error', precision: 5, info: 'The estimate minus the exact value. Positive means it overestimates.' },
  ],
  compute: (v) => {
    const a = num(v.a), b = num(v.b), n = num(v.n);
    const d = FUNCS[String(v.fn)];
    if (a === null || b === null || n === null || !d) return { trap: null };
    if (!(b > a)) return { trap: null, error: 'The upper bound must be above the lower bound.' };
    if (!Number.isInteger(n) || n < 1 || n > 10000) return { trap: null, error: 'The number of trapezoids must be a whole number from 1 to 10,000.' };
    if (d.needsPositive && a <= 0) return { trap: null, error: '1/x is undefined at 0, so the lower bound must be above 0.' };
    const h = (b - a) / n;
    let t = (d.f(a) + d.f(b)) / 2;
    for (let i = 1; i < n; i++) t += d.f(a + i * h);
    const trap = h * t;
    const exact = d.exact(a, b);
    const xs: number[] = [];
    const ys: number[] = [];
    for (let i = 0; i <= 60; i++) {
      const x = a + ((b - a) * i) / 60;
      xs.push(x);
      ys.push(d.f(x));
    }
    return {
      trap,
      exact,
      err: trap - exact,
      note: 'The trapezoid rule overestimates convex functions such as x² and underestimates concave ones. Doubling n cuts the error by about four.',
      chart: {
        type: 'area',
        title: `${d.label} from ${a} to ${b}`,
        x: xs,
        xFormat: { format: 'number' },
        yFormat: { format: 'number' },
        series: [{ name: d.label, values: ys }],
      },
      steps: [
        `h = (${b} − ${a}) ÷ ${n} = ${h.toPrecision(6)}`,
        `T = h × [f(a)/2 + f(x₁) + … + f(b)/2] = ${trap.toFixed(5)}`,
        `Exact = ${exact.toFixed(5)}; error = ${(trap - exact).toFixed(5)}`,
      ],
    };
  },
  content: {
    formula: ['h = (b − a) ÷ n', 'T = h × [f(a) ÷ 2 + f(x₁) + f(x₂) + … + f(xₙ₋₁) + f(b) ÷ 2]'],
    body: [
      'The trapezoidal rule estimates a definite integral by cutting the area under a curve into equal-width strips and treating each strip as a trapezoid. Adding up the trapezoid areas gives the estimate.',
      'Pick a function, enter the bounds and the number of trapezoids. The calculator shows the estimate, the exact value from the antiderivative and the error, so you can watch the error shrink as you increase n.',
      'For a convex curve like x² the straight tops of the trapezoids lie above the curve, so the rule overestimates. Simpson’s rule, which fits parabolas, is usually more accurate for the same number of slices.',
    ],
    sections: [
      { heading: 'Worked example', paragraphs: ['The integral of x² from 0 to 2 with n = 4 has h = 0.5. T = 0.5 × (0 ÷ 2 + 0.25 + 1 + 2.25 + 4 ÷ 2) = 0.5 × 5.5 = 2.75. The exact value is 8 ÷ 3 = 2.6667, so the error is 0.0833.'] },
    ],
    faq: [
      { q: 'What is the trapezoidal rule formula?', a: 'T = h × [f(a) ÷ 2 + f(x₁) + … + f(xₙ₋₁) + f(b) ÷ 2], where h = (b − a) ÷ n.' },
      { q: 'What does n = 4 give for x² from 0 to 2?', a: '2.75, against an exact value of 2.6667 (an error of 0.0833).' },
      { q: 'Does it over- or underestimate?', a: 'It overestimates where the curve bends upward (convex) and underestimates where it bends downward (concave).' },
      { q: 'How does the error change with n?', a: 'It falls roughly with the square of n, so doubling n cuts the error to about a quarter.' },
    ],
    sources: [
      { label: 'Burden, R. L., Faires, J. D. Numerical Analysis, section 4.3 (Elements of Numerical Integration)' },
    ],
  },
  related: ['simpsons-rule', 'newtons-method', 'sequence-calculator'],
  examples: [
    // h = 0.5; 0.5 × (0 + 0.25 + 1 + 2.25 + 2) = 2.75; exact 8/3
    { values: { fn: 'square', a: 0, b: 2, n: 4 }, expect: { trap: 2.75, exact: 2.666667, err: 0.083333 }, tolerance: 1e-5 },
    // sin 0..π, n = 4 → 1.8961189
    { values: { fn: 'sin', a: 0, b: Math.PI, n: 4 }, expect: { trap: 1.8961189, exact: 2 }, tolerance: 1e-6 },
    // 1/x from 1 to 3, n = 4: 0.5 × (0.5 + 1/1.5 + 0.5 + 1/2.5 + 1/6) = 0.5 × 2.233333 = 1.116667
    { values: { fn: 'recip', a: 1, b: 3, n: 4 }, expect: { trap: 1.1166667, exact: 1.0986123 }, tolerance: 1e-6 },
  ],
});
