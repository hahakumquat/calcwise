import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'thin-lens-equation',
  title: 'Thin Lens Equation Calculator (Image Distance)',
  category: 'other',
  description: 'Find where a lens forms an image and how big it is from the focal length and object distance, with the magnification and a chart of image distance.',
  keywords: ['thin lens equation calculator', 'image distance calculator', 'lens magnification calculator', 'focal length calculator', 'convex lens image'],
  updated: '2026-12-05',
  inputs: [
    { id: 'f', label: 'Focal length', type: 'number', default: 50, min: -100000, max: 100000, step: 1, suffix: 'mm', info: 'Positive for a converging (convex) lens, negative for a diverging (concave) lens. Any unit works if the object distance uses the same one.' },
    { id: 'do', label: 'Object distance', type: 'number', default: 200, min: 0.001, max: 1000000, step: 1, suffix: 'mm', info: 'How far the object is from the lens, in the same unit as the focal length.' },
  ],
  outputs: [
    { id: 'di', label: 'Image distance', format: 'number', precision: 2, suffix: 'mm', primary: true, info: 'Positive means a real image on the far side of the lens. Negative means a virtual image on the same side as the object.' },
    { id: 'm', label: 'Magnification', format: 'number', precision: 3, suffix: '×', info: 'Image height divided by object height. Negative means the image is upside down.' },
    { id: 'kind', label: 'Image type', format: 'text', info: 'Real images can be caught on a screen. Virtual images can only be seen by looking through the lens.' },
  ],
  compute: (v) => {
    const f = num(v.f);
    const d = num(v.do);
    if (f === null || d === null) return { di: null };
    if (f === 0) return { di: null, error: 'The focal length cannot be zero.' };
    if (d <= 0) return { di: null, error: 'Enter an object distance above zero.' };
    if (Math.abs(d - f) < 1e-9) {
      return { di: null, error: 'The object sits exactly at the focal point, so the rays leave parallel and no image forms (the image is at infinity).' };
    }
    const di = (f * d) / (d - f);
    const m = -di / d;
    const real = di > 0;
    const kind = `${real ? 'Real' : 'Virtual'}, ${m < 0 ? 'inverted' : 'upright'}, ${Math.abs(m) > 1 ? 'enlarged' : Math.abs(m) < 1 ? 'reduced' : 'same size'}`;
    const xs: number[] = [];
    const ys: number[] = [];
    if (f > 0) {
      for (let k = 1.25; k <= 5.01; k += 0.25) {
        xs.push(Math.round(f * k * 100) / 100);
        ys.push((f * f * k) / (f * k - f));
      }
    } else {
      for (let k = 0.25; k <= 5.01; k += 0.25) {
        xs.push(Math.round(Math.abs(f) * k * 100) / 100);
        ys.push((f * Math.abs(f) * k) / (Math.abs(f) * k - f));
      }
    }
    return {
      di, m, kind,
      badge: `${fmt(di)} mm`,
      chart: {
        type: 'line' as const,
        title: 'Image distance as the object moves away',
        x: xs, xLabel: 'Object distance',
        yLabel: 'Image distance',
        series: [{ name: 'Image distance', values: ys }],
      },
      note: real ? 'The object is beyond the focal point, so the lens forms a real image you could catch on a screen.' : 'The image is virtual: it appears on the same side as the object, like a magnifying glass.',
      steps: [
        `1 ÷ di = 1 ÷ ${fmt(f)} − 1 ÷ ${fmt(d)}`,
        `di = (${fmt(f)} × ${fmt(d)}) ÷ (${fmt(d)} − ${fmt(f)}) = ${fmt(di)}`,
        `m = −di ÷ do = ${fmt(m, 3)}`,
      ],
    };
  },
  content: {
    formula: [
      '1 ÷ f = 1 ÷ do + 1 ÷ di',
      'di = (f × do) ÷ (do − f)',
      'Magnification m = −di ÷ do',
    ],
    body: [
      'The thin lens equation ties together three distances: the focal length of the lens, how far the object is from it, and where the image forms. It works for lenses thin enough that their thickness can be ignored, and for rays close to the axis.',
      'A converging lens with the object beyond its focal length makes a real, upside-down image. Move the object inside the focal length and the image turns virtual, upright and larger, which is how a magnifying glass works. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'Where does the image form for a 50 mm lens and an object 200 mm away?', a: 'di = (50 × 200) ÷ (200 − 50) = 66.67 mm. The magnification is −66.67 ÷ 200 = −0.333, so the image is real, upside down and a third of the size.' },
      { q: 'What happens when the object is inside the focal length?', a: 'With f = 100 and do = 50, di = (100 × 50) ÷ (50 − 100) = −100. The negative sign means a virtual image on the object side, with magnification +2 (upright, twice as big).' },
      { q: 'What does a negative focal length mean?', a: 'It is a diverging lens. It always forms a virtual, upright, reduced image, so the image distance comes out negative.' },
      { q: 'Does the unit matter?', a: 'Not as long as the focal length and the object distance use the same one. The image distance comes out in that unit too.' },
    ],
    sources: [{ label: 'Wikipedia, Thin lens', url: 'https://en.wikipedia.org/wiki/Thin_lens' }],
  },
  related: ['snells-law', 'hyperfocal-distance', 'exposure-value'],
  examples: [
    // di = 50*200/150 = 66.6667, m = -0.33333
    { values: { f: 50, do: 200 }, expect: { di: 66.6667, m: -0.3333 }, tolerance: 1e-3 },
    // di = 100*300/200 = 150, m = -0.5
    { values: { f: 100, do: 300 }, expect: { di: 150, m: -0.5 }, tolerance: 1e-3 },
    // inside focal length: di = 100*50/(50-100) = -100, m = 2
    { values: { f: 100, do: 50 }, expect: { di: -100, m: 2 }, tolerance: 1e-3 },
    // diverging: di = -50*100/(100+50) = -33.3333, m = 0.3333
    { values: { f: -50, do: 100 }, expect: { di: -33.3333, m: 0.3333 }, tolerance: 1e-3 },
  ],
});
