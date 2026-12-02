import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { str } from '../../lib/helpers/text';

const LB_TO_KG = 0.45359237;
const UMOL_PER_MGDL = 88.4;

export default defineCalculator({
  slug: 'cockcroft-gault',
  title: 'Cockcroft-Gault Creatinine Clearance Calculator',
  category: 'health',
  description: 'Estimate creatinine clearance in mL/min with the Cockcroft-Gault equation from age, weight, sex and serum creatinine. For learning only; not medical advice.',
  keywords: ['cockcroft gault calculator', 'creatinine clearance calculator', 'crcl calculator', 'cockcroft-gault equation', 'estimated creatinine clearance', 'kidney function estimate'],
  updated: '2026-12-02',
  inputs: [
    { id: 'unit', label: 'Units', type: 'select', default: 'si', segmented: true, options: [{ value: 'si', label: 'kg and µmol/L' }, { value: 'us', label: 'lb and mg/dL' }], info: 'Metric weight with SI creatinine, or US weight with US creatinine.' },
    { id: 'sex', label: 'Sex', type: 'select', default: 'male', segmented: true, options: [{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }], info: 'The equation multiplies the result by 0.85 for female patients.' },
    { id: 'age', label: 'Age', type: 'number', suffix: 'years', default: 60, min: 18, max: 120, step: 1, info: 'Age in years. The equation was developed for adults.' },
    { id: 'kg', label: 'Weight', type: 'number', suffix: 'kg', default: 80, min: 20, max: 400, step: 0.1, showWhen: { input: 'unit', is: 'si' }, info: 'Body weight in kilograms. The original equation uses actual body weight; clinicians sometimes substitute ideal or adjusted weight.' },
    { id: 'lb', label: 'Weight', type: 'number', suffix: 'lb', default: 176, min: 45, max: 900, step: 0.1, showWhen: { input: 'unit', is: 'us' }, info: 'Body weight in pounds. It is converted to kilograms for the calculation.' },
    { id: 'scrSi', label: 'Serum creatinine', type: 'number', suffix: 'µmol/L', default: 88.4, min: 10, max: 2000, step: 0.1, showWhen: { input: 'unit', is: 'si' }, info: 'Serum creatinine from the lab result, in µmol/L. Divide by 88.4 to get mg/dL.' },
    { id: 'scrUs', label: 'Serum creatinine', type: 'number', suffix: 'mg/dL', default: 1, min: 0.1, max: 25, step: 0.01, showWhen: { input: 'unit', is: 'us' }, info: 'Serum creatinine from the lab result, in mg/dL.' },
  ],
  outputs: [
    { id: 'crcl', label: 'Creatinine clearance', suffix: 'mL/min', precision: 1, primary: true, info: '(140 − age) × weight in kg ÷ (72 × creatinine in mg/dL), times 0.85 for females.' },
    { id: 'kgUsed', label: 'Weight used', suffix: 'kg', precision: 1, info: 'The weight in kilograms that went into the equation.' },
    { id: 'scrUsed', label: 'Creatinine used', suffix: 'mg/dL', precision: 2, info: 'The serum creatinine in mg/dL that went into the equation.' },
  ],
  compute: (v) => {
    const si = str(v.unit) !== 'us';
    const female = str(v.sex) === 'female';
    const age = num(v.age);
    const w = num(si ? v.kg : v.lb);
    const c = num(si ? v.scrSi : v.scrUs);
    if (age === null || w === null || c === null) return { crcl: null, kgUsed: null, scrUsed: null };
    if (age < 18 || age >= 140) return { crcl: null, kgUsed: null, scrUsed: null, error: 'Age must be at least 18 and below 140.' };
    if (w <= 0) return { crcl: null, kgUsed: null, scrUsed: null, error: 'Weight must be above 0.' };
    if (c <= 0) return { crcl: null, kgUsed: null, scrUsed: null, error: 'Serum creatinine must be above 0.' };
    const kg = si ? w : w * LB_TO_KG;
    const mgdl = si ? c / UMOL_PER_MGDL : c;
    const crcl = ((140 - age) * kg) / (72 * mgdl) * (female ? 0.85 : 1);
    const tone = crcl >= 90 ? 'good' : crcl >= 60 ? 'ok' : 'warn';
    const bandLabel = crcl >= 90 ? 'At or above 90 mL/min' : crcl >= 60 ? '60 to 89 mL/min' : crcl >= 30 ? '30 to 59 mL/min' : crcl >= 15 ? '15 to 29 mL/min' : 'Below 15 mL/min';
    return {
      crcl, kgUsed: kg, scrUsed: mgdl,
      tone,
      badge: bandLabel,
      note: 'For learning only, not medical advice. Cockcroft-Gault is an estimate, and clinicians pick weight and dosing rules for each situation. Ask a clinician or pharmacist to interpret any kidney result.',
      chart: {
        type: 'scale',
        title: 'Creatinine clearance (mL/min)',
        min: 0,
        max: 150,
        value: Math.min(150, crcl),
        valueLabel: `${crcl.toFixed(1)} mL/min`,
        bands: [
          { from: 0, to: 15, label: 'Under 15', tone: 'bad' },
          { from: 15, to: 30, label: '15 to 29', tone: 'warn' },
          { from: 30, to: 60, label: '30 to 59', tone: 'warn' },
          { from: 60, to: 90, label: '60 to 89', tone: 'ok' },
          { from: 90, to: 150, label: '90 and up', tone: 'good' },
        ],
        format: { format: 'number' },
      },
      steps: [
        ...(si ? [`Creatinine = ${c} ÷ 88.4 = ${mgdl.toFixed(3)} mg/dL`] : [`Weight = ${w} lb × 0.45359237 = ${kg.toFixed(2)} kg`]),
        `(140 − ${age}) × ${kg.toFixed(2)} ÷ (72 × ${mgdl.toFixed(3)}) = ${(((140 - age) * kg) / (72 * mgdl)).toFixed(2)} mL/min`,
        ...(female ? [`Female: × 0.85 = ${crcl.toFixed(2)} mL/min`] : []),
      ],
    };
  },
  content: {
    formula: ['CrCl (mL/min) = (140 − age) × weight (kg) ÷ (72 × serum creatinine (mg/dL))', 'Multiply by 0.85 for females', 'mg/dL = µmol/L ÷ 88.4'],
    body: [
      'The Cockcroft-Gault equation estimates creatinine clearance, a measure of how quickly the kidneys clear creatinine from the blood, in millilitres per minute. It was published in 1976 and is still widely used in drug labelling and dose adjustment.',
      'It uses age, body weight, sex and serum creatinine. Older age and a higher creatinine give a lower estimate, and a larger body weight gives a higher one. Because it uses total weight, it can overestimate in people with obesity and underestimate in very lean people; clinicians sometimes use ideal or adjusted body weight instead.',
      'This is an educational calculator, not medical advice. Newer equations such as CKD-EPI are used to stage kidney disease, and the bands on the chart are only a visual guide. Always ask a clinician or pharmacist about dosing or lab results.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'A 60-year-old man weighing 80 kg with serum creatinine 88.4 µmol/L (1.0 mg/dL): (140 − 60) × 80 ÷ (72 × 1.0) = 6400 ÷ 72 ≈ 88.9 mL/min. For a 70-year-old woman weighing 60 kg with creatinine 1.2 mg/dL: 70 × 60 ÷ (72 × 1.2) = 48.6, and × 0.85 gives about 41.3 mL/min.',
        ],
      },
    ],
    faq: [
      { q: 'What is the creatinine clearance for a 60-year-old man, 80 kg, creatinine 1.0 mg/dL?', a: '(140 − 60) × 80 ÷ (72 × 1.0) = 88.9 mL/min.' },
      { q: 'Why multiply by 0.85 for women?', a: 'Women generally have less muscle mass and so produce less creatinine at the same weight. The equation applies a 0.85 factor to account for that. A 70-year-old woman at 60 kg with creatinine 1.2 mg/dL gets 48.6 × 0.85 = 41.3 mL/min.' },
      { q: 'How do I convert creatinine from µmol/L to mg/dL?', a: 'Divide by 88.4. For example 106.08 µmol/L is 1.2 mg/dL. Choose the SI units option and the calculator converts it for you.' },
      { q: 'Is this the same as eGFR?', a: 'No. Cockcroft-Gault estimates creatinine clearance in mL/min and is not indexed to body surface area. eGFR equations such as CKD-EPI are reported in mL/min/1.73 m².' },
      { q: 'Is this medical advice?', a: 'No. It is arithmetic for learning. Dosing and kidney decisions should be made with a clinician or pharmacist.' },
    ],
    sources: [
      { label: 'Cockcroft DW, Gault MH (1976), Prediction of creatinine clearance from serum creatinine, Nephron 16(1):31-41' },
      { label: 'Cockcroft-Gault formula (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Cockcroft%E2%80%93Gault_formula' },
    ],
  },
  related: ['corrected-calcium', 'anion-gap', 'body-surface-area', 'ideal-weight'],
  examples: [
    // (140-60)*80/(72*1.0) = 6400/72 = 88.8889 (88.4 umol/L = 1.0 mg/dL)
    { values: { unit: 'si', sex: 'male', age: 60, kg: 80, scrSi: 88.4 }, expect: { crcl: 88.8888889, kgUsed: 80, scrUsed: 1 }, tolerance: 1e-6 },
    // (140-70)*60/(72*1.2) = 48.6111; x0.85 = 41.3194 (106.08 umol/L = 1.2 mg/dL)
    { values: { unit: 'si', sex: 'female', age: 70, kg: 60, scrSi: 106.08 }, expect: { crcl: 41.3194444, scrUsed: 1.2 }, tolerance: 1e-6 },
    // 160 lb = 72.5747792 kg; (140-45)*72.5747792/(72*1.4) = 68.39885; x0.85 = 58.13904
    { values: { unit: 'us', sex: 'female', age: 45, lb: 160, scrUs: 1.4 }, expect: { crcl: 58.1390387, kgUsed: 72.5747792 }, tolerance: 1e-5 },
  ],
});
