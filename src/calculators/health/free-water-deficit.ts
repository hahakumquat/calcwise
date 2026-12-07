import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { str } from '../../lib/helpers/text';

const LB = 0.45359237; // kg per lb
const FRACTIONS: Record<string, { f: number; label: string }> = {
  man: { f: 0.6, label: 'adult man' },
  woman: { f: 0.5, label: 'adult woman' },
  oldman: { f: 0.5, label: 'older man' },
  oldwoman: { f: 0.45, label: 'older woman' },
  child: { f: 0.6, label: 'child' },
};

export default defineCalculator({
  slug: 'free-water-deficit',
  title: 'Free Water Deficit Calculator (Hypernatremia)',
  category: 'health',
  description: 'Estimate the free water deficit in litres from serum sodium, body weight and a total body water fraction. For learning only; not medical advice.',
  keywords: ['free water deficit calculator', 'hypernatremia water deficit', 'free water deficit formula', 'total body water sodium', 'adrogue madias', 'water deficit sodium'],
  updated: '2026-12-02',
  inputs: [
    { id: 'unit', label: 'Weight units', type: 'select', default: 'kg', segmented: true, options: [{ value: 'kg', label: 'kg' }, { value: 'lb', label: 'lb' }], info: 'The unit for body weight.' },
    { id: 'wkg', label: 'Body weight', type: 'number', suffix: 'kg', default: 70, min: 1, max: 400, step: 0.1, showWhen: { input: 'unit', is: 'kg' }, info: 'Current body weight in kilograms.' },
    { id: 'wlb', label: 'Body weight', type: 'number', suffix: 'lb', default: 154, min: 2, max: 880, step: 0.1, showWhen: { input: 'unit', is: 'lb' }, info: 'Current body weight in pounds.' },
    { id: 'group', label: 'Patient group', type: 'select', default: 'man', options: [{ value: 'man', label: 'Adult man (0.6)' }, { value: 'woman', label: 'Adult woman (0.5)' }, { value: 'oldman', label: 'Older man (0.5)' }, { value: 'oldwoman', label: 'Older woman (0.45)' }, { value: 'child', label: 'Child (0.6)' }], info: 'Sets the fraction of body weight that is water, used to estimate total body water.' },
    { id: 'na', label: 'Serum sodium', type: 'number', suffix: 'mmol/L', default: 150, min: 100, max: 200, step: 1, info: 'The measured serum sodium in mmol/L (the same number as mEq/L).' },
    { id: 'target', label: 'Target sodium', type: 'number', suffix: 'mmol/L', default: 140, min: 100, max: 200, step: 1, info: 'The sodium level to correct towards. 140 mmol/L is the usual reference in the formula.' },
  ],
  outputs: [
    { id: 'deficit', label: 'Free water deficit', suffix: 'L', precision: 2, primary: true, info: 'Total body water × (sodium ÷ target − 1). An estimate of the water shortfall, not a treatment instruction.' },
    { id: 'tbw', label: 'Estimated total body water', suffix: 'L', precision: 1, info: 'Body weight in kg × the water fraction for the chosen group.' },
    { id: 'kg', label: 'Weight used', suffix: 'kg', precision: 1, info: 'Body weight in kilograms (converted from pounds if needed).' },
  ],
  compute: (v) => {
    const lb = str(v.unit) === 'lb';
    const w = num(lb ? v.wlb : v.wkg);
    const na = num(v.na);
    const target = num(v.target);
    const g = FRACTIONS[str(v.group)] ?? FRACTIONS.man;
    if (w === null || na === null || target === null) return { deficit: null };
    if (w <= 0 || na <= 0 || target <= 0) return { deficit: null, error: 'Weight and both sodium values must be above 0.' };
    const kg = lb ? w * LB : w;
    const tbw = kg * g.f;
    const raw = tbw * (na / target - 1);
    const deficit = Math.max(0, raw);
    const high = na > target;
    return {
      deficit,
      tbw,
      kg,
      tone: high ? 'warn' : 'ok',
      badge: high ? 'Water deficit estimated' : 'No deficit by this formula',
      note: `For learning only, not medical advice. This formula estimates the water deficit only; it ignores ongoing losses and how fast sodium may safely be corrected, which clinicians must manage carefully.${high ? '' : ' Sodium is at or below the target, so the formula gives no deficit.'}`,
      chart: {
        type: 'bar',
        title: 'Total body water and estimated deficit (L)',
        categories: ['Total body water', 'Free water deficit'],
        series: [{ name: 'Litres', values: [+tbw.toFixed(2), +deficit.toFixed(2)] }],
        format: { format: 'number' },
      },
      steps: [
        lb ? `Weight = ${w} lb × 0.45359237 = ${kg.toFixed(2)} kg` : `Weight = ${kg} kg`,
        `TBW = ${kg.toFixed(2)} × ${g.f} (${g.label}) = ${tbw.toFixed(2)} L`,
        `Deficit = ${tbw.toFixed(2)} × (${na} ÷ ${target} − 1) = ${deficit.toFixed(2)} L`,
      ],
    };
  },
  content: {
    formula: ['TBW (L) = weight (kg) × water fraction', 'Free water deficit (L) = TBW × (serum Na ÷ target Na − 1)', 'Fractions: adult man 0.6, adult woman 0.5, older man 0.5, older woman 0.45, child 0.6'],
    body: [
      'Hypernatremia means the blood sodium is high, usually because the body has lost more water than sodium. The free water deficit formula estimates how much water would bring sodium back to a target if total body water is known. Total body water is approximated as a fraction of body weight, and that fraction is lower for women and older adults because they carry relatively more fat and less muscle.',
      'The calculation is TBW × (current sodium ÷ target sodium − 1). With a 70 kg adult man, TBW is 70 × 0.6 = 42 L, and a sodium of 150 against a target of 140 gives 42 × (150 ÷ 140 − 1) = 3.0 L.',
      'This is an educational calculator, not medical advice. The result is a rough estimate. It does not include ongoing water losses, and the safe rate of sodium correction is a separate clinical judgement; correcting too fast can be dangerous. Always leave treatment decisions to a qualified clinician.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'A 70 kg adult man has TBW = 70 × 0.6 = 42 L. With serum sodium 150 mmol/L and a target of 140 mmol/L, the deficit is 42 × (150 ÷ 140 − 1) = 42 × 0.0714 = 3.0 L.',
        ],
      },
    ],
    faq: [
      { q: 'What is the free water deficit for a 70 kg man with sodium 150?', a: '3.0 L. Total body water is 70 × 0.6 = 42 L, and 42 × (150 ÷ 140 − 1) = 3.0 L.' },
      { q: 'What is the free water deficit formula?', a: 'Deficit = total body water × (serum sodium ÷ target sodium − 1), with total body water = weight in kg × a fraction such as 0.6 for an adult man.' },
      { q: 'Why does the fraction differ by group?', a: 'Women and older adults have less water per kilogram, so the fractions are lower: 0.5 for an adult woman and older man, 0.45 for an older woman.' },
      { q: 'What if sodium is below the target?', a: 'The formula would give a negative number, so the calculator shows 0 L. It only applies to high sodium.' },
      { q: 'Is this a treatment plan?', a: 'No. It is an estimate for learning and does not cover ongoing losses or the safe speed of correction. Talk to a clinician about any result.' },
    ],
    sources: [
      { label: 'Adrogue HJ, Madias NE (2000), Hypernatremia, N Engl J Med 342(20):1493-1499' },
    ],
  },
  related: ['sodium-correction-hyperglycemia', 'serum-osmolality', 'corrected-calcium', 'water-bottle-refills'],
  examples: [
    // TBW = 70 * 0.6 = 42; 42 * (150/140 - 1) = 3.0
    { values: { unit: 'kg', wkg: 70, group: 'man', na: 150, target: 140 }, expect: { tbw: 42, deficit: 3 }, tolerance: 1e-6 },
    // 60 kg older woman: TBW = 60 * 0.45 = 27; 27 * (160/140 - 1) = 27 * 1/7 = 3.857143
    { values: { unit: 'kg', wkg: 60, group: 'oldwoman', na: 160, target: 140 }, expect: { tbw: 27, deficit: 3.857143 }, tolerance: 1e-5 },
    // 154 lb = 69.85 kg (154 * 0.45359237 = 69.85328); woman 0.5 -> TBW 34.92664
    { values: { unit: 'lb', wlb: 154, group: 'woman', na: 140, target: 140 }, expect: { tbw: 34.92664, deficit: 0 }, tolerance: 1e-4 },
  ],
});
