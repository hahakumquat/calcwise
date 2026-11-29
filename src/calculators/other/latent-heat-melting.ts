import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

const L_FUSION = 334; // J/g, latent heat of fusion of water (about 334 kJ/kg)
const C_WATER = 4.186; // J/g °C

const mmss = (s: number) => {
  const t = Math.round(s);
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
};

export default defineCalculator({
  slug: 'latent-heat-melting',
  title: 'Energy to Melt Ice Calculator (Latent Heat)',
  category: 'other',
  description: 'Work out the energy in kJ and kWh to melt ice or snow, with optional warming of the meltwater, and how long a heater of a given wattage takes.',
  metaDescription: 'How much energy does it take to melt ice? Enter mass and start temperature to get joules, kJ and kWh using 334 J/g latent heat, plus heater time.',
  updated: '2026-11-29',
  keywords: ['energy to melt ice', 'latent heat of fusion calculator', 'how much energy to melt snow', 'heat to melt ice calculator', 'time to melt ice with heater', 'latent heat of ice 334'],
  inputs: [
    { id: 'massUnit', label: 'Mass unit', type: 'select', segmented: true, default: 'g', options: [{ value: 'g', label: 'grams' }, { value: 'kg', label: 'kilograms' }], info: 'Whether the ice mass below is in grams or kilograms.' },
    { id: 'mass', label: 'Mass of ice', type: 'number', default: 500, min: 0, step: 10, info: 'Mass of the ice or packed snow, in the unit above. Snow holds a lot of air, so weigh it rather than guess by volume.' },
    { id: 't0', label: 'Start temperature (°C)', type: 'number', default: 0, max: 0, step: 1, info: 'Temperature of the ice at the start. Must be 0 °C or below. Use 0 if it is already at melting point.' },
    { id: 'tEnd', label: 'End water temperature (°C)', type: 'number', optional: true, min: 0, step: 1, placeholder: 'Optional (0 = just melted)', info: 'Optional. Warm the meltwater to this temperature, 0 or above. Leave blank to stop at 0 °C water.' },
    { id: 'cIce', label: 'Specific heat of ice (J/g °C)', type: 'number', default: 2.09, min: 0, step: 0.01, info: 'Joules to warm 1 g of ice by 1 °C. About 2.09 for ice near 0 °C. Only matters if the start is below 0 °C.' },
    { id: 'watts', label: 'Heater power (W)', type: 'number', optional: true, min: 0, step: 50, placeholder: 'Optional', info: 'Optional. Heater power in watts, to estimate the time. Ideal case with no heat loss.' },
  ],
  outputs: [
    { id: 'kj', label: 'Total energy (kJ)', format: 'number', precision: 2, primary: true, info: 'Warming the ice to 0 °C, melting it, and warming the water if you set an end temperature.' },
    { id: 'joules', label: 'Total energy (J)', format: 'number', precision: 0, info: 'The same energy in joules.' },
    { id: 'kwh', label: 'Total energy (kWh)', format: 'number', precision: 4, info: 'Energy in kilowatt-hours. 1 kWh is 3,600,000 J.' },
    { id: 'meltKj', label: 'Melting alone (kJ)', format: 'number', precision: 2, info: 'Latent heat of fusion only: mass × 334 J/g. This is the energy to turn ice at 0 °C into water at 0 °C.' },
    { id: 'seconds', label: 'Time at that power (s)', format: 'number', precision: 1, info: 'Total energy divided by heater watts. Real heaters lose heat, so expect longer.' },
  ],
  compute: (x) => {
    const g = num(x.mass);
    const t0 = num(x.t0), cIce = num(x.cIce);
    const tEnd = num(x.tEnd) ?? 0;
    const w = num(x.watts);
    if (g === null || t0 === null || cIce === null) return { kj: null };
    if (g <= 0) return { kj: null, error: 'Enter a mass above 0.' };
    if (t0 > 0) return { kj: null, error: 'Start temperature must be 0 °C or below for ice.' };
    if (tEnd < 0) return { kj: null, error: 'End water temperature must be 0 °C or above.' };
    if (cIce <= 0) return { kj: null, error: 'Enter a specific heat above 0.' };
    const m = x.massUnit === 'kg' ? g * 1000 : g;
    const warmIce = m * cIce * (0 - t0);
    const melt = m * L_FUSION;
    const warmWater = m * C_WATER * tEnd;
    const q = warmIce + melt + warmWater;
    const steps = [
      `Mass = ${fmt(m)} g`,
      `Warm ice to 0 °C: ${fmt(m)} × ${fmt(cIce)} × ${fmt(0 - t0)} = ${fmt(warmIce)} J`,
      `Melt: ${fmt(m)} × ${fmt(L_FUSION)} = ${fmt(melt)} J`,
      `Warm water: ${fmt(m)} × ${fmt(C_WATER)} × ${fmt(tEnd)} = ${fmt(warmWater)} J`,
      `Total = ${fmt(q)} J = ${fmt(q / 1000, 5)} kJ = ${fmt(q / 3_600_000, 4)} kWh`,
    ];
    const out: Record<string, unknown> = { kj: q / 1000, joules: q, kwh: q / 3_600_000, meltKj: melt / 1000 };
    let badge = `${fmt(q / 3_600_000, 3)} kWh to melt it`;
    if (w !== null && w > 0) {
      const s = q / w;
      out.seconds = s;
      steps.push(`${fmt(q)} J ÷ ${fmt(w)} W = ${fmt(s, 5)} s (${mmss(s)})`);
      badge = `${mmss(s)} (min:sec) at ${fmt(w)} W`;
    }
    return {
      ...out,
      tone: 'ok',
      badge,
      chart: {
        type: 'bar',
        title: 'Where the energy goes (kJ)',
        categories: ['Warm ice', 'Melt', 'Warm water'],
        series: [{ name: 'Energy', values: [warmIce / 1000, melt / 1000, warmWater / 1000] }],
        highlight: 1,
      },
      steps,
      note: 'Melting takes the most energy: 334 J per gram, about the same as warming the same water by 80 °C. Ideal case, no heat lost to the air.',
    };
  },
  content: {
    formula: ['Q = m × c(ice) × (0 − T₀) + m × 334 + m × 4.186 × T(end)', 'm in grams, energy in joules', 'kWh = J ÷ 3,600,000; seconds = J ÷ watts'],
    body: [
      'Melting ice needs far more energy than most people expect. The latent heat of fusion of water is about 334 J per gram (334 kJ per kg), and that energy goes into breaking the ice structure with no change in temperature.',
      'Take 500 g of ice already at 0 °C: 500 × 334 = 167,000 J = 167 kJ = 0.0464 kWh. On a 1,500 W heater, 167,000 ÷ 1,500 = 111.3 s if every joule reaches the ice.',
      'If you then warm the meltwater to 20 °C, add 500 × 4.186 × 20 = 41,860 J, for a total of 208,860 J. If the ice starts below 0 °C, add m × 2.09 × the number of degrees below zero to bring it up to the melting point first.',
      'Real melting is slower than the ideal figure because heat leaks into the room. Snow is mostly air, so melting a bucket of snow gives much less water than a bucket of ice.',
    ],
    faq: [
      { q: 'How much energy does it take to melt ice?', a: 'About 334 J per gram (334 kJ per kg) for ice already at 0 °C. For 500 g that is 167,000 J, or 0.0464 kWh.' },
      { q: 'How much more to warm the water to 20 °C?', a: 'For 500 g, an extra 500 × 4.186 × 20 = 41,860 J, so the total is 208,860 J.' },
      { q: 'How long does a 1,500 W heater take to melt 500 g of ice at 0 °C?', a: 'About 111.3 seconds in the ideal case: 167,000 J ÷ 1,500 W. Real heat losses make it longer.' },
      { q: 'Why does the calculator reject a start temperature above 0 °C?', a: 'Ice cannot be above 0 °C, because it would already be melting. Use 0 for ice at its melting point.' },
      { q: 'Does this work for snow?', a: 'Yes, by mass. Weigh the snow, since a volume of snow weighs far less than the same volume of ice.' },
    ],
    sources: [],
  },
  related: ['specific-heat-energy', 'ice-melt-coverage', 'snow-water-equivalent'],
  examples: [
    // 500 × 334 = 167,000 J = 167 kJ; ÷ 3,600,000 = 0.046389 kWh; ÷ 1,500 W = 111.333 s
    { values: { massUnit: 'g', mass: 500, t0: 0, cIce: 2.09, watts: 1500 }, expect: { kj: 167, joules: 167000, kwh: 0.046389, meltKj: 167, seconds: 111.333 }, tolerance: 0.00001 },
    // + 500 × 4.186 × 20 = 41,860 J -> 208,860 J = 0.058017 kWh
    { values: { massUnit: 'g', mass: 500, t0: 0, tEnd: 20, cIce: 2.09 }, expect: { joules: 208860, kwh: 0.058017 }, tolerance: 0.00001 },
    // 1 kg at -10 °C: 1000 × 2.09 × 10 = 20,900 + 334,000 = 354,900 J
    { values: { massUnit: 'kg', mass: 1, t0: -10, cIce: 2.09 }, expect: { joules: 354900 } },
  ],
});
