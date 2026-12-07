import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'fractional-excretion-sodium',
  title: 'FENa Calculator (Fractional Sodium Excretion)',
  category: 'health',
  description: 'Calculate the fractional excretion of sodium (FENa) from urine and plasma sodium and creatinine. For learning only; not medical advice.',
  keywords: ['fena calculator', 'fractional excretion of sodium', 'fena formula', 'fractional sodium excretion', 'prerenal vs atn fena', 'urine sodium creatinine'],
  updated: '2026-12-02',
  inputs: [
    { id: 'una', label: 'Urine sodium', type: 'number', suffix: 'mmol/L', default: 20, min: 0, max: 400, step: 1, info: 'Sodium concentration in a urine sample, in mmol/L (same as mEq/L).' },
    { id: 'pna', label: 'Plasma sodium', type: 'number', suffix: 'mmol/L', default: 140, min: 50, max: 200, step: 1, info: 'Serum or plasma sodium from blood drawn at about the same time as the urine sample.' },
    { id: 'ucr', label: 'Urine creatinine', type: 'number', suffix: 'mg/dL', default: 80, min: 1, max: 1000, step: 1, info: 'Creatinine concentration in the same urine sample.' },
    { id: 'pcr', label: 'Plasma creatinine', type: 'number', suffix: 'mg/dL', default: 2, min: 0.1, max: 30, step: 0.1, info: 'Serum creatinine from the same time. Use the same creatinine unit as urine (the units cancel out).' },
  ],
  outputs: [
    { id: 'fena', label: 'FENa', suffix: '%', precision: 2, primary: true, info: '(urine Na × plasma creatinine) ÷ (plasma Na × urine creatinine) × 100. The share of filtered sodium that ends up in the urine.' },
  ],
  compute: (v) => {
    const una = num(v.una);
    const pna = num(v.pna);
    const ucr = num(v.ucr);
    const pcr = num(v.pcr);
    if (una === null || pna === null || ucr === null || pcr === null) return { fena: null };
    if (pna <= 0 || ucr <= 0) return { fena: null, error: 'Plasma sodium and urine creatinine must be above 0.' };
    if (una < 0 || pcr < 0) return { fena: null, error: 'Values cannot be negative.' };
    const fena = ((una * pcr) / (pna * ucr)) * 100;
    const low = fena < 1;
    const high = fena > 2;
    return {
      fena,
      tone: high ? 'warn' : 'ok',
      badge: low ? 'Below 1%' : high ? 'Above 2%' : 'Between 1% and 2%',
      note: 'For learning only, not medical advice. A common teaching rule reads FENa below 1% as pointing to a prerenal cause and above 2% to tubular injury, with 1% to 2% unclear. Diuretics, chronic kidney disease and other conditions can make it misleading. Talk to a clinician about any result.',
      chart: {
        type: 'scale',
        title: 'FENa against common teaching cutoffs (%)',
        min: 0,
        max: 4,
        value: Math.min(fena, 4),
        valueLabel: `${fena.toFixed(2)}%`,
        bands: [
          { from: 0, to: 1, label: 'Below 1%', tone: 'ok' },
          { from: 1, to: 2, label: '1% to 2%', tone: 'neutral' },
          { from: 2, to: 4, label: 'Above 2%', tone: 'warn' },
        ],
        format: { format: 'number' },
      },
      steps: [
        `Numerator = urine Na × plasma creatinine = ${una} × ${pcr} = ${+(una * pcr).toFixed(4)}`,
        `Denominator = plasma Na × urine creatinine = ${pna} × ${ucr} = ${+(pna * ucr).toFixed(4)}`,
        `FENa = ${+(una * pcr).toFixed(4)} ÷ ${+(pna * ucr).toFixed(4)} × 100 = ${fena.toFixed(3)}%`,
      ],
    };
  },
  content: {
    formula: ['FENa (%) = (urine Na × plasma creatinine) ÷ (plasma Na × urine creatinine) × 100'],
    body: [
      'The fractional excretion of sodium compares how much sodium the kidneys remove with how much they filter. Creatinine is used as a marker of filtration, so the formula needs one sodium and one creatinine value from urine, and the same two from blood taken at about the same time.',
      'In teaching, a FENa below 1% is often linked to reduced kidney blood flow (a prerenal cause), where the kidney holds on to sodium. A value above 2% is often linked to damage to the kidney tubules, where sodium is no longer reclaimed, and 1% to 2% is indeterminate. These cutoffs are rules of thumb, not diagnoses.',
      'FENa is unreliable with diuretics, which push sodium into the urine; in that setting clinicians sometimes use a urea-based measure instead. It can also mislead in chronic kidney disease, some forms of acute kidney injury and other conditions. This is an educational calculator, not medical advice. Always discuss results with a qualified clinician.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'Urine sodium 20 mmol/L, plasma sodium 140 mmol/L, urine creatinine 80 mg/dL and plasma creatinine 2.0 mg/dL: FENa = (20 × 2.0) ÷ (140 × 80) × 100 = 40 ÷ 11,200 × 100 ≈ 0.357%, which is below the 1% cutoff.',
        ],
      },
    ],
    faq: [
      { q: 'What is FENa for urine Na 20, plasma Na 140, urine Cr 80 and plasma Cr 2.0?', a: 'About 0.357%. That is (20 × 2.0) ÷ (140 × 80) × 100 = 40 ÷ 11,200 × 100.' },
      { q: 'What is the FENa formula?', a: 'FENa % = (urine sodium × plasma creatinine) ÷ (plasma sodium × urine creatinine) × 100.' },
      { q: 'What do the 1% and 2% cutoffs mean?', a: 'As a teaching rule, below 1% suggests a prerenal pattern and above 2% suggests tubular injury, with 1% to 2% unclear. They are not diagnoses.' },
      { q: 'Does it matter which creatinine unit I use?', a: 'No, as long as urine and plasma creatinine use the same unit, because the units cancel. The same applies to sodium.' },
      { q: 'When is FENa unreliable?', a: 'With diuretics, and in some kidney conditions. This calculator is for learning only and is not medical advice.' },
    ],
    sources: [
      { label: 'Espinel CH (1976), The FENa test: use in the differential diagnosis of acute renal failure, JAMA 236(6):579-581' },
      { label: 'Fractional sodium excretion (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Fractional_sodium_excretion' },
    ],
  },
  related: ['egfr-ckd-epi', 'free-water-deficit', 'serum-osmolality', 'label-sodium-sugar-total'],
  examples: [
    // 20*2 / (140*80) * 100 = 40/11200*100 = 0.357142857
    { values: { una: 20, pna: 140, ucr: 80, pcr: 2 }, expect: { fena: 0.357142857 }, tolerance: 1e-6 },
    // 60*3 / (140*60) * 100 = 180/8400*100 = 2.142857
    { values: { una: 60, pna: 140, ucr: 60, pcr: 3 }, expect: { fena: 2.142857 }, tolerance: 1e-5 },
  ],
});
