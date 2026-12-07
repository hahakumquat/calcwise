import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

const P = 1.6075;
const area = (a: number, b: number, c: number) =>
  4 * Math.PI * (((a * b) ** P + (a * c) ** P + (b * c) ** P) / 3) ** (1 / P);

export default defineCalculator({
  slug: 'ellipsoid-calculator',
  title: 'Ellipsoid Volume & Surface Area Calculator',
  category: 'math',
  description: 'Find the volume and approximate surface area of an ellipsoid from its three semi-axes a, b and c. Volume is exact, surface area uses Knud Thomsen.',
  keywords: ['ellipsoid calculator', 'ellipsoid volume', 'ellipsoid surface area', 'spheroid volume calculator', 'knud thomsen approximation', 'semi-axes volume'],
  updated: '2026-12-07',
  inputs: [
    { id: 'a', label: 'Semi-axis a', type: 'number', default: 5, min: 0, step: 0.1, info: 'Half the length of the first axis, from the centre to the surface. Any length unit, as long as all three match.' },
    { id: 'b', label: 'Semi-axis b', type: 'number', default: 3, min: 0, step: 0.1, info: 'Half the length of the second axis, in the same unit as a.' },
    { id: 'c', label: 'Semi-axis c', type: 'number', default: 2, min: 0, step: 0.1, info: 'Half the length of the third axis, in the same unit as a.' },
  ],
  outputs: [
    { id: 'vol', label: 'Volume', format: 'number', precision: 3, primary: true, suffix: 'units³', info: 'Exact: 4⁄3 × π × a × b × c.' },
    { id: 'sa', label: 'Surface area (approximate)', format: 'number', precision: 3, suffix: 'units²', info: 'Knud Thomsen approximation with p = 1.6075, accurate to about 1.06% at worst. There is no simple exact formula.' },
  ],
  compute: (v) => {
    const a = num(v.a), b = num(v.b), c = num(v.c);
    if (a === null || b === null || c === null) return { vol: null };
    if (a <= 0 || b <= 0 || c <= 0) return { vol: null, error: 'All three semi-axes must be above 0.' };
    const vol = (4 / 3) * Math.PI * a * b * c;
    const sa = area(a, b, c);
    return {
      vol,
      sa,
      note: 'Volume is exact. Surface area is an approximation (Knud Thomsen, error up to about 1.06%). For a sphere (a = b = c) it is exact.',
      chart: {
        type: 'bar',
        title: 'Semi-axes',
        categories: ['a', 'b', 'c'],
        series: [{ name: 'Length', values: [a, b, c] }],
        format: { format: 'number' },
      },
      steps: [
        `Volume = 4/3 × π × ${fmt(a)} × ${fmt(b)} × ${fmt(c)} = ${fmt(+vol.toFixed(6))}`,
        `Surface area ≈ 4π × (((ab)^p + (ac)^p + (bc)^p) ÷ 3)^(1/p), p = 1.6075, = ${fmt(+sa.toFixed(6))}`,
      ],
    };
  },
  content: {
    formula: [
      'V = 4⁄3 × π × a × b × c',
      'S ≈ 4π × [((ab)^p + (ac)^p + (bc)^p) ÷ 3]^(1/p), p = 1.6075 (Knud Thomsen approximation)',
    ],
    body: [
      'An ellipsoid is a stretched sphere with three semi-axes a, b and c. A sphere has all three equal, a spheroid (like a rugby ball or a flattened planet) has two equal. Eggs, tablets and planets are often modelled as ellipsoids.',
      'The volume has an exact closed form, 4⁄3 π a b c. The surface area does not: it needs an elliptic integral. This calculator uses the Knud Thomsen approximation with p = 1.6075, which is within about 1.06% of the true area for any shape and exact for a sphere.',
      'Enter the three semi-axes (half the full lengths) in any one unit. The volume comes out in that unit cubed and the area in that unit squared.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['With a = 5, b = 3 and c = 2: V = 4⁄3 × π × 30 = 125.664. The approximate surface area is 134.815. For a sphere with a = b = c = 4, V = 268.083 and S = 201.062, matching 4π × 16 exactly.'],
      },
    ],
    faq: [
      { q: 'What is the volume of an ellipsoid with semi-axes 5, 3 and 2?', a: '125.664 cubic units. It is 4⁄3 × π × 5 × 3 × 2.' },
      { q: 'What is its surface area?', a: 'About 134.815 square units using the Knud Thomsen approximation. It is an estimate, not an exact value.' },
      { q: 'How accurate is the surface area?', a: 'The Knud Thomsen formula with p = 1.6075 has a maximum relative error of about 1.06%, and it is exact for a sphere.' },
      { q: 'Are the inputs radii or full diameters?', a: 'Semi-axes, which are half the full lengths. Divide a diameter by 2 before entering it.' },
      { q: 'What about a sphere?', a: 'Set a = b = c = 4: volume is 268.083 and surface area is 201.062, the same as 4π r².' },
    ],
    sources: [
      { label: 'Ellipsoid (Wikipedia), volume and approximate surface area', url: 'https://en.wikipedia.org/wiki/Ellipsoid' },
      { label: 'Thomsen, K. Surface area of an ellipsoid approximation (cited at Wikipedia, Ellipsoid)' },
    ],
  },
  related: ['volume', 'cone-frustum', 'pool-volume', 'pipe-water-volume'],
  examples: [
    // V = 4/3 * pi * 5*3*2 = 40*pi = 125.6637
    { values: { a: 5, b: 3, c: 2 }, expect: { vol: 125.66370614359171, sa: 134.8149867941625 }, tolerance: 1e-6 },
    // sphere r=4: V = 4/3*pi*64 = 268.0826; S = 4*pi*16 = 201.0619 (exact)
    { values: { a: 4, b: 4, c: 4 }, expect: { vol: 268.082573106329, sa: 201.0619298297467 }, tolerance: 1e-6 },
  ],
});
