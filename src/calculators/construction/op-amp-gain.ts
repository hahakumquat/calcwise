import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'op-amp-gain',
  title: 'Op-Amp Gain Calculator',
  category: 'construction',
  description: 'Find the voltage gain, dB gain and output voltage of an ideal inverting or non-inverting op-amp stage from two resistors, with a clipping check.',
  keywords: ['op amp gain calculator', 'inverting amplifier gain', 'non inverting amplifier gain', 'operational amplifier calculator', 'op amp output voltage'],
  updated: '2026-12-09',
  inputs: [
    { id: 'mode', label: 'Configuration', type: 'select', default: 'inv', segmented: true, options: [{ value: 'inv', label: 'Inverting' }, { value: 'non', label: 'Non-inverting' }], info: 'Inverting: signal goes through Rin to the minus input. Non-inverting: signal goes to the plus input and Rg sits from minus to ground.' },
    { id: 'rf', label: 'Feedback resistor (Rf)', type: 'number', default: 100, min: 0, step: 1, suffix: 'kΩ', info: 'Resistor from the output back to the minus input.' },
    { id: 'rin', label: 'Input / ground resistor (Rin or Rg)', type: 'number', default: 10, min: 0, step: 1, suffix: 'kΩ', info: 'Inverting: the input resistor. Non-inverting: the resistor from the minus input to ground.' },
    { id: 'vin', label: 'Input voltage', type: 'number', default: 0.5, step: 0.1, suffix: 'V', info: 'The signal voltage at the input.' },
    { id: 'vs', label: 'Supply rail (±)', type: 'number', default: 12, min: 0, step: 1, suffix: 'V', info: 'Positive and negative supply voltage. The real output cannot go beyond about this.' },
  ],
  outputs: [
    { id: 'gain', label: 'Voltage gain', format: 'number', precision: 4, primary: true, info: 'Inverting: −Rf / Rin. Non-inverting: 1 + Rf / Rg.' },
    { id: 'db', label: 'Gain in dB', format: 'number', precision: 2, suffix: ' dB', info: '20·log10 of the gain size. The sign of an inverting gain is a 180° phase flip, not a loss.' },
    { id: 'vout', label: 'Output voltage (ideal)', format: 'number', precision: 4, suffix: ' V', info: 'Gain × input voltage, before clipping at the supply rails.' },
    { id: 'vclip', label: 'Output after clipping', format: 'number', precision: 4, suffix: ' V', info: 'The ideal output limited to the supply rails (a simple model: real parts clip a little earlier).' },
  ],
  compute: (v) => {
    const rf = num(v.rf), rin = num(v.rin), vin = num(v.vin), vs = num(v.vs);
    if (rf === null || rin === null || vin === null || vs === null) return { gain: null };
    if (rin <= 0) return { gain: null, error: 'The input (or ground) resistor must be above 0.' };
    if (rf < 0 || vs < 0) return { gain: null, error: 'Resistor and supply values cannot be negative.' };
    const inv = String(v.mode) !== 'non';
    const gain = inv ? -rf / rin : 1 + rf / rin;
    const mag = Math.abs(gain);
    const db = mag > 0 ? 20 * Math.log10(mag) : null;
    const vout = gain * vin;
    const vclip = Math.max(-vs, Math.min(vs, vout));
    const clipped = Math.abs(vout) > vs;
    return {
      gain, db, vout, vclip,
      tone: clipped ? 'warn' : 'ok',
      badge: clipped ? 'Clipping' : inv ? 'Inverting' : 'Non-inverting',
      note: clipped
        ? `The ideal output of ${fmt(+vout.toFixed(4))} V is beyond the ±${fmt(vs)} V supply, so the real output clips near ${fmt(+vclip.toFixed(4))} V.`
        : `A gain of ${fmt(+gain.toFixed(4))} turns ${fmt(vin)} V into ${fmt(+vout.toFixed(4))} V, inside the ±${fmt(vs)} V rails.`,
      chart: {
        type: 'bar',
        title: 'Input vs output voltage',
        categories: ['Input', 'Output (ideal)', 'Output (clipped)'],
        series: [{ name: 'Volts', values: [vin, +vout.toFixed(4), +vclip.toFixed(4)] }],
        format: { format: 'number', precision: 2 },
      },
      steps: [
        inv ? `Gain = −Rf / Rin = −${fmt(rf)} / ${fmt(rin)} = ${fmt(+gain.toFixed(6))}` : `Gain = 1 + Rf / Rg = 1 + ${fmt(rf)} / ${fmt(rin)} = ${fmt(+gain.toFixed(6))}`,
        `Vout = ${fmt(+gain.toFixed(6))} × ${fmt(vin)} = ${fmt(+vout.toFixed(6))} V`,
      ],
    };
  },
  content: {
    formula: ['Inverting: gain = −Rf / Rin', 'Non-inverting: gain = 1 + Rf / Rg', 'dB = 20·log10(|gain|)'],
    body: [
      'An op-amp with negative feedback has a gain set only by two resistors, as long as the amplifier itself has much more gain than the circuit needs. An inverting stage flips the signal and gives −Rf / Rin. A non-inverting stage keeps the sign and gives 1 + Rf / Rg, so its gain can never go below 1.',
      'The output cannot exceed the supply rails. If the ideal output is larger than the supply, the real signal flattens at the rail, which is clipping. Pick a smaller Rf / Rin ratio or a bigger supply.',
      'This is the ideal model: it ignores input offset, bias current and the limited gain-bandwidth of real parts.',
    ],
    faq: [
      { q: 'What is the gain with Rf = 100 kΩ and Rin = 10 kΩ, inverting?', a: 'Gain = −100 / 10 = −10, which is 20 dB with the signal flipped. A 0.5 V input gives −5 V.' },
      { q: 'What is the non-inverting gain with Rf = 90 kΩ and Rg = 10 kΩ?', a: 'Gain = 1 + 90 / 10 = 10, or 20 dB. A 0.5 V input gives 5 V.' },
      { q: 'Why can a non-inverting amplifier not attenuate?', a: 'Because the gain is 1 + Rf / Rg, which is at least 1. Use an inverting stage with Rf smaller than Rin, or a voltage divider, to reduce a signal.' },
      { q: 'What does the minus sign mean?', a: 'The output is upside down compared with the input, a 180° phase shift. The size of the gain is still Rf / Rin.' },
      { q: 'What happens if the output is bigger than the supply?', a: 'It clips. Here the output is limited to the ±supply value as a simple estimate; real op-amps clip a little below the rails unless they are rail-to-rail.' },
    ],
    sources: [
      { label: 'Operational amplifier applications (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Operational_amplifier_applications' },
      { label: 'Operational amplifier (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Operational_amplifier' },
    ],
  },
  related: ['voltage-divider', 'ohms-law', 'rc-filter-cutoff', 'decibel-sum'],
  examples: [
    // inverting: -100/10 = -10; 20 dB; vout -5
    { values: { mode: 'inv', rf: 100, rin: 10, vin: 0.5, vs: 12 }, expect: { gain: -10, db: 20, vout: -5, vclip: -5 }, tolerance: 1e-9 },
    // non-inverting: 1+90/10 = 10; vout 5
    { values: { mode: 'non', rf: 90, rin: 10, vin: 0.5, vs: 12 }, expect: { gain: 10, db: 20, vout: 5, vclip: 5 }, tolerance: 1e-9 },
    // non-inverting 1+10/10 = 2; 6.0206 dB; 2 V in -> 4 V out, clipped? no. use vs 3 -> clip at 3
    { values: { mode: 'non', rf: 10, rin: 10, vin: 2, vs: 3 }, expect: { gain: 2, db: 6.0206, vout: 4, vclip: 3 }, tolerance: 1e-4 },
  ],
});
