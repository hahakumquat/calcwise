import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'sodium-correction-hyperglycemia',
  title: 'Corrected Sodium for High Glucose Calculator',
  seoTitle: 'Corrected Sodium Calculator (High Glucose)',
  metaDescription: 'Correct serum sodium for high blood glucose using the Katz (1.6) and Hillier (2.4) factors. For learning only; not medical advice.',
  category: 'health',
  description: 'Correct serum sodium for hyperglycemia with the Katz (1.6) and Hillier (2.4) factors, in mg/dL or mmol/L glucose. For learning only; not medical advice.',
  keywords: ['corrected sodium calculator', 'sodium correction for glucose', 'hyperglycemia sodium correction', 'katz correction factor', 'hillier correction sodium', 'pseudohyponatremia glucose'],
  updated: '2026-12-02',
  inputs: [
    { id: 'na', label: 'Measured sodium', type: 'number', suffix: 'mmol/L', default: 130, min: 80, max: 200, step: 1, info: 'Serum sodium from the lab result, in mmol/L (same as mEq/L).' },
    { id: 'glucose', label: 'Glucose', type: 'number', default: 600, min: 1, max: 2000, step: 1, info: 'Serum glucose from the lab result, in the unit chosen below.' },
    { id: 'unit', label: 'Glucose unit', type: 'select', segmented: true, default: 'mgdl', options: [{ value: 'mgdl', label: 'mg/dL' }, { value: 'mmol', label: 'mmol/L' }], info: 'mmol/L values are multiplied by 18 to get mg/dL.' },
  ],
  outputs: [
    { id: 'katz', label: 'Corrected sodium (Katz, 1.6)', suffix: 'mmol/L', precision: 1, primary: true, info: 'Na + 1.6 × (glucose in mg/dL − 100) ÷ 100.' },
    { id: 'hillier', label: 'Corrected sodium (Hillier, 2.4)', suffix: 'mmol/L', precision: 1, info: 'Na + 2.4 × (glucose in mg/dL − 100) ÷ 100.' },
    { id: 'mgdl', label: 'Glucose used', suffix: 'mg/dL', precision: 0, info: 'The glucose value in mg/dL after any unit conversion.' },
  ],
  compute: (v) => {
    const na = num(v.na), g = num(v.glucose);
    if (na === null || g === null) return { katz: null };
    if (na <= 0 || g <= 0) return { katz: null, error: 'Sodium and glucose must be above 0.' };
    const mg = v.unit === 'mmol' ? g * 18 : g;
    const excess = (mg - 100) / 100;
    const katz = na + 1.6 * excess;
    const hillier = na + 2.4 * excess;
    // Common reference range for serum sodium is about 135 to 145 mmol/L; labs differ.
    const low = katz < 135, high = katz > 145;
    return {
      katz, hillier, mgdl: mg,
      tone: low || high ? 'warn' : 'ok',
      badge: low ? 'Corrected sodium below 135' : high ? 'Corrected sodium above 145' : 'Corrected sodium 135 to 145',
      note: 'For learning only, not medical advice. The correction factor is debated, and the two common versions can differ by several mmol/L when glucose is very high. A common sodium reference range is about 135 to 145 mmol/L, but labs differ. Talk to a clinician about any lab value.',
      chart: {
        type: 'bar',
        title: 'Sodium (mmol/L)',
        categories: ['Measured', 'Katz (1.6)', 'Hillier (2.4)'],
        series: [{ name: 'mmol/L', values: [na, katz, hillier] }],
        format: { format: 'number' },
      },
      steps: [
        ...(v.unit === 'mmol' ? [`Glucose = ${g} × 18 = ${mg} mg/dL`] : []),
        `Excess glucose = (${mg} − 100) ÷ 100 = ${excess.toFixed(2)}`,
        `Katz = ${na} + 1.6 × ${excess.toFixed(2)} = ${katz.toFixed(1)}`,
        `Hillier = ${na} + 2.4 × ${excess.toFixed(2)} = ${hillier.toFixed(1)}`,
      ],
    };
  },
  content: {
    formula: ['Corrected Na = measured Na + factor × (glucose in mg/dL − 100) ÷ 100', 'Katz factor = 1.6; Hillier factor = 2.4'],
    body: [
      'High blood glucose pulls water out of cells and dilutes the sodium in the blood, so measured sodium reads lower than it would at a normal glucose. A correction estimates the sodium level once glucose is brought back to about 100 mg/dL.',
      'Katz (1973) proposed adding 1.6 mmol/L of sodium for every 100 mg/dL of glucose above 100. Hillier (1999) found a larger effect of 2.4 mmol/L at higher glucose levels. Showing both gives a range rather than one false-precision number.',
      'This is an educational calculator, not medical advice. Reference ranges and the best factor are debated, and sodium only means something alongside the whole clinical picture.',
    ],
    sections: [
      { heading: 'Worked example', paragraphs: ['Measured sodium 130 mmol/L with glucose 600 mg/dL: the excess is (600 − 100) ÷ 100 = 5. Katz gives 130 + 1.6 × 5 = 138.0 mmol/L. Hillier gives 130 + 2.4 × 5 = 142.0 mmol/L.'] },
    ],
    faq: [
      { q: 'What is the corrected sodium for sodium 130 and glucose 600 mg/dL?', a: '138.0 mmol/L with the Katz factor (130 + 1.6 × 5) and 142.0 mmol/L with the Hillier factor (130 + 2.4 × 5).' },
      { q: 'Which factor should I use, 1.6 or 2.4?', a: 'Both are in use. 1.6 is the older and more common one; 2.4 fits better at glucose above about 400 mg/dL. This calculator shows both.' },
      { q: 'How do I convert glucose from mmol/L to mg/dL?', a: 'Multiply by 18 (more precisely 18.016). A glucose of 33.3 mmol/L is about 600 mg/dL.' },
      { q: 'What if glucose is below 100 mg/dL?', a: 'The formula then lowers the sodium slightly. The correction is meant for high glucose, so treat low-glucose results with care.' },
      { q: 'Is this medical advice?', a: 'No. It is arithmetic for learning. Ask a clinician to interpret any lab result.' },
    ],
    sources: [
      { label: 'Katz MA (1973), Hyperglycemia-induced hyponatremia: calculation of expected serum sodium depression, N Engl J Med 289(16):843-844' },
      { label: 'Hillier TA, Abbott RD, Barrett EJ (1999), Hyponatremia: evaluating the correction factor for hyperglycemia, Am J Med 106(4):399-403' },
      { label: 'Hyponatremia (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Hyponatremia' },
    ],
  },
  related: ['serum-osmolality', 'blood-glucose-converter', 'anion-gap', 'fractional-excretion-sodium', 'qtc-correction'],
  examples: [
    // excess=(600-100)/100=5; Katz=130+8=138; Hillier=130+12=142
    { values: { na: 130, glucose: 600 }, expect: { katz: 138, hillier: 142, mgdl: 600 }, tolerance: 1e-9 },
    // 25 mmol/L*18=450 mg/dL; excess=3.5; Katz=120+5.6=125.6; Hillier=120+8.4=128.4
    { values: { na: 120, glucose: 25, unit: 'mmol' }, expect: { katz: 125.6, hillier: 128.4, mgdl: 450 }, tolerance: 1e-9 },
  ],
});
