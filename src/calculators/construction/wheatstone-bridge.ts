import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'wheatstone-bridge',
  title: 'Wheatstone Bridge Calculator',
  category: 'construction',
  description: 'Find the balance resistance and the output voltage of a Wheatstone bridge from the supply voltage and four resistor values.',
  keywords: ['wheatstone bridge calculator', 'bridge circuit output voltage', 'wheatstone bridge balance', 'unknown resistance bridge', 'strain gauge bridge'],
  updated: '2026-12-09',
  inputs: [
    { id: 'vs', label: 'Supply voltage', type: 'number', default: 10, min: 0, step: 0.1, suffix: 'V', info: 'The voltage applied across the whole bridge.' },
    { id: 'r1', label: 'R1 (top of left arm)', type: 'number', default: 1000, min: 0, step: 10, suffix: 'Ω', info: 'Connects the supply to the left midpoint.' },
    { id: 'r2', label: 'R2 (bottom of left arm)', type: 'number', default: 1000, min: 0, step: 10, suffix: 'Ω', info: 'Connects the left midpoint to ground.' },
    { id: 'r3', label: 'R3 (top of right arm)', type: 'number', default: 1000, min: 0, step: 10, suffix: 'Ω', info: 'Connects the supply to the right midpoint.' },
    { id: 'rx', label: 'Rx (bottom of right arm)', type: 'number', default: 1100, min: 0, step: 10, suffix: 'Ω', info: 'The unknown or sensing resistor, from the right midpoint to ground.' },
  ],
  outputs: [
    { id: 'vout', label: 'Bridge output voltage', format: 'number', precision: 4, suffix: ' V', primary: true, info: 'Right midpoint minus left midpoint. Zero means the bridge is balanced.' },
    { id: 'rbal', label: 'Rx that balances the bridge', format: 'number', precision: 2, suffix: ' Ω', info: 'Rx = R2 × R3 ÷ R1.' },
    { id: 'vl', label: 'Left midpoint voltage', format: 'number', precision: 4, suffix: ' V', info: 'Vs × R2 ÷ (R1 + R2).' },
    { id: 'vr', label: 'Right midpoint voltage', format: 'number', precision: 4, suffix: ' V', info: 'Vs × Rx ÷ (R3 + Rx).' },
  ],
  compute: (x) => {
    const vs = num(x.vs), r1 = num(x.r1), r2 = num(x.r2), r3 = num(x.r3), rx = num(x.rx);
    if (vs === null || r1 === null || r2 === null || r3 === null || rx === null) return { vout: null };
    if (vs < 0) return { vout: null, error: 'Supply voltage cannot be negative.' };
    if (r1 <= 0 || r2 <= 0 || r3 <= 0) return { vout: null, error: 'R1, R2 and R3 must be above 0 Ω.' };
    if (rx < 0) return { vout: null, error: 'Rx cannot be negative.' };
    const vl = vs * r2 / (r1 + r2);
    const vr = vs * rx / (r3 + rx);
    const vout = vr - vl;
    const rbal = r2 * r3 / r1;
    const balanced = Math.abs(vout) < 1e-9;
    return {
      vout, rbal, vl, vr,
      tone: balanced ? 'good' : 'ok',
      badge: balanced ? 'Balanced' : `${fmt(vout * 1000)} mV off balance`,
      note: 'Assumes an ideal, unloaded detector. A real meter or amplifier with finite input resistance reads slightly less.',
      chart: {
        type: 'bar',
        title: 'Midpoint voltages (V)',
        categories: ['Left midpoint', 'Right midpoint'],
        series: [{ name: 'V', values: [vl, vr] }],
        format: { format: 'number', precision: 3 },
      },
      steps: [
        `Left midpoint = ${fmt(vs)} × ${fmt(r2)} / (${fmt(r1)} + ${fmt(r2)}) = ${fmt(vl)} V`,
        `Right midpoint = ${fmt(vs)} × ${fmt(rx)} / (${fmt(r3)} + ${fmt(rx)}) = ${fmt(vr)} V`,
        `Output = ${fmt(vr)} − ${fmt(vl)} = ${fmt(vout)} V`,
        `Balance needs Rx = ${fmt(r2)} × ${fmt(r3)} / ${fmt(r1)} = ${fmt(rbal)} Ω`,
      ],
    };
  },
  content: {
    formula: ['V(left) = Vs × R2 ÷ (R1 + R2)', 'V(right) = Vs × Rx ÷ (R3 + Rx)', 'Vout = V(right) − V(left)', 'Balanced when R1 × Rx = R2 × R3'],
    body: [
      'A Wheatstone bridge is two voltage dividers side by side. The detector reads the difference between their midpoints. When the ratios match, the difference is zero and the bridge is balanced.',
      'Example: with a 10 V supply and R1, R2 and R3 all 1,000 Ω, the left midpoint sits at 5 V. If Rx is 1,100 Ω, the right midpoint is 10 × 1,100 ÷ 2,100 = 5.238 V, so the output is 0.238 V. Balance would need Rx = 1,000 Ω.',
      'Bridges turn tiny resistance changes into a measurable voltage, which is why they are used with strain gauges, thermistors and load cells. Measuring the output for a small change is often more precise than measuring the resistance directly.',
    ],
    faq: [
      { q: 'What does a balanced bridge mean?', a: 'The two midpoints are at the same voltage, so the detector reads zero. That happens when R1 × Rx = R2 × R3.' },
      { q: 'How do I find an unknown resistance?', a: 'Adjust a known resistor until the output reads zero, then use Rx = R2 × R3 ÷ R1. With R1 = 1,000, R2 = 2,000 and R3 = 500, Rx = 1,000 Ω.' },
      { q: 'What is the output with the default values?', a: 'Rx of 1,100 Ω against three 1,000 Ω resistors at 10 V gives 0.2381 V.' },
      { q: 'Can the output be negative?', a: 'Yes. A negative output means the right midpoint is lower than the left one, which happens when Rx is below its balance value.' },
      { q: 'Does the detector change the result?', a: 'A real detector draws a little current. This calculator assumes an ideal one with very high input resistance.' },
    ],
    sources: [
      { label: 'Wheatstone bridge (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Wheatstone_bridge' },
      { label: 'Voltage divider (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Voltage_divider' },
    ],
  },
  related: ['voltage-divider', 'ohms-law', 'resistor-series-parallel', 'op-amp-gain'],
  examples: [
    // left 5; right 10*1100/2100 = 5.238095; out 0.238095; balance 1000
    { values: { vs: 10, r1: 1000, r2: 1000, r3: 1000, rx: 1100 }, expect: { vout: 0.2380952, rbal: 1000, vl: 5, vr: 5.2380952 }, tolerance: 1e-5 },
    // balance = 2000*500/1000 = 1000; left 5*2/3, right 5*1000/1500, equal
    { values: { vs: 5, r1: 1000, r2: 2000, r3: 500, rx: 1000 }, expect: { vout: 0, rbal: 1000 }, tolerance: 1e-9 },
    // left 12*200/300 = 8; right 12*400/700 = 6.857143; out -1.142857; balance 200*300/100 = 600
    { values: { vs: 12, r1: 100, r2: 200, r3: 300, rx: 400 }, expect: { vout: -1.142857, rbal: 600, vl: 8, vr: 6.857143 }, tolerance: 1e-5 },
  ],
});
