import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

const BTU_PER_KWH = 3412.14;
const BTU_PER_THERM = 100000;
const BTU_PER_GAL_F = 8.34; // one gallon of water weighs about 8.34 lb; 1 BTU warms 1 lb by 1 F

export default defineCalculator({
  slug: 'pool-heating-cost',
  title: 'Pool Heating Cost Calculator',
  category: 'everyday',
  description: 'Estimate the energy and cost to warm a pool from one temperature to another with a heat pump or a gas heater, from gallons, efficiency and your utility rates.',
  keywords: ['pool heating cost calculator', 'cost to heat a pool', 'heat pump pool heater cost', 'gas pool heater cost', 'pool heating btu calculator', 'how much to heat a pool'],
  updated: '2026-12-13',
  inputs: [
    { id: 'gallons', label: 'Pool volume', type: 'number', suffix: 'gal', default: 15000, min: 0, step: 500, info: 'The gallons of water in the pool. Use the pool volume calculator if you only know the dimensions.' },
    { id: 'current', label: 'Current water temperature', type: 'number', suffix: '°F', default: 70, step: 1, info: 'The water temperature now, in degrees Fahrenheit.' },
    { id: 'target', label: 'Target water temperature', type: 'number', suffix: '°F', default: 82, step: 1, info: 'The temperature you want to reach, in degrees Fahrenheit.' },
    { id: 'heater', label: 'Heater type', type: 'select', segmented: true, default: 'heatpump', options: [{ value: 'heatpump', label: 'Heat pump' }, { value: 'gas', label: 'Gas' }], info: 'A heat pump moves heat using electricity. A gas heater burns natural gas or propane.' },
    { id: 'cop', label: 'Heat pump COP', type: 'number', default: 5, min: 0, step: 0.1, showWhen: { input: 'heater', is: 'heatpump' }, help: 'Units of heat per unit of electricity. Check the spec sheet.', info: 'Coefficient of performance: how many units of heat the pump delivers for each unit of electricity. It falls in cool air, so use a realistic figure for your conditions.' },
    { id: 'eff', label: 'Gas heater efficiency', type: 'number', suffix: '%', default: 82, min: 1, max: 100, step: 1, showWhen: { input: 'heater', is: 'gas' }, info: 'The share of the fuel energy that ends up in the water, from the heater spec sheet.' },
    { id: 'kwhRate', label: 'Electricity price', type: 'number', prefix: '$', suffix: '/kWh', default: 0.16, min: 0, step: 0.01, info: 'Your electricity price per kilowatt hour, from your bill.' },
    { id: 'thermRate', label: 'Gas price', type: 'number', prefix: '$', suffix: '/therm', default: 1.5, min: 0, step: 0.05, info: 'Your gas price per therm (100,000 BTU), from your bill.' },
  ],
  outputs: [
    { id: 'cost', label: 'One-time warm-up cost', format: 'currency', primary: true, info: 'The energy cost to raise the water from the current to the target temperature once, with the heater you chose.' },
    { id: 'btu', label: 'Heat needed', format: 'number', precision: 0, suffix: 'BTU', info: 'Gallons x 8.34 x degrees of rise.' },
    { id: 'kwhHeat', label: 'Heat needed', format: 'number', precision: 2, suffix: 'kWh', info: 'BTU divided by 3,412.14.' },
    { id: 'hpKwh', label: 'Heat pump electricity', format: 'number', precision: 2, suffix: 'kWh', info: 'Heat in kWh divided by the COP.' },
    { id: 'hpCost', label: 'Heat pump cost', format: 'currency', info: 'Heat pump kWh x your electricity price.' },
    { id: 'gasTherms', label: 'Gas used', format: 'number', precision: 2, suffix: 'therms', info: 'BTU divided by 100,000 x the heater efficiency.' },
    { id: 'gasCost', label: 'Gas heater cost', format: 'currency', info: 'Therms x your gas price.' },
  ],
  compute: (v) => {
    const g = num(v.gallons), c = num(v.current), t = num(v.target), kr = num(v.kwhRate), tr = num(v.thermRate);
    if (g === null || c === null || t === null || kr === null || tr === null) return { cost: null };
    const gas = String(v.heater) === 'gas';
    const cop = num(v.cop) ?? 5;
    const eff = num(v.eff) ?? 82;
    if (g <= 0) return { cost: null, error: 'Pool volume must be above 0.' };
    if (t <= c) return { cost: null, error: 'The target temperature must be above the current temperature.' };
    if (kr < 0 || tr < 0) return { cost: null, error: 'Prices cannot be negative.' };
    if (!gas && cop <= 0) return { cost: null, error: 'COP must be above 0.' };
    if (gas && (eff <= 0 || eff > 100)) return { cost: null, error: 'Gas efficiency must be between 1 and 100 percent.' };
    const btu = g * BTU_PER_GAL_F * (t - c);
    const kwhHeat = btu / BTU_PER_KWH;
    // Cost for each heater type, using the defaults for the one that is hidden.
    const hpKwh = kwhHeat / (gas ? 5 : cop);
    const hpCost = hpKwh * kr;
    const therms = btu / (BTU_PER_THERM * ((gas ? eff : 82) / 100));
    const gasCost = therms * tr;
    const cost = gas ? gasCost : hpCost;
    return {
      cost,
      btu,
      kwhHeat,
      hpKwh,
      hpCost,
      gasTherms: therms,
      gasCost,
      tone: 'ok',
      badge: `${gas ? 'Gas' : 'Heat pump'}: ${cost.toLocaleString('en-US', { style: 'currency', currency: 'USD' })} one time`,
      chart: {
        type: 'bar' as const,
        title: 'One-time warm-up cost by heater ($)',
        categories: ['Heat pump', 'Gas'],
        series: [{ name: 'Cost', values: [hpCost, gasCost] }],
        format: { format: 'currency' },
        highlight: gas ? 1 : 0,
      },
      steps: [
        `Heat = ${fmt(g)} gal x 8.34 x ${fmt(t - c)} F = ${Math.round(btu).toLocaleString("en-US")} BTU = ${fmt(kwhHeat)} kWh.`,
        `Heat pump: ${fmt(kwhHeat)} / COP ${fmt(gas ? 5 : cop)} = ${fmt(hpKwh)} kWh x $${fmt(kr)} = $${fmt(hpCost)}.`,
        `Gas: ${Math.round(btu).toLocaleString("en-US")} / (100,000 x ${fmt(gas ? eff : 82)}%) = ${fmt(therms)} therms x $${fmt(tr)} = $${fmt(gasCost)}.`,
      ],
      note: 'This is the cost of one warm-up only. Keeping the water warm afterwards costs more, because wind, evaporation and an uncovered surface keep losing heat. A pool cover cuts that loss a lot. The side-by-side chart uses COP 5 and 82 percent efficiency for whichever heater you did not pick.',
    };
  },
  content: {
    formula: [
      'Heat (BTU) = gallons x 8.34 x (target - current)',
      'Heat (kWh) = BTU / 3,412.14',
      'Heat pump kWh = heat kWh / COP',
      'Gas therms = BTU / (100,000 x efficiency)',
    ],
    body: [
      'A gallon of water weighs about 8.34 pounds, and one BTU raises one pound of water by one degree Fahrenheit. So warming a pool by some number of degrees takes gallons x 8.34 x degrees of BTU, whatever heater does the work.',
      'What changes is the cost of that heat. A heat pump delivers several units of heat for each unit of electricity, which is its COP. A gas heater turns most, but not all, of the fuel into heat, which is its efficiency.',
      'This figure is a one-time warm-up. Holding the temperature afterwards costs more over time, since wind, evaporation and an uncovered surface keep taking heat out. Use the result to compare heaters, not as a monthly bill.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'A 15,000 gallon pool warmed from 70 F to 82 F needs 15,000 x 8.34 x 12 = 1,501,200 BTU, which is 439.96 kWh of heat.',
          'With a heat pump at COP 5 that is 87.99 kWh, or $14.08 at $0.16 per kWh. With a gas heater at 82 percent efficiency it is 18.31 therms, or $27.46 at $1.50 per therm.',
        ],
      },
    ],
    faq: [
      { q: 'How much does it cost to heat a 15,000 gallon pool by 12 degrees?', a: 'With a heat pump at COP 5 and $0.16 per kWh, about $14.08 once. With a gas heater at 82 percent efficiency and $1.50 per therm, about $27.46 once.' },
      { q: 'Is this my monthly heating bill?', a: 'No. It is the cost to warm the water once. Keeping it warm costs more, because wind, evaporation and an uncovered surface keep taking heat away. The calculator makes no per-month claim.' },
      { q: 'What COP should I use for a heat pump?', a: 'Use the figure on the spec sheet, but note that it is measured in set conditions and drops when the air is cold. The default of 5 is an editable assumption.' },
      { q: 'How many BTU in a therm?', a: 'A therm is 100,000 BTU. A kilowatt hour is 3,412.14 BTU.' },
    ],
    sources: [],
  },
  related: ['pool-volume', 'heating-fuel-cost'],
  examples: [
    // BTU = 15000 x 8.34 x 12 = 1,501,200; kWh = 1,501,200 / 3412.14 = 439.96; /5 = 87.99; x 0.16 = 14.08; therms = 1,501,200 / 82,000 = 18.31; x 1.5 = 27.46
    { values: { gallons: 15000, current: 70, target: 82, heater: 'heatpump', cop: 5, eff: 82, kwhRate: 0.16, thermRate: 1.5 }, expect: { btu: 1501200, kwhHeat: 439.96, hpKwh: 87.99, hpCost: 14.08, gasTherms: 18.31, gasCost: 27.46, cost: 14.08 }, tolerance: 0.01 },
    { values: { gallons: 15000, current: 70, target: 82, heater: 'gas', cop: 5, eff: 82, kwhRate: 0.16, thermRate: 1.5 }, expect: { cost: 27.46 }, tolerance: 0.01 },
    { values: { gallons: 15000, current: 82, target: 82, heater: 'heatpump', cop: 5, eff: 82, kwhRate: 0.16, thermRate: 1.5 }, expect: { error: 'The target temperature must be above the current temperature.' } },
  ],
});
