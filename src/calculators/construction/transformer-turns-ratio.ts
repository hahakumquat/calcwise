import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'transformer-turns-ratio',
  title: 'Transformer Turns Ratio Calculator',
  category: 'construction',
  description: 'Find the secondary voltage, turns ratio, primary current and apparent power of an ideal transformer from its winding turns.',
  keywords: ['transformer turns ratio calculator', 'transformer voltage calculator', 'secondary voltage calculator', 'transformer primary current', 'step down transformer calculator'],
  updated: '2026-12-09',
  inputs: [
    { id: 'vp', label: 'Primary voltage', type: 'number', default: 230, min: 0, step: 1, suffix: 'V', info: 'The AC voltage applied to the primary winding.' },
    { id: 'np', label: 'Primary turns', type: 'number', default: 1000, min: 0, step: 1, info: 'Number of turns on the primary winding.' },
    { id: 'ns', label: 'Secondary turns', type: 'number', default: 52, min: 0, step: 1, info: 'Number of turns on the secondary winding.' },
    { id: 'is', label: 'Secondary (load) current', type: 'number', default: 2, min: 0, step: 0.1, suffix: 'A', info: 'The current your load draws from the secondary.' },
  ],
  outputs: [
    { id: 'vs', label: 'Secondary voltage', format: 'number', precision: 2, suffix: ' V', primary: true, info: 'Vs = Vp × Ns / Np.' },
    { id: 'ratio', label: 'Turns ratio (Np : Ns)', format: 'number', precision: 3, suffix: ' : 1', info: 'Primary turns divided by secondary turns. Above 1 is step-down.' },
    { id: 'ip', label: 'Primary current', format: 'number', precision: 4, suffix: ' A', info: 'Ip = Is × Ns / Np for an ideal transformer.' },
    { id: 'va', label: 'Apparent power', format: 'number', precision: 2, suffix: ' VA', info: 'Vs × Is. The same on both sides of an ideal transformer.' },
  ],
  compute: (v) => {
    const vp = num(v.vp), np = num(v.np), ns = num(v.ns), is = num(v.is);
    if (vp === null || np === null || ns === null || is === null) return { vs: null };
    if (np <= 0 || ns <= 0) return { vs: null, error: 'Both turn counts must be above 0.' };
    if (vp < 0 || is < 0) return { vs: null, error: 'Voltage and current cannot be negative.' };
    const vs = (vp * ns) / np;
    const ratio = np / ns;
    const ip = (is * ns) / np;
    const va = vs * is;
    return {
      vs, ratio, ip, va,
      note: ratio > 1 ? 'This is a step-down transformer: lower voltage, higher current on the secondary.' : ratio < 1 ? 'This is a step-up transformer: higher voltage, lower current on the secondary.' : 'A 1:1 transformer isolates the circuits without changing voltage.',
      chart: {
        type: 'bar',
        title: 'Voltage on each winding (V)',
        categories: ['Primary', 'Secondary'],
        series: [{ name: 'Volts', values: [vp, vs] }],
        format: { format: 'number' },
      },
      steps: [
        `Turns ratio = ${fmt(np)} / ${fmt(ns)} = ${fmt(ratio, 4)}`,
        `Vs = ${fmt(vp)} × ${fmt(ns)} / ${fmt(np)} = ${fmt(vs, 3)} V`,
        `Ip = ${fmt(is)} × ${fmt(ns)} / ${fmt(np)} = ${fmt(ip, 5)} A`,
        `Apparent power = ${fmt(vs, 3)} × ${fmt(is)} = ${fmt(va, 3)} VA`,
      ],
    };
  },
  content: {
    formula: ['Vs / Vp = Ns / Np', 'Ip / Is = Ns / Np', 'S = Vs × Is = Vp × Ip (ideal)'],
    body: [
      'In an ideal transformer, the voltage on each winding is proportional to its number of turns. Double the secondary turns and you double the voltage.',
      'Power is conserved, so current moves the other way. A step-down transformer gives a lower voltage and a higher current on the secondary, and the primary draws less current than the load.',
      'This calculator assumes an ideal transformer with no losses. Real ones lose a few percent to winding resistance and the core, so the real primary current is a little higher and the secondary voltage sags under load.',
      'Use it to check a transformer rating, plan a rewind, or see how much current the primary side will carry.',
    ],
    faq: [
      { q: 'What is the secondary voltage with 230 V on 1000 turns and 52 secondary turns?', a: '230 × 52 / 1000 = 11.96 V.' },
      { q: 'What is the turns ratio in that case?', a: '1000 / 52 = 19.23 : 1, so it is a step-down transformer.' },
      { q: 'What primary current does a 2 A load draw?', a: '2 × 52 / 1000 = 0.104 A on the primary, for an ideal transformer.' },
      { q: 'How much power does it deliver?', a: '11.96 V × 2 A = 23.92 VA.' },
      { q: 'Does this work for DC?', a: 'No. A transformer only works on changing current such as AC, because it relies on a changing magnetic field.' },
    ],
    sources: [
      { label: 'Transformer (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Transformer' },
      { label: 'Ideal transformer equation (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Transformer#Ideal_transformer_equation' },
    ],
  },
  related: ['ohms-law', 'three-phase-power', 'voltage-divider', 'wire-voltage-drop'],
  examples: [
    // Vs=230*52/1000=11.96; ratio=19.230769; Ip=0.104; S=23.92
    { values: { vp: 230, np: 1000, ns: 52, is: 2 }, expect: { vs: 11.96, ratio: 19.230769, ip: 0.104, va: 23.92 }, tolerance: 1e-4 },
    // Vs=120*100/500=24; ratio=5; Ip=5*0.2=1; S=120
    { values: { vp: 120, np: 500, ns: 100, is: 5 }, expect: { vs: 24, ratio: 5, ip: 1, va: 120 }, tolerance: 1e-4 },
    // Vs=12*400/100=48; ratio=0.25; Ip=0.5*4=2; S=24
    { values: { vp: 12, np: 100, ns: 400, is: 0.5 }, expect: { vs: 48, ratio: 0.25, ip: 2, va: 24 }, tolerance: 1e-4 },
  ],
});
