import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'clothesline-vs-dryer-savings',
  title: 'Clothesline vs Dryer Savings Calculator',
  category: 'everyday',
  description: 'See what line-drying saves versus a tumble dryer. Enter loads, dryer kWh and your power price for yearly savings and the clothesline payback in months.',
  keywords: ['clothesline vs dryer', 'line drying savings', 'cost to run a dryer per year', 'drying rack payback', 'dryer cost per load'],
  updated: '2026-12-11',
  inputs: [
    { id: 'loads', label: 'Dryer loads per week', type: 'number', default: 5, min: 0, step: 1, info: 'How many loads you dry in a typical week.' },
    { id: 'kwh', label: 'Energy per dryer load', type: 'number', suffix: 'kWh', default: 3, min: 0, step: 0.1, info: 'Check your dryer label or a plug-in meter. Many electric dryers use roughly 2 to 4 kWh a load.' },
    { id: 'rate', label: 'Electricity price', type: 'number', prefix: '$', suffix: 'per kWh', default: 0.16, min: 0, step: 0.01, info: 'Your rate per kilowatt-hour from your bill.' },
    { id: 'pct', label: 'Share of loads you would line-dry', type: 'number', suffix: '%', default: 60, min: 0, max: 100, step: 5, info: 'Your own estimate. Winter and rainy weeks may stay in the dryer.' },
    { id: 'setup', label: 'Clothesline or rack cost', type: 'number', prefix: '$', default: 30, min: 0, step: 5, info: 'One-off cost of the line, rack or pegs.' },
  ],
  outputs: [
    { id: 'saveYear', label: 'Saving per year', format: 'currency', primary: true, info: 'Dryer cost a year × share of loads line-dried.' },
    { id: 'perLoad', label: 'Dryer cost per load', format: 'currency', info: 'kWh per load × price per kWh.' },
    { id: 'dryerYear', label: 'Dryer cost per year', format: 'currency', info: 'Loads a week × 52 × cost per load.' },
    { id: 'payback', label: 'Payback', format: 'number', precision: 1, suffix: 'months', info: 'Setup cost ÷ monthly saving.' },
  ],
  compute: (v) => {
    const loads = num(v.loads), kwh = num(v.kwh), rate = num(v.rate), pct = num(v.pct), setup = num(v.setup);
    if ([loads, kwh, rate, pct, setup].some((x) => x === null)) return { saveYear: null };
    if (loads! < 0 || kwh! < 0 || rate! < 0 || pct! < 0 || pct! > 100 || setup! < 0) {
      return { saveYear: null, error: 'Enter values of 0 or more, with the share of loads between 0 and 100.' };
    }
    const perLoad = kwh! * rate!;
    const dryerYear = loads! * 52 * perLoad;
    const saveYear = (dryerYear * pct!) / 100;
    if (saveYear <= 0) return { saveYear: null, error: 'There is nothing to save with these numbers. Raise the loads, energy, price or share line-dried above 0.' };
    const payback = setup! / (saveYear / 12);
    return {
      saveYear, perLoad, dryerYear, payback,
      tone: 'good' as const,
      badge: setup! === 0 ? 'No setup cost' : `Pays back in ${fmt(payback, 1)} months`,
      note: `Dryer loads cost $${fmt(perLoad)} each, or $${fmt(dryerYear)} a year. Line-drying ${fmt(pct!, 0)}% of them saves $${fmt(saveYear)} a year. Wear on clothes and the time to hang them are not counted.`,
      chart: {
        type: 'bar',
        title: 'Yearly drying cost',
        categories: ['All in dryer', 'With line-drying'],
        series: [{ name: 'Per year', values: [dryerYear, dryerYear - saveYear] }],
        format: { format: 'currency' },
        highlight: 1,
      },
      steps: [
        `Cost per load = ${fmt(kwh!, 1)} kWh × $${fmt(rate!)} = $${fmt(perLoad)}`,
        `Dryer a year = ${fmt(loads!, 0)} loads × 52 × $${fmt(perLoad)} = $${fmt(dryerYear)}`,
        `Saving = $${fmt(dryerYear)} × ${fmt(pct!, 0)}% = $${fmt(saveYear)}`,
        `Payback = $${fmt(setup!)} ÷ ($${fmt(saveYear)} ÷ 12) = ${fmt(payback, 1)} months`,
      ],
    };
  },
  content: {
    formula: [
      'Cost per load = kWh per load × price per kWh',
      'Dryer cost a year = loads a week × 52 × cost per load',
      'Saving a year = dryer cost a year × share line-dried ÷ 100',
      'Payback months = setup cost ÷ (saving a year ÷ 12)',
    ],
    body: [
      'A tumble dryer is one of the more power-hungry things in a home. Line-drying a load swaps that electricity for a few pegs and some fresh air. This calculator turns your loads, your dryer energy and your power price into a yearly saving, then divides the cost of a line or rack by that saving to give a payback time.',
      'The share of loads you would line-dry is your own estimate. Cold, wet weeks and busy days will keep some loads in the dryer. If you use a gas dryer, enter an equivalent cost per load as the energy and price, or multiply your gas cost per load into the price with energy set to 1.',
      'Only electricity is counted. Time spent hanging washing, the effect on fabrics and any pollen or space concerns are left out. Everything runs in your browser and nothing is stored.',
    ],
    faq: [
      { q: 'How much does one dryer load cost?', a: 'With the defaults, 3 kWh at $0.16 per kWh is $0.48 a load.' },
      { q: 'How much does the dryer cost per year?', a: '5 loads a week × 52 weeks × $0.48 is $124.80 a year.' },
      { q: 'How much would I save by line-drying 60% of loads?', a: '60% of $124.80 is $74.88 a year.' },
      { q: 'How long does a $30 clothesline take to pay back?', a: '$74.88 a year is $6.24 a month, so $30 pays back in about 4.8 months.' },
    ],
  },
  related: ['laundry-cost', 'dryer-balls-vs-sheets', 'cold-wash-savings'],
  examples: [
    // perLoad 3*.16=.48; dryerYear 5*52*.48=124.8; save 124.8*.6=74.88; payback 30/(74.88/12)=30/6.24=4.807692
    { values: { loads: 5, kwh: 3, rate: 0.16, pct: 60, setup: 30 }, expect: { perLoad: 0.48, dryerYear: 124.8, saveYear: 74.88, payback: 4.807692307692308 }, tolerance: 1e-6 },
    // perLoad 2.5*.2=.5; dryerYear 4*52*.5=104; save 52; payback 40/(52/12)=9.230769
    { values: { loads: 4, kwh: 2.5, rate: 0.2, pct: 50, setup: 40 }, expect: { perLoad: 0.5, dryerYear: 104, saveYear: 52, payback: 9.230769230769232 }, tolerance: 1e-6 },
  ],
});
