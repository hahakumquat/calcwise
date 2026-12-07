import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'capsule-volume',
  title: 'Capsule Volume Calculator',
  category: 'math',
  description: 'Calculate the volume and surface area of a capsule, a cylinder with a hemisphere on each end, from its radius and cylinder height, with steps shown.',
  keywords: ['capsule volume calculator', 'capsule surface area', 'volume of a capsule', 'cylinder with hemispherical ends', 'pill shape volume', 'stadium solid'],
  updated: '2026-12-07',
  inputs: [
    { id: 'r', label: 'Radius', type: 'number', default: 3, min: 0, step: 0.1, info: 'Radius of the cylinder and of each hemispherical end cap.' },
    { id: 'h', label: 'Cylinder height', type: 'number', default: 10, min: 0, step: 0.1, info: 'Length of the straight cylindrical section only, not counting the end caps. Zero gives a sphere.' },
  ],
  outputs: [
    { id: 'volume', label: 'Volume', format: 'number', precision: 4, primary: true, info: 'π r² h + 4/3 π r³: the cylinder plus the two hemispheres, which together form one sphere.' },
    { id: 'area', label: 'Surface area', format: 'number', precision: 4, info: '2 π r h + 4 π r²: the cylinder side plus the sphere surface of the caps.' },
    { id: 'total', label: 'Total length', format: 'number', precision: 4, info: 'Cylinder height plus 2 × radius.' },
  ],
  compute: (v) => {
    const r = num(v.r), h = num(v.h);
    if (r === null || h === null) return { volume: null };
    if (r <= 0) return { volume: null, error: 'Radius must be above 0.' };
    if (h < 0) return { volume: null, error: 'Cylinder height cannot be negative.' };
    const cyl = Math.PI * r * r * h;
    const sph = (4 / 3) * Math.PI * Math.pow(r, 3);
    const vol = cyl + sph;
    const area = 2 * Math.PI * r * h + 4 * Math.PI * r * r;
    const slices = [{ label: 'Cylinder', value: cyl }, { label: 'Two hemispheres', value: sph }].filter((s) => s.value > 0);
    return {
      volume: vol,
      area,
      total: h + 2 * r,
      tone: 'ok',
      badge: h === 0 ? 'A sphere' : `${fmt(+((cyl / vol) * 100).toFixed(1))}% cylinder`,
      note: `A capsule with radius ${fmt(r)} and cylinder height ${fmt(h)} holds ${fmt(+vol.toFixed(4))} cubic units and has ${fmt(+area.toFixed(4))} square units of surface.`,
      chart: {
        type: 'donut',
        title: 'Where the volume is',
        slices,
        format: { format: 'number' },
        centerLabel: 'Volume',
        centerValue: fmt(+vol.toFixed(2)),
      },
      steps: [
        `Cylinder = π × ${fmt(r)}² × ${fmt(h)} = ${fmt(+cyl.toFixed(6))}`,
        `Two hemispheres = 4/3 × π × ${fmt(r)}³ = ${fmt(+sph.toFixed(6))}`,
        `Volume = ${fmt(+cyl.toFixed(6))} + ${fmt(+sph.toFixed(6))} = ${fmt(+vol.toFixed(6))}`,
        `Surface area = 2π × ${fmt(r)} × ${fmt(h)} + 4π × ${fmt(r)}² = ${fmt(+area.toFixed(6))}`,
      ],
    };
  },
  content: {
    formula: ['V = π r² h + 4/3 π r³', 'S = 2 π r h + 4 π r²'],
    body: [
      'A capsule is a cylinder capped at both ends with a hemisphere, like a medicine capsule or a pill-shaped tank. Its volume is the cylinder plus one full sphere, because two hemispheres of the same radius make a sphere.',
      'Enter the radius and the height of the straight cylindrical part only. The total length of the capsule is that height plus two radii. Use any one unit for both inputs; the volume is in that unit cubed and the surface area in that unit squared.',
      'If the cylinder height is 0 the capsule is a sphere.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['Radius 3 and cylinder height 10. Cylinder = π × 9 × 10 = 282.74. Sphere = 4/3 × π × 27 = 113.10. Volume = 395.84. Surface area = 2π × 3 × 10 + 4π × 9 = 188.50 + 113.10 = 301.59. For radius 2 and height 5, volume = 96.34 and surface area = 113.10.'],
      },
    ],
    faq: [
      { q: 'What is the volume of a capsule with radius 3 and cylinder height 10?', a: 'About 395.84 cubic units: a cylinder of 282.74 plus a sphere of 113.10.' },
      { q: 'Is the height the total length?', a: 'No. Height here is only the straight section. Total length is height + 2 × radius, which is 16 in the example.' },
      { q: 'What is the surface area for radius 3 and height 10?', a: 'About 301.59 square units: 188.50 for the cylinder side and 113.10 for the two caps.' },
      { q: 'Why add a whole sphere?', a: 'Each end is a hemisphere of the same radius. Two hemispheres combine into one sphere of volume 4/3 π r³.' },
      { q: 'What if the cylinder height is zero?', a: 'The capsule is a sphere. The calculator then gives 4/3 π r³ for volume and 4 π r² for surface area.' },
    ],
    sources: [
      { label: 'Capsule (geometry) (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Capsule_(geometry)' },
      { label: 'Weisstein, E. W. Cylinder. MathWorld', url: 'https://mathworld.wolfram.com/Cylinder.html' },
    ],
  },
  related: ['volume', 'cone-frustum', 'ellipsoid-calculator', 'circle'],
  examples: [
    // V = pi*9*10 + 4/3*pi*27 = 282.743 + 113.097 = 395.8407; S = 60pi + 36pi = 96pi = 301.5929
    { values: { r: 3, h: 10 }, expect: { volume: 395.84067435231395, area: 301.59289474462014, total: 16 }, tolerance: 1e-9 },
    // V = pi*4*5 + 4/3*pi*8 = 20pi + 32/3 pi = 92/3 pi = 96.3422; S = 20pi + 16pi = 36pi = 113.0973
    { values: { r: 2, h: 5 }, expect: { volume: 96.342174710087, area: 113.09733552923255, total: 9 }, tolerance: 1e-9 },
  ],
});
