import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';
import { fmt } from '../../lib/helpers/math-extra';

const BTU_PER_KWH = 3412;
const BTU_PER_THERM = 100000;

export default defineCalculator({
  slug: 'heat-pump-vs-furnace-cost',
  title: 'Heat Pump vs Gas Furnace: Yearly Cost',
  category: 'everyday',
  description: 'Compare a year of heating with a heat pump and a gas furnace from your heat need, COP, AFUE and local prices. See each bill, the saving and the break-even COP.',
  keywords: ['heat pump vs gas furnace cost', 'is a heat pump cheaper than gas', 'heat pump running cost per year', 'break even COP heat pump', 'heat pump vs furnace operating cost'],
  updated: '2026-12-01',
  inputs: [
    { id: 'need', label: 'Heat your home needs per year', type: 'number', suffix: 'MMBtu', default: 60, min: 0, step: 1, info: 'Million BTU of heat delivered per year. Find it from past gas bills: therms × 0.1 × furnace AFUE. 60 is typical for a cold-climate home.' },
    { id: 'cop', label: 'Heat pump seasonal COP', type: 'number', default: 3, min: 1, max: 6, step: 0.1, info: 'Units of heat per unit of electricity over the whole season. Cold climates are often 2 to 3; mild ones 3 to 4.' },
    { id: 'rate', label: 'Electricity price', type: 'number', prefix: '$', suffix: '/kWh', default: 0.15, min: 0, step: 0.01, info: 'All-in price per kWh from your bill.' },
    { id: 'gas', label: 'Natural gas price', type: 'number', prefix: '$', suffix: '/therm', default: 1.5, min: 0, step: 0.05, info: 'All-in price per therm from your bill. 1 therm = 100,000 BTU.' },
    { id: 'afue', label: 'Furnace efficiency (AFUE)', type: 'number', suffix: '%', default: 95, min: 50, max: 100, step: 1, info: 'Share of gas energy that becomes heat. Modern condensing furnaces are 90 to 98 percent.' },
  ],
  outputs: [
    { id: 'saving', label: 'Heat pump saves per year', format: 'currency', primary: true, info: 'Furnace yearly cost minus heat pump yearly cost. Negative means the furnace is cheaper.' },
    { id: 'hpCost', label: 'Heat pump, per year', format: 'currency', info: 'MMBtu × 1,000,000 ÷ 3,412 ÷ COP × electricity price.' },
    { id: 'furnaceCost', label: 'Gas furnace, per year', format: 'currency', info: 'MMBtu × 10 ÷ AFUE × gas price per therm.' },
    { id: 'hpKwh', label: 'Heat pump electricity', format: 'number', precision: 0, suffix: 'kWh', info: 'Electricity the heat pump uses in a year.' },
    { id: 'furnaceTherms', label: 'Furnace gas', format: 'number', precision: 0, suffix: 'therms', info: 'Gas the furnace burns in a year.' },
    { id: 'breakEven', label: 'Break-even COP', format: 'number', precision: 2, info: 'The COP at which both systems cost the same at these prices. A heat pump above it is cheaper to run.' },
  ],
  compute: (v) => {
    const need = num(v.need), cop = num(v.cop), rate = num(v.rate), gas = num(v.gas), afue = num(v.afue);
    if ([need, cop, rate, gas, afue].some((x) => x === null)) return { saving: null };
    if (need! < 0 || cop! < 1 || rate! < 0 || gas! < 0 || afue! < 50 || afue! > 100) return { saving: null, error: 'Enter COP of 1 or more, AFUE from 50 to 100 and other values of 0 or more.' };
    const btu = need! * 1e6;
    const hpKwh = btu / BTU_PER_KWH / cop!;
    const hpCost = hpKwh * rate!;
    const furnaceTherms = btu / BTU_PER_THERM / (afue! / 100);
    const furnaceCost = furnaceTherms * gas!;
    const saving = furnaceCost - hpCost;
    const breakEven = gas! > 0 ? (rate! * BTU_PER_THERM * (afue! / 100)) / (BTU_PER_KWH * gas!) : null;
    const cheaper = saving > 0 ? 'The heat pump' : saving < 0 ? 'The gas furnace' : 'Neither system';
    return {
      saving, hpCost, furnaceCost, hpKwh, furnaceTherms, breakEven,
      tone: saving >= 0 ? 'ok' : 'warn',
      badge: saving >= 0 ? `Heat pump saves ${money(saving, 0)}/yr` : `Furnace saves ${money(-saving, 0)}/yr`,
      note: `${cheaper} is cheaper to run: heat pump ${money(hpCost)} vs furnace ${money(furnaceCost)} a year for ${fmt(need!)} MMBtu of heat.${breakEven !== null ? ` At these prices the break-even COP is ${fmt(+breakEven.toFixed(2))}.` : ''} This is running cost only; it ignores purchase and installation.`,
      chart: {
        type: 'bar',
        title: 'Yearly heating cost',
        categories: ['Heat pump', 'Gas furnace'],
        series: [{ name: 'Cost per year', values: [+hpCost.toFixed(2), +furnaceCost.toFixed(2)] }],
        format: { format: 'currency' },
      },
      steps: [
        `Heat pump electricity = ${fmt(need!)} × 1,000,000 ÷ 3,412 ÷ ${fmt(cop!)} = ${fmt(+hpKwh.toFixed(1))} kWh`,
        `Heat pump cost = ${fmt(+hpKwh.toFixed(1))} × ${money(rate!)} = ${money(hpCost)}`,
        `Furnace gas = ${fmt(need!)} × 10 ÷ ${fmt(afue! / 100)} = ${fmt(+furnaceTherms.toFixed(1))} therms`,
        `Furnace cost = ${fmt(+furnaceTherms.toFixed(1))} × ${money(gas!)} = ${money(furnaceCost)}`,
        `Saving = ${money(furnaceCost)} − ${money(hpCost)} = ${money(saving)}`,
      ],
    };
  },
  content: {
    formula: [
      'Heat pump kWh = MMBtu × 1,000,000 ÷ 3,412 ÷ COP',
      'Furnace therms = MMBtu × 10 ÷ AFUE',
      'Saving = furnace cost − heat pump cost',
      'Break-even COP = electricity price × 100,000 × AFUE ÷ (3,412 × gas price)',
    ],
    body: [
      'A gas furnace turns at most about 95 percent of the fuel energy into heat. A heat pump moves heat instead of making it, so each kWh of electricity delivers several kWh of heat. That ratio is the COP. With 60 MMBtu of heat a year, a COP of 3, electricity at $0.15 per kWh and gas at $1.50 per therm, the heat pump uses about 5,862 kWh and costs $879.25, while a 95 percent furnace burns 632 therms and costs $947.37.',
      'Prices decide the winner. Electricity is about three times dearer per unit of heat than gas in many regions, so a heat pump needs a COP near that ratio to break even. The calculator shows the break-even COP for your prices. COP also falls on very cold days, so use a seasonal figure rather than the headline rating.',
      'This compares running cost only. Equipment, installation, rebates, air conditioning the heat pump also provides and a backup heat source all change the full picture. Use the annual heat need from your own bills if you can.',
    ],
    sections: [],
    faq: [
      { q: 'Is a heat pump cheaper than a gas furnace?', a: 'It depends on prices and COP. With the default 60 MMBtu, COP 3, $0.15 per kWh and $1.50 per therm, a heat pump costs $879.25 a year against $947.37 for a 95 percent furnace, saving $68.12.' },
      { q: 'What is the break-even COP?', a: 'The COP at which both cost the same. At the defaults it is 2.78, so a seasonal COP above that makes the heat pump cheaper.' },
      { q: 'How do I find my yearly heat need?', a: 'Multiply the therms you burn in a year by your furnace AFUE and by 0.1 to get MMBtu delivered.' },
      { q: 'Does this include purchase cost?', a: 'No. It covers running cost only, so compare it with installation prices and rebates separately.' },
    ],
    sources: [
      { label: 'U.S. Department of Energy: Heat pump systems', url: 'https://www.energy.gov/energysaver/heat-pump-systems' },
      { label: 'U.S. EIA: Units and calculators (BTU conversions)', url: 'https://www.eia.gov/energyexplained/units-and-calculators/' },
    ],
  },
  related: ['heating-fuel-cost', 'heating-cost', 'thermostat-setback', 'energy-upgrade-payback'],
  examples: [
    // kWh = 60e6/3412/3 = 5861.6647; cost x0.15 = 879.2497; therms = 60e6/1e5/0.95 = 631.5789; cost x1.5 = 947.3684; saving 68.1187; breakeven .15*1e5*.95/(3412*1.5) = 2.78429
    { values: { need: 60, cop: 3, rate: 0.15, gas: 1.5, afue: 95 }, expect: { hpKwh: 5861.66471277843, hpCost: 879.2497069167645, furnaceTherms: 631.578947368421, furnaceCost: 947.3684210526316, saving: 68.1187141358671, breakEven: 2.7842907385697537 }, tolerance: 1e-6 },
    // kWh = 40e6/3412/2 = 5861.6647; cost x0.2 = 1172.3329; therms = 40e6/1e5/0.8 = 500; cost 500; saving -672.3329
    { values: { need: 40, cop: 2, rate: 0.2, gas: 1, afue: 80 }, expect: { hpCost: 1172.3329425556858, furnaceCost: 500, saving: -672.3329425556858 }, tolerance: 1e-6 },
  ],
});
