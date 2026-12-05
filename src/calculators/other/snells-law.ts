import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 1) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;

export default defineCalculator({
  slug: 'snells-law',
  title: "Snell's Law Calculator (Refraction Angle)",
  category: 'other',
  description: "Find the angle light bends when it passes between two materials with Snell's law, plus the critical angle for total internal reflection and a refraction chart.",
  keywords: ["snell's law calculator", 'refraction angle calculator', 'critical angle calculator', 'total internal reflection', 'index of refraction calculator'],
  updated: '2026-12-05',
  inputs: [
    { id: 'n1', label: 'Refractive index of the first material', type: 'number', default: 1, min: 1, max: 4, step: 0.001, info: 'The material the light starts in. Air is about 1.0003, water 1.333, glass about 1.5, diamond 2.42.' },
    { id: 'n2', label: 'Refractive index of the second material', type: 'number', default: 1.5, min: 1, max: 4, step: 0.001, info: 'The material the light enters. Typical crown glass is about 1.5.' },
    { id: 'a1', label: 'Angle of incidence', type: 'number', default: 30, min: 0, max: 90, step: 1, suffix: '°', info: 'Measured from the normal, the line at right angles to the surface, not from the surface itself.' },
  ],
  outputs: [
    { id: 'a2', label: 'Angle of refraction', format: 'number', precision: 2, suffix: '°', primary: true, info: 'The angle of the bent ray, measured from the normal.' },
    { id: 'bend', label: 'Bend from original path', format: 'number', precision: 2, suffix: '°', info: 'How far the ray turns: the difference between the two angles.' },
    { id: 'crit', label: 'Critical angle', format: 'number', precision: 2, suffix: '°', info: 'Only exists when light goes into a lower index. Beyond this angle all the light reflects back.' },
  ],
  compute: (v) => {
    const n1 = num(v.n1);
    const n2 = num(v.n2);
    const a1 = num(v.a1);
    if (n1 === null || n2 === null || a1 === null) return { a2: null };
    if (n1 < 1 || n2 < 1 || n1 > 4 || n2 > 4) return { a2: null, error: 'Enter refractive indexes from 1 to 4.' };
    if (a1 < 0 || a1 > 90) return { a2: null, error: 'Enter an angle of incidence from 0 to 90 degrees.' };
    const crit = n1 > n2 ? deg(Math.asin(n2 / n1)) : null;
    const s = (n1 * Math.sin(rad(a1))) / n2;
    if (s > 1 + 1e-12) {
      return { a2: null, crit, error: `Total internal reflection: no light passes through. The incidence angle ${fmt(a1, 1)}° is above the critical angle of ${fmt(crit ?? 90, 2)}°.` };
    }
    const a2 = deg(Math.asin(Math.min(1, s)));
    const xs: number[] = [];
    for (let a = 0; a <= 90; a += 10) if ((n1 * Math.sin(rad(a))) / n2 <= 1 + 1e-12) xs.push(a);
    return {
      a2, bend: Math.abs(a1 - a2), crit,
      badge: `${fmt(a2)}°`,
      chart: {
        type: 'line' as const,
        title: 'Refraction angle by incidence angle',
        x: xs, xLabel: 'Angle of incidence (°)',
        yLabel: '°',
        series: [{ name: 'Angle of refraction (°)', values: xs.map((a) => deg(Math.asin(Math.min(1, (n1 * Math.sin(rad(a))) / n2)))) }],
      },
      note: n1 < n2 ? 'Light entering a denser material bends toward the normal.' : n1 > n2 ? 'Light entering a less dense material bends away from the normal.' : 'Same index on both sides, so the light does not bend.',
      steps: [
        `sin θ2 = (${fmt(n1, 3)} × sin ${fmt(a1, 1)}°) ÷ ${fmt(n2, 3)} = ${fmt(s, 4)}`,
        `θ2 = asin(${fmt(s, 4)}) = ${fmt(a2, 2)}°`,
      ],
    };
  },
  content: {
    formula: [
      'n1 × sin θ1 = n2 × sin θ2',
      'Critical angle θc = asin(n2 ÷ n1), only when n1 > n2',
    ],
    body: [
      "Snell's law links the angle light hits a surface to the angle it leaves at. Each material has a refractive index n, and the product of n and the sine of the angle from the normal stays the same on both sides of the boundary.",
      'When light goes from a higher index to a lower one, the bend grows until it runs along the surface at the critical angle. Beyond that, all the light reflects back, which is how optical fibre keeps a signal inside the glass. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'What angle does light bend at going from air into glass?', a: 'With n1 = 1, n2 = 1.5 and a 30° incidence angle, sin θ2 = 0.5 ÷ 1.5 = 0.3333, so θ2 = 19.47°. The ray bends toward the normal.' },
      { q: 'What is the critical angle for glass to air?', a: 'asin(1 ÷ 1.5) = 41.81°. Light inside the glass hitting the surface at a steeper angle than that is totally reflected.' },
      { q: 'Is the angle measured from the surface?', a: 'No. Both angles are measured from the normal, the line perpendicular to the surface. A ray straight along the normal (0°) does not bend.' },
      { q: 'What are common refractive indexes?', a: 'Air is about 1.0003, water 1.333, ordinary glass about 1.5 and diamond about 2.42. Values vary slightly with the color of the light.' },
    ],
    sources: [{ label: "Wikipedia, Snell's law", url: 'https://en.wikipedia.org/wiki/Snell%27s_law' }],
  },
  related: ['sound-delay-distance', 'hyperfocal-distance', 'exposure-value'],
  examples: [
    // sin θ2 = 0.5/1.5 = 1/3, θ2 = 19.4712°
    { values: { n1: 1, n2: 1.5, a1: 30 }, expect: { a2: 19.4712, bend: 10.5288 }, tolerance: 1e-3 },
    // glass to air: critical = asin(1/1.5) = 41.8103°; 30° gives sin θ2 = 0.75, θ2 = 48.5904°
    { values: { n1: 1.5, n2: 1, a1: 30 }, expect: { a2: 48.5904, crit: 41.8103 }, tolerance: 1e-3 },
    { values: { n1: 1, n2: 1.333, a1: 45 }, expect: { a2: 32.0367 }, tolerance: 1e-3 },
  ],
});
