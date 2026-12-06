import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'crop-factor-equivalent',
  title: 'Crop Factor Equivalent Calculator',
  category: 'other',
  description: 'Convert a lens focal length and aperture to their full-frame equivalents using the sensor crop factor. See the equivalent field of view and depth of field.',
  keywords: ['crop factor calculator', 'full frame equivalent focal length', 'equivalent aperture calculator', 'aps-c crop factor 1.5', 'micro four thirds equivalent', 'sensor size equivalence'],
  updated: '2026-12-06',
  inputs: [
    { id: 'f', label: 'Focal length', type: 'number', suffix: 'mm', default: 50, min: 0, step: 1, info: 'The real focal length marked on the lens.' },
    { id: 'n', label: 'Aperture (f-number)', type: 'number', prefix: 'f/', default: 1.8, min: 0, step: 0.1, info: 'The f-number of the lens, such as 1.8 for f/1.8.' },
    { id: 'crop', label: 'Crop factor', type: 'number', default: 1.5, min: 0, step: 0.1, info: 'Sensor crop factor: about 1.5 for Nikon, Sony and Fuji APS-C, 1.6 for Canon APS-C, 2 for Micro Four Thirds, 1 for full frame.' },
  ],
  outputs: [
    { id: 'ef', label: 'Equivalent focal length', suffix: 'mm', precision: 1, primary: true, info: 'Focal length × crop factor: the full-frame lens with the same field of view.' },
    { id: 'en', label: 'Equivalent aperture (f-number)', precision: 1, info: 'F-number × crop factor: the full-frame aperture with the same depth of field and total light.' },
  ],
  compute: (v) => {
    const f = num(v.f), n = num(v.n), c = num(v.crop);
    if (f === null || n === null || c === null) return { ef: null };
    if (f <= 0 || n <= 0 || c <= 0) return { ef: null, error: 'Focal length, aperture and crop factor must all be above 0.' };
    return {
      ef: f * c,
      en: n * c,
      note: 'The aperture equivalent describes depth of field and noise. The lens still lets in the same exposure at its real f-number, so shutter speed and ISO do not change.',
      chart: {
        type: 'bar',
        title: 'Real vs equivalent focal length (mm)',
        categories: ['Real', 'Full-frame equivalent'],
        series: [{ name: 'mm', values: [f, f * c] }],
        format: { format: 'number' },
      },
      steps: [`Focal length = ${f} × ${c} = ${(f * c).toFixed(1)} mm`, `Aperture = f/${n} × ${c} = f/${(n * c).toFixed(1)}`],
    };
  },
  content: {
    formula: ['Equivalent focal length = focal length × crop factor', 'Equivalent aperture = f-number × crop factor'],
    body: [
      'A smaller sensor sees a narrower slice of the image a lens projects, so the same lens looks more zoomed in. The crop factor is the ratio between the full-frame diagonal and your sensor’s diagonal, and multiplying the focal length by it gives the full-frame lens with the same field of view.',
      'The same factor applies to the f-number if you want to compare depth of field and image noise: an f/1.8 lens on a 1.5 crop sensor gives a depth of field like f/2.7 on full frame.',
      'Equivalence does not change exposure. The shutter speed and ISO for a correct picture depend only on the real f-number.',
    ],
    sections: [
      { heading: 'Worked example', paragraphs: ['A 50 mm f/1.8 lens on a 1.5 crop camera frames like a 75 mm lens on full frame, and gives depth of field like f/2.7.'] },
    ],
    faq: [
      { q: 'How do I calculate full-frame equivalent focal length?', a: 'Multiply the focal length by the crop factor. 50 mm × 1.5 = 75 mm.' },
      { q: 'Does the crop factor change the aperture?', a: 'It changes the equivalent aperture for depth of field (f/1.8 × 1.5 = f/2.7), but not the exposure.' },
      { q: 'What are common crop factors?', a: 'Full frame 1.0, Canon APS-C 1.6, other APS-C 1.5, Micro Four Thirds 2.0.' },
      { q: 'Does a crop sensor make the lens zoom more?', a: 'No. The lens is unchanged. The sensor just records a smaller part of the image.' },
    ],
    sources: [
      { label: 'Standard photographic equivalence; see Joseph James, Equivalence (dpreview and Wikipedia: Crop factor)' },
    ],
  },
  related: ['exposure-value', 'hyperfocal-distance', 'nd-filter-exposure-time', 'thin-lens-equation'],
  examples: [
    { values: { f: 50, n: 1.8, crop: 1.5 }, expect: { ef: 75, en: 2.7 }, tolerance: 1e-9 },
    { values: { f: 85, n: 1.4, crop: 2 }, expect: { ef: 170, en: 2.8 }, tolerance: 1e-9 },
  ],
});
