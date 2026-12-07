import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'spherical-cap',
  title: 'Spherical Cap Volume and Area Calculator',
  category: 'math',
  description: 'Find the volume, curved surface area and base radius of a spherical cap (a dome cut from a sphere) from the sphere radius and cap height.',
  keywords: ['spherical cap volume', 'spherical cap calculator', 'dome volume calculator', 'spherical cap surface area', 'segment of a sphere', 'dome formula'],
  updated: '2026-12-07',
  inputs: [
    { id: 'R', label: 'Sphere radius (R)', type: 'number', default: 10, min: 0, step: 0.1, info: 'Radius of the full sphere the cap is cut from. Any unit; results use it and its square or cube.' },
    { id: 'h', label: 'Cap height (h)', type: 'number', default: 4, min: 0, step: 0.1, info: 'Height of the dome from its flat base to the top. From above 0 up to 2R (the whole sphere); R gives a hemisphere.' },
  ],
  outputs: [
    { id: 'vol', label: 'Cap volume', format: 'number', precision: 4, primary: true, info: 'πh² × (3R − h) ÷ 3.' },
    { id: 'curved', label: 'Curved surface area', format: 'number', precision: 4, info: '2πRh. The dome surface only, without the flat base.' },
    { id: 'a', label: 'Base radius (a)', format: 'number', precision: 4, info: '√(h × (2R − h)). Radius of the flat circle where the cap was cut.' },
    { id: 'total', label: 'Total surface area', format: 'number', precision: 4, info: 'Curved area plus the flat circular base, πa².' },
  ],
  compute: (v) => {
    const R = num(v.R), h = num(v.h);
    if (R === null || h === null) return { vol: null };
    if (R <= 0 || h <= 0) return { vol: null, error: 'Both values must be above 0.' };
    if (h > 2 * R) return { vol: null, error: 'The cap height cannot be more than the sphere diameter (2R).' };
    const vol = (Math.PI * h * h * (3 * R - h)) / 3;
    const curved = 2 * Math.PI * R * h;
    const a = Math.sqrt(h * (2 * R - h));
    const total = curved + Math.PI * a * a;
    const full = (4 / 3) * Math.PI * R ** 3;
    return {
      vol, curved, a, total,
      tone: 'ok',
      badge: h === R ? 'Hemisphere' : `${fmt(+((vol / full) * 100).toFixed(1))}% of the sphere`,
      note: `The cap holds ${fmt(+((vol / full) * 100).toFixed(2))}% of the volume of the full sphere.`,
      chart: {
        type: 'bar',
        title: 'Cap vs the rest of the sphere (volume)',
        categories: ['Cap', 'Rest of sphere'],
        series: [{ name: 'Volume', values: [vol, full - vol] }],
      },
      steps: [
        `Volume = π × h² × (3R − h) ÷ 3 = π × ${fmt(h * h)} × ${fmt(3 * R - h)} ÷ 3 = ${fmt(+vol.toFixed(6))}`,
        `Curved area = 2π × R × h = ${fmt(+curved.toFixed(6))}`,
        `Base radius a = √(h × (2R − h)) = √${fmt(h * (2 * R - h))} = ${fmt(+a.toFixed(6))}`,
      ],
    };
  },
  content: {
    formula: ['V = π × h² × (3R − h) ÷ 3', 'A(curved) = 2π × R × h', 'a = √(h × (2R − h))', 'A(total) = 2πRh + πa²'],
    body: [
      'A spherical cap is the dome you get when a plane slices a sphere. Picture a bowl, a dome roof, a water droplet on a leaf or the top of a tank. It is described by the radius R of the sphere it came from and its height h from the flat cut to the top.',
      'The volume is V = πh²(3R − h) ÷ 3. The curved surface is 2πRh, a neat result that says the area depends only on the height, not on where the cut sits. The flat base is a circle of radius a = √(h(2R − h)), which follows from the Pythagorean theorem.',
      'Use the same unit for both inputs. At h = R the cap is a hemisphere with volume ⅔πR³; at h = 2R it is the whole sphere. The calculator shows the cap as a share of the full sphere for a sense of scale.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['A sphere of radius 10 cut to a height of 4: volume = π × 16 × 26 ÷ 3 = 435.63, curved area = 2π × 10 × 4 = 251.33, base radius = √(4 × 16) = 8, and total surface = 251.33 + π × 64 = 452.39.'],
      },
    ],
    faq: [
      { q: 'What is the volume of a spherical cap with R = 10 and h = 4?', a: '435.63 cubic units: π × 4² × (30 − 4) ÷ 3.' },
      { q: 'What is its curved surface area?', a: '251.33 square units: 2π × 10 × 4. The base radius is 8 and the total surface including the base is 452.39.' },
      { q: 'What is the volume of a hemisphere?', a: 'Set h = R. For R = 5 the cap volume is 261.80, which equals ⅔π × 5³.' },
      { q: 'Is a dome the same as a cap?', a: 'A dome that is a part of a sphere is, yes. Elliptical or pointed domes are not.' },
      { q: 'How do I find R from the base radius and height?', a: 'R = (a² + h²) ÷ (2h). With a = 8 and h = 4 that is 80 ÷ 8 = 10.' },
    ],
    sources: [
      { label: 'Spherical cap (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Spherical_cap' },
    ],
  },
  related: ['volume', 'torus-calculator', 'circle', 'area'],
  examples: [
    // pi*16*26/3 = 435.6341813; 2*pi*40 = 251.3274123; a = sqrt(4*16) = 8; total = 251.3274123 + 64*pi = 452.3893421
    { values: { R: 10, h: 4 }, expect: { vol: 435.6341812978, curved: 251.3274122872, a: 8, total: 452.3893421169 }, tolerance: 1e-7 },
    // hemisphere R=5: 2/3 pi 125 = 261.7993878; curved 2 pi 25 = 157.0796327; a = 5
    { values: { R: 5, h: 5 }, expect: { vol: 261.7993877991, curved: 157.0796326795, a: 5 }, tolerance: 1e-7 },
  ],
});
