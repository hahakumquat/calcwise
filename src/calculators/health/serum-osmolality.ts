import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'serum-osmolality',
  title: 'Serum Osmolality and Osmolar Gap Calculator',
  category: 'health',
  description: 'Estimate serum osmolality from sodium, glucose and BUN, and find the osmolar gap against a measured value. For learning only; not medical advice.',
  keywords: ['serum osmolality calculator', 'calculated osmolality', 'osmolar gap calculator', 'osmolal gap', 'plasma osmolality formula', 'osmolality sodium glucose bun'],
  updated: '2026-12-02',
  inputs: [
    { id: 'na', label: 'Sodium', type: 'number', suffix: 'mmol/L', default: 140, min: 80, max: 200, step: 1, info: 'Serum sodium in mmol/L (same as mEq/L).' },
    { id: 'glu', label: 'Glucose', type: 'number', suffix: 'mg/dL', default: 90, min: 10, max: 2000, step: 1, info: 'Serum glucose in mg/dL. Divide mmol/L by 0.0555 to convert, or use the blood glucose converter.' },
    { id: 'bun', label: 'Blood urea nitrogen (BUN)', type: 'number', suffix: 'mg/dL', default: 14, min: 1, max: 300, step: 1, info: 'BUN in mg/dL. Urea in mmol/L × 2.8 gives BUN in mg/dL.' },
    { id: 'meas', label: 'Measured osmolality (optional)', type: 'number', suffix: 'mOsm/kg', min: 100, max: 600, step: 1, optional: true, info: 'The osmolality reported by the lab. Leave blank to skip the osmolar gap.' },
  ],
  outputs: [
    { id: 'calc', label: 'Calculated osmolality', suffix: 'mOsm/kg', precision: 1, primary: true, info: '2 × sodium + glucose ÷ 18 + BUN ÷ 2.8.' },
    { id: 'gap', label: 'Osmolar gap', suffix: 'mOsm/kg', precision: 1, info: 'Measured − calculated osmolality.' },
  ],
  compute: (v) => {
    const na = num(v.na), glu = num(v.glu), bun = num(v.bun), meas = num(v.meas);
    if (na === null || glu === null || bun === null) return { calc: null, gap: null };
    if (na <= 0 || glu < 0 || bun < 0) return { calc: null, gap: null, error: 'Sodium must be above 0 and glucose and BUN cannot be negative.' };
    if (meas !== null && meas <= 0) return { calc: null, gap: null, error: 'Measured osmolality must be above 0, or leave it blank.' };
    const sodium = 2 * na, gl = glu / 18, ur = bun / 2.8;
    const calc = sodium + gl + ur;
    const gap = meas === null ? null : meas - calc;
    // Usual reference range is about 275 to 295 mOsm/kg; a gap above about 10 is commonly flagged.
    const outOfRange = calc < 275 || calc > 295 || (gap !== null && gap > 10);
    return {
      calc, gap,
      tone: outOfRange ? 'warn' : 'ok',
      badge: gap !== null && gap > 10 ? 'Osmolar gap above 10' : calc < 275 ? 'Below usual range' : calc > 295 ? 'Above usual range' : 'Within usual range',
      note: 'For learning only, not medical advice. A usual serum osmolality range is about 275 to 295 mOsm/kg and an osmolar gap above about 10 is commonly flagged, but labs differ. Ask a clinician to interpret results.',
      chart: {
        type: 'bar',
        title: 'What makes up calculated osmolality (mOsm/kg)',
        categories: ['Sodium (×2)', 'Glucose', 'Urea'],
        series: [{ name: 'mOsm/kg', values: [+sodium.toFixed(2), +gl.toFixed(2), +ur.toFixed(2)] }],
        format: { format: 'number' },
      },
      steps: [
        `2 × ${na} = ${sodium.toFixed(1)}; ${glu} ÷ 18 = ${gl.toFixed(2)}; ${bun} ÷ 2.8 = ${ur.toFixed(2)}`,
        `Calculated = ${calc.toFixed(2)} mOsm/kg`,
        ...(gap === null ? [] : [`Osmolar gap = ${meas} − ${calc.toFixed(2)} = ${gap.toFixed(2)}`]),
      ],
    };
  },
  content: {
    formula: ['Osmolality = 2 × Na⁺ + glucose ÷ 18 + BUN ÷ 2.8', 'Osmolar gap = measured − calculated'],
    body: [
      'Serum osmolality counts the dissolved particles in blood. Sodium (with its partner anions) accounts for most of it, with smaller shares from glucose and urea. The usual bedside estimate is 2 × sodium + glucose ÷ 18 + BUN ÷ 2.8, with glucose and BUN in mg/dL.',
      'The osmolar gap is the measured osmolality minus the calculated one. A large gap means something not in the formula is dissolved in the blood, such as alcohols. It is one clue among many, not a diagnosis.',
      'This is an educational calculator, not medical advice. Formulas vary slightly between sources, and some include ethanol. Always have a clinician interpret lab results.',
    ],
    sections: [
      { heading: 'Worked example', paragraphs: ['Sodium 138, glucose 180 mg/dL and BUN 28 mg/dL: 276 + 10 + 10 = 296 mOsm/kg. If the lab measured 310, the osmolar gap is 310 − 296 = 14.'] },
    ],
    faq: [
      { q: 'What is the calculated osmolality for sodium 140, glucose 90, BUN 14?', a: '290 mOsm/kg: 280 + 5 + 5.' },
      { q: 'How do I calculate the osmolar gap?', a: 'Subtract the calculated osmolality from the measured one. Measured 300 against calculated 290 gives a gap of 10.' },
      { q: 'What is a normal serum osmolality?', a: 'About 275 to 295 mOsm/kg, though labs differ.' },
      { q: 'Why divide glucose by 18 and BUN by 2.8?', a: 'They convert mg/dL to mmol/L, the unit of particles. Glucose has a molar mass of about 180 g/mol and urea nitrogen 28 g/mol.' },
      { q: 'Is this medical advice?', a: 'No. It is arithmetic for learning. Ask a clinician about any lab result.' },
    ],
    sources: [
      { label: 'Osmol gap (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Osmol_gap' },
      { label: 'Plasma osmolality (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Osmotic_concentration' },
    ],
  },
  related: ['blood-glucose-converter', 'anion-gap', 'corrected-calcium'],
  examples: [
    // 2*140 + 90/18 + 14/2.8 = 280 + 5 + 5 = 290; measured 300 -> gap 10
    { values: { na: 140, glu: 90, bun: 14, meas: 300 }, expect: { calc: 290, gap: 10 }, tolerance: 1e-9 },
    // 276 + 180/18 + 28/2.8 = 276 + 10 + 10 = 296; measured 310 -> 14
    { values: { na: 138, glu: 180, bun: 28, meas: 310 }, expect: { calc: 296, gap: 14 }, tolerance: 1e-9 },
  ],
});
