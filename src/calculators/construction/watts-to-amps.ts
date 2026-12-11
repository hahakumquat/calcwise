import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const SQRT3 = Math.sqrt(3);

export default defineCalculator({
  slug: 'watts-to-amps',
  title: 'Watts to Amps Calculator (and Amps to Watts)',
  category: 'construction',
  description: 'Convert watts to amps or amps to watts for DC, single-phase AC and three-phase AC circuits, with power factor and a continuous-load breaker check.',
  metaDescription: 'Convert watts to amps or amps to watts for DC, single-phase and three-phase circuits using voltage and power factor. Free watts to amps calculator.',
  updated: '2026-12-11',
  keywords: ['watts to amps', 'amps to watts', 'watts to amps calculator', 'how many amps is 1800 watts', 'amps volts watts', 'watts to amps 120v', 'watts to amps 240v'],
  inputs: [
    {
      id: 'mode', label: 'I want to', type: 'select', segmented: true, default: 'w2a',
      options: [{ value: 'w2a', label: 'Watts to amps' }, { value: 'a2w', label: 'Amps to watts' }],
      info: 'Pick the direction of the conversion.',
    },
    {
      id: 'supply', label: 'Circuit type', type: 'select', default: 'ac1',
      options: [
        { value: 'dc', label: 'DC' },
        { value: 'ac1', label: 'AC 1-phase' },
        { value: 'ac3', label: 'AC 3-phase' },
      ],
      info: 'Household outlets are single-phase AC. Use three-phase for balanced industrial and some large-appliance supplies. Use DC for batteries and solar before the inverter.',
    },
    { id: 'watts', label: 'Power', type: 'number', suffix: 'W', default: 1800, min: 0, step: 50, showWhen: { input: 'mode', is: 'w2a' }, info: 'Real power in watts, from the appliance label.' },
    { id: 'ampsIn', label: 'Current', type: 'number', suffix: 'A', default: 15, min: 0, step: 0.5, showWhen: { input: 'mode', is: 'a2w' }, info: 'Current in amps. For three-phase, the current in each line.' },
    { id: 'volts', label: 'Voltage', type: 'number', suffix: 'V', default: 120, min: 0, step: 1, info: 'Supply voltage, such as 12, 120, 240. For three-phase, the line-to-line voltage.' },
    { id: 'pf', label: 'Power factor', type: 'number', default: 1, min: 0.01, max: 1, step: 0.01, showWhen: { input: 'supply', is: ['ac1', 'ac3'] }, info: 'Between 0 and 1. Heaters and incandescent lights are 1. Motors are often 0.8 to 0.9. Ignored for DC.' },
  ],
  outputs: [
    { id: 'amps', label: 'Current', suffix: 'A', primary: true, precision: 2, showWhen: { input: 'mode', is: 'w2a' }, info: 'Power ÷ (voltage × power factor), with a √3 factor for three-phase.' },
    { id: 'power', label: 'Power', suffix: 'W', primary: true, precision: 1, showWhen: { input: 'mode', is: 'a2w' }, info: 'Voltage × current × power factor, with a √3 factor for three-phase.' },
    { id: 'breaker', label: 'Minimum breaker for a continuous load', suffix: 'A', precision: 1, showWhen: { input: 'mode', is: 'w2a' }, info: 'Amps × 1.25. US electrical code treats loads running 3 hours or more as continuous, so the breaker must be rated at least 125% of the load. Round up to the next standard size.' },
    { id: 'kw', label: 'Power in kilowatts', suffix: 'kW', precision: 3, info: 'Watts divided by 1,000.' },
  ],
  compute: (v) => {
    const a2w = v.mode === 'a2w';
    const supply = String(v.supply);
    const V = num(v.volts);
    const x = num(a2w ? v.ampsIn : v.watts);
    const pfIn = num(v.pf);
    if (V === null || x === null) return { amps: null, power: null };
    if (V <= 0 || x < 0) return { amps: null, power: null, error: 'Voltage must be above 0 and power or current cannot be negative.' };
    const pf = supply === 'dc' ? 1 : (pfIn ?? 1);
    if (pf <= 0 || pf > 1) return { amps: null, power: null, error: 'Power factor must be above 0 and at most 1.' };
    const k = supply === 'ac3' ? SQRT3 : 1;
    const label = supply === 'dc' ? 'P = V × I' : supply === 'ac1' ? `P = V × I × ${pf}` : `P = √3 × V × I × ${pf}`;
    if (a2w) {
      const W = k * V * x * pf;
      return {
        power: W, kw: W / 1000,
        note: `${x} A at ${V} V is ${W.toFixed(1)} W (${label}).`,
        steps: [label, `P = ${k === 1 ? '' : '√3 × '}${V} × ${x}${supply === 'dc' ? '' : ` × ${pf}`} = ${W.toFixed(2)} W`],
      };
    }
    const I = x / (k * V * pf);
    const breaker = I * 1.25;
    return {
      amps: I, breaker, kw: x / 1000,
      tone: 'ok',
      badge: `${I.toFixed(1)} A`,
      note: 'The breaker figure is a guide for a continuous load under US rules. Have electrical work done to code by a qualified electrician.',
      chart: {
        type: 'bar',
        title: 'Load vs minimum continuous breaker (A)',
        categories: ['Load current', 'Min. breaker'],
        series: [{ name: 'Amps', values: [Number(I.toFixed(2)), Number(breaker.toFixed(2))] }],
        format: { format: 'number', precision: 1 },
      },
      steps: [`I = P ÷ (${k === 1 ? '' : '√3 × '}V${supply === 'dc' ? '' : ' × pf'})`, `I = ${x} ÷ (${k === 1 ? '' : '√3 × '}${V}${supply === 'dc' ? '' : ` × ${pf}`}) = ${I.toFixed(3)} A`, `Continuous-load breaker = ${I.toFixed(2)} × 1.25 = ${breaker.toFixed(2)} A`],
    };
  },
  content: {
    formula: ['DC: I = P ÷ V', 'AC single-phase: I = P ÷ (V × pf)', 'AC three-phase: I = P ÷ (√3 × V × pf)', 'Amps to watts: multiply instead of divide'],
    body: [
      'Watts, volts and amps are linked by one relationship: power equals voltage times current. For direct current that is all there is to it. For alternating current you also need the power factor, which says how much of the apparent power does useful work. Resistive loads such as heaters and kettles have a power factor of 1, while motors and some electronics are lower.',
      'Worked example with the defaults: an 1,800 W appliance on a 120 V single-phase circuit at power factor 1 draws 1,800 ÷ 120 = 15 A. If it runs for three hours or more, a breaker should be rated for at least 15 × 1.25 = 18.75 A, so a 20 A circuit is the next standard size.',
      'For a three-phase supply the formula includes √3 (about 1.732) and uses line-to-line voltage. For example 10,000 W at 208 V and power factor 0.85 draws 10,000 ÷ (1.732 × 208 × 0.85) = 32.66 A per line.',
      'The 125% rule here follows the general US continuous-load practice. Wire size, local code and the device label always take priority, so use this as a first check and consult a licensed electrician before changing wiring.',
    ],
    faq: [
      { q: 'How many amps is 1,800 watts at 120 volts?', a: '1,800 ÷ 120 = 15 amps with a power factor of 1. A continuous load of 15 A needs a breaker rated at least 18.75 A, so a 20 A circuit.' },
      { q: 'How many amps is 7,500 watts at 240 volts?', a: 'At a power factor of 0.9, single-phase, it is 7,500 ÷ (240 × 0.9) = 34.72 amps. At a power factor of 1 it would be 31.25 amps.' },
      { q: 'How many watts is 30 amps at 240 volts?', a: 'At a power factor of 0.9 single-phase, 240 × 30 × 0.9 = 6,480 watts. With a power factor of 1 it is 7,200 watts.' },
      { q: 'Why does power factor matter?', a: 'A lower power factor means the same real power needs more current. A 1,000 W motor at 0.8 power factor on 120 V draws 10.4 A, not 8.3 A.' },
      { q: 'What changes for three-phase?', a: 'Divide by √3 × voltage × power factor. 10,000 W at 208 V line-to-line with a power factor of 0.85 is 32.66 A in each line.' },
    ],
    sources: [
      { label: 'NFPA 70 (National Electrical Code), 210.19 and 210.20: continuous loads at 125%' },
      { label: 'U.S. Department of Energy: Energy Saver, estimating appliance and home electronic energy use', url: 'https://www.energy.gov/energysaver/estimating-appliance-and-home-electronic-energy-use' },
    ],
  },
  related: ['ohms-law', 'three-phase-power', 'wire-voltage-drop', 'electricity-cost'],
  examples: [
    // 1800 / (120 * 1) = 15 A; breaker 15 * 1.25 = 18.75; kW 1.8
    { values: { mode: 'w2a', supply: 'ac1', watts: 1800, ampsIn: 15, volts: 120, pf: 1 }, expect: { amps: 15, breaker: 18.75, kw: 1.8 }, tolerance: 1e-6 },
    // 7500 / (240 * 0.9) = 34.7222
    { values: { mode: 'w2a', supply: 'ac1', watts: 7500, ampsIn: 15, volts: 240, pf: 0.9 }, expect: { amps: 34.722222 }, tolerance: 1e-4 },
    // 10000 / (sqrt3 * 208 * 0.85) = 32.65556
    { values: { mode: 'w2a', supply: 'ac3', watts: 10000, ampsIn: 15, volts: 208, pf: 0.85 }, expect: { amps: 32.655558 }, tolerance: 1e-4 },
    // 240 * 30 * 0.9 = 6480
    { values: { mode: 'a2w', supply: 'ac1', watts: 1800, ampsIn: 30, volts: 240, pf: 0.9 }, expect: { power: 6480 }, tolerance: 1e-6 },
    // DC: 12 V x 10 A = 120 W
    { values: { mode: 'a2w', supply: 'dc', watts: 1800, ampsIn: 10, volts: 12, pf: 1 }, expect: { power: 120 }, tolerance: 1e-6 },
  ],
});
