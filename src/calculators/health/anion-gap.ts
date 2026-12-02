import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'anion-gap',
  title: 'Anion Gap Calculator (Albumin Corrected)',
  category: 'health',
  description: 'Calculate the serum anion gap from sodium, chloride and bicarbonate, plus the albumin-corrected gap. For learning only; not medical advice.',
  keywords: ['anion gap calculator', 'serum anion gap', 'albumin corrected anion gap', 'anion gap formula', 'metabolic acidosis anion gap', 'high anion gap'],
  updated: '2026-12-02',
  inputs: [
    { id: 'na', label: 'Sodium (Na⁺)', type: 'number', suffix: 'mmol/L', default: 140, min: 80, max: 200, step: 1, info: 'Serum sodium from the lab result, in mmol/L (the same number as mEq/L).' },
    { id: 'cl', label: 'Chloride (Cl⁻)', type: 'number', suffix: 'mmol/L', default: 104, min: 50, max: 160, step: 1, info: 'Serum chloride from the lab result, in mmol/L (same as mEq/L).' },
    { id: 'hco3', label: 'Bicarbonate (HCO₃⁻)', type: 'number', suffix: 'mmol/L', default: 24, min: 1, max: 60, step: 1, info: 'Serum bicarbonate or total CO₂ from the lab result, in mmol/L (same as mEq/L).' },
    { id: 'alb', label: 'Albumin (optional)', type: 'number', suffix: 'g/dL', min: 0.5, max: 8, step: 0.1, optional: true, info: 'Serum albumin in g/dL. Leave blank to skip the albumin correction. Multiply g/L by 0.1 to get g/dL.' },
  ],
  outputs: [
    { id: 'ag', label: 'Anion gap', suffix: 'mmol/L', precision: 1, primary: true, info: 'Sodium − (chloride + bicarbonate). Potassium is not included.' },
    { id: 'corr', label: 'Albumin-corrected anion gap', suffix: 'mmol/L', precision: 1, info: 'Anion gap + 2.5 × (4.0 − albumin in g/dL). Low albumin hides a raised gap, so the correction adds it back.' },
  ],
  compute: (v) => {
    const na = num(v.na), cl = num(v.cl), hco3 = num(v.hco3), alb = num(v.alb);
    if (na === null || cl === null || hco3 === null) return { ag: null, corr: null };
    if (na <= 0 || cl <= 0 || hco3 <= 0) return { ag: null, corr: null, error: 'Sodium, chloride and bicarbonate must be above 0.' };
    if (alb !== null && alb <= 0) return { ag: null, corr: null, error: 'Albumin must be above 0, or leave it blank.' };
    const ag = na - (cl + hco3);
    const corr = alb === null ? null : ag + 2.5 * (4 - alb);
    const shown = corr ?? ag;
    // A common reference range without potassium is about 8 to 12 mmol/L; labs differ.
    const high = shown > 12;
    const low = shown < 8;
    return {
      ag, corr,
      tone: high ? 'warn' : low ? 'warn' : 'ok',
      badge: high ? 'Above usual range' : low ? 'Below usual range' : 'Within usual range',
      note: 'For learning only, not medical advice. A common reference range for the anion gap (without potassium) is about 8 to 12 mmol/L, but it depends on the lab and analyser. A result needs clinical context; talk to a clinician about any lab value.',
      chart: {
        type: 'bar',
        title: 'Cations and measured anions (mmol/L)',
        categories: ['Sodium', 'Chloride + bicarbonate', 'Anion gap'],
        series: [{ name: 'mmol/L', values: [na, cl + hco3, ag] }],
        format: { format: 'number' },
      },
      steps: [
        `Anion gap = ${na} − (${cl} + ${hco3}) = ${ag}`,
        ...(alb === null ? [] : [`Corrected = ${ag} + 2.5 × (4.0 − ${alb}) = ${corr!.toFixed(1)}`]),
      ],
    };
  },
  content: {
    formula: ['Anion gap = Na⁺ − (Cl⁻ + HCO₃⁻)', 'Corrected gap = anion gap + 2.5 × (4.0 − albumin in g/dL)'],
    body: [
      'The serum anion gap is the difference between the main measured positive ion (sodium) and the main measured negative ions (chloride and bicarbonate). The gap stands for the unmeasured anions, mostly albumin, so it is used when looking at acid-base problems such as metabolic acidosis.',
      'Albumin is the biggest unmeasured anion. When albumin is low, the gap shrinks and can look normal even when extra acids are present. The common correction adds 2.5 mmol/L for every 1 g/dL that albumin is below 4.0.',
      'This is an educational calculator, not medical advice, and it does not diagnose anything. Reference ranges differ between labs and between analysers, and a gap only means something alongside the whole clinical picture.',
    ],
    sections: [
      { heading: 'Worked example', paragraphs: ['Sodium 138, chloride 98 and bicarbonate 14 mmol/L give a gap of 138 − (98 + 14) = 26. With albumin 2.0 g/dL the corrected gap is 26 + 2.5 × (4.0 − 2.0) = 31 mmol/L.'] },
    ],
    faq: [
      { q: 'What is the anion gap for sodium 140, chloride 104, bicarbonate 24?', a: '12 mmol/L: 140 − (104 + 24) = 12.' },
      { q: 'How do I correct the anion gap for albumin?', a: 'Add 2.5 × (4.0 − albumin in g/dL). For a gap of 26 with albumin 2.0 g/dL the corrected gap is 26 + 5 = 31 mmol/L.' },
      { q: 'What is a normal anion gap?', a: 'About 8 to 12 mmol/L when potassium is not included, though labs differ. This calculator flags results outside 8 to 12 as outside the usual range.' },
      { q: 'Does the formula include potassium?', a: 'No. Some labs add potassium to the formula, which raises the reference range by about 4. This calculator uses the version without potassium.' },
      { q: 'Is this medical advice?', a: 'No. It is arithmetic for learning. Ask a clinician to interpret any lab result.' },
    ],
    sources: [
      { label: 'Figge J, Jabor A, Kazda A, Fencl V (1998), Anion gap and hypoalbuminemia, Crit Care Med 26(11):1807-1810' },
      { label: 'Anion gap (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Anion_gap' },
    ],
  },
  related: ['corrected-calcium', 'mean-arterial-pressure', 'body-surface-area'],
  examples: [
    // 140 - (104 + 24) = 12
    { values: { na: 140, cl: 104, hco3: 24 }, expect: { ag: 12 }, tolerance: 1e-9 },
    // 138 - (98 + 14) = 26; + 2.5*(4-2) = 31
    { values: { na: 138, cl: 98, hco3: 14, alb: 2 }, expect: { ag: 26, corr: 31 }, tolerance: 1e-9 },
  ],
});
