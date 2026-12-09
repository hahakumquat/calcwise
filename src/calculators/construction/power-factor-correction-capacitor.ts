import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

const tanAcos = (pf: number) => Math.tan(Math.acos(pf));

export default defineCalculator({
  slug: 'power-factor-correction-capacitor',
  title: 'Power Factor Correction Capacitor Calculator',
  category: 'construction',
  description: 'Find the reactive power (kVAR) and capacitance needed to raise a load from one power factor to a target, plus the apparent power and current saved.',
  keywords: ['power factor correction calculator', 'power factor capacitor size', 'kvar needed calculator', 'improve power factor', 'capacitor bank sizing'],
  updated: '2026-12-09',
  inputs: [
    { id: 'p', label: 'Real power', type: 'number', default: 100, min: 0, step: 1, suffix: 'kW', info: 'The real (active) power the load draws.' },
    { id: 'pf1', label: 'Present power factor', type: 'number', default: 0.8, min: 0.01, max: 1, step: 0.01, info: 'Between 0 and 1, from your meter or bill.' },
    { id: 'pf2', label: 'Target power factor', type: 'number', default: 0.95, min: 0.01, max: 1, step: 0.01, info: 'The power factor you want after correction.' },
    { id: 'v', label: 'Voltage across the capacitor', type: 'number', default: 400, min: 1, step: 1, suffix: 'V', info: 'RMS voltage across the capacitor.' },
    { id: 'f', label: 'Frequency', type: 'number', default: 50, min: 1, step: 1, suffix: 'Hz', info: '50 Hz or 60 Hz in most places.' },
  ],
  outputs: [
    { id: 'q', label: 'Reactive power needed', format: 'number', precision: 2, suffix: ' kVAR', primary: true, info: 'Q = P × (tan φ1 − tan φ2).' },
    { id: 'c', label: 'Capacitance', format: 'number', precision: 1, suffix: ' µF', info: 'C = Q / (2π f V²), treating the capacitance as one element across the stated voltage.' },
    { id: 's1', label: 'Apparent power before', format: 'number', precision: 2, suffix: ' kVA', info: 'S = P / PF, the total load on the supply before correction.' },
    { id: 's2', label: 'Apparent power after', format: 'number', precision: 2, suffix: ' kVA', info: 'S = P / target PF.' },
  ],
  compute: (x) => {
    const p = num(x.p), pf1 = num(x.pf1), pf2 = num(x.pf2), v = num(x.v), f = num(x.f);
    if (p === null || pf1 === null || pf2 === null || v === null || f === null) return { q: null };
    if (p <= 0 || v <= 0 || f <= 0) return { q: null, error: 'Power, voltage and frequency must be above 0.' };
    if (pf1 <= 0 || pf1 > 1 || pf2 <= 0 || pf2 > 1) return { q: null, error: 'Power factors must be above 0 and at most 1.' };
    if (pf2 <= pf1) return { q: null, error: 'The target power factor must be higher than the present one.' };
    const q = p * (tanAcos(pf1) - tanAcos(pf2));
    const c = (q * 1000) / (2 * Math.PI * f * v * v) * 1e6;
    const s1 = p / pf1, s2 = p / pf2;
    const targets = [pf1, (pf1 + pf2) / 2, pf2, 1].filter((t, i, a) => t >= pf1 && a.indexOf(t) === i);
    return {
      q, c, s1, s2,
      chart: {
        type: 'bar',
        title: 'Capacitor kVAR needed by target power factor',
        categories: targets.map((t) => t.toFixed(2)),
        series: [{ name: 'kVAR', values: targets.map((t) => p * (tanAcos(pf1) - tanAcos(t))) }],
        format: { format: 'number' },
      },
      steps: [
        `tan φ1 = ${fmt(tanAcos(pf1), 4)}, tan φ2 = ${fmt(tanAcos(pf2), 4)}`,
        `Q = ${fmt(p)} × (${fmt(tanAcos(pf1), 4)} − ${fmt(tanAcos(pf2), 4)}) = ${fmt(q, 4)} kVAR`,
        `C = ${fmt(q * 1000, 2)} / (2π × ${fmt(f)} × ${fmt(v)}²) = ${fmt(c, 2)} µF`,
      ],
    };
  },
  content: {
    formula: ['Q = P × (tan φ1 − tan φ2), φ = arccos(PF)', 'C = Q / (2π × f × V²)', 'S = P / PF'],
    body: [
      'A load with a low power factor draws more current than its real power needs. The extra current is reactive, and a capacitor supplies reactive power locally so the supply carries less of it.',
      'The reactive power to add is the real power times the change in tan φ, where φ is the angle whose cosine is the power factor. The capacitance then follows from the capacitor reactance at your frequency and voltage.',
      'The capacitance formula treats the correction as one capacitance across the stated voltage. For a three-phase bank, use the kVAR figure and ask the capacitor supplier for the rating per phase and connection.',
      'Correcting to exactly 1.00 is rarely worth it. Many banks stop near 0.95 to avoid overcorrecting, which can cause a leading power factor when the load drops.',
    ],
    faq: [
      { q: 'How many kVAR to raise 100 kW from 0.8 to 0.95?', a: 'tan(acos 0.8) = 0.75 and tan(acos 0.95) = 0.3287, so Q = 100 × 0.4213 = 42.13 kVAR.' },
      { q: 'What capacitance is that at 400 V, 50 Hz?', a: '42,131.6 / (2π × 50 × 400²) = 838.2 µF, as a single capacitance across 400 V.' },
      { q: 'Why does apparent power fall?', a: 'Real power stays the same while the power factor rises, so S = P / PF drops, and so does the current drawn.' },
      { q: 'Is this safe to wire myself?', a: 'No. Capacitor banks store charge and need discharge resistors, protection and a qualified electrician.' },
    ],
    sources: [
      { label: 'Power factor (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Power_factor' },
    ],
  },
  related: ['three-phase-power', 'inductor-capacitor-reactance', 'rlc-series-impedance', 'capacitor-energy'],
  examples: [
    // tan(acos .8)=.75, tan(acos .95)=.328684; Q=42.131589 kVAR; C=838.18 uF; S1=125; S2=105.263158
    { values: { p: 100, pf1: 0.8, pf2: 0.95, v: 400, f: 50 }, expect: { q: 42.131589, c: 838.181341, s1: 125, s2: 105.263158 }, tolerance: 1e-4 },
    // 10 kW 0.7 -> 1.0, 230 V 50 Hz: Q=10.202041; C=613.877 uF; S1=14.285714; S2=10
    { values: { p: 10, pf1: 0.7, pf2: 1, v: 230, f: 50 }, expect: { q: 10.202041, c: 613.877199, s1: 14.285714, s2: 10 }, tolerance: 1e-4 },
    // 50 kW 0.85 -> 0.95, 480 V 60 Hz: Q=14.553012; C=167.548 uF; S1=58.823529; S2=52.631579
    { values: { p: 50, pf1: 0.85, pf2: 0.95, v: 480, f: 60 }, expect: { q: 14.553012, c: 167.548014, s1: 58.823529, s2: 52.631579 }, tolerance: 1e-4 },
  ],
});
