import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const FUNCS: Record<string, { label: string; f: (x: number) => number; exact: (a: number, b: number) => number | null; needsPositive?: boolean }> = {
  sin: { label: 'sin(x)', f: Math.sin, exact: (a, b) => Math.cos(a) - Math.cos(b) },
  square: { label: 'x²', f: (x) => x * x, exact: (a, b) => (b ** 3 - a ** 3) / 3 },
  exp: { label: 'eˣ', f: Math.exp, exact: (a, b) => Math.exp(b) - Math.exp(a) },
  recip: { label: '1/x', f: (x) => 1 / x, exact: (a, b) => Math.log(b) - Math.log(a), needsPositive: true },
};

export default defineCalculator({
  slug: 'simpsons-rule',
  title: "Simpson's Rule Calculator (Integration)",
  category: 'math',
  description: "Estimate a definite integral with Simpson's rule and compare it with the trapezoid rule and the exact value. Pick a function, bounds and even n.",
  keywords: ["simpson's rule calculator", 'simpsons rule', 'numerical integration calculator', 'trapezoid rule vs simpson', 'approximate definite integral', 'simpson 1/3 rule'],
  updated: '2026-12-06',
  inputs: [
    {
      id: 'fn',
      label: 'Function f(x)',
      type: 'select',
      default: 'sin',
      options: Object.entries(FUNCS).map(([value, d]) => ({ value, label: d.label })),
      info: 'The function to integrate. 1/x needs both bounds above 0.',
    },
    { id: 'a', label: 'Lower bound (a)', type: 'number', default: 0, step: 0.1, info: 'Where the integral starts.' },
    { id: 'b', label: 'Upper bound (b)', type: 'number', default: 3.14159265358979, step: 0.1, info: 'Where the integral ends. The default is π. It must be above the lower bound.' },
    { id: 'n', label: 'Intervals (n)', type: 'number', default: 4, min: 2, max: 10000, step: 2, info: 'Number of equal slices. Simpson’s rule needs an even number, at least 2. More slices give a closer estimate.' },
  ],
  outputs: [
    { id: 'simpson', label: "Simpson's estimate", precision: 5, primary: true, info: '(h ÷ 3) × [f₀ + 4f₁ + 2f₂ + … + 4fₙ₋₁ + fₙ].' },
    { id: 'trap', label: 'Trapezoid estimate', precision: 5, info: 'The trapezoid rule with the same slices, for comparison.' },
    { id: 'exact', label: 'Exact value', precision: 5, info: 'The integral worked out from its antiderivative.' },
    { id: 'err', label: "Simpson's error", precision: 5, info: 'Simpson’s estimate minus the exact value.' },
  ],
  compute: (v) => {
    const a = num(v.a), b = num(v.b), n = num(v.n);
    const d = FUNCS[String(v.fn)];
    if (a === null || b === null || n === null || !d) return { simpson: null };
    if (!(b > a)) return { simpson: null, error: 'The upper bound must be above the lower bound.' };
    if (!Number.isInteger(n) || n < 2 || n % 2 !== 0 || n > 10000) return { simpson: null, error: 'Intervals must be an even whole number from 2 to 10,000.' };
    if (d.needsPositive && a <= 0) return { simpson: null, error: '1/x is undefined at 0, so the lower bound must be above 0.' };
    const h = (b - a) / n;
    let s = d.f(a) + d.f(b);
    let t = s / 2;
    for (let i = 1; i < n; i++) {
      const y = d.f(a + i * h);
      s += (i % 2 === 1 ? 4 : 2) * y;
      t += y;
    }
    const simpson = (h / 3) * s;
    const trap = h * t;
    const exact = d.exact(a, b) as number;
    const xs: number[] = [];
    const ys: number[] = [];
    for (let i = 0; i <= 60; i++) {
      const x = a + ((b - a) * i) / 60;
      xs.push(x);
      ys.push(d.f(x));
    }
    return {
      simpson,
      trap,
      exact,
      err: simpson - exact,
      note: 'Simpson’s rule fits a parabola through each pair of slices, so it is exact for polynomials up to degree 3.',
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
        `Simpson = h ÷ 3 × [f₀ + 4f₁ + 2f₂ + … + fₙ] = ${simpson.toFixed(5)}`,
        `Trapezoid = ${trap.toFixed(5)}; exact = ${exact.toFixed(5)}`,
      ],
    };
  },
  content: {
    formula: ['h = (b − a) ÷ n', 'I ≈ (h ÷ 3) × [f₀ + 4f₁ + 2f₂ + 4f₃ + … + 4fₙ₋₁ + fₙ]'],
    body: [
      'Simpson’s rule estimates a definite integral by splitting the interval into an even number of equal slices and fitting a parabola through each pair. It is usually far more accurate than the trapezoid rule with the same number of slices.',
      'Pick a function, enter the bounds and an even number of intervals. The calculator shows Simpson’s estimate, the trapezoid estimate for comparison and the exact value from the antiderivative, so you can see how the error shrinks as you add slices.',
      'The weights follow the pattern 1, 4, 2, 4, …, 2, 4, 1: odd points count four times and interior even points count twice.',
    ],
    sections: [
      { heading: 'Worked example', paragraphs: ['The integral of sin x from 0 to π is exactly 2. With n = 4, h = π ÷ 4 and the estimate is (h ÷ 3) × (0 + 4 × 0.70711 + 2 × 1 + 4 × 0.70711 + 0) = 2.00456, an error of 0.00456. The trapezoid rule gives 1.89612 with the same slices.'] },
    ],
    faq: [
      { q: 'What is Simpson’s rule?', a: 'A numerical method that approximates an integral by fitting parabolas through groups of three points. The estimate is (h ÷ 3) times the weighted sum of function values with weights 1, 4, 2, 4, …, 4, 1.' },
      { q: 'Why must n be even?', a: 'Each parabola covers two slices, so the number of slices has to be even.' },
      { q: 'What does n = 4 give for sin x from 0 to π?', a: '2.00456. The exact answer is 2, so the error is 0.00456.' },
      { q: 'When is Simpson’s rule exact?', a: 'For any polynomial up to degree 3. For example, x² from 0 to 3 with n = 2 gives exactly 9.' },
    ],
    sources: [
      { label: 'Burden, R. L., Faires, J. D. Numerical Analysis, section 4.4 (Composite Numerical Integration)' },
    ],
  },
  related: ['sequence-calculator', 'log'],
  examples: [
    { values: { fn: 'sin', a: 0, b: Math.PI, n: 4 }, expect: { simpson: 2.00455975, trap: 1.8961189, exact: 2 }, tolerance: 1e-6 },
    // exact for a cubic or lower: h = 1.5, 0.5 × (0 + 4 × 2.25 + 9) = 9; trapezoid 10.125
    { values: { fn: 'square', a: 0, b: 3, n: 2 }, expect: { simpson: 9, trap: 10.125, exact: 9, err: 0 }, tolerance: 1e-9 },
    { values: { fn: 'exp', a: 0, b: 1, n: 4 }, expect: { simpson: 1.71831884, trap: 1.7272219, exact: 1.71828183 }, tolerance: 1e-6 },
  ],
});
