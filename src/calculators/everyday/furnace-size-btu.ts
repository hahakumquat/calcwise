import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { pct } from '../../lib/helpers/finance';

const fmt = (n: number, d = 0) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });
const SIZES = [40000, 60000, 80000, 100000, 120000, 140000];

export default defineCalculator({
  slug: 'furnace-size-btu',
  title: 'What Size Furnace Do I Need?',
  category: 'everyday',
  description: 'Estimate the furnace size in BTU you need from floor area, ceiling height, climate and AFUE, then see the next standard size up and how much it oversizes.',
  keywords: ['what size furnace do i need', 'furnace size calculator', 'furnace btu calculator', 'furnace sizing by square foot', 'how many btu to heat my house', 'afue furnace size'],
  updated: '2026-12-12',
  popular: false,
  inputs: [
    { id: 'area', label: 'Heated floor area', type: 'number', suffix: 'sq ft', default: 2000, min: 0, step: 50, info: 'Only the space the furnace heats.' },
    { id: 'ceiling', label: 'Ceiling height', type: 'number', suffix: 'ft', default: 8, min: 0, step: 0.5, info: 'The calculation scales the load from an 8 ft ceiling.' },
    { id: 'perSqFt', label: 'Heat needed per square foot', type: 'number', suffix: 'BTU/h', default: 40, min: 0, step: 1, info: 'An editable rule of thumb. Roughly 25 to 35 in warm climates, 35 to 45 in mixed, 45 to 60 in cold. A Manual J calculation is better.' },
    { id: 'afue', label: 'Furnace efficiency (AFUE)', type: 'number', suffix: '%', default: 96, min: 1, max: 100, step: 1, info: 'On the yellow EnergyGuide label. Older furnaces are often 80% or less.' },
  ],
  outputs: [
    { id: 'load', label: 'Heating load (heat output needed)', format: 'number', precision: 0, suffix: 'BTU/h', primary: true, info: 'Area × BTU per sq ft × ceiling ÷ 8.' },
    { id: 'input', label: 'Furnace input rating needed', format: 'number', precision: 0, suffix: 'BTU/h', info: 'Load ÷ AFUE. This is the number printed on furnaces.' },
    { id: 'size', label: 'Next standard size up (input)', format: 'text', info: 'The smallest of 40,000, 60,000, 80,000, 100,000, 120,000 or 140,000 that covers the input needed.' },
    { id: 'delivered', label: 'Heat output of that size', format: 'number', precision: 0, suffix: 'BTU/h', info: 'Size × AFUE.' },
    { id: 'over', label: 'Extra output over the load', format: 'percent', precision: 1, info: 'Output of that size ÷ load − 1. 0% means an exact match.' },
  ],
  compute: (v) => {
    const a = num(v.area), c = num(v.ceiling), p = num(v.perSqFt), e = num(v.afue);
    if ([a, c, p, e].some((x) => x === null)) return { load: null };
    const [area, ceil, per, afuePct] = [a, c, p, e] as number[];
    if (area <= 0 || ceil <= 0 || per <= 0) return { load: null, error: 'Area, ceiling height and BTU per square foot must all be above zero.' };
    if (afuePct <= 0 || afuePct > 100) return { load: null, error: 'AFUE must be above 0 and at most 100%.' };
    const afue = afuePct / 100;
    const load = (area * per * ceil) / 8;
    const input = load / afue;
    const size = SIZES.find((s) => s >= input);
    const steps = [
      `Load = ${fmt(area)} × ${fmt(per, 1)} × ${fmt(ceil, 1)} ÷ 8 = ${fmt(load)} BTU/h`,
      `Input needed = ${fmt(load)} ÷ ${fmt(afue, 2)} = ${fmt(input)} BTU/h`,
    ];
    if (size === undefined) {
      return {
        load, input, size: 'Talk to an installer', delivered: null, over: null,
        tone: 'warn', badge: 'Above 140,000 BTU/h input',
        note: 'This is larger than common single furnaces. Have a contractor run a Manual J load calculation, and check the envelope first: air sealing and insulation can cut the load a lot.',
        steps: [...steps, 'Input needed is above 140,000 BTU/h, the largest standard size listed.'],
      };
    }
    const delivered = size * afue;
    const over = delivered / load - 1;
    steps.push(
      `Next standard size up = ${fmt(size)} BTU/h input`,
      `Output = ${fmt(size)} × ${fmt(afue, 2)} = ${fmt(delivered)} BTU/h`,
      `Extra output = ${fmt(delivered)} ÷ ${fmt(load)} − 1 = ${pct(over, 1)}`,
    );
    return {
      load, input, size: `${fmt(size)} BTU/h`, delivered, over,
      tone: over <= 0.25 ? 'good' : over <= 0.4 ? 'ok' : 'warn',
      badge: `Look at ${fmt(size)} BTU/h input`,
      note: 'This is a rule-of-thumb estimate. Ask a contractor for a Manual J load calculation before you buy, because insulation, windows, air leaks and climate all change the answer.',
      chart: {
        type: 'bar' as const,
        title: 'Heat needed vs heat delivered (BTU/h)',
        categories: ['Heating load', 'Furnace output'],
        series: [{ name: 'BTU/h', values: [load, delivered] }],
        format: { format: 'integer' as const },
        highlight: 0,
      },
      steps,
    };
  },
  content: {
    formula: [
      'Load (BTU/h) = floor area × BTU per sq ft × (ceiling height ÷ 8)',
      'Input needed = load ÷ AFUE',
      'Next size = smallest of 40,000, 60,000, 80,000, 100,000, 120,000, 140,000 that is at least the input needed',
      'Extra output = (size × AFUE) ÷ load − 1',
    ],
    body: [
      'A furnace has two ratings. Input is the fuel it burns per hour. Output is the heat that reaches your house, which is input times AFUE. Your home needs a certain output (the load), so the input you buy is the load divided by AFUE.',
      'Example: 2,000 sq ft, 8 ft ceilings, 40 BTU/h per sq ft and 96% AFUE gives a load of 80,000 BTU/h. Input needed is 83,333 BTU/h, so the next standard size is 100,000 BTU/h. That delivers 96,000 BTU/h, which is 20.0% more than the load.',
      'The 40 BTU per sq ft figure is an editable rule of thumb, not a sourced standard. Roughly 25 to 35 suits warm climates, 35 to 45 mixed, and 45 to 60 cold, based on common contractor rules. Change it to match your climate and house.',
      'A bigger furnace is not safer. An oversized one turns on and off too often, heats unevenly and wears faster. Two-stage and modulating furnaces cope better, but the right answer is a Manual J load calculation by a contractor. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'Is square footage enough to size a furnace?', a: 'No. Insulation, windows, air leaks, ducts and climate all matter. This page is a rough estimate. Ask a contractor for a Manual J load calculation.' },
      { q: 'Why not just buy a bigger furnace?', a: 'An oversized furnace short-cycles, heats unevenly, costs more up front and wears faster. Here the extra output is measured as furnace output ÷ heating load − 1, so the example 100,000 BTU/h furnace at 96% AFUE gives 96,000 ÷ 80,000 − 1 = 20.0%.' },
      { q: 'What is AFUE?', a: 'Annual fuel utilization efficiency: the share of fuel turned into heat for your home. A 96% furnace delivers 96,000 BTU/h from 100,000 BTU/h of input. It is on the yellow EnergyGuide label.' },
      { q: 'Does this work for a heat pump?', a: 'No. Heat pumps are sized in tons and by the heating load at your design temperature, and their output changes with outdoor temperature. Use a contractor load calculation.' },
      { q: 'What if the result says to talk to an installer?', a: 'The input needed is above 140,000 BTU/h, the largest size listed. Check whether the BTU per sq ft figure is too high, then get a Manual J calculation.' },
    ],
    sources: [
      { label: 'ACCA: Manual J residential load calculation', url: 'https://www.acca.org/standards/technical-manuals/manual-j' },
      { label: 'US DOE: Furnaces and boilers', url: 'https://www.energy.gov/energysaver/furnaces-and-boilers' },
    ],
  },
  related: ['space-heater-size', 'heating-cost', 'heat-pump-vs-furnace-cost', 'furnace-filter-cost'],
  examples: [
    // load 2000*40*8/8=80000; input 80000/0.96=83333.33; size 100000; out 96000; over 96000/80000-1=0.2
    { values: { area: 2000, ceiling: 8, perSqFt: 40, afue: 96 }, expect: { load: 80000, input: 83333.33333333333, size: '100,000 BTU/h', delivered: 96000, over: 0.2 }, tolerance: 0.001 },
    // load 1500*45=67500; input 67500/0.8=84375; size 100000; out 80000; over 80000/67500-1=0.185185
    { values: { area: 1500, ceiling: 8, perSqFt: 45, afue: 80 }, expect: { load: 67500, input: 84375, size: '100,000 BTU/h', delivered: 80000, over: 0.18518518518518517 }, tolerance: 0.001 },
    // load 1200*30=36000; input 36000/0.96=37500; size 40000; out 38400; over 38400/36000-1=0.066667
    { values: { area: 1200, ceiling: 8, perSqFt: 30, afue: 96 }, expect: { load: 36000, input: 37500, size: '40,000 BTU/h', delivered: 38400, over: 0.06666666666666667 }, tolerance: 0.001 },
  ],
});
