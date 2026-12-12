import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { CURRENCY, money } from '../../lib/helpers/finance';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'heat-pump-water-heater-payback',
  title: 'Heat Pump Water Heater Payback',
  category: 'everyday',
  description: 'How many years a heat pump water heater takes to pay back against an electric tank, from hot water use, UEF, electricity price, install cost and rebates.',
  keywords: ['heat pump water heater payback', 'hpwh cost savings', 'is a heat pump water heater worth it', 'heat pump vs electric water heater', 'heat pump water heater calculator', 'uef water heater savings'],
  updated: '2026-12-12',
  popular: false,
  inputs: [
    { id: 'gallons', label: 'Hot water used per day', type: 'number', suffix: 'gal', default: 50, min: 0, step: 1, info: 'Gallons of hot water drawn per day for the whole household.' },
    { id: 'inlet', label: 'Cold inlet water temperature', type: 'number', suffix: '°F', default: 55, step: 1, info: 'Colder in winter, so the same shower costs more.' },
    { id: 'setTemp', label: 'Heater set temperature', type: 'number', suffix: '°F', default: 120, step: 1, info: 'The thermostat setting.' },
    { id: 'tankUef', label: 'Electric tank efficiency (UEF)', type: 'number', default: 0.92, min: 0.1, max: 1, step: 0.01, info: 'The tank you would otherwise buy, as a fraction. Standard electric tanks are around 0.9.' },
    { id: 'hpUef', label: 'Heat pump water heater efficiency (UEF)', type: 'number', default: 3.5, min: 0.1, step: 0.1, info: 'From the EnergyGuide label. Above 1 because it moves heat instead of making it.' },
    { id: 'price', label: 'Electricity price', type: 'number', prefix: '$', suffix: '/kWh', default: 0.16, min: 0, step: 0.01, info: 'Your electricity rate from the bill.' },
    { id: 'hpPrice', label: 'Installed price, heat pump water heater', type: 'number', prefix: '$', default: 3500, min: 0, step: 100, info: 'Unit plus installation.' },
    { id: 'tankPrice', label: 'Installed price, like-for-like electric tank', type: 'number', prefix: '$', default: 1200, min: 0, step: 100, info: 'What a standard electric tank would cost installed.' },
    { id: 'rebates', label: 'Rebates and credits', type: 'number', prefix: '$', default: 0, min: 0, step: 50, info: 'Programs vary and change. Check your utility, state and the IRS and DOE for current rules.' },
    { id: 'life', label: 'Expected life of the heat pump unit', type: 'number', suffix: 'years', default: 13, min: 1, step: 1, info: 'Used only for the lifetime saving.' },
  ],
  outputs: [
    { id: 'payback', label: 'Payback', format: 'text', primary: true, info: 'Extra cost after rebates ÷ yearly saving.' },
    { id: 'saving', label: 'Saving per year', format: 'currency', precision: 2, info: 'Tank running cost − heat pump running cost.' },
    { id: 'kwhSaved', label: 'Energy saved per year', format: 'number', suffix: 'kWh', precision: 2, info: 'Tank kWh − heat pump kWh.' },
    { id: 'tankCost', label: 'Electric tank cost per year', format: 'currency', precision: 2, info: 'Thermal energy ÷ tank UEF × price.' },
    { id: 'hpCost', label: 'Heat pump cost per year', format: 'currency', precision: 2, info: 'Thermal energy ÷ heat pump UEF × price.' },
    { id: 'extra', label: 'Extra upfront cost after rebates', format: 'currency', precision: 2, info: 'Heat pump price − tank price − rebates, not below 0.' },
    { id: 'net', label: 'Net saving over the unit’s life', format: 'currency', precision: 2, info: 'Yearly saving × life − extra upfront cost.' },
  ],
  compute: (v) => {
    const gal = num(v.gallons), inlet = num(v.inlet), set = num(v.setTemp), tu = num(v.tankUef), hu = num(v.hpUef);
    const price = num(v.price), hpP = num(v.hpPrice), tkP = num(v.tankPrice), reb = num(v.rebates), life = num(v.life);
    if ([gal, inlet, set, tu, hu, price, hpP, tkP, reb, life].some((x) => x === null)) return { payback: null };
    const [g, i, s, t, h, p, hp, tk, rb, l] = [gal, inlet, set, tu, hu, price, hpP, tkP, reb, life] as number[];
    if (g < 0 || t <= 0 || t > 1 || h <= 0 || p < 0 || hp < 0 || tk < 0 || rb < 0 || l <= 0) return { payback: null, error: 'Check the inputs: efficiencies must be above zero (tank at most 1) and money cannot be negative.' };
    if (s <= i) return { payback: null, error: 'The set temperature must be above the inlet temperature.' };
    const thermal = ((g * 8.34 * (s - i)) / 3412) * 365;
    const tankKwh = thermal / t;
    const hpKwh = thermal / h;
    const tankCost = tankKwh * p;
    const hpCost = hpKwh * p;
    const saving = tankCost - hpCost;
    const extra = Math.max(0, hp - tk - rb);
    const years = saving > 0 ? extra / saving : Infinity;
    const net = saving * l - extra;
    const never = !(saving > 0);
    const payback = never ? 'Never' : extra === 0 ? 'Immediately' : `${fmt(years)} years`;
    return {
      payback, saving, kwhSaved: tankKwh - hpKwh, tankCost, hpCost, extra, net,
      tone: never ? 'bad' : years <= l ? (years <= l / 2 ? 'good' : 'ok') : 'warn',
      badge: never ? 'No saving at these numbers' : extra === 0 ? `Saves ${money(saving)} a year` : `Pays back in ${fmt(years)} years`,
      note: `A heat pump unit also pulls heat from the surrounding air, so in a small or cold space it can raise your heating bills. That is not modelled here.`,
      chart: {
        type: 'bar' as const,
        title: 'Running cost per year',
        categories: ['Electric tank', 'Heat pump'],
        series: [{ name: 'Cost per year', values: [tankCost, hpCost] }],
        format: CURRENCY,
        highlight: 1,
      },
      steps: [
        `Thermal energy = ${fmt(g, 0)} × 8.34 × (${fmt(s, 0)} − ${fmt(i, 0)}) ÷ 3,412 × 365 = ${fmt(thermal)} kWh a year`,
        `Tank: ${fmt(thermal)} ÷ ${fmt(t)} = ${fmt(tankKwh)} kWh = ${money(tankCost)}`,
        `Heat pump: ${fmt(thermal)} ÷ ${fmt(h)} = ${fmt(hpKwh)} kWh = ${money(hpCost)}`,
        `Saving = ${money(tankCost)} − ${money(hpCost)} = ${money(saving)} a year`,
        `Extra upfront = ${money(hp)} − ${money(tk)} − ${money(rb)} = ${money(extra)}`,
        never ? 'No yearly saving, so there is no payback.' : `Payback = ${money(extra)} ÷ ${money(saving)} = ${fmt(years)} years`,
      ],
    };
  },
  content: {
    formula: [
      'Thermal kWh per year = gallons × 8.34 lb/gal × (set °F − inlet °F) ÷ 3,412 BTU/kWh × 365',
      'Running cost = thermal kWh ÷ UEF × price per kWh',
      'Extra upfront cost = heat pump price − tank price − rebates (not below 0)',
      'Payback in years = extra upfront cost ÷ yearly saving',
    ],
    body: [
      'Both heaters need the same energy to heat the water. A standard electric tank turns each kWh into a little under one kWh of heat. A heat pump water heater moves heat from the air into the tank, so its UEF is well above 1.',
      'Example: 50 gallons a day heated from 55°F to 120°F needs 2,899.57 kWh a year. A 0.92 tank uses 3,151.70 kWh ($504.27 at $0.16). A 3.5 heat pump uses 828.45 kWh ($132.55). That saves $371.72 a year.',
      'With a $3,500 heat pump against a $1,200 tank and no rebates, the extra cost is $2,300, which pays back in 6.19 years. Over 13 years the net saving is $2,532.37.',
      'This compares with an electric tank only. A heat pump unit cools and dries the room around it and works less well in a cold space, and neither effect is modelled. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'What is UEF?', a: 'Uniform energy factor, shown on the EnergyGuide label. It is the hot water delivered per unit of energy used, so higher is better. Heat pump water heaters are often 3 or more.' },
      { q: 'Are there rebates?', a: 'Many utilities and states offer them. Amounts change, so enter your own. Federal rules have changed too, so check the IRS and DOE pages.' },
      { q: 'Does it work in a cold garage?', a: 'Output drops in a cold space and the unit leans more on its backup element. That is not modelled, so use a lower UEF if your space is cold.' },
      { q: 'What about gas tanks?', a: 'This page compares with an electric tank. A gas comparison needs a price per therm, which is not an input here.' },
    ],
    sources: [
      { label: 'US DOE: Heat pump water heaters', url: 'https://www.energy.gov/energysaver/heat-pump-water-heaters' },
      { label: 'ENERGY STAR: Heat pump water heaters', url: 'https://www.energystar.gov/products/water_heaters/residential_water_heaters_key_product_criteria' },
    ],
  },
  related: ['water-heater-cost', 'tankless-vs-tank-water-heater', 'low-flow-showerhead-payback', 'heat-pump-vs-furnace-cost'],
  examples: [
    // thermal 50×8.34×65/3412×365=2899.5677; tank 3151.704=504.27; hp 828.448=132.55; saving 371.72; extra 2300; 2300/371.72=6.19; net 371.72×13−2300=2532.37
    { values: { gallons: 50, inlet: 55, setTemp: 120, tankUef: 0.92, hpUef: 3.5, price: 0.16, hpPrice: 3500, tankPrice: 1200, rebates: 0, life: 13 }, expect: { payback: '6.19 years', saving: 371.7209774781007, kwhSaved: 2323.2561092381293, tankCost: 504.2726438656404, hpCost: 132.55166638753977, extra: 2300, net: 2532.3727072153088 }, tolerance: 0.001 },
  ],
});
