import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { str } from '../../lib/helpers/text';

const UMOL_PER_MGDL = 88.4;

export default defineCalculator({
  slug: 'egfr-ckd-epi',
  title: 'eGFR Calculator (CKD-EPI 2021)',
  category: 'health',
  description: 'Estimate GFR in mL/min/1.73 m² with the 2021 CKD-EPI creatinine equation from age, sex and serum creatinine. For learning only; not medical advice.',
  keywords: ['egfr calculator', 'ckd-epi 2021 calculator', 'estimated glomerular filtration rate', 'gfr calculator creatinine', 'kidney function estimate', 'ckd-epi creatinine equation'],
  updated: '2026-12-02',
  inputs: [
    { id: 'unit', label: 'Creatinine units', type: 'select', default: 'us', segmented: true, options: [{ value: 'us', label: 'mg/dL' }, { value: 'si', label: 'µmol/L' }], info: 'The unit printed on the lab report. US labs use mg/dL; most other countries use µmol/L.' },
    { id: 'sex', label: 'Sex', type: 'select', default: 'male', segmented: true, options: [{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }], info: 'The 2021 equation uses sex-specific constants and multiplies by 1.012 for females.' },
    { id: 'age', label: 'Age', type: 'number', suffix: 'years', default: 60, min: 18, max: 120, step: 1, info: 'Age in years. The equation was developed for adults.' },
    { id: 'scrUs', label: 'Serum creatinine', type: 'number', suffix: 'mg/dL', default: 1, min: 0.1, max: 25, step: 0.01, showWhen: { input: 'unit', is: 'us' }, info: 'Serum creatinine from the lab result, in mg/dL.' },
    { id: 'scrSi', label: 'Serum creatinine', type: 'number', suffix: 'µmol/L', default: 88.4, min: 10, max: 2200, step: 0.1, showWhen: { input: 'unit', is: 'si' }, info: 'Serum creatinine from the lab result, in µmol/L. Divide by 88.4 to get mg/dL.' },
  ],
  outputs: [
    { id: 'egfr', label: 'Estimated GFR', suffix: 'mL/min/1.73 m²', precision: 1, primary: true, info: '142 × min(Scr/κ, 1)^α × max(Scr/κ, 1)^−1.200 × 0.9938^age, times 1.012 for females.' },
    { id: 'scrUsed', label: 'Creatinine used', suffix: 'mg/dL', precision: 2, info: 'The serum creatinine in mg/dL that went into the equation.' },
    { id: 'ratio', label: 'Scr ÷ κ', format: 'number', precision: 3, info: 'Creatinine divided by the sex-specific constant κ (0.7 for females, 0.9 for males).' },
  ],
  compute: (v) => {
    const si = str(v.unit) === 'si';
    const female = str(v.sex) === 'female';
    const age = num(v.age);
    const c = num(si ? v.scrSi : v.scrUs);
    if (age === null || c === null) return { egfr: null, scrUsed: null, ratio: null };
    if (age < 18 || age > 120) return { egfr: null, scrUsed: null, ratio: null, error: 'Age must be between 18 and 120.' };
    if (c <= 0) return { egfr: null, scrUsed: null, ratio: null, error: 'Serum creatinine must be above 0.' };
    const scr = si ? c / UMOL_PER_MGDL : c;
    const kappa = female ? 0.7 : 0.9;
    const alpha = female ? -0.241 : -0.302;
    const ratio = scr / kappa;
    const egfr = 142 * Math.pow(Math.min(ratio, 1), alpha) * Math.pow(Math.max(ratio, 1), -1.2) * Math.pow(0.9938, age) * (female ? 1.012 : 1);
    const stage = egfr >= 90 ? 'G1: 90 or above' : egfr >= 60 ? 'G2: 60 to 89' : egfr >= 45 ? 'G3a: 45 to 59' : egfr >= 30 ? 'G3b: 30 to 44' : egfr >= 15 ? 'G4: 15 to 29' : 'G5: below 15';
    const tone = egfr >= 90 ? 'good' : egfr >= 60 ? 'ok' : 'warn';
    return {
      egfr, scrUsed: scr, ratio,
      tone,
      badge: stage,
      note: 'For learning only, not medical advice. A single eGFR is an estimate, and kidney staging depends on repeated results and other tests. Ask a clinician to interpret any lab result.',
      chart: {
        type: 'scale',
        title: 'Estimated GFR (mL/min/1.73 m²)',
        min: 0,
        max: 120,
        value: Math.min(120, egfr),
        valueLabel: `${egfr.toFixed(1)}`,
        bands: [
          { from: 0, to: 15, label: 'G5', tone: 'bad' },
          { from: 15, to: 30, label: 'G4', tone: 'warn' },
          { from: 30, to: 45, label: 'G3b', tone: 'warn' },
          { from: 45, to: 60, label: 'G3a', tone: 'warn' },
          { from: 60, to: 90, label: 'G2', tone: 'ok' },
          { from: 90, to: 120, label: 'G1', tone: 'good' },
        ],
        format: { format: 'number' },
      },
      steps: [
        ...(si ? [`Creatinine = ${c} ÷ 88.4 = ${scr.toFixed(3)} mg/dL`] : []),
        `κ = ${kappa}, α = ${alpha}; Scr ÷ κ = ${ratio.toFixed(4)}`,
        `142 × min(${ratio.toFixed(4)}, 1)^${alpha} × max(${ratio.toFixed(4)}, 1)^−1.2 × 0.9938^${age}${female ? ' × 1.012' : ''} = ${egfr.toFixed(2)}`,
      ],
    };
  },
  content: {
    formula: ['eGFR = 142 × min(Scr/κ, 1)^α × max(Scr/κ, 1)^−1.200 × 0.9938^age × 1.012 [if female]', 'Female: κ = 0.7, α = −0.241. Male: κ = 0.9, α = −0.302', 'Scr in mg/dL; mg/dL = µmol/L ÷ 88.4'],
    body: [
      'eGFR, the estimated glomerular filtration rate, is a lab-based estimate of how much blood the kidneys filter each minute, scaled to a standard body surface area of 1.73 m². This calculator uses the 2021 CKD-EPI creatinine equation, which was published without a race coefficient.',
      'The result depends on serum creatinine, age and sex. Higher creatinine and older age give a lower estimate. The G1 to G5 labels follow the KDIGO category cut-offs, but a single number does not diagnose anything: staging uses results repeated over at least three months, plus markers such as urine albumin.',
      'This is an educational calculator, not medical advice. The equation is less accurate in people with unusual muscle mass, certain diets or acute illness. Ask a clinician about any kidney result.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'A 60-year-old man with creatinine 1.0 mg/dL: Scr ÷ κ = 1.0 ÷ 0.9 = 1.1111, which is above 1, so only the max term applies: 1.1111^−1.2 ≈ 0.8812. Age factor 0.9938^60 ≈ 0.6874. eGFR = 142 × 0.8812 × 0.6874 ≈ 86.2 mL/min/1.73 m².',
        ],
      },
    ],
    faq: [
      { q: 'What is the eGFR for a 60-year-old man with creatinine 1.0 mg/dL?', a: 'About 86.2 mL/min/1.73 m², which falls in the G2 band (60 to 89).' },
      { q: 'What is the eGFR for a 45-year-old woman with creatinine 0.8 mg/dL?', a: 'About 92.5 mL/min/1.73 m², in the G1 band (90 or above).' },
      { q: 'Does the 2021 equation use race?', a: 'No. The 2021 CKD-EPI creatinine equation dropped the race coefficient that the 2009 version had.' },
      { q: 'How is this different from Cockcroft-Gault?', a: 'Cockcroft-Gault estimates creatinine clearance in mL/min using body weight. CKD-EPI estimates GFR indexed to 1.73 m² of body surface area and does not use weight.' },
      { q: 'Is this medical advice?', a: 'No. It is arithmetic for learning. Please discuss any kidney test result with a clinician.' },
    ],
    sources: [
      { label: 'Inker LA et al. (2021), New creatinine- and cystatin C-based equations to estimate GFR without race, N Engl J Med 385:1737-1749', url: 'https://doi.org/10.1056/NEJMoa2102953' },
      { label: 'KDIGO 2012 Clinical Practice Guideline for the Evaluation and Management of Chronic Kidney Disease, Kidney Int Suppl 3(1):1-150 (GFR categories G1-G5)' },
      { label: 'NIDDK, Estimating Glomerular Filtration Rate (race-free CKD-EPI 2021 creatinine equation)', url: 'https://www.niddk.nih.gov/health-information/communication-programs/nkdep/laboratory-evaluation/glomerular-filtration-rate/estimating' },
    ],
  },
  related: ['cockcroft-gault', 'corrected-calcium', 'anion-gap', 'body-surface-area'],
  examples: [
    // male 60, Scr 1.0: 142 * (1/0.9)^-1.2 * 0.9938^60 = 86.16262
    { values: { unit: 'us', sex: 'male', age: 60, scrUs: 1 }, expect: { egfr: 86.1626208, scrUsed: 1, ratio: 1.1111111 }, tolerance: 1e-5 },
    // female 45, Scr 0.8: ratio 1.142857; 142 * 1.142857^-1.2 * 0.9938^45 * 1.012 = 92.54078
    { values: { unit: 'us', sex: 'female', age: 45, scrUs: 0.8 }, expect: { egfr: 92.5407849 }, tolerance: 1e-5 },
    // male 70, Scr 176.8 umol/L = 2.0 mg/dL: ratio 2.2222; 142 * 2.2222^-1.2 * 0.9938^70 = 35.2430
    { values: { unit: 'si', sex: 'male', age: 70, scrSi: 176.8 }, expect: { egfr: 35.2429967, scrUsed: 2 }, tolerance: 1e-5 },
    // female 30, Scr 0.6 (below kappa 0.7): 142 * (0.6/0.7)^-0.241 * 0.9938^30 * 1.012 = 123.75786
    { values: { unit: 'us', sex: 'female', age: 30, scrUs: 0.6 }, expect: { egfr: 123.7578641 }, tolerance: 1e-5 },
  ],
});
