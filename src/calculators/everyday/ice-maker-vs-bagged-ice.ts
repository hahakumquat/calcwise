import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'ice-maker-vs-bagged-ice',
  title: 'Ice Maker vs Bagged Ice Calculator',
  category: 'everyday',
  description: 'Compare bagged ice with a countertop ice maker. See the monthly cost of each, the yearly saving and how many months the machine takes to pay back.',
  keywords: ['ice maker vs bagged ice', 'countertop ice maker payback', 'bagged ice cost per month', 'is an ice maker worth it', 'cost of ice per pound'],
  updated: '2026-12-11',
  inputs: [
    { id: 'lbs', label: 'Ice used per month', type: 'number', suffix: 'lb', default: 40, min: 0, step: 5, info: 'Pounds of ice you go through in a month, including parties and coolers.' },
    { id: 'bagLb', label: 'Bag size', type: 'number', suffix: 'lb', default: 10, min: 0.5, step: 0.5, info: 'Weight of the bags you buy. 10 lb is common.' },
    { id: 'bagPrice', label: 'Price per bag', type: 'number', prefix: '$', default: 3.5, min: 0, step: 0.25, info: 'What one bag costs.' },
    { id: 'machine', label: 'Ice maker price', type: 'number', prefix: '$', default: 120, min: 0, step: 5, info: 'One-off cost of the machine.' },
    { id: 'runPerLb', label: 'Running cost per pound', type: 'number', prefix: '$', default: 0.02, min: 0, step: 0.005, info: 'Your estimate of the electricity and water to make a pound of ice.' },
  ],
  outputs: [
    { id: 'saveMonth', label: 'Saving per month', format: 'currency', primary: true, info: 'Bagged ice cost − ice maker running cost, each month.' },
    { id: 'bags', label: 'Bags per month', format: 'number', precision: 0, info: 'Ice used ÷ bag size, rounded up to whole bags.' },
    { id: 'bagCost', label: 'Bagged ice per month', format: 'currency', info: 'Bags × price per bag.' },
    { id: 'runCost', label: 'Ice maker per month', format: 'currency', info: 'Ice used × running cost per pound.' },
    { id: 'saveYear1', label: 'Net saving in year one', format: 'currency', info: 'Twelve months of saving − the machine price.' },
    { id: 'payback', label: 'Payback', format: 'number', precision: 1, suffix: 'months', info: 'Machine price ÷ monthly saving.' },
  ],
  compute: (v) => {
    const lbs = num(v.lbs), bagLb = num(v.bagLb), bagPrice = num(v.bagPrice), machine = num(v.machine), runPerLb = num(v.runPerLb);
    if ([lbs, bagLb, bagPrice, machine, runPerLb].some((x) => x === null)) return { saveMonth: null };
    if (lbs! < 0 || bagLb! <= 0 || bagPrice! < 0 || machine! < 0 || runPerLb! < 0) {
      return { saveMonth: null, error: 'Enter a bag size above 0 and all other values of 0 or more.' };
    }
    // Round before ceiling so exact divisions such as 40 / 10 do not land just over a whole number.
    const bags = Math.ceil(Math.round((lbs! / bagLb!) * 1e9) / 1e9);
    const bagCost = bags * bagPrice!;
    const runCost = lbs! * runPerLb!;
    const saveMonth = bagCost - runCost;
    if (saveMonth <= 0) {
      return { saveMonth: null, error: 'The ice maker never pays back here: making ice costs as much as the bags. Try more ice a month or a lower running cost.' };
    }
    const saveYear1 = saveMonth * 12 - machine!;
    const payback = machine! / saveMonth;
    return {
      saveMonth, bags, bagCost, runCost, saveYear1, payback,
      tone: saveYear1 >= 0 ? ('good' as const) : ('warn' as const),
      badge: machine! === 0 ? 'No machine cost' : `Pays back in ${fmt(payback, 1)} months`,
      note: `${bags} bags cost $${fmt(bagCost)} a month against $${fmt(runCost)} to make the ice yourself, a saving of $${fmt(saveMonth)} a month. Counter space, the time to make ice and the machine's lifespan are not counted.`,
      chart: {
        type: 'bar',
        title: 'Cost per month',
        categories: ['Bagged ice', 'Ice maker'],
        series: [{ name: 'Per month', values: [bagCost, runCost] }],
        format: { format: 'currency' },
        highlight: 1,
      },
      steps: [
        `Bags = ${fmt(lbs!, 0)} lb ÷ ${fmt(bagLb!, 1)} lb = ${bags} (rounded up)`,
        `Bagged ice = ${bags} × $${fmt(bagPrice!)} = $${fmt(bagCost)}`,
        `Ice maker = ${fmt(lbs!, 0)} lb × $${fmt(runPerLb!, 3)} = $${fmt(runCost)}`,
        `Saving = $${fmt(bagCost)} − $${fmt(runCost)} = $${fmt(saveMonth)} a month`,
        `Payback = $${fmt(machine!)} ÷ $${fmt(saveMonth)} = ${fmt(payback, 1)} months; year one = $${fmt(saveMonth * 12)} − $${fmt(machine!)} = $${fmt(saveYear1)}`,
      ],
    };
  },
  content: {
    formula: [
      'Bags = ceiling(ice used ÷ bag size)',
      'Bagged ice cost = bags × price per bag',
      'Ice maker cost = ice used × running cost per pound',
      'Saving a month = bagged ice cost − ice maker cost',
      'Payback months = machine price ÷ saving a month',
    ],
    body: [
      'Bagged ice is convenient but it is mostly water you are paying to freeze and carry. A countertop ice maker costs money up front, then very little per pound. This calculator compares the two for the amount of ice you actually use.',
      'Bags are rounded up to whole bags, because you cannot buy part of one. The running cost per pound is your own estimate of the power and water used. Light users may find the machine never pays back, and the calculator says so.',
      'Only money is counted. Machines make ice slowly and need cleaning, so the right choice also depends on how fast you need ice. Everything runs in your browser and nothing is stored.',
    ],
    faq: [
      { q: 'How many bags do I buy a month?', a: 'With the defaults, 40 lb ÷ 10 lb bags is 4 bags, costing 4 × $3.50 = $14.00 a month.' },
      { q: 'What does making the ice cost?', a: '40 lb at $0.02 a pound is $0.80 a month.' },
      { q: 'How much do I save a month?', a: '$14.00 − $0.80 is $13.20 a month.' },
      { q: 'When does a $120 ice maker pay back?', a: '$120 ÷ $13.20 is about 9.1 months. In year one you net $13.20 × 12 − $120 = $38.40.' },
    ],
  },
  related: ['party-ice-needed', 'sparkling-water-maker-payback', 'bottled-water-vs-filter'],
  examples: [
    // bags ceil(40/10)=4; bag 4*3.5=14; run 40*.02=.8; save 13.2; year1 158.4-120=38.4; payback 120/13.2=9.090909
    { values: { lbs: 40, bagLb: 10, bagPrice: 3.5, machine: 120, runPerLb: 0.02 }, expect: { bags: 4, bagCost: 14, runCost: 0.8, saveMonth: 13.2, saveYear1: 38.4, payback: 9.090909090909092 }, tolerance: 1e-6 },
    // bags ceil(25/8)=ceil(3.125)=4; bag 4*2.5=10; run 25*.02=.5; save 9.5; year1 114-90=24; payback 90/9.5=9.473684
    { values: { lbs: 25, bagLb: 8, bagPrice: 2.5, machine: 90, runPerLb: 0.02 }, expect: { bags: 4, bagCost: 10, runCost: 0.5, saveMonth: 9.5, saveYear1: 24, payback: 9.473684210526315 }, tolerance: 1e-6 },
  ],
});
