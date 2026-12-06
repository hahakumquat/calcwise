import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'three-phase-power',
  title: 'Three-Phase Power Calculator (kW and kVA)',
  category: 'construction',
  description: 'Calculate three-phase real power in kW, apparent power in kVA and reactive power in kvar from line voltage, line current and power factor.',
  keywords: ['three phase power calculator', '3 phase kw calculator', 'three phase kva', 'sqrt 3 x v x i x pf', 'three phase load calculator', 'reactive power calculator'],
  updated: '2026-12-06',
  inputs: [
    { id: 'v', label: 'Line-to-line voltage', type: 'number', suffix: 'V', default: 400, min: 0, step: 10, info: 'Voltage between any two of the three lines, such as 400 V, 208 V or 480 V.' },
    { id: 'i', label: 'Line current', type: 'number', suffix: 'A', default: 20, min: 0, step: 1, info: 'Current in each line, balanced across the three phases.' },
    { id: 'pf', label: 'Power factor', type: 'number', default: 0.9, min: 0, max: 1, step: 0.01, info: 'Between 0 and 1. Motors are often about 0.8 to 0.9; 1 is a purely resistive load.' },
  ],
  outputs: [
    { id: 'p', label: 'Real power', suffix: 'kW', precision: 3, primary: true, info: '√3 × V × I × power factor, in kilowatts.' },
    { id: 's', label: 'Apparent power', suffix: 'kVA', precision: 3, info: '√3 × V × I, in kilovolt-amperes.' },
    { id: 'q', label: 'Reactive power', suffix: 'kvar', precision: 3, info: '√(S² − P²), in kilovolt-amperes reactive.' },
  ],
  compute: (v) => {
    const V = num(v.v), I = num(v.i), pf = num(v.pf);
    if (V === null || I === null || pf === null) return { p: null };
    if (V <= 0 || I <= 0) return { p: null, error: 'Voltage and current must be above 0.' };
    if (pf < 0 || pf > 1) return { p: null, error: 'Power factor must be between 0 and 1.' };
    const S = (Math.sqrt(3) * V * I) / 1000;
    const P = S * pf;
    const Q = Math.sqrt(Math.max(S * S - P * P, 0));
    return {
      p: P,
      s: S,
      q: Q,
      note: 'Assumes a balanced three-phase load and line-to-line voltage. Have electrical work done to code by a qualified electrician.',
      chart: {
        type: 'bar',
        title: 'Power (kW, kVA, kvar)',
        categories: ['Real', 'Apparent', 'Reactive'],
        series: [{ name: 'Power', values: [P, S, Q] }],
        format: { format: 'number' },
      },
      steps: [
        `S = √3 × ${V} × ${I} ÷ 1000 = ${S.toFixed(3)} kVA`,
        `P = ${S.toFixed(3)} × ${pf} = ${P.toFixed(3)} kW`,
        `Q = √(${S.toFixed(3)}² − ${P.toFixed(3)}²) = ${Q.toFixed(3)} kvar`,
      ],
    };
  },
  content: {
    formula: ['P (kW) = √3 × V × I × pf ÷ 1000', 'S (kVA) = √3 × V × I ÷ 1000', 'Q (kvar) = √(S² − P²)'],
    body: [
      'A balanced three-phase load draws power from three lines whose voltages are offset by 120°. Multiplying line voltage by line current by √3 gives the apparent power, and the power factor says how much of it does useful work.',
      'Enter the line-to-line voltage, the line current and the power factor. The calculator returns real power in kW, apparent power in kVA and reactive power in kvar.',
      'It assumes a balanced load. For sizing cables, breakers or generators, follow local electrical codes and ask a qualified electrician.',
    ],
    sections: [
      { heading: 'Worked example', paragraphs: ['400 V, 20 A and a power factor of 0.9: S = 1.7320508 × 400 × 20 = 13,856.4 VA = 13.856 kVA. P = 13.856 × 0.9 = 12.471 kW. Q = √(13.856² − 12.471²) = 6.040 kvar.'] },
    ],
    faq: [
      { q: 'What is the three-phase power formula?', a: 'P = √3 × V(line-to-line) × I(line) × power factor.' },
      { q: 'How many kW is 400 V, 20 A at 0.9 power factor?', a: '12.471 kW (13.856 kVA).' },
      { q: 'Why multiply by √3?', a: 'The line-to-line voltage is √3 times the phase voltage in a balanced three-phase system.' },
      { q: 'What is power factor?', a: 'The ratio of real power to apparent power. Lower values mean more current for the same useful power.' },
    ],
    sources: [
      { label: 'Standard AC power relations for balanced three-phase systems; see IEEE Std 1459-2010' },
    ],
  },
  related: ['ohms-law', 'generator-size', 'circuit-breaker-load', 'wire-voltage-drop'],
  examples: [
    { values: { v: 400, i: 20, pf: 0.9 }, expect: { p: 12.470766, s: 13.856406, q: 6.039868 }, tolerance: 1e-5 },
    // √3 × 230 × 10 / 1000 = 3.983717; × 0.8 = 3.186973
    { values: { v: 230, i: 10, pf: 0.8 }, expect: { p: 3.186973, s: 3.983717 }, tolerance: 1e-5 },
  ],
});
