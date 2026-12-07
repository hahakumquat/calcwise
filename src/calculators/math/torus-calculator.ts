import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'torus-calculator',
  title: 'Torus Volume and Surface Area Calculator',
  category: 'math',
  description: 'Find the volume and surface area of a torus (donut or ring shape) from its major radius and tube radius, with inner and outer diameters.',
  keywords: ['torus volume calculator', 'torus surface area', 'donut volume formula', 'ring torus calculator', 'o-ring volume', 'inner tube volume'],
  updated: '2026-12-07',
  inputs: [
    { id: 'R', label: 'Major radius (R)', type: 'number', default: 5, min: 0, step: 0.1, info: 'Distance from the centre of the whole ring to the centre of the tube. Any unit; results use it and its square or cube.' },
    { id: 'r', label: 'Tube radius (r)', type: 'number', default: 1.5, min: 0, step: 0.1, info: 'Radius of the circular cross-section of the tube. Must not be larger than R.' },
  ],
  outputs: [
    { id: 'vol', label: 'Volume', format: 'number', precision: 4, primary: true, info: '2π² × R × r². The space inside the tube.' },
    { id: 'area', label: 'Surface area', format: 'number', precision: 4, info: '4π² × R × r. The outer skin of the tube.' },
    { id: 'outer', label: 'Outer diameter', format: 'number', precision: 4, info: '2 × (R + r). Width of the whole ring.' },
    { id: 'inner', label: 'Inner (hole) diameter', format: 'number', precision: 4, info: '2 × (R − r). Width of the hole.' },
  ],
  compute: (v) => {
    const R = num(v.R), r = num(v.r);
    if (R === null || r === null) return { vol: null };
    if (R <= 0 || r <= 0) return { vol: null, error: 'Both radii must be above 0.' };
    if (r > R) return { vol: null, error: 'The tube radius cannot be larger than the major radius.' };
    const p2 = Math.PI * Math.PI;
    const vol = 2 * p2 * R * r * r;
    const area = 4 * p2 * R * r;
    const xs: number[] = [];
    const ys: number[] = [];
    for (let i = 1; i <= 20; i++) {
      const rr = (r * i) / 10;
      if (rr > R) break;
      xs.push(+rr.toFixed(4));
      ys.push(2 * p2 * R * rr * rr);
    }
    return {
      vol, area, outer: 2 * (R + r), inner: 2 * (R - r),
      tone: 'ok',
      badge: r === R ? 'Horn torus (no hole)' : `R = ${fmt(R)}, r = ${fmt(r)}`,
      chart: {
        type: 'line',
        title: `Volume as the tube radius changes (R = ${fmt(R)})`,
        x: xs,
        xLabel: 'Tube radius r',
        yLabel: 'Volume',
        yFormat: { format: 'number' },
        series: [{ name: 'Volume', values: ys }],
        markers: [{ x: +r.toFixed(4), label: 'Yours' }],
      },
      steps: [
        `Volume = 2π² × R × r² = 2 × ${fmt(+p2.toFixed(6))} × ${fmt(R)} × ${fmt(r * r)} = ${fmt(+vol.toFixed(6))}`,
        `Surface area = 4π² × R × r = 4 × ${fmt(+p2.toFixed(6))} × ${fmt(R)} × ${fmt(r)} = ${fmt(+area.toFixed(6))}`,
      ],
    };
  },
  content: {
    formula: ['V = 2π² × R × r²', 'A = 4π² × R × r', 'Outer diameter = 2(R + r); inner diameter = 2(R − r)'],
    body: [
      'A torus is the shape of a donut, a ring or a swim ring: a circle of radius r swept around a circle of radius R. R is measured from the centre of the whole ring to the centre of the tube, and r is the radius of the tube itself.',
      'Pappus\'s centroid theorem gives both formulas. The tube cross-section has area πr² and its centre travels a distance 2πR, so the volume is πr² × 2πR = 2π²Rr². The tube skin has circumference 2πr, so the area is 2πr × 2πR = 4π²Rr.',
      'Enter both radii in the same unit. Lengths come back in that unit, area in its square and volume in its cube. Use it for O-rings, pool tubes, bagels and any ring-shaped part. If r equals R the hole closes up (a horn torus); a bigger r would make the surface cross itself, so it is not accepted.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['With R = 5 and r = 1.5, volume = 2π² × 5 × 2.25 = 222.07 and surface area = 4π² × 5 × 1.5 = 296.09. The outer diameter is 2 × 6.5 = 13 and the hole is 2 × 3.5 = 7 wide.'],
      },
    ],
    faq: [
      { q: 'What is the volume of a torus with R = 5 and r = 1.5?', a: '222.07 cubic units: 2π² × 5 × 1.5² = 222.066.' },
      { q: 'What is its surface area?', a: '296.09 square units: 4π² × 5 × 1.5 = 296.088.' },
      { q: 'How do I get R from the outer and inner diameters?', a: 'R is half the sum of the two radii: R = (outer + inner) ÷ 4, and r = (outer − inner) ÷ 4. For 13 and 7, R = 5 and r = 1.5.' },
      { q: 'Can r be bigger than R?', a: 'Not for a normal ring. The surface would cross itself, so the calculator reports an error.' },
    ],
    sources: [
      { label: 'Torus (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Torus' },
      { label: 'Pappus\'s centroid theorem (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Pappus%27s_centroid_theorem' },
    ],
  },
  related: ['volume', 'circle', 'area', 'spherical-cap'],
  examples: [
    // 2*pi^2*5*2.25 = 222.0660990; 4*pi^2*5*1.5 = 296.0881320; outer 13; inner 7
    { values: { R: 5, r: 1.5 }, expect: { vol: 222.0660990245, area: 296.0881320327, outer: 13, inner: 7 }, tolerance: 1e-7 },
    // R 10, r 3: 2*pi^2*10*9 = 1776.5287922; 4*pi^2*30 = 1184.3525281
    { values: { R: 10, r: 3 }, expect: { vol: 1776.5287921961, area: 1184.3525281307 }, tolerance: 1e-7 },
  ],
});
