import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { str } from '../../lib/helpers/text';

/** 1 mg/dL of calcium = 0.2495 mmol/L. */
const MMOL = 0.2495;

export default defineCalculator({
  slug: 'corrected-calcium',
  title: 'Corrected Calcium Calculator (Albumin)',
  category: 'health',
  description: 'Adjust a total calcium result for low albumin with the Payne formula, in mg/dL or mmol/L. For learning only; not medical advice.',
  keywords: ['corrected calcium calculator', 'albumin corrected calcium', 'calcium albumin correction', 'payne formula calcium', 'adjusted calcium', 'corrected calcium formula'],
  updated: '2026-12-02',
  inputs: [
    { id: 'unit', label: 'Units', type: 'select', default: 'mgdl', segmented: true, options: [{ value: 'mgdl', label: 'mg/dL and g/dL' }, { value: 'si', label: 'mmol/L and g/L' }], info: 'US-style lab units (calcium in mg/dL, albumin in g/dL) or SI units (calcium in mmol/L, albumin in g/L). Your lab report states which it uses.' },
    { id: 'ca', label: 'Total calcium', type: 'number', suffix: 'mg/dL', default: 8, min: 0.1, max: 30, step: 0.1, showWhen: { input: 'unit', is: 'mgdl' }, info: 'The total serum calcium from the lab result, in mg/dL.' },
    { id: 'alb', label: 'Albumin', type: 'number', suffix: 'g/dL', default: 2.5, min: 0.1, max: 10, step: 0.1, showWhen: { input: 'unit', is: 'mgdl' }, info: 'The serum albumin from the same blood draw, in g/dL.' },
    { id: 'ref', label: 'Reference albumin', type: 'number', suffix: 'g/dL', default: 4, min: 0.1, max: 10, step: 0.1, showWhen: { input: 'unit', is: 'mgdl' }, info: 'The "normal" albumin to correct to. The Payne formula uses 4.0 g/dL; some labs use a slightly different value.' },
    { id: 'caSi', label: 'Total calcium', type: 'number', suffix: 'mmol/L', default: 2, min: 0.1, max: 8, step: 0.01, showWhen: { input: 'unit', is: 'si' }, info: 'The total serum calcium from the lab result, in mmol/L.' },
    { id: 'albSi', label: 'Albumin', type: 'number', suffix: 'g/L', default: 25, min: 1, max: 100, step: 1, showWhen: { input: 'unit', is: 'si' }, info: 'The serum albumin from the same blood draw, in g/L.' },
    { id: 'refSi', label: 'Reference albumin', type: 'number', suffix: 'g/L', default: 40, min: 1, max: 100, step: 1, showWhen: { input: 'unit', is: 'si' }, info: 'The "normal" albumin to correct to. The SI version of the Payne formula uses 40 g/L.' },
  ],
  outputs: [
    { id: 'corr', label: 'Corrected calcium', suffix: 'mg/dL', precision: 2, primary: true, showWhen: { input: 'unit', is: 'mgdl' }, info: 'Total calcium + 0.8 × (reference albumin − albumin), in mg/dL. An estimate of what total calcium would be at normal albumin.' },
    { id: 'corrSi', label: 'Corrected calcium', suffix: 'mmol/L', precision: 3, primary: true, showWhen: { input: 'unit', is: 'si' }, info: 'Total calcium + 0.02 × (reference albumin − albumin), in mmol/L. An estimate of what total calcium would be at normal albumin.' },
    { id: 'otherSi', label: 'Corrected calcium in mmol/L', suffix: 'mmol/L', precision: 3, showWhen: { input: 'unit', is: 'mgdl' }, info: 'The corrected value converted with 1 mg/dL = 0.2495 mmol/L.' },
    { id: 'otherMg', label: 'Corrected calcium in mg/dL', suffix: 'mg/dL', precision: 2, showWhen: { input: 'unit', is: 'si' }, info: 'The corrected value converted with 1 mg/dL = 0.2495 mmol/L.' },
    { id: 'adj', label: 'Adjustment added', format: 'text', info: 'How much the albumin correction changed the number. A positive adjustment means albumin was below the reference.' },
  ],
  compute: (v) => {
    const si = str(v.unit) === 'si';
    const ca = num(si ? v.caSi : v.ca);
    const alb = num(si ? v.albSi : v.alb);
    const ref = num(si ? v.refSi : v.ref);
    if (ca === null || alb === null || ref === null) return { corr: null, corrSi: null };
    if (ca <= 0 || alb <= 0 || ref <= 0) return { corr: null, corrSi: null, error: 'Calcium and both albumin values must be above 0.' };
    const adjNative = si ? 0.02 * (ref - alb) : 0.8 * (ref - alb);
    const corrNative = ca + adjNative;
    const corrMg = si ? corrNative / MMOL : corrNative;
    const corrMmol = si ? corrNative : corrNative * MMOL;
    // Common adult total calcium reference range, 8.5 to 10.5 mg/dL (2.12 to 2.62 mmol/L); labs differ.
    const lo = corrMg < 8.5;
    const hi = corrMg > 10.5;
    const unitTxt = si ? 'mmol/L' : 'mg/dL';
    const digits = si ? 3 : 2;
    const sign = adjNative >= 0 ? '+' : '−';
    return {
      corr: si ? null : corrNative,
      corrSi: si ? corrNative : null,
      otherSi: si ? null : corrMmol,
      otherMg: si ? corrMg : null,
      adj: `${sign}${Math.abs(adjNative).toFixed(digits)} ${unitTxt}`,
      tone: lo || hi ? 'warn' : 'ok',
      badge: lo ? 'Below usual range' : hi ? 'Above usual range' : 'Within usual range',
      note: `For learning only, not medical advice. A common adult reference range for total calcium is about 8.5 to 10.5 mg/dL (2.12 to 2.62 mmol/L), but labs differ. The formula is unreliable in critical illness and with very low albumin; ionised calcium is the direct measurement. Talk to a clinician about any result.`,
      chart: {
        type: 'bar',
        title: `Total vs corrected calcium (${unitTxt})`,
        categories: ['Total calcium', 'Corrected calcium'],
        series: [{ name: 'Calcium', values: [+ca.toFixed(3), +corrNative.toFixed(3)] }],
        format: { format: 'number' },
      },
      steps: [
        si ? `Adjustment = 0.02 × (${ref} − ${alb}) = ${adjNative.toFixed(3)} mmol/L` : `Adjustment = 0.8 × (${ref} − ${alb}) = ${adjNative.toFixed(2)} mg/dL`,
        `Corrected = ${ca} + ${adjNative.toFixed(digits)} = ${corrNative.toFixed(digits)} ${unitTxt}`,
        si ? `In mg/dL: ${corrNative.toFixed(3)} ÷ 0.2495 = ${corrMg.toFixed(2)}` : `In mmol/L: ${corrNative.toFixed(2)} × 0.2495 = ${corrMmol.toFixed(3)}`,
      ],
    };
  },
  content: {
    formula: ['Corrected Ca (mg/dL) = total Ca + 0.8 × (4.0 − albumin in g/dL)', 'Corrected Ca (mmol/L) = total Ca + 0.02 × (40 − albumin in g/L)', 'mmol/L = mg/dL × 0.2495'],
    body: [
      'About 40% of calcium in the blood is bound to albumin, and only the unbound part is active. When albumin is low, the total calcium reading falls even if the active calcium is normal. The Payne formula (1973) adds back a correction so the total can be judged as if albumin were normal.',
      'In US-style units the correction is 0.8 mg/dL of calcium for every 1 g/dL that albumin is below 4.0. In SI units it is 0.02 mmol/L for every 1 g/L below 40. If albumin is above the reference the correction is negative.',
      'This is an educational calculator, not medical advice, and it does not diagnose anything. Corrected calcium is only an estimate and is unreliable in critical illness, kidney disease, acid-base disturbances and very low albumin. Where it matters, clinicians measure ionised calcium directly. Always discuss lab results with a qualified clinician.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'Total calcium 8.0 mg/dL with albumin 2.5 g/dL and a reference of 4.0 g/dL: the albumin gap is 1.5 g/dL, so the adjustment is 0.8 × 1.5 = 1.2 mg/dL and corrected calcium is 8.0 + 1.2 = 9.2 mg/dL, or 9.2 × 0.2495 ≈ 2.295 mmol/L.',
        ],
      },
    ],
    faq: [
      { q: 'What is the corrected calcium for 8.0 mg/dL with albumin 2.5 g/dL?', a: '9.2 mg/dL, which is about 2.295 mmol/L. The adjustment is 0.8 × (4.0 − 2.5) = 1.2 mg/dL.' },
      { q: 'What is the corrected calcium formula?', a: 'Corrected calcium = total calcium + 0.8 × (4.0 − albumin) in mg/dL and g/dL. In SI units use total calcium + 0.02 × (40 − albumin) in mmol/L and g/L.' },
      { q: 'How do I convert calcium from mg/dL to mmol/L?', a: 'Multiply by 0.2495. For example 9.2 mg/dL × 0.2495 ≈ 2.295 mmol/L.' },
      { q: 'Is corrected calcium always accurate?', a: 'No. It is an estimate and is unreliable in critical illness and with very low albumin. Ionised calcium is the direct measure. This calculator is not medical advice.' },
      { q: 'What if albumin is higher than the reference?', a: 'The adjustment becomes negative and the corrected value is lower than the total calcium. For example 9.5 mg/dL with albumin 5.0 gives 9.5 + 0.8 × (4.0 − 5.0) = 8.7 mg/dL.' },
    ],
    sources: [
      { label: 'Payne RB et al. (1973), Interpretation of serum calcium in patients with abnormal serum proteins, BMJ 4(5893):643-646' },
      { label: 'Corrected calcium (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Hypocalcemia#Diagnosis' },
    ],
  },
  related: ['body-surface-area', 'cholesterol-ratios', 'mean-arterial-pressure'],
  examples: [
    // 8.0 + 0.8*(4.0-2.5) = 9.2 mg/dL; x 0.2495 = 2.2954 mmol/L
    { values: { unit: 'mgdl', ca: 8, alb: 2.5, ref: 4 }, expect: { corr: 9.2, otherSi: 2.2954 }, tolerance: 1e-6 },
    // 9.5 + 0.8*(4-5) = 8.7
    { values: { unit: 'mgdl', ca: 9.5, alb: 5, ref: 4 }, expect: { corr: 8.7 }, tolerance: 1e-6 },
    // SI: 2.0 + 0.02*(40-25) = 2.3 mmol/L; / 0.2495 = 9.2184 mg/dL
    { values: { unit: 'si', caSi: 2, albSi: 25, refSi: 40 }, expect: { corrSi: 2.3, otherMg: 9.2184369 }, tolerance: 1e-6 },
  ],
});
