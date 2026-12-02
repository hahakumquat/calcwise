import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });
const APERTURES = [2.8, 4, 5.6, 8, 11, 16];

export default defineCalculator({
  slug: 'hyperfocal-distance',
  title: 'Hyperfocal Distance & Depth of Field Calculator',
  category: 'other',
  description: 'Find the hyperfocal distance for your lens, aperture and sensor size, plus the near and far limits of sharp focus for a subject at any distance.',
  metaDescription: 'Calculate hyperfocal distance and depth of field from focal length, f-number, sensor size and focus distance. Free photography calculator for landscapes.',
  keywords: ['hyperfocal distance calculator', 'depth of field calculator', 'hyperfocal distance chart', 'landscape focus distance', 'near and far focus limit', 'circle of confusion'],
  updated: '2026-12-02',
  popular: false,
  inputs: [
    { id: 'focal', label: 'Focal length', type: 'number', suffix: 'mm', default: 35, min: 1, step: 1, info: 'The real focal length printed on the lens, not the 35 mm equivalent.' },
    { id: 'aperture', label: 'Aperture (f-number)', type: 'number', prefix: 'f/', default: 8, min: 0.7, step: 0.1, info: 'The f-number, such as 8 for f/8. Higher numbers give more depth of field.' },
    { id: 'coc', label: 'Sensor size', type: 'select', default: '0.030', options: [
      { value: '0.030', label: 'Full frame (CoC 0.030 mm)' },
      { value: '0.020', label: 'APS-C (CoC 0.020 mm)' },
      { value: '0.015', label: 'Micro Four Thirds (CoC 0.015 mm)' },
    ], info: 'Sets the circle of confusion, the largest blur spot still treated as sharp. Common values are used here.' },
    { id: 'distance', label: 'Focus distance', type: 'number', suffix: 'm', default: 3, min: 0.05, step: 0.1, info: 'Distance from the camera to the point you focus on, in metres.' },
  ],
  outputs: [
    { id: 'hyperfocal', label: 'Hyperfocal distance', format: 'number', precision: 2, suffix: 'm', primary: true, info: 'Focus here and everything from half this distance to infinity is acceptably sharp. H = f² ÷ (N × c) + f.' },
    { id: 'near', label: 'Near limit of sharpness', format: 'number', precision: 2, suffix: 'm', info: 'Closest distance that is acceptably sharp when focused at your focus distance.' },
    { id: 'far', label: 'Far limit of sharpness', format: 'text', info: 'Farthest acceptably sharp distance. It is infinity once your focus distance reaches the hyperfocal distance.' },
    { id: 'total', label: 'Total depth of field', format: 'text', info: 'Far limit minus near limit. Infinite when the far limit is infinity.' },
  ],
  compute: (v) => {
    const f = num(v.focal);
    const n = num(v.aperture);
    const c = Number(v.coc);
    const sM = num(v.distance);
    if (f === null || n === null || !Number.isFinite(c) || sM === null) return { hyperfocal: null };
    if (f <= 0 || n <= 0 || sM <= 0) return { hyperfocal: null, error: 'Focal length, aperture and focus distance must all be above 0.' };
    const s = sM * 1000;
    if (s <= f) return { hyperfocal: null, error: 'Focus distance must be longer than the focal length.' };
    const H = (f * f) / (n * c) + f;
    const near = (H * s) / (H + (s - f));
    const infinite = s - f >= H;
    const far = infinite ? Infinity : (H * s) / (H - (s - f));
    const hm = H / 1000;
    const nearM = near / 1000;
    const farM = far / 1000;
    const totalTxt = infinite ? 'Infinite' : `${fmt(farM - nearM)} m`;
    // Hyperfocal distance at other apertures for the chart.
    const hs = APERTURES.map((a) => ((f * f) / (a * c) + f) / 1000);
    return {
      hyperfocal: hm,
      near: nearM,
      far: infinite ? 'Infinity' : `${fmt(farM)} m`,
      total: totalTxt,
      tone: 'ok',
      badge: infinite ? `Sharp from ${fmt(nearM)} m to infinity` : `Sharp ${fmt(nearM)} to ${fmt(farM)} m`,
      note: infinite
        ? `Focused at ${fmt(sM)} m you are at or beyond the hyperfocal distance, so everything from ${fmt(nearM)} m to infinity is acceptably sharp.`
        : `Focused at ${fmt(sM)} m, sharpness runs from ${fmt(nearM)} m to ${fmt(farM)} m. Focus at ${fmt(hm)} m to stretch it to infinity.`,
      chart: {
        type: 'bar' as const,
        title: 'Hyperfocal distance by aperture',
        categories: APERTURES.map((a) => `f/${a}`),
        series: [{ name: 'Hyperfocal distance', values: hs }],
        format: { suffix: 'm', format: 'number' as const },
      },
      steps: [
        `H = f² ÷ (N × c) + f = ${fmt(f, 1)}² ÷ (${fmt(n, 1)} × ${c}) + ${fmt(f, 1)} = ${fmt(H, 1)} mm = ${fmt(hm)} m`,
        `Near limit = H × s ÷ (H + (s − f)) = ${fmt(near, 1)} mm = ${fmt(nearM)} m`,
        infinite ? 'Far limit: s − f is at least H, so the far limit is infinity.' : `Far limit = H × s ÷ (H − (s − f)) = ${fmt(far, 1)} mm = ${fmt(farM)} m`,
      ],
    };
  },
  content: {
    formula: ['H = f² ÷ (N × c) + f', 'Near = H × s ÷ (H + (s − f))', 'Far = H × s ÷ (H − (s − f)); infinite when s − f ≥ H'],
    body: [
      'The hyperfocal distance is the closest focus distance at which the far background is still acceptably sharp. Focus there and everything from about half that distance out to infinity falls inside the depth of field. Landscape photographers use it to get foreground and horizon sharp in one frame.',
      'Here f is focal length, N is the f-number, c is the circle of confusion (the largest blur spot you still call sharp) and s is the distance you focus at, all in millimetres. Example: a 35 mm lens at f/8 on full frame (c = 0.030 mm) gives H = 35² ÷ (8 × 0.030) + 35 = 5,139 mm, about 5.14 m. Focus there and sharpness starts near 2.57 m and runs to infinity.',
      'The circle of confusion is a convention, so treat the numbers as a guide. Large prints, high-resolution sensors and pixel peeping call for a smaller value, which gives a longer hyperfocal distance. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'What is hyperfocal distance?', a: 'It is the focus distance that makes the far limit of sharpness reach infinity. For a 35 mm lens at f/8 on full frame it is about 5.14 m.' },
      { q: 'How do I use it in the field?', a: 'Focus on something at the hyperfocal distance. Everything from half that distance to infinity is then acceptably sharp, so 2.57 m to infinity in the 35 mm f/8 example.' },
      { q: 'How far does sharpness extend if I focus at 3 m?', a: 'With a 35 mm lens at f/8 on full frame, focusing at 3 m gives sharpness from about 1.90 m to 7.09 m, a depth of field of roughly 5.19 m.' },
      { q: 'Why does sensor size matter?', a: 'A smaller sensor needs a smaller circle of confusion for the same print sharpness, which pushes the hyperfocal distance out. This calculator uses 0.030 mm for full frame, 0.020 mm for APS-C and 0.015 mm for Micro Four Thirds.' },
      { q: 'Is the result exact?', a: 'No. It depends on the circle of confusion, which is a convention based on viewing size and eyesight. Stop down or focus a little nearer for critical work.' },
    ],
    sources: [
      { label: 'Wikipedia: Hyperfocal distance', url: 'https://en.wikipedia.org/wiki/Hyperfocal_distance' },
      { label: 'Wikipedia: Depth of field', url: 'https://en.wikipedia.org/wiki/Depth_of_field' },
    ],
  },
  related: ['exposure-value', 'print-size-from-pixels', 'aspect-ratio'],
  examples: [
    // H = 35^2/(8*0.03)+35 = 5139.1667 mm; near = H*3000/(H+2965) = 1902.4165 mm; far = H*3000/(H-2965) = 7091.2227 mm; total 5.19 m
    { values: { focal: 35, aperture: 8, coc: '0.030', distance: 3 }, expect: { hyperfocal: 5.1391667, near: 1.9024165, far: '7.09 m', total: '5.19 m' }, tolerance: 1e-5 },
    // H = 24^2/(11*0.03)+24 = 1769.4545 mm; s=5000 >= H+f so far is infinite; near = H*5000/(H+4976) = 1311.5903 mm
    { values: { focal: 24, aperture: 11, coc: '0.030', distance: 5 }, expect: { hyperfocal: 1.7694545, near: 1.3115903, far: 'Infinity', total: 'Infinite' }, tolerance: 1e-5 },
  ],
});
