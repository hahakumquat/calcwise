import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'snowbird-winter-cost',
  title: 'Snowbird Winter Cost Calculator',
  category: 'finance',
  description: 'Thinking of wintering somewhere warm? See the net extra cost of the stay after the home utilities and living costs you save while you are away.',
  keywords: ['snowbird budget', 'cost to winter in florida', 'snowbird winter cost calculator', 'winter away from home cost', 'snowbird calculator'],
  updated: '2026-12-12',
  popular: false,
  inputs: [
    { id: 'months', label: 'Months away', type: 'number', default: 3, min: 1, max: 12, step: 1, info: 'How long you stay in the warm place.' },
    { id: 'rent', label: 'Rent in the warm place, per month', type: 'number', prefix: '$', default: 2200, min: 0, step: 50, info: 'The monthly rent for your winter home.' },
    { id: 'other', label: 'Other living costs there, per month', type: 'number', prefix: '$', default: 1200, min: 0, step: 50, info: 'Food, fuel, activities, utilities and anything else you pay there.' },
    { id: 'travel', label: 'Round-trip travel', type: 'number', prefix: '$', default: 600, min: 0, step: 50, info: 'Gas, flights or shipping for the whole trip, both ways.' },
    { id: 'utilities', label: 'Heating and utilities saved at home, per month', type: 'number', prefix: '$', default: 250, min: 0, step: 25, info: 'What you save by turning the heat down while you are away.' },
    { id: 'avoided', label: 'Home living costs avoided, per month', type: 'number', prefix: '$', default: 900, min: 0, step: 50, info: 'Food, fuel and other spending you no longer do at home.' },
  ],
  outputs: [
    { id: 'net', label: 'Net extra cost of the stay', format: 'currency', precision: 0, primary: true, info: 'Gross cost of the stay minus the savings at home.' },
    { id: 'gross', label: 'Gross cost of the stay', format: 'currency', precision: 0, info: 'Months × (rent + other costs) + travel.' },
    { id: 'saved', label: 'Savings at home', format: 'currency', precision: 0, info: 'Months × (utilities saved + living costs avoided).' },
    { id: 'perMonth', label: 'Net extra per month', format: 'currency', precision: 0, info: 'Net extra cost divided by months away.' },
  ],
  compute: (v) => {
    const months = num(v.months);
    const rent = num(v.rent);
    const other = num(v.other);
    const travel = num(v.travel);
    const utilities = num(v.utilities);
    const avoided = num(v.avoided);
    if (months === null || rent === null || other === null || travel === null || utilities === null || avoided === null) return { net: null };
    if (months < 1 || rent < 0 || other < 0 || travel < 0 || utilities < 0 || avoided < 0) return { net: null };
    const gross = months * (rent + other) + travel;
    const saved = months * (utilities + avoided);
    const net = gross - saved;
    const perMonth = net / months;
    const mon = +months.toFixed(3);
    return {
      net,
      gross,
      saved,
      perMonth,
      tone: net <= 0 ? 'good' : 'warn',
      badge: net <= 0 ? 'Costs less than staying home' : `${money(perMonth, 0)} a month extra`,
      chart: {
        type: 'bar',
        title: 'Cost of the stay versus savings at home',
        categories: ['Gross cost of the stay', 'Savings at home', 'Net extra cost'],
        series: [{ name: 'Cost', values: [gross, saved, net] }],
        format: { format: 'currency', precision: 0 },
        highlight: 2,
      },
      steps: [
        `Gross = ${mon} × (${money(rent, 0)} + ${money(other, 0)}) + ${money(travel, 0)} = ${money(gross, 0)}`,
        `Saved at home = ${mon} × (${money(utilities, 0)} + ${money(avoided, 0)}) = ${money(saved, 0)}`,
        `Net extra = ${money(gross, 0)} − ${money(saved, 0)} = ${money(net, 0)}`,
        `Per month = ${money(net, 0)} ÷ ${mon} = ${money(perMonth, 0)}`,
      ],
      note: 'Your home mortgage or rent keeps running and is not counted. Health insurance, taxes and residency rules are not modelled. This is an estimate, not financial or tax advice.',
    };
  },
  content: {
    formula: [
      'Gross cost = months × (rent there + other costs there) + round-trip travel',
      'Savings at home = months × (utilities saved + living costs avoided)',
      'Net extra cost = gross cost − savings at home',
      'Net extra per month = net extra cost ÷ months away',
    ],
    body: [
      'A winter away is not the full price of the rental. While you are gone you spend less on heat, power, groceries and fuel at home, and those savings offset part of the bill. This calculator nets them out so you see the extra you actually pay.',
      'With the defaults, three months at $2,200 rent and $1,200 of other costs is $10,200, plus $600 of travel, so $10,800 gross. Three months of $250 utilities and $900 living costs saved at home is $3,450. The net extra cost is $7,350, or $2,450 a month.',
      'Costs that carry on at home, such as a mortgage, rent, property tax and insurance, are not counted because you pay them either way. Every figure here is your own input, so replace the defaults with real quotes. This is general arithmetic, not financial or tax advice.',
    ],
    faq: [
      { q: 'Do I still pay my home mortgage while I am away?', a: 'Yes. Your mortgage or rent at home keeps running whether you are there or not, so this calculator leaves it out. Only the costs that change while you are away are counted.' },
      { q: 'What does the default example cost?', a: 'Three months with $2,200 rent, $1,200 other costs and $600 travel is $10,800 gross. After $3,450 saved at home, the net extra cost is $7,350, or $2,450 a month.' },
      { q: 'What about health insurance out of state?', a: 'Not modelled. Check whether your plan\'s network covers care where you will stay, and add any extra cost to the other living costs line.' },
      { q: 'Do taxes and residency rules matter?', a: 'They can. Rules about days spent in a state differ and are not modelled here. This is not tax advice, so check with a tax professional if you split your year between places.' },
      { q: 'Can the net cost be negative?', a: 'Yes. If the savings at home are larger than the cost of the stay, the result is negative and the badge shows that the stay costs less than staying home.' },
    ],
    sources: [],
  },
  related: ['cost-of-living-salary', 'remote-work-savings', 'heating-cost', 'trip-cost-split-by-nights'],
  examples: [
    {
      // python: gross 3*(2200+1200)+600 = 10800; saved 3*(250+900) = 3450; net 7350; per month 7350/3 = 2450
      values: { months: 3, rent: 2200, other: 1200, travel: 600, utilities: 250, avoided: 900 },
      expect: { net: 7350, gross: 10800, saved: 3450, perMonth: 2450 },
      tolerance: 1e-6,
    },
    {
      // 2 months: gross 2*(1000+500)+0 = 3000; saved 2*(400+1100) = 3000; net 0; per month 0
      values: { months: 2, rent: 1000, other: 500, travel: 0, utilities: 400, avoided: 1100 },
      expect: { net: 0, gross: 3000, saved: 3000, perMonth: 0 },
      tolerance: 1e-6,
    },
  ],
});
