import { defineCalculator } from '../../lib/types';
import { num, gcd } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'continued-fraction',
  title: 'Continued Fraction Calculator',
  category: 'math',
  description: 'Write any fraction as a simple continued fraction [a0; a1, a2, ...] with the Euclidean algorithm, and list every convergent with its decimal value.',
  keywords: ['continued fraction calculator', 'fraction to continued fraction', 'convergents calculator', 'simple continued fraction', 'euclidean algorithm continued fraction', 'best rational approximation'],
  updated: '2026-12-02',
  inputs: [
    { id: 'p', label: 'Numerator', type: 'number', default: 415, min: -1000000000000, max: 1000000000000, step: 1, info: 'The top of the fraction. Whole number, negative allowed.' },
    { id: 'q', label: 'Denominator', type: 'number', default: 93, min: 1, max: 1000000000000, step: 1, info: 'The bottom of the fraction. Whole number above 0.' },
  ],
  outputs: [
    { id: 'cf', label: 'Continued fraction', format: 'text', primary: true, info: 'The coefficients [a0; a1, a2, ...] where the fraction equals a0 + 1/(a1 + 1/(a2 + ...)). The last coefficient is above 1 unless the fraction is a whole number.' },
    { id: 'terms', label: 'Number of coefficients', format: 'integer', info: 'How many division steps the Euclidean algorithm needs.' },
    { id: 'reduced', label: 'Reduced fraction', format: 'text', info: 'The fraction in lowest terms. The continued fraction is the same before and after reducing.' },
    { id: 'value', label: 'Decimal value', precision: 8, info: 'Numerator ÷ denominator.' },
    { id: 'penultimate', label: 'Last convergent before the exact value', format: 'text', info: 'The second-to-last convergent: the closest simpler fraction on the path. Blank when there is only one coefficient.' },
  ],
  compute: (v) => {
    const p0 = num(v.p);
    const q0 = num(v.q);
    if (p0 === null || q0 === null) return { cf: null };
    if (!Number.isInteger(p0) || !Number.isInteger(q0)) return { cf: null, error: 'Enter whole numbers for the numerator and denominator.' };
    if (q0 < 1) return { cf: null, error: 'The denominator must be at least 1.' };
    const g = gcd(Math.abs(p0), q0) || 1;
    const p = p0 / g;
    const q = q0 / g;
    const a: number[] = [];
    let n = p;
    let d = q;
    while (d !== 0) {
      const f = Math.floor(n / d);
      a.push(f);
      [n, d] = [d, n - f * d];
    }
    // Convergents h/k via h_i = a_i h_{i-1} + h_{i-2}, k_i likewise.
    const conv: [number, number][] = [];
    let h1 = 1, h2 = 0, k1 = 0, k2 = 1;
    for (const ai of a) {
      const h = ai * h1 + h2;
      const k = ai * k1 + k2;
      conv.push([h, k]);
      h2 = h1; h1 = h; k2 = k1; k1 = k;
    }
    const text = a.length === 1 ? `[${a[0]}]` : `[${a[0]}; ${a.slice(1).join(', ')}]`;
    const frac = (x: [number, number]) => (x[1] === 1 ? `${x[0]}` : `${x[0]}/${x[1]}`);
    const pen = conv.length > 1 ? frac(conv[conv.length - 2]) : null;
    return {
      cf: text,
      terms: a.length,
      reduced: frac([p, q]),
      value: p0 / q0,
      penultimate: pen,
      tone: 'ok',
      badge: `${a.length} coefficient${a.length === 1 ? '' : 's'}`,
      note: `${frac([p, q])} = ${text}. Each convergent is a closer fraction to ${fmt(p0 / q0, 8)}.`,
      chart: {
        type: 'bar',
        title: 'Continued fraction coefficients',
        categories: a.map((_, i) => `a${i}`),
        series: [{ name: 'Coefficient', values: a }],
        format: { format: 'integer' },
      },
      steps: [
        `Divide ${p} by ${q} repeatedly (Euclidean algorithm), keeping the rounded-down quotient each time`,
        `Coefficients: ${a.join(', ')}`,
        ...conv.map(([h, k], i) => `Convergent ${i}: ${frac([h, k])} = ${fmt(h / k, 8)}`),
      ],
    };
  },
  content: {
    formula: ['x = a0 + 1 ÷ (a1 + 1 ÷ (a2 + 1 ÷ (...)))', 'Each ai is the rounded-down quotient in the Euclidean algorithm on the numerator and denominator', 'Convergents: h(i) = ai × h(i−1) + h(i−2), k(i) = ai × k(i−1) + k(i−2)'],
    body: [
      'A simple continued fraction writes a number as a whole part plus one over (a whole number plus one over (...)). It is written [a0; a1, a2, ...]. For a fraction the list is finite, and you find it by running the Euclidean algorithm: divide, keep the quotient, then repeat with the divisor and remainder.',
      'Stopping early gives convergents, the best rational approximations of the number for their size. The famous example is 355/113 = [3; 7, 16], which approximates π to six decimal places. Each convergent sits alternately below and above the exact value.',
      'A fraction has two continued fraction forms, because [..., a] and [..., a − 1, 1] are equal. This page shows the standard one, where the last coefficient is above 1.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          '415 ÷ 93 = 4 remainder 43; 93 ÷ 43 = 2 remainder 7; 43 ÷ 7 = 6 remainder 1; 7 ÷ 1 = 7 remainder 0. The coefficients are 4, 2, 6, 7, so 415/93 = [4; 2, 6, 7]. The convergents are 4, 9/2, 58/13 and 415/93.',
        ],
      },
    ],
    faq: [
      { q: 'What is the continued fraction of 415/93?', a: '[4; 2, 6, 7]. The convergents are 4, 9/2, 58/13 and 415/93.' },
      { q: 'What is the continued fraction of 355/113?', a: '[3; 7, 16]. The convergents are 3, 22/7 and 355/113, the well-known approximations of π.' },
      { q: 'What about a negative fraction like -7/3?', a: 'The whole part is rounded down, so -7/3 = [-3; 1, 2]: -3 + 1/(1 + 1/2) = -3 + 2/3 = -7/3.' },
      { q: 'What is the continued fraction of a whole number?', a: 'Just one coefficient. For example 12/4 reduces to 3, which is [3].' },
      { q: 'What are convergents?', a: 'The fractions you get by cutting the continued fraction short. For [4; 2, 6, 7] they are 4, 4 + 1/2 = 9/2 and 4 + 1/(2 + 1/6) = 58/13.' },
    ],
    sources: [
      { label: 'Continued fraction (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Continued_fraction' },
      { label: 'OEIS A001203: continued fraction for Pi', url: 'https://oeis.org/A001203' },
    ],
  },
  related: ['fraction', 'decimal-to-fraction', 'gcf-lcm', 'modular-inverse'],
  examples: [
    // 415/93: 4 r43, 2 r7, 6 r1, 7 r0 -> [4;2,6,7]; convergents 4, 9/2, 58/13, 415/93
    { values: { p: 415, q: 93 }, expect: { cf: '[4; 2, 6, 7]', terms: 4, reduced: '415/93', value: 4.46236559, penultimate: '58/13' }, tolerance: 1e-6 },
    // 355/113: 3 r16, 7 r1, 16 r0
    { values: { p: 355, q: 113 }, expect: { cf: '[3; 7, 16]', terms: 3, penultimate: '22/7' } },
    // -7/3: floor -3 r2, 3/2=1 r1, 2/1=2 -> [-3;1,2]
    { values: { p: -7, q: 3 }, expect: { cf: '[-3; 1, 2]', terms: 3 } },
    { values: { p: 12, q: 4 }, expect: { cf: '[3]', terms: 1, reduced: '3' } },
  ],
});
