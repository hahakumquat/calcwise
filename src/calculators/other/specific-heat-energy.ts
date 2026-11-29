import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

// Specific heat in J per gram per degree C.
const MATERIALS: Record<string, { name: string; c: number }> = {
  water: { name: 'Water', c: 4.186 },
  iron: { name: 'Iron', c: 0.449 },
  aluminium: { name: 'Aluminium', c: 0.897 },
  copper: { name: 'Copper', c: 0.385 },
};

const mmss = (s: number) => {
  const t = Math.round(s);
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
};

export default defineCalculator({
  slug: 'specific-heat-energy',
  title: 'Specific Heat Energy Calculator (Q = m c ΔT)',
  category: 'other',
  description: 'Work out the heat energy in joules, kJ and kWh needed to warm water or metal from Q = m × c × ΔT, plus the heating time on a kettle or heater.',
  keywords: ['specific heat calculator', 'heat energy calculator', 'q = mc delta t', 'energy to boil water', 'specific heat capacity of water', 'how long to heat water'],
  updated: '2026-11-29',
  inputs: [
    { id: 'material', label: 'Material', type: 'select', default: 'water', options: [
      { value: 'water', label: 'Water (4.186 J/g °C)' },
      { value: 'iron', label: 'Iron (0.449 J/g °C)' },
      { value: 'aluminium', label: 'Aluminium (0.897 J/g °C)' },
      { value: 'copper', label: 'Copper (0.385 J/g °C)' },
      { value: 'custom', label: 'Custom specific heat' },
    ], info: 'Pick a common material, or choose Custom to enter your own specific heat.' },
    { id: 'c', label: 'Specific heat (J/g °C)', type: 'number', default: 1, min: 0, step: 0.001, showWhen: { input: 'material', is: 'custom' }, info: 'Joules needed to warm 1 gram by 1 °C, from a data table for your material.' },
    { id: 'massUnit', label: 'Mass unit', type: 'select', default: 'g', segmented: true, options: [{ value: 'g', label: 'grams' }, { value: 'kg', label: 'kilograms' }], info: 'Whether the mass below is in grams or kilograms. One litre of water is about 1,000 g.' },
    { id: 'mass', label: 'Mass', type: 'number', default: 2000, min: 0, step: 1, info: 'Mass of the substance being heated or cooled, in the unit chosen above.' },
    { id: 't1', label: 'Start temperature (°C)', type: 'number', default: 20, step: 1, info: 'Temperature before heating, in degrees Celsius.' },
    { id: 't2', label: 'End temperature (°C)', type: 'number', default: 100, step: 1, info: 'Temperature you want to reach, in degrees Celsius. Water boils at 100 °C at sea level.' },
    { id: 'watts', label: 'Heater power (W)', type: 'number', optional: true, min: 0, step: 50, placeholder: 'Optional', info: 'Optional. Power of a kettle or heater in watts, to estimate heating time. Leave blank to skip.' },
  ],
  outputs: [
    { id: 'joules', label: 'Heat energy (J)', format: 'number', precision: 2, primary: true, info: 'Q = mass × specific heat × temperature change, in joules. Negative means heat is released as it cools.' },
    { id: 'kj', label: 'Heat energy (kJ)', format: 'number', precision: 3, info: 'The same energy in kilojoules.' },
    { id: 'kwh', label: 'Heat energy (kWh)', format: 'number', precision: 4, info: 'The same energy in kilowatt-hours, the unit on an electricity bill. 1 kWh is 3,600,000 J.' },
    { id: 'seconds', label: 'Time at that power (s)', format: 'number', precision: 1, info: 'Energy divided by heater watts. Ideal case, so a real kettle takes a little longer.' },
  ],
  compute: (v) => {
    const key = typeof v.material === 'string' ? v.material : 'water';
    const kg = v.massUnit === 'kg';
    const c = key === 'custom' ? num(v.c) : (MATERIALS[key]?.c ?? null);
    const massIn = num(v.mass);
    const t1 = num(v.t1), t2 = num(v.t2);
    const w = num(v.watts);
    if (c === null || massIn === null || t1 === null || t2 === null) return { joules: null };
    if (massIn <= 0) return { joules: null, error: 'Enter a mass above 0.' };
    if (c <= 0) return { joules: null, error: 'Enter a specific heat above 0.' };
    const m = kg ? massIn * 1000 : massIn;
    const dT = t2 - t1;
    const q = m * c * dT;
    const out: Record<string, unknown> = { joules: q, kj: q / 1000, kwh: q / 3_600_000 };
    const name = key === 'custom' ? 'Your material' : MATERIALS[key].name;
    const steps = [
      `Mass = ${fmt(m)} g, ΔT = ${fmt(t2)} − ${fmt(t1)} = ${fmt(dT)} °C`,
      `Q = ${fmt(m)} × ${fmt(c)} × ${fmt(dT)} = ${fmt(q)} J`,
      `${fmt(q)} J ÷ 3,600,000 = ${fmt(q / 3_600_000, 4)} kWh`,
    ];
    if (w !== null && w > 0 && q > 0) {
      const s = q / w;
      out.seconds = s;
      steps.push(`${fmt(q)} J ÷ ${fmt(w)} W = ${fmt(s, 5)} s (${mmss(s)})`);
    }
    const heating = q >= 0;
    const names = Object.keys(MATERIALS);
    return {
      ...out,
      tone: 'ok',
      badge: dT === 0 ? 'No temperature change' : `${heating ? 'Needs' : 'Releases'} ${fmt(Math.abs(q) / 1000, 4)} kJ`,
      chart: {
        type: 'bar',
        title: `Energy for the same mass and ΔT in other materials (kJ)`,
        categories: names.map((k) => MATERIALS[k].name),
        series: [{ name: 'Energy', values: names.map((k) => (m * MATERIALS[k].c * dT) / 1000) }],
      },
      steps,
      note: `${name} is treated as a single temperature with no heat loss, no phase change (boiling or melting) and a constant specific heat. Real heating takes more energy.`,
    };
  },
  content: {
    formula: ['Q = m × c × ΔT', 'kWh = J ÷ 3,600,000', 'Time (s) = Q ÷ power (W)'],
    body: [
      'Specific heat is the energy needed to raise 1 gram of a material by 1 °C. Water has a high value, about 4.186 J/g °C, which is why it takes so long to heat and holds heat so well. Metals such as iron (0.449) and copper (0.385) need far less energy per gram.',
      'To heat 2,000 g of water from 20 °C to 100 °C: 2,000 × 4.186 × 80 = 669,760 J, which is 669.76 kJ or 0.186 kWh. On a 1,500 W kettle that is 669,760 ÷ 1,500 ≈ 446.5 seconds, about 7 minutes 26 seconds, if no heat is lost.',
      'This is the heat to change temperature only. Turning boiling water into steam, or melting ice, needs extra energy that this calculator does not include. Real kettles and pans also lose some heat to the air.',
    ],
    faq: [
      { q: 'What is the formula for heat energy?', a: 'Q = m × c × ΔT, where m is mass, c is specific heat and ΔT is the final temperature minus the starting temperature.' },
      { q: 'How much energy does it take to heat 2 litres of water to boiling?', a: 'From 20 °C, about 669,760 J (669.76 kJ, 0.186 kWh), treating 2 litres as 2,000 g.' },
      { q: 'How long will my kettle take?', a: 'Divide the energy by the power. 669,760 J on a 1,500 W kettle is about 446.5 seconds (7:26) with no losses, so expect a little longer in practice.' },
      { q: 'Why does water need so much more energy than iron?', a: 'Water has a specific heat of 4.186 J/g °C against 0.449 for iron, so each gram takes about nine times as much energy per degree.' },
      { q: 'What does a negative answer mean?', a: 'If the end temperature is below the start, the result is negative: that much heat is released as the material cools. The heating time is only shown when heat is added.' },
    ],
    sources: [],
  },
  related: ['water-heater-cost', 'heating-cost', 'work-and-power'],
  examples: [
    // 2,000 x 4.186 x 80 = 669,760 J; /3,600,000 = 0.186044 kWh; /1,500 W = 446.5067 s
    { values: { material: 'water', massUnit: 'g', mass: 2000, t1: 20, t2: 100, watts: 1500 }, expect: { joules: 669760, kj: 669.76, kwh: 0.186044, seconds: 446.50667 }, tolerance: 0.0001 },
    // 500 x 0.449 x 200 = 44,900 J
    { values: { material: 'iron', massUnit: 'g', mass: 500, t1: 20, t2: 220 }, expect: { joules: 44900, kj: 44.9 } },
  ],
});
