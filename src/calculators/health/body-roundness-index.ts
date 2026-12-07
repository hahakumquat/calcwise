import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'body-roundness-index',
  title: 'Body Roundness Index (BRI) Calculator',
  category: 'health',
  description: 'Work out your Body Roundness Index from waist circumference and height, with the body eccentricity shown. For learning only, not medical advice.',
  keywords: ['body roundness index calculator', 'bri calculator', 'body roundness index formula', 'waist and height body shape index', 'body eccentricity', 'central fat estimate'],
  updated: '2026-12-02',
  inputs: [
    { id: 'waist', label: 'Waist circumference', type: 'number', suffix: 'cm', default: 85, min: 30, max: 250, step: 0.5, info: 'Measured around the waist, in centimetres.' },
    { id: 'height', label: 'Height', type: 'number', suffix: 'cm', default: 175, min: 100, max: 250, step: 0.5, info: 'Standing height, in centimetres.' },
  ],
  outputs: [
    { id: 'bri', label: 'Body Roundness Index', precision: 2, primary: true, info: '364.2 − 365.5 × eccentricity. Higher values mean a rounder body shape, which goes with more central fat.' },
    { id: 'ecc', label: 'Eccentricity', precision: 4, info: '√(1 − (waist ÷ 2π)² ÷ (0.5 × height)²). It is 0 for a circle and approaches 1 for a very narrow shape.' },
    { id: 'ratio', label: 'Waist-to-height ratio', precision: 3, info: 'Waist ÷ height, shown for comparison.' },
  ],
  compute: (v) => {
    const w = num(v.waist), h = num(v.height);
    if (w === null || h === null) return { bri: null };
    if (w <= 0 || h <= 0) return { bri: null, error: 'Waist and height must be above 0.' };
    const inner = 1 - (w / (2 * Math.PI)) ** 2 / (0.5 * h) ** 2;
    if (inner < 0) return { bri: null, error: 'This waist is too large for the height for the formula to apply. Check the units.' };
    const ecc = Math.sqrt(inner);
    const xs: number[] = [], ys: number[] = [];
    const lo = Math.max(30, Math.min(w, 0.3 * h) * 0.8), hi = Math.min(Math.PI * h * 0.999, Math.max(w * 1.2, 0.8 * h));
    for (let i = 0; i <= 40; i++) {
      const t = lo + ((hi - lo) * i) / 40;
      xs.push(+t.toPrecision(4));
      ys.push(364.2 - 365.5 * Math.sqrt(Math.max(0, 1 - (t / (2 * Math.PI)) ** 2 / (0.5 * h) ** 2)));
    }
    const bri = 364.2 - 365.5 * ecc;
    return {
      bri, ecc, ratio: w / h,
      tone: 'ok',
      badge: 'Higher = rounder',
      note: `A waist of ${fmt(w)} cm at a height of ${fmt(h)} cm gives a Body Roundness Index of ${fmt(bri, 3)}. For learning only, not medical advice: the index is an estimate of body shape and cannot diagnose anything.`,
      chart: {
        type: 'line',
        title: `BRI by waist size at a height of ${fmt(h)} cm`,
        x: xs,
        xLabel: 'Waist (cm)',
        yLabel: 'BRI',
        series: [{ name: 'BRI', values: ys }],
        markers: [{ x: +w.toPrecision(5), label: `${fmt(w, 4)} cm` }],
      },
      steps: [
        `Waist radius term: waist ÷ 2π = ${fmt(w / (2 * Math.PI), 6)} cm; half height = ${fmt(h / 2)} cm`,
        `Eccentricity = √(1 − (${fmt(w / (2 * Math.PI), 6)} ÷ ${fmt(h / 2)})²) = ${fmt(ecc, 6)}`,
        `BRI = 364.2 − 365.5 × ${fmt(ecc, 6)} = ${fmt(bri, 4)}`,
      ],
    };
  },
  content: {
    formula: ['Eccentricity = √(1 − (waist ÷ 2π)² ÷ (0.5 × height)²)', 'BRI = 364.2 − 365.5 × eccentricity', 'Waist and height in the same unit'],
    body: [
      'The Body Roundness Index models the body as an ellipse whose height is the standing height and whose width comes from the waist circumference. A rounder, wider shape has a lower eccentricity and a higher index.',
      'It was proposed by Thomas and colleagues in 2013 as a way to estimate body fat and visceral fat from two simple tape measurements instead of weight alone. Typical values fall between about 1 and 10, with higher values linked to more central fat.',
      'This is a learning tool, not medical advice. The index is an estimate and does not take muscle, age or sex into account. Talk to a clinician about your health.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'A waist of 85 cm and a height of 175 cm give 85 ÷ 2π ≈ 13.53, and 13.53 ÷ 87.5 ≈ 0.1546. The eccentricity is √(1 − 0.0239) ≈ 0.9880, so BRI ≈ 364.2 − 365.5 × 0.9880 ≈ 3.09.',
        ],
      },
    ],
    faq: [
      { q: 'What is the BRI for a waist of 85 cm and height of 175 cm?', a: 'About 3.09, with an eccentricity of about 0.9880.' },
      { q: 'What is the BRI for a waist of 100 cm and height of 170 cm?', a: 'About 5.16, with an eccentricity of about 0.9823.' },
      { q: 'What is the BRI for a waist of 70 cm and height of 180 cm?', a: 'About 1.51.' },
      { q: 'Can I use inches?', a: 'This calculator takes centimetres. Multiply inches by 2.54 first.' },
      { q: 'Is BRI a diagnosis?', a: 'No. It is an estimate of body shape for learning, not medical advice.' },
    ],
    sources: [
      { label: 'Thomas et al. (2013), Body Roundness Index, Obesity (PubMed search)', url: 'https://pubmed.ncbi.nlm.nih.gov/?term=thomas+body+roundness+index+2013' },
    ],
  },
  related: ['waist-to-height-ratio', 'waist-hip-ratio', 'bmi', 'body-fat', 'body-adiposity-index'],
  examples: [
    // w85 h175: (85/2pi)^2/(87.5)^2=.023904..; ecc .98797595; BRI 3.09479139
    { values: { waist: 85, height: 175 }, expect: { bri: 3.09479139, ecc: 0.98797595, ratio: 0.48571429 }, tolerance: 1e-6 },
    // w100 h170: ecc .98231399; BRI 5.16423815
    { values: { waist: 100, height: 170 }, expect: { bri: 5.16423815, ecc: 0.98231399 }, tolerance: 1e-6 },
    // w70 h180: ecc .99230879; BRI 1.51113728
    { values: { waist: 70, height: 180 }, expect: { bri: 1.51113728, ecc: 0.99230879 }, tolerance: 1e-6 },
  ],
});
