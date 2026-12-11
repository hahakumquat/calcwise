import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

const R_UNITS: Record<string, number> = { ohm: 1, kohm: 1e3, Mohm: 1e6 };
const C_UNITS: Record<string, number> = { pF: 1e-12, nF: 1e-9, uF: 1e-6, mF: 1e-3 };

export default defineCalculator({
  slug: 'capacitor-charge-time',
  title: 'Capacitor Charge Time Calculator',
  category: 'construction',
  description: 'Find how long a capacitor takes to charge through a resistor to a target voltage, with the time constant and percent charged.',
  keywords: ['capacitor charge time calculator', 'time to charge capacitor', 'rc charge time to voltage', 'how long to charge a capacitor', 'rc delay calculator'],
  updated: '2026-12-10',
  inputs: [
    { id: 'r', label: 'Resistance', type: 'number', default: 10, min: 0, step: 0.1, info: 'The series resistor the capacitor charges through. Pick its unit in the next field.' },
    { id: 'rUnit', label: 'Resistance unit', type: 'select', default: 'kohm', segmented: true, options: [{ value: 'ohm', label: 'ohm' }, { value: 'kohm', label: 'kohm' }, { value: 'Mohm', label: 'Mohm' }], info: 'ohm, kilohm (1,000 ohm) or megohm (1,000,000 ohm).' },
    { id: 'c', label: 'Capacitance', type: 'number', default: 100, min: 0, step: 0.1, info: 'The capacitor value. Pick its unit in the next field.' },
    { id: 'cUnit', label: 'Capacitance unit', type: 'select', default: 'uF', segmented: true, options: [{ value: 'pF', label: 'pF' }, { value: 'nF', label: 'nF' }, { value: 'uF', label: 'uF' }, { value: 'mF', label: 'mF' }], info: 'pF = 1e-12 F, nF = 1e-9 F, uF (microfarad) = 1e-6 F, mF = 1e-3 F.' },
    { id: 'vs', label: 'Supply voltage', type: 'number', suffix: 'V', default: 12, min: 0, step: 0.1, info: 'The step voltage applied to the resistor and capacitor in series. The capacitor starts at 0 V.' },
    { id: 'vt', label: 'Target capacitor voltage', type: 'number', suffix: 'V', default: 6, min: 0, step: 0.1, info: 'The voltage you want the capacitor to reach. It must be below the supply voltage.' },
  ],
  outputs: [
    { id: 'tSec', label: 'Time to reach target', format: 'number', precision: 5, suffix: ' s', primary: true, info: 't = -R × C × ln(1 - Vtarget / Vsupply).' },
    { id: 'tMs', label: 'Time in milliseconds', format: 'number', precision: 4, suffix: ' ms', info: 'The same time, times 1000.' },
    { id: 'tau', label: 'Time constant R × C', format: 'number', precision: 5, suffix: ' s', info: 'After one time constant the capacitor is at 63.2% of the supply.' },
    { id: 'taus', label: 'Time in time constants', format: 'number', precision: 4, info: 'The time divided by R × C.' },
    { id: 'pct', label: 'Target as share of supply', format: 'percent', precision: 2, info: 'Target voltage divided by supply voltage.' },
  ],
  compute: (v) => {
    const r = num(v.r), c = num(v.c), vs = num(v.vs), vt = num(v.vt);
    if (r === null || c === null || vs === null || vt === null) return { tSec: null };
    if (r <= 0 || c <= 0) return { tSec: null, error: 'The resistor and the capacitor must both be above 0.' };
    if (vs <= 0) return { tSec: null, error: 'The supply voltage must be above 0.' };
    if (vt < 0) return { tSec: null, error: 'The target voltage cannot be negative.' };
    if (vt >= vs) return { tSec: null, error: 'The capacitor only approaches the supply voltage and never reaches it. Pick a target below the supply.' };
    const R = r * (R_UNITS[String(v.rUnit)] ?? 1e3);
    const C = c * (C_UNITS[String(v.cUnit)] ?? 1e-6);
    const tau = R * C;
    const frac = vt / vs;
    const taus = -Math.log(1 - frac);
    const tSec = taus * tau;
    const tMs = tSec * 1000;
    const pts = 24;
    const maxTaus = Math.max(5, taus * 1.2);
    const xs: number[] = [];
    const ys: number[] = [];
    for (let i = 0; i <= pts; i++) {
      const x = (maxTaus * tau * i) / pts;
      xs.push(x);
      ys.push(vs * (1 - Math.exp(-x / tau)));
    }
    return {
      tSec, tMs, tau, taus, pct: frac,
      tone: 'good',
      badge: `${fmt(tSec, 4)} s to ${fmt(vt, 3)} V`,
      note: 'Ideal series RC circuit with a step supply and an uncharged capacitor. Real capacitors have tolerance and leakage, so expect several percent of error.',
      chart: {
        type: 'line',
        title: 'Capacitor voltage while charging (V)',
        x: xs, xLabel: 'Time (s)', yLabel: 'Volts',
        series: [{ name: 'Capacitor voltage', values: ys }],
        format: { format: 'number', precision: 2 },
      },
      steps: [
        `R = ${fmt(R)} Ω, C = ${fmt(C)} F, so R × C = ${fmt(tau, 5)} s`,
        `Target share = ${fmt(vt, 4)} / ${fmt(vs, 4)} = ${fmt(frac, 5)}`,
        `Time = -R × C × ln(1 - ${fmt(frac, 5)}) = ${fmt(taus, 5)} × ${fmt(tau, 5)} s = ${fmt(tSec, 5)} s`,
      ],
    };
  },
  content: {
    formula: ['t = -R × C × ln(1 - Vtarget / Vsupply)', 'Vcap(t) = Vsupply × (1 - e^(-t / RC))'],
    body: [
      'A capacitor charging through a resistor does not charge at a steady rate. It charges fast at first and slows as its voltage approaches the supply. The voltage follows Vcap = Vsupply × (1 - e^(-t / RC)), where R × C is the time constant.',
      'This calculator runs that equation backwards. Give it the resistor, capacitor, supply and the voltage you need, and it returns how long the capacitor takes to get there. That is the delay in a simple RC timer, a power-on reset or a slow ramp.',
      'Example: with 10 kΩ and 100 µF, R × C is 1 second. Charging to half of a 12 V supply (6 V) takes ln 2 × 1 s = 0.6931 s. Reaching 63.2% takes one time constant, and 99.3% takes five. The capacitor never quite reaches the supply, so a target at or above the supply voltage has no answer.',
    ],
    faq: [
      { q: 'How do you calculate how long a capacitor takes to charge to a voltage?', a: 'Use t = -R × C × ln(1 - Vtarget / Vsupply). The calculator does this and also shows the time constant R × C.' },
      { q: 'What is the result with the default values?', a: '10 kΩ and 100 µF give R × C = 1 s. Charging to 6 V on a 12 V supply is half the supply, so t = ln 2 = 0.6931 s.' },
      { q: 'What voltage is the capacitor at after one time constant?', a: 'About 63.2% of the supply. With 12 V and R × C = 1 s, that is 12 × (1 − e^−1) ≈ 7.59 V after 1 s.' },
      { q: 'Why can I not enter a target equal to the supply voltage?', a: 'The capacitor voltage approaches the supply along a curve and never reaches it, so the time would be infinite. Five time constants gets to 99.3% and is usually called fully charged.' },
      { q: 'Does this work for discharging?', a: 'Not directly. For discharge from the supply voltage, the time to fall to a level Vtarget is -R × C × ln(Vtarget / Vsupply). The RC time constant calculator also shows the discharge voltage at a given time.' },
      { q: 'Why is my real circuit slower or faster?', a: 'Capacitor tolerance can be ±20%, electrolytic parts leak, and any load across the capacitor changes the effective charging path. Treat the result as an ideal value.' },
    ],
    sources: [
      { label: 'RC circuit (Wikipedia)', url: 'https://en.wikipedia.org/wiki/RC_circuit' },
      { label: 'Time constant (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Time_constant' },
    ],
  },
  related: ['capacitor-discharge-time', 'rc-time-constant', 'rc-filter-cutoff', 'capacitor-energy', '555-timer-monostable', 'rl-current-rise-time'],
  examples: [
    // tau 1 s, half supply: t = ln2
    { values: { r: 10, rUnit: 'kohm', c: 100, cUnit: 'uF', vs: 12, vt: 6 }, expect: { tSec: 0.693147, tau: 1, taus: 0.693147, pct: 0.5 }, tolerance: 1e-5 },
    // tau 1k*1u = 0.001 s, 4.5/5 = 0.9 -> ln10 = 2.302585 -> 0.002302585 s
    { values: { r: 1, rUnit: 'kohm', c: 1, cUnit: 'uF', vs: 5, vt: 4.5 }, expect: { tSec: 0.002302585, tMs: 2.302585, taus: 2.302585 }, tolerance: 1e-5 },
    // tau 47k*10u = 0.47 s, 90% -> 0.47*2.302585 = 1.082215
    { values: { r: 47, rUnit: 'kohm', c: 10, cUnit: 'uF', vs: 9, vt: 8.1 }, expect: { tSec: 1.082215, tau: 0.47 }, tolerance: 1e-5 },
  ],
});
