import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'a1c-to-eag',
  title: 'A1C to Average Glucose Calculator (eAG)',
  category: 'health',
  description: 'Convert an A1C percentage to estimated average glucose (eAG) in mg/dL and mmol/L, plus the IFCC value in mmol/mol. For learning only; not medical advice.',
  keywords: ['a1c to eag calculator', 'a1c to average glucose', 'hba1c converter', 'estimated average glucose', 'a1c to mg/dl', 'a1c to mmol/mol'],
  updated: '2026-12-02',
  inputs: [
    { id: 'a1c', label: 'A1C (HbA1c)', type: 'number', suffix: '%', default: 7, min: 4, max: 15, step: 0.1, info: 'The A1C percentage from your lab report (NGSP units). The ADAG study covered roughly 4% to 12%.' },
  ],
  outputs: [
    { id: 'eagMgdl', label: 'Estimated average glucose', suffix: 'mg/dL', precision: 1, primary: true, info: '28.7 × A1C − 46.7, from the ADAG study.' },
    { id: 'eagMmol', label: 'Estimated average glucose', suffix: 'mmol/L', precision: 2, info: 'The mg/dL value divided by 18.016.' },
    { id: 'ifcc', label: 'A1C in IFCC units', suffix: 'mmol/mol', precision: 1, info: '10.929 × (A1C − 2.15), the IFCC master equation used outside the US.' },
  ],
  compute: (v) => {
    const a = num(v.a1c);
    if (a === null) return { eagMgdl: null, eagMmol: null, ifcc: null };
    if (a < 3 || a > 20) return { eagMgdl: null, eagMmol: null, ifcc: null, error: 'Enter an A1C between 3% and 20%.' };
    const mg = 28.7 * a - 46.7;
    const mmol = mg / 18.016;
    const ifcc = 10.929 * (a - 2.15);
    const band = a < 5.7 ? 'Below 5.7%' : a < 6.5 ? '5.7% to 6.4%' : '6.5% or higher';
    return {
      eagMgdl: mg, eagMmol: mmol, ifcc,
      tone: a < 5.7 ? 'good' : a < 6.5 ? 'ok' : 'warn',
      badge: band,
      note: 'For learning only, not medical advice. eAG is a statistical average and individual glucose can differ. Ask a clinician what your A1C means for you.',
      chart: {
        type: 'scale',
        title: 'A1C (%) with ADA diagnostic cut-offs',
        min: 4,
        max: 12,
        value: Math.min(12, Math.max(4, a)),
        valueLabel: `${a.toFixed(1)}%`,
        bands: [
          { from: 4, to: 5.7, label: 'Under 5.7', tone: 'good' },
          { from: 5.7, to: 6.5, label: '5.7 to 6.4', tone: 'ok' },
          { from: 6.5, to: 12, label: '6.5 and up', tone: 'warn' },
        ],
        format: { format: 'number' },
      },
      steps: [
        `eAG (mg/dL) = 28.7 × ${a} − 46.7 = ${mg.toFixed(2)}`,
        `eAG (mmol/L) = ${mg.toFixed(2)} ÷ 18.016 = ${mmol.toFixed(3)}`,
        `IFCC = 10.929 × (${a} − 2.15) = ${ifcc.toFixed(2)} mmol/mol`,
      ],
    };
  },
  content: {
    formula: ['eAG (mg/dL) = 28.7 × A1C − 46.7', 'eAG (mmol/L) = eAG (mg/dL) ÷ 18.016', 'IFCC (mmol/mol) = 10.929 × (A1C − 2.15)'],
    body: [
      'A1C reflects the share of haemoglobin that has glucose attached, and so it tracks average blood glucose over roughly the past two to three months. Estimated average glucose (eAG) re-expresses it in the same units as a finger-stick or meter reading.',
      'The conversion comes from the A1C-Derived Average Glucose (ADAG) study, which found a linear relationship between A1C and average glucose from continuous monitoring and frequent finger sticks. It is an average, so two people with the same A1C can have quite different day-to-day swings.',
      'The chart bands use the American Diabetes Association categories (below 5.7%, 5.7% to 6.4%, and 6.5% or higher). This is an educational calculator, not medical advice; diagnosis and targets are for a clinician to decide.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'An A1C of 7.0%: 28.7 × 7 − 46.7 = 200.9 − 46.7 = 154.2 mg/dL. In mmol/L that is 154.2 ÷ 18.016 ≈ 8.56. In IFCC units it is 10.929 × (7 − 2.15) ≈ 53.0 mmol/mol.',
        ],
      },
    ],
    faq: [
      { q: 'What average glucose does an A1C of 7% correspond to?', a: 'About 154.2 mg/dL, or 8.56 mmol/L.' },
      { q: 'What is an A1C of 6.5% in mg/dL?', a: '28.7 × 6.5 − 46.7 = 139.85, so about 139.9 mg/dL (7.76 mmol/L).' },
      { q: 'What is A1C 5.7% in IFCC units?', a: '10.929 × (5.7 − 2.15) = 38.8 mmol/mol.' },
      { q: 'Why can my meter average differ from eAG?', a: 'eAG is a population-based estimate. Individual glucose patterns, red blood cell lifespan and other factors shift the relationship, so it is not an exact match for any one person.' },
      { q: 'Is this medical advice?', a: 'No. It is a unit conversion for learning. Talk to a clinician about your A1C and targets.' },
    ],
    sources: [
      { label: 'Nathan DM et al. (2008), Translating the A1C assay into estimated average glucose values, Diabetes Care 31(8):1473-1478', url: 'https://diabetesjournals.org/care/article/31/8/1473/24996' },
      { label: 'American Diabetes Association, Standards of Care: Diagnosis and classification of diabetes', url: 'https://diabetesjournals.org/care/issue' },
      { label: 'Hanas R, John G (2010), 2010 consensus statement on the worldwide standardization of the HbA1c measurement (IFCC)', url: 'https://diabetesjournals.org/care/article/33/8/1903/26500' },
    ],
  },
  related: ['cholesterol-ratios', 'mean-arterial-pressure', 'bmi', 'tdee'],
  examples: [
    // 28.7*7 - 46.7 = 154.2; /18.016 = 8.55906; 10.929*4.85 = 53.00565
    { values: { a1c: 7 }, expect: { eagMgdl: 154.2, eagMmol: 8.5590586, ifcc: 53.00565 }, tolerance: 1e-5 },
    // 28.7*6.5 - 46.7 = 139.85
    { values: { a1c: 6.5 }, expect: { eagMgdl: 139.85 }, tolerance: 1e-6 },
    // 10.929*(5.7-2.15) = 38.79795; 28.7*5.7-46.7 = 116.89
    { values: { a1c: 5.7 }, expect: { eagMgdl: 116.89, ifcc: 38.79795 }, tolerance: 1e-6 },
  ],
});
