import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'mixing-temperature',
  title: 'Mixing Temperature Calculator',
  category: 'other',
  description: 'Find the final temperature when two substances at different temperatures are mixed, from mass and specific heat, assuming no heat loss and no phase change.',
  keywords: ['mixing temperature calculator', 'final temperature of mixture', 'thermal equilibrium calculator', 'calorimetry calculator', 'mixing hot and cold water temperature', 'heat exchange two substances'],
  updated: '2026-12-07',
  inputs: [
    { id: 'm1', label: 'Mass 1', type: 'number', default: 3, min: 0, step: 0.1, suffix: 'kg', info: 'Mass of the first substance. Use the same unit for both masses; kg is assumed to match the specific heat unit.' },
    { id: 'c1', label: 'Specific heat 1', type: 'number', default: 4.186, min: 0, step: 0.001, suffix: 'kJ/kg·K', info: 'Specific heat of the first substance. Liquid water is about 4.186 kJ/kg·K.' },
    { id: 't1', label: 'Temperature 1', type: 'number', default: 60, step: 0.5, suffix: '°C', info: 'Starting temperature of the first substance.' },
    { id: 'm2', label: 'Mass 2', type: 'number', default: 7, min: 0, step: 0.1, suffix: 'kg', info: 'Mass of the second substance, in the same unit as mass 1.' },
    { id: 'c2', label: 'Specific heat 2', type: 'number', default: 4.186, min: 0, step: 0.001, suffix: 'kJ/kg·K', info: 'Specific heat of the second substance. Copper is about 0.385 kJ/kg·K.' },
    { id: 't2', label: 'Temperature 2', type: 'number', default: 15, step: 0.5, suffix: '°C', info: 'Starting temperature of the second substance.' },
  ],
  outputs: [
    { id: 'tf', label: 'Final temperature', format: 'number', precision: 2, suffix: '°C', primary: true, info: 'The temperature both substances settle at once heat stops flowing.' },
    { id: 'heat', label: 'Heat transferred', format: 'number', precision: 2, suffix: 'kJ', info: 'Heat that moves from the hotter substance to the cooler one: m × c × the change in temperature.' },
  ],
  compute: (v) => {
    const m1 = num(v.m1), c1 = num(v.c1), t1 = num(v.t1);
    const m2 = num(v.m2), c2 = num(v.c2), t2 = num(v.t2);
    if (m1 === null || c1 === null || t1 === null || m2 === null || c2 === null || t2 === null) return { tf: null };
    if (m1 * c1 <= 0 || m2 * c2 <= 0) return { tf: null, error: 'Mass and specific heat must both be above 0 for each substance.' };
    const k1 = m1 * c1;
    const k2 = m2 * c2;
    const tf = (k1 * t1 + k2 * t2) / (k1 + k2);
    const heat = k1 * Math.abs(t1 - tf);
    const lo = Math.min(t1, t2);
    const hi = Math.max(t1, t2);
    const crosses = [lo, hi, tf].some((t) => t < 0 || t > 100);
    const warn = crosses ? ' A temperature is outside 0 to 100 °C, where water can freeze or boil, so a phase change may make this answer wrong.' : '';
    const span = hi - lo || 1;
    return {
      tf,
      heat,
      tone: crosses ? 'warn' : undefined,
      badge: crosses ? 'Check phase change' : undefined,
      note: `Assumes no heat loss and no melting, freezing or boiling.${warn}`,
      chart: {
        type: 'scale' as const,
        title: 'Final temperature between the two starting temperatures',
        min: lo - span * 0.1,
        max: hi + span * 0.1,
        value: tf,
        valueLabel: `${fmt(tf, 2)} °C`,
        bands: [
          { from: lo - span * 0.1, to: lo, label: '', tone: 'neutral' },
          { from: lo, to: hi, label: `${fmt(lo, 1)} to ${fmt(hi, 1)} °C`, tone: 'ok' },
          { from: hi, to: hi + span * 0.1, label: '', tone: 'neutral' },
        ],
        format: { format: 'number' as const, suffix: '°C' },
      },
      steps: [
        `m₁c₁ = ${fmt(m1, 3)} × ${fmt(c1, 3)} = ${fmt(k1, 3)}; m₂c₂ = ${fmt(m2, 3)} × ${fmt(c2, 3)} = ${fmt(k2, 3)}`,
        `T_final = (${fmt(k1, 3)} × ${fmt(t1, 2)} + ${fmt(k2, 3)} × ${fmt(t2, 2)}) ÷ (${fmt(k1, 3)} + ${fmt(k2, 3)}) = ${fmt(tf, 2)} °C`,
        `Heat moved = ${fmt(k1, 3)} × |${fmt(t1, 2)} − ${fmt(tf, 2)}| = ${fmt(heat, 2)} kJ`,
      ],
    };
  },
  content: {
    formula: ['T_final = (m₁c₁T₁ + m₂c₂T₂) ÷ (m₁c₁ + m₂c₂)'],
    body: [
      'When two substances at different temperatures are mixed or placed in contact, heat flows from the hotter one to the cooler one until they share a single temperature. If no heat escapes, the heat lost by one equals the heat gained by the other, which gives the weighted average above.',
      'Each substance is weighted by its mass times its specific heat, its heat capacity. That is why a small amount of water can outweigh a larger mass of metal: water has a high specific heat, so it holds much more heat per kilogram per degree.',
      'The model assumes a closed system with no heat lost to the container or air, and no phase change. If the mix crosses 0 °C or 100 °C for water, ice may melt or water may boil, which takes extra heat the formula ignores.',
      'Use the same mass unit for both substances and a specific heat in matching units. Kilograms with kJ/kg·K work well.',
    ],
    sections: [
      { heading: 'Worked example', paragraphs: ['Mix 3 kg of water at 60 °C with 7 kg of water at 15 °C. Both have c = 4.186, so T_final = (3 × 4.186 × 60 + 7 × 4.186 × 15) ÷ (10 × 4.186) = 28.5 °C. As a second check, 0.5 kg of water at 20 °C with 0.2 kg of copper (c = 0.385) at 100 °C settles at 22.84 °C.'] },
    ],
    faq: [
      { q: 'How do you find the final temperature of a mixture?', a: 'Weight each starting temperature by mass times specific heat and divide by the total heat capacity. Mixing 3 kg of water at 60 °C with 7 kg at 15 °C gives 28.5 °C.' },
      { q: 'Why does the result not sit halfway between the two temperatures?', a: 'Because the amounts and materials differ. The result sits closer to the temperature of the substance with the larger mass times specific heat. With 3 kg and 7 kg of water it lands at 28.5 °C, nearer to the 15 °C side.' },
      { q: 'What if the water freezes or boils?', a: 'This calculator does not model phase changes. If any temperature is below 0 °C or above 100 °C for water, it shows a warning because melting or boiling would take extra heat.' },
      { q: 'Does it include heat lost to the container or air?', a: 'No. It assumes a perfectly insulated system, so real mixtures usually end slightly closer to room temperature.' },
    ],
    sources: [
      { label: 'Calorimetry (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Calorimetry' },
      { label: 'Specific heat capacity (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Specific_heat_capacity' },
    ],
  },
  related: ['specific-heat-energy', 'latent-heat-melting', 'coffee-cooling-time', 'antifreeze-mix'],
  examples: [
    // (3x4.186x60 + 7x4.186x15) / (10x4.186) = (180 + 105) / 10 = 28.5; heat = 12.558 x 31.5 = 395.577
    { values: { m1: 3, c1: 4.186, t1: 60, m2: 7, c2: 4.186, t2: 15 }, expect: { tf: 28.5, heat: 395.577 }, tolerance: 1e-6 },
    // water 0.5 kg @20 and copper 0.2 kg c0.385 @100: (2.093x20 + 0.077x100)/(2.093+0.077) = 49.56/2.17 = 22.8387097 (python)
    { values: { m1: 0.5, c1: 4.186, t1: 20, m2: 0.2, c2: 0.385, t2: 100 }, expect: { tf: 22.838709677419356 }, tolerance: 1e-9 },
  ],
});
