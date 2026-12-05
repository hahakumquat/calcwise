import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

const show = (re: number, im: number) => {
  const r = Math.abs(re) < 1e-12 ? 0 : re;
  const i = Math.abs(im) < 1e-12 ? 0 : im;
  const iPart = `${fmt(Math.abs(i), 6)}i`;
  if (i === 0) return fmt(r, 6);
  if (r === 0) return `${i < 0 ? '-' : ''}${iPart}`;
  return `${fmt(r, 6)} ${i < 0 ? '−' : '+'} ${iPart}`;
};

export default defineCalculator({
  slug: 'complex-number-calculator',
  title: 'Complex Number Calculator',
  category: 'math',
  description: 'Add, subtract, multiply or divide two complex numbers a + bi, and get the result with its modulus and angle, plotted on the complex plane.',
  keywords: ['complex number calculator', 'complex number multiplication', 'complex number division', 'modulus of complex number', 'argument of complex number', 'a+bi calculator', 'polar form of complex number'],
  inputs: [
    { id: 'op', label: 'Operation', type: 'select', default: 'mul', options: [{ value: 'add', label: 'Add (z₁ + z₂)' }, { value: 'sub', label: 'Subtract (z₁ − z₂)' }, { value: 'mul', label: 'Multiply (z₁ × z₂)' }, { value: 'div', label: 'Divide (z₁ ÷ z₂)' }], info: 'How to combine the two complex numbers.' },
    { id: 'a1', label: 'z₁ real part (a)', type: 'number', default: 1, info: 'The real part of the first number, a in a + bi.' },
    { id: 'b1', label: 'z₁ imaginary part (b)', type: 'number', default: 2, info: 'The imaginary part of the first number, b in a + bi.' },
    { id: 'a2', label: 'z₂ real part (c)', type: 'number', default: 3, info: 'The real part of the second number, c in c + di.' },
    { id: 'b2', label: 'z₂ imaginary part (d)', type: 'number', default: -1, info: 'The imaginary part of the second number, d in c + di.' },
  ],
  outputs: [
    { id: 'result', label: 'Result', primary: true, format: 'text', info: 'The answer in rectangular form, a + bi.' },
    { id: 're', label: 'Real part', precision: 6, info: 'The real part of the result.' },
    { id: 'im', label: 'Imaginary part', precision: 6, info: 'The imaginary part of the result.' },
    { id: 'modulus', label: 'Modulus |z|', precision: 6, info: 'The distance of the result from the origin: √(a² + b²).' },
    { id: 'angle', label: 'Angle (degrees)', precision: 4, info: 'The angle of the result from the positive real axis, atan2(b, a), between −180° and 180°.' },
  ],
  compute: (v) => {
    const a = num(v.a1), b = num(v.b1), c = num(v.a2), d = num(v.b2);
    const op = String(v.op || 'mul');
    if (a === null || b === null || c === null || d === null) return { result: null, note: 'Enter the real and imaginary parts of both numbers.' };
    let re: number, im: number;
    let step: string;
    if (op === 'add') { re = a + c; im = b + d; step = `(a + c) + (b + d)i = ${fmt(a + c, 6)} + ${fmt(b + d, 6)}i`; }
    else if (op === 'sub') { re = a - c; im = b - d; step = `(a − c) + (b − d)i = ${fmt(a - c, 6)} + ${fmt(b - d, 6)}i`; }
    else if (op === 'mul') { re = a * c - b * d; im = a * d + b * c; step = `(ac − bd) + (ad + bc)i = ${fmt(re, 6)} + ${fmt(im, 6)}i`; }
    else {
      const den = c * c + d * d;
      if (den === 0) return { result: null, error: 'Cannot divide by zero: z₂ must not be 0 + 0i.' };
      re = (a * c + b * d) / den; im = (b * c - a * d) / den;
      step = `((ac + bd) + (bc − ad)i) ÷ (c² + d²) = (${fmt(a * c + b * d, 6)} + ${fmt(b * c - a * d, 6)}i) ÷ ${fmt(den, 6)}`;
    }
    const clean = (x: number) => (Math.abs(x) < 1e-12 ? 0 : x);
    re = clean(re); im = clean(im);
    const modulus = Math.hypot(re, im);
    const angle = modulus === 0 ? 0 : (Math.atan2(im, re) * 180) / Math.PI;
    const points: [number, number][] = [[0, 0], [a, b], [c, d], [re, im]];
    return {
      result: show(re, im),
      re,
      im,
      modulus,
      angle,
      tone: 'good',
      chart: { type: 'scatter', title: 'z₁, z₂ and the result on the complex plane', points, xLabel: 'Real', yLabel: 'Imaginary' },
      steps: [
        `z₁ = ${show(a, b)}, z₂ = ${show(c, d)}`,
        step,
        `|z| = √(${fmt(re, 6)}² + ${fmt(im, 6)}²) = ${fmt(modulus, 6)}, angle = atan2(${fmt(im, 6)}, ${fmt(re, 6)}) = ${fmt(angle, 4)}°`,
      ],
    };
  },
  content: {
    formula: ['(a + bi) × (c + di) = (ac − bd) + (ad + bc)i', '(a + bi) ÷ (c + di) = ((ac + bd) + (bc − ad)i) ÷ (c² + d²)', '|z| = √(a² + b²), angle = atan2(b, a)'],
    body: [
      'A complex number a + bi has a real part a and an imaginary part b, where i is the number with i² = −1. Adding and subtracting work part by part: (1 + 2i) + (3 − i) = 4 + i.',
      'Multiplying uses the distributive rule and i² = −1. For (1 + 2i)(3 − i): ac − bd = 3 − (2)(−1) = 5 and ad + bc = −1 + 6 = 5, so the product is 5 + 5i. Dividing multiplies top and bottom by the conjugate of the denominator, which makes the bottom the real number c² + d². (1 + 2i) ÷ (3 − i) = (1 + 7i) ÷ 10 = 0.1 + 0.7i.',
      'The modulus is the distance from the origin on the complex plane, and the angle is measured from the positive real axis. The modulus of 3 + 4i is 5 and its angle is about 53.13°. Multiplying two complex numbers multiplies their moduli and adds their angles. To solve equations that give complex roots, try the quadratic calculator.',
    ],
    faq: [
      { q: 'What is (1 + 2i) × (3 − i)?', a: '5 + 5i. The real part is 1·3 − 2·(−1) = 5 and the imaginary part is 1·(−1) + 2·3 = 5.' },
      { q: 'What is (1 + 2i) ÷ (3 − i)?', a: '0.1 + 0.7i. Multiply top and bottom by 3 + i to get (1 + 7i) ÷ 10.' },
      { q: 'What is the modulus and angle of 3 + 4i?', a: 'The modulus is √(9 + 16) = 5 and the angle is atan2(4, 3) ≈ 53.13°. Use Add with z₂ = 0 to see them for any number.' },
      { q: 'Can I divide by zero?', a: 'No. Division needs z₂ ≠ 0 + 0i, because c² + d² would be 0. The calculator shows an error instead.' },
    ],
    sources: [
      { label: 'Wolfram MathWorld: Complex Number', url: 'https://mathworld.wolfram.com/ComplexNumber.html' },
      { label: 'Wikipedia: Complex number', url: 'https://en.wikipedia.org/wiki/Complex_number' },
    ],
  },
  related: ['quadratic', 'square-root', 'vector-calculator', 'matrix-calculator'],
  examples: [
    { values: { op: 'mul', a1: 1, b1: 2, a2: 3, b2: -1 }, expect: { result: '5 + 5i', re: 5, im: 5 } },
    { values: { op: 'div', a1: 1, b1: 2, a2: 3, b2: -1 }, expect: { result: '0.1 + 0.7i', re: 0.1, im: 0.7 } },
    { values: { op: 'add', a1: 3, b1: 4, a2: 0, b2: 0 }, expect: { result: '3 + 4i', modulus: 5, angle: 53.1301 } },
    { values: { op: 'sub', a1: 1, b1: 2, a2: 3, b2: -1 }, expect: { result: '-2 + 3i', re: -2, im: 3 } },
  ],
});
