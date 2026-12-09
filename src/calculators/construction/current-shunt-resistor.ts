import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'current-shunt-resistor',
  title: 'Current Shunt Resistor Calculator',
  category: 'construction',
  description: 'Find the shunt resistor value and power rating to measure a maximum current with a chosen full-scale sense voltage.',
  keywords: ['shunt resistor calculator', 'current sense resistor', 'shunt resistance value', 'shunt power dissipation', 'ammeter shunt calculator'],
  updated: '2026-12-09',
  inputs: [
    { id: 'i', label: 'Maximum current', type: 'number', default: 10, min: 0, step: 0.1, suffix: 'A', info: 'The largest current you want to measure.' },
    { id: 'v', label: 'Full-scale sense voltage', type: 'number', default: 75, min: 0, step: 1, suffix: 'mV', info: 'The voltage across the shunt at maximum current. Common values are 50, 75 and 100 mV.' },
  ],
  outputs: [
    { id: 'r', label: 'Shunt resistance', format: 'number', precision: 2, suffix: ' mΩ', primary: true, info: 'Resistance equals the sense voltage divided by the maximum current (R = V / I).' },
    { id: 'p', label: 'Power in the shunt', format: 'number', precision: 3, suffix: ' W', info: 'P = I × V at full scale. Choose a resistor rated at least twice this.' },
  ],
  compute: (x) => {
    const i = num(x.i), mv = num(x.v);
    if (i === null || mv === null) return { r: null };
    if (i <= 0) return { r: null, error: 'Maximum current must be above 0 A.' };
    if (mv <= 0) return { r: null, error: 'Sense voltage must be above 0 mV.' };
    const volts = mv / 1000;
    const r = (volts / i) * 1000;
    const p = i * volts;
    return {
      r, p,
      note: 'Use a four-terminal (Kelvin) shunt for accuracy at low resistance, and remember the shunt drops the sense voltage from your circuit.',
      chart: {
        type: 'bar',
        title: 'Shunt power at different currents (W)',
        categories: ['Half current', 'Full scale', '120% of full scale'],
        series: [{ name: 'W', values: [p / 4, p, p * 1.44] }],
        format: { format: 'number', precision: 3 },
      },
      steps: [
        `R = ${fmt(volts)} V / ${fmt(i)} A = ${fmt(r)} mΩ`,
        `P = ${fmt(i)} A × ${fmt(volts)} V = ${fmt(p)} W`,
      ],
    };
  },
  content: {
    formula: ['R = V / I', 'P = I × V = I² × R'],
    body: [
      'A current shunt is a very low-value resistor placed in the path of the current. By Ohm\'s law, the current produces a small voltage across it, which a meter or amplifier reads and converts back to amps.',
      'You choose the full-scale sense voltage first. Lower voltages waste less power but give a smaller signal that is harder to measure accurately. Higher voltages give a stronger signal but heat the shunt and drop more voltage from the circuit.',
      'The power in the shunt is the current times the sense voltage. Because power rises with the square of the current, a brief overload heats the shunt much more than its normal load, so pick a power rating with generous margin.',
    ],
    faq: [
      { q: 'What shunt do I need for 10 A at 75 mV?', a: 'R = 0.075 / 10 = 0.0075 Ω, or 7.5 mΩ. At full scale it dissipates 10 × 0.075 = 0.75 W.' },
      { q: 'Why do shunts drop a standard 50, 75 or 100 mV?', a: 'These are common full-scale ratings for panel meters and amplifiers, so shunts and meters from different makers fit together.' },
      { q: 'What power rating should the shunt have?', a: 'At least twice the full-scale power, since resistance drifts with heat and overloads happen.' },
      { q: 'Does the shunt affect my circuit?', a: 'Yes, it drops the sense voltage in series with the load. Keep it small compared with the supply voltage.' },
      { q: 'Should I put the shunt on the high or low side?', a: 'Low-side is simpler but lifts the load ground slightly. High-side avoids that and needs an amplifier that tolerates the supply voltage.' },
    ],
    sources: [
      { label: 'Shunt (electrical) (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Shunt_(electrical)' },
      { label: 'Ohm\'s law (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Ohm%27s_law' },
    ],
  },
  related: ['ohms-law', 'wire-voltage-drop', 'voltage-divider', 'op-amp-gain'],
  examples: [
    // R = 0.075/10 = 0.0075 ohm = 7.5 mohm; P = 10*0.075 = 0.75 W
    { values: { i: 10, v: 75 }, expect: { r: 7.5, p: 0.75 }, tolerance: 1e-6 },
    // R = 0.1/5 = 0.02 ohm = 20 mohm; P = 5*0.1 = 0.5 W
    { values: { i: 5, v: 100 }, expect: { r: 20, p: 0.5 }, tolerance: 1e-6 },
    // R = 0.05/20 = 0.0025 ohm = 2.5 mohm; P = 20*0.05 = 1 W
    { values: { i: 20, v: 50 }, expect: { r: 2.5, p: 1 }, tolerance: 1e-6 },
  ],
});
