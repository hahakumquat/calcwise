import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'homa-ir',
  title: 'HOMA-IR Calculator (Insulin Resistance)',
  category: 'health',
  description: 'Calculate HOMA-IR from fasting glucose and fasting insulin to estimate insulin resistance. A learning aid only, not medical advice or a diagnosis.',
  keywords: ['homa-ir calculator', 'insulin resistance calculator', 'homa ir formula', 'fasting glucose insulin', 'homeostatic model assessment', 'insulin resistance index'],
  updated: '2026-12-06',
  inputs: [
    {
      id: 'unit',
      label: 'Glucose unit',
      type: 'select',
      default: 'mgdl',
      segmented: true,
      options: [
        { value: 'mgdl', label: 'mg/dL' },
        { value: 'mmol', label: 'mmol/L' },
      ],
      info: 'The unit your lab used for fasting glucose.',
    },
    { id: 'glucose', label: 'Fasting glucose', type: 'number', default: 90, min: 0, step: 1, suffix: 'mg/dL or mmol/L', info: 'Fasting plasma glucose from a blood test, in the unit chosen above.' },
    { id: 'insulin', label: 'Fasting insulin', type: 'number', default: 10, min: 0, step: 0.5, suffix: 'µU/mL', info: 'Fasting insulin from a blood test, in µU/mL (the same as mIU/L).' },
  ],
  outputs: [
    { id: 'homa', label: 'HOMA-IR', precision: 2, primary: true, info: 'Glucose × insulin ÷ 405 (mg/dL) or ÷ 22.5 (mmol/L). Higher suggests more insulin resistance.' },
    { id: 'band', label: 'General guidance', format: 'text', info: 'Commonly quoted bands. Lab ranges and cut-offs differ.' },
  ],
  compute: (v) => {
    const g = num(v.glucose), i = num(v.insulin);
    if (g === null || i === null) return { homa: null };
    if (g <= 0 || i <= 0) return { homa: null, error: 'Glucose and insulin must be above 0.' };
    const homa = (g * i) / (v.unit === 'mmol' ? 22.5 : 405);
    const band = homa < 1 ? 'Below 1.0' : homa < 2 ? '1.0 to 1.9' : homa < 3 ? '2.0 to 2.9' : '3.0 or higher';
    return {
      homa,
      band,
      tone: homa < 2 ? 'good' : homa < 3 ? 'ok' : 'warn',
      badge: band,
      note: 'For learning only, not medical advice or a diagnosis. Cut-offs vary by lab, population and assay. Talk to a clinician about any lab result.',
      chart: {
        type: 'scale',
        title: 'HOMA-IR scale',
        min: 0,
        max: 6,
        value: Math.max(0, Math.min(6, homa)),
        valueLabel: homa.toFixed(2),
        bands: [
          { from: 0, to: 1, label: 'Below 1', tone: 'good' },
          { from: 1, to: 2, label: '1 to 2', tone: 'good' },
          { from: 2, to: 3, label: '2 to 3', tone: 'ok' },
          { from: 3, to: 6, label: '3 and up', tone: 'warn' },
        ],
        format: { format: 'number' },
      },
      steps: [`HOMA-IR = ${g} × ${i} ÷ ${v.unit === 'mmol' ? '22.5' : '405'} = ${homa.toFixed(2)}`],
    };
  },
  content: {
    formula: ['HOMA-IR = fasting glucose (mg/dL) × fasting insulin (µU/mL) ÷ 405', 'With glucose in mmol/L: ÷ 22.5'],
    body: [
      'HOMA-IR (homeostatic model assessment of insulin resistance) estimates how resistant the body is to insulin from just two fasting blood values: glucose and insulin. A higher value means the body needs more insulin to keep glucose in range.',
      'Choose mg/dL or mmol/L for the glucose and enter the fasting values. The calculator divides the product by 405 for mg/dL or 22.5 for mmol/L. The bands shown are commonly quoted guidance, and labs use different cut-offs.',
      'This is an educational tool, not a diagnosis. Only a clinician can interpret blood results, together with symptoms and other tests.',
    ],
    sections: [
      { heading: 'Worked example', paragraphs: ['Fasting glucose 90 mg/dL and fasting insulin 10 µU/mL: HOMA-IR = 90 × 10 ÷ 405 = 2.22.'] },
    ],
    faq: [
      { q: 'What is the HOMA-IR formula?', a: 'Fasting glucose in mg/dL times fasting insulin in µU/mL, divided by 405. Use 22.5 if glucose is in mmol/L.' },
      { q: 'What is HOMA-IR for glucose 90 mg/dL and insulin 10 µU/mL?', a: '2.22.' },
      { q: 'What is a normal HOMA-IR?', a: 'Often quoted as below about 1.0 for optimal and under 2 to 2.5 as normal, but cut-offs differ between labs and populations.' },
      { q: 'Is this medical advice?', a: 'No. It is arithmetic for learning. Ask a clinician to interpret your results.' },
    ],
    sources: [
      { label: 'Matthews DR et al. (1985). Homeostasis model assessment: insulin resistance and beta-cell function from fasting plasma glucose and insulin concentrations in man. Diabetologia 28:412-419' },
    ],
  },
  related: ['a1c-to-eag', 'bmi', 'waist-to-height-ratio'],
  examples: [
    { values: { unit: 'mgdl', glucose: 90, insulin: 10 }, expect: { homa: 2.222222, band: '2.0 to 2.9' }, tolerance: 1e-5 },
    // 5 × 5 / 22.5 = 1.1111
    { values: { unit: 'mmol', glucose: 5, insulin: 5 }, expect: { homa: 1.111111, band: '1.0 to 1.9' }, tolerance: 1e-5 },
  ],
});
