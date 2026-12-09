import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'inductor-energy',
  title: 'Inductor Energy Calculator',
  category: 'construction',
  description: 'Find the energy stored in an inductor, its flux linkage and the time to ramp up to a given current from inductance, current and supply voltage. Uses E = ½LI².',
  keywords: ['inductor energy calculator', 'energy stored in an inductor', '1/2 li squared', 'inductor current ramp time', 'flux linkage calculator'],
  updated: '2026-12-09',
  inputs: [
    { id: 'l', label: 'Inductance', type: 'number', default: 10, min: 0, step: 0.1, suffix: 'mH', info: 'The inductor value in millihenries. 1 mH = 1000 µH.' },
    { id: 'i', label: 'Current', type: 'number', default: 2, min: 0, step: 0.1, suffix: 'A', info: 'The current flowing through the inductor.' },
    { id: 'v', label: 'Supply voltage', type: 'number', default: 12, min: 0, step: 0.5, suffix: 'V', info: 'A constant voltage applied across an ideal inductor, used for the ramp time.' },
  ],
  outputs: [
    { id: 'e', label: 'Stored energy', format: 'number', precision: 3, suffix: ' mJ', primary: true, info: 'E = ½ × L × I², shown in millijoules.' },
    { id: 'flux', label: 'Flux linkage', format: 'number', precision: 3, suffix: ' mWb', info: 'λ = L × I, in milliweber-turns.' },
    { id: 't', label: 'Time to reach this current', format: 'number', precision: 3, suffix: ' ms', info: 't = L × I / V for an ideal inductor starting at 0 A.' },
  ],
  compute: (x) => {
    const lmh = num(x.l), i = num(x.i), v = num(x.v);
    if (lmh === null || i === null || v === null) return { e: null };
    if (lmh <= 0) return { e: null, error: 'Enter an inductance above 0.' };
    if (i < 0 || v < 0) return { e: null, error: 'Current and voltage cannot be negative.' };
    const l = lmh / 1000;
    const e = 0.5 * l * i * i * 1000;
    const flux = l * i * 1000;
    const t = v > 0 ? (l * i / v) * 1000 : null;
    const points = [0, 0.25, 0.5, 0.75, 1, 1.25, 1.5];
    return {
      e, flux, t,
      note: v > 0 ? undefined : 'With 0 V applied the current never ramps up, so there is no ramp time.',
      chart: {
        type: 'line',
        title: 'Stored energy vs current (mJ)',
        x: points.map((p) => p * i), xLabel: 'Current (A)', yLabel: 'Energy (mJ)',
        series: [{ name: 'Energy', values: points.map((p) => 0.5 * l * (p * i) ** 2 * 1000) }],
        format: { format: 'number' },
      },
      steps: [
        `E = ½ × ${fmt(l, 6)} H × (${fmt(i)} A)² = ${fmt(e, 4)} mJ`,
        `λ = ${fmt(l, 6)} × ${fmt(i)} = ${fmt(flux, 4)} mWb`,
        v > 0 ? `t = ${fmt(l, 6)} × ${fmt(i)} / ${fmt(v)} = ${fmt(t as number, 4)} ms` : 'No ramp time at 0 V.',
      ],
    };
  },
  content: {
    formula: ['E = ½ × L × I²', 'λ = L × I', 't = L × I / V'],
    body: [
      'An inductor stores energy in its magnetic field. The energy depends on the inductance and on the square of the current, so doubling the current stores four times as much.',
      'Flux linkage is the inductance times the current. It is the quantity that must stay below the core saturation limit, which is why power inductors list a maximum current.',
      'The ramp time assumes an ideal inductor with a constant voltage across it and no resistance: v = L × di/dt, so the current rises in a straight line. Real circuits have resistance, so the ramp gradually flattens.',
      'In a switching converter this stored energy is passed to the output on every cycle, so it sets how much power an inductor can move per switch.',
    ],
    faq: [
      { q: 'How much energy does a 10 mH inductor store at 2 A?', a: '½ × 0.01 H × 2² = 0.02 J, which is 20 mJ.' },
      { q: 'How long does 12 V take to ramp 10 mH to 2 A?', a: '0.01 × 2 / 12 = 1.667 ms, ignoring resistance.' },
      { q: 'What happens if I double the current?', a: 'The stored energy rises fourfold because current is squared.' },
      { q: 'Where does the energy go when the current stops?', a: 'It is returned to the circuit, often as a voltage spike. That is why relay coils need a flyback diode.' },
    ],
    sources: [
      { label: 'Inductor (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Inductor' },
    ],
  },
  related: ['inductor-capacitor-reactance', 'capacitor-energy', 'buck-converter-duty-cycle', 'boost-converter-duty-cycle'],
  examples: [
    // E=0.5*0.01*4=0.02 J=20 mJ; flux=0.02 Wb=20 mWb; t=0.01*2/12=1.666667 ms
    { values: { l: 10, i: 2, v: 12 }, expect: { e: 20, flux: 20, t: 1.666667 }, tolerance: 1e-4 },
    // L=100 uH: E=0.5*1e-4*25=1.25 mJ; flux=0.5 mWb; t=1e-4*5/5=0.1 ms
    { values: { l: 0.1, i: 5, v: 5 }, expect: { e: 1.25, flux: 0.5, t: 0.1 }, tolerance: 1e-4 },
    // L=2.2 mH: E=0.5*0.0022*0.25=0.275 mJ; flux=1.1 mWb; t=0.0022*0.5/24=0.0458333 ms
    { values: { l: 2.2, i: 0.5, v: 24 }, expect: { e: 0.275, flux: 1.1, t: 0.045833 }, tolerance: 1e-4 },
  ],
});
