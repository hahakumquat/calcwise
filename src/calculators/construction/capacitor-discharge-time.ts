import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

const C_UNITS: Record<string, number> = { pF: 1e-12, nF: 1e-9, uF: 1e-6, mF: 1e-3 };

export default defineCalculator({
  slug: 'capacitor-discharge-time',
  title: 'Capacitor Discharge Time Calculator',
  category: 'construction',
  description: 'Find how long a capacitor takes to discharge through a resistor from a starting voltage down to a target voltage, with the time constant R x C.',
  keywords: ['capacitor discharge time calculator', 'rc discharge time', 'time for capacitor to discharge to voltage', 'capacitor bleed down time', 'rc discharge calculator'],
  updated: '2026-12-10',
  inputs: [
    { id: 'c', label: 'Capacitance', type: 'number', default: 1000, min: 0, step: 0.1, info: 'The capacitor value. Pick its unit in the next field.' },
    { id: 'cUnit', label: 'Capacitance unit', type: 'select', default: 'uF', segmented: true, options: [{ value: 'pF', label: 'pF' }, { value: 'nF', label: 'nF' }, { value: 'uF', label: 'uF' }, { value: 'mF', label: 'mF' }], info: 'uF = 1e-6 F, mF = 1e-3 F.' },
    { id: 'r', label: 'Discharge resistance', type: 'number', suffix: 'Ω', default: 10000, min: 0, step: 1, info: 'The resistance the capacitor discharges through, in ohms.' },
    { id: 'v0', label: 'Starting voltage', type: 'number', suffix: 'V', default: 12, min: 0, step: 0.1, info: 'The voltage across the capacitor at the start.' },
    { id: 'vt', label: 'Target voltage', type: 'number', suffix: 'V', default: 1.2, min: 0, step: 0.1, info: 'The voltage you want it to fall to. It must be above 0 and below the starting voltage.' },
  ],
  outputs: [
    { id: 'tSec', label: 'Time to reach target', format: 'number', precision: 5, suffix: ' s', primary: true, info: 't = R × C × ln(Vstart / Vtarget).' },
    { id: 'tau', label: 'Time constant R × C', format: 'number', precision: 5, suffix: ' s', info: 'After one time constant the voltage has fallen to 36.8% of its start.' },
    { id: 'taus', label: 'Time in time constants', format: 'number', precision: 4, info: 'The time divided by R × C.' },
    { id: 'pct', label: 'Charge remaining', format: 'number', precision: 4, suffix: ' %', info: 'Target voltage as a share of the starting voltage.' },
  ],
  compute: (v) => {
    const c = num(v.c), r = num(v.r), v0 = num(v.v0), vt = num(v.vt);
    if (c === null || r === null || v0 === null || vt === null) return { tSec: null };
    if (c <= 0) return { tSec: null, error: 'The capacitance must be above 0.' };
    if (r <= 0) return { tSec: null, error: 'The resistance must be above 0.' };
    if (v0 <= 0) return { tSec: null, error: 'The starting voltage must be above 0.' };
    if (vt <= 0) return { tSec: null, error: 'The voltage only approaches 0 and never reaches it. Pick a target above 0 V.' };
    if (vt >= v0) return { tSec: null, error: 'The target voltage must be below the starting voltage.' };
    const C = c * (C_UNITS[String(v.cUnit)] ?? 1e-6);
    const tau = r * C;
    const taus = Math.log(v0 / vt);
    const tSec = taus * tau;
    const pts = 24;
    const maxTaus = Math.max(5, taus * 1.2);
    const xs: number[] = [];
    const ys: number[] = [];
    for (let i = 0; i <= pts; i++) {
      const x = (maxTaus * tau * i) / pts;
      xs.push(x);
      ys.push(v0 * Math.exp(-x / tau));
    }
    return {
      tSec, tau, taus, pct: (vt / v0) * 100,
      tone: 'good',
      badge: `${fmt(tSec, 4)} s to ${fmt(vt, 3)} V`,
      note: 'Ideal capacitor discharging through a fixed resistor. Leakage current and a load that changes with voltage will make real discharge differ.',
      chart: {
        type: 'line',
        title: 'Capacitor voltage while discharging (V)',
        x: xs, xLabel: 'Time (s)', yLabel: 'V',
        series: [{ name: 'Voltage', values: ys }],
        format: { format: 'number', precision: 2 },
      },
      steps: [
        `C = ${fmt(C, 5)} F, R = ${fmt(r)} Ω, so R × C = ${fmt(tau, 5)} s`,
        `Voltage ratio = ${fmt(v0)} / ${fmt(vt)} = ${fmt(v0 / vt, 5)}; ln = ${fmt(taus, 5)}`,
        `Time = ${fmt(taus, 5)} × ${fmt(tau, 5)} s = ${fmt(tSec, 5)} s`,
      ],
    };
  },
  content: {
    formula: ['t = R × C × ln(Vstart / Vtarget)', 'V(t) = Vstart × e^(-t / (R × C))'],
    body: [
      'A charged capacitor discharging through a resistor loses voltage along an exponential curve. The voltage drops fast at first and then more slowly, and is set by the time constant R × C.',
      'This calculator answers the practical question: how long until the capacitor is down to a safe or useful voltage? It suits bleeder resistors on power supplies, timing circuits and checking when a big capacitor is safe to touch.',
      'Example: 1000 uF with 10 kΩ has R × C = 10 s. Falling from 12 V to 1.2 V is a factor of 10, so t = ln 10 × 10 s = 23.03 s. One time constant leaves 36.8%, and five leave under 1%. The voltage never reaches exactly 0 V, so a target of 0 has no answer.',
    ],
    faq: [
      { q: 'How do you calculate capacitor discharge time?', a: 'Use t = R × C × ln(Vstart / Vtarget). The calculator also shows the time constant R × C and the time in time constants.' },
      { q: 'What is the result with the default values?', a: '1000 uF and 10 kΩ give R × C = 10 s. Dropping from 12 V to 1.2 V is a ratio of 10, so t = 10 × ln 10 = 23.03 s.' },
      { q: 'Why can I not enter 0 V as the target?', a: 'The voltage decays toward 0 V but never reaches it, so the time would be infinite. Pick a small voltage such as 0.1 V instead.' },
      { q: 'How long until a capacitor is considered discharged?', a: 'A common rule of thumb is five time constants, which leaves under 1% of the starting voltage. For safety work, use a target voltage your standard specifies.' },
      { q: 'Does this cover charging?', a: 'No. For charging toward a supply voltage, use the capacitor charge time calculator.' },
    ],
    sources: [
      { label: 'RC circuit (Wikipedia)', url: 'https://en.wikipedia.org/wiki/RC_circuit' },
      { label: 'Time constant (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Time_constant' },
    ],
  },
  related: ['capacitor-charge-time', 'rc-time-constant', 'capacitor-energy', 'rc-filter-cutoff'],
  examples: [
    // tau 10 s, ratio 10 -> 23.025851 s
    { values: { c: 1000, cUnit: 'uF', r: 10000, v0: 12, vt: 1.2 }, expect: { tSec: 23.025851, tau: 10, taus: 2.302585, pct: 10 }, tolerance: 1e-5 },
    // tau 100nF*1k = 1e-4 s, ratio 2 -> ln2 e-4 = 6.931472e-5 s
    { values: { c: 100, cUnit: 'nF', r: 1000, v0: 10, vt: 5 }, expect: { tSec: 6.931472e-5, tau: 1e-4 }, tolerance: 1e-5 },
    // tau 1 mF*100 = 0.1 s, 5 V -> 1/e: t = 0.1 s
    { values: { c: 1, cUnit: 'mF', r: 100, v0: 5, vt: 1.839397 }, expect: { tSec: 0.1, taus: 1 }, tolerance: 1e-5 },
  ],
});
