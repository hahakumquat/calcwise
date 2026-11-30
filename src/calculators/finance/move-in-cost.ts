import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'move-in-cost',
  title: 'Move-In Cost Calculator: Cash to Rent a New Place',
  seoTitle: 'Move-In Cost Calculator',
  metaDescription: 'Add up the cash needed to move into a rental: first and last month, deposit, fees, movers and setup. See the total, per person and in months of rent.',
  updated: '2026-11-30',
  category: 'finance',
  description: 'Total the cash due before you get the keys: rent up front, deposit, broker and application fees, pet deposit, utility setup, movers and basics.',
  keywords: ['move in cost calculator', 'how much cash to move into an apartment', 'first last and security deposit', 'upfront rental costs', 'apartment move in fees', 'cost to rent an apartment'],
  popular: false,
  inputs: [
    { id: 'rent', label: 'Monthly rent', type: 'number', prefix: '$', default: 1800, min: 0.01, step: 50, info: 'The monthly rent on the new place.' },
    { id: 'first', label: 'First month due at signing', type: 'toggle', default: true, info: 'On: the first month of rent is paid before move-in, which is the usual case.' },
    { id: 'last', label: 'Last month prepaid', type: 'number', suffix: 'months', default: 1, min: 0, step: 0.5, optional: true, info: 'Months of rent paid up front to cover the end of the lease. Use 0 if none is asked.' },
    { id: 'deposit', label: 'Security deposit', type: 'number', suffix: 'months', default: 1, min: 0, step: 0.5, optional: true, info: 'Months of rent held as a deposit. Rules on the limit vary by place, so check your local rules.' },
    { id: 'broker', label: 'Broker fee', type: 'number', suffix: 'months', default: 0, min: 0, step: 0.5, optional: true, info: 'Months of rent charged as a broker or finder fee. Use 0 if none.' },
    { id: 'application', label: 'Application and background fees', type: 'number', prefix: '$', default: 50, min: 0, step: 10, optional: true, info: 'Screening, credit check and application charges.' },
    { id: 'pet', label: 'Pet deposit or fee', type: 'number', prefix: '$', default: 300, min: 0, step: 50, optional: true, info: 'One-time pet deposit or fee. Use 0 if none.' },
    { id: 'utilities', label: 'Utility and internet setup', type: 'number', prefix: '$', default: 150, min: 0, step: 25, optional: true, info: 'Connection fees and deposits for power, gas, water and internet.' },
    { id: 'movers', label: 'Movers and truck', type: 'number', prefix: '$', default: 400, min: 0, step: 50, optional: true, info: 'Movers, truck rental, fuel and packing supplies.' },
    { id: 'furniture', label: 'Furniture and basics', type: 'number', prefix: '$', default: 0, min: 0, step: 100, optional: true, info: 'Anything you need to buy for the new place.' },
    { id: 'people', label: 'People sharing the costs', type: 'number', default: 1, min: 1, max: 20, step: 1, optional: true, info: 'Everything is split evenly, including the rent items. Use 1 if it is just you.' },
  ],
  outputs: [
    { id: 'total', label: 'Total cash needed', format: 'currency', primary: true, info: 'Rent items plus all the one-time dollar costs.' },
    { id: 'perPerson', label: 'Per person', format: 'currency', info: 'The total divided evenly by the number of people.' },
    { id: 'rentItems', label: 'Rent-based costs', format: 'currency', info: 'First month, last month, deposit and broker fee together.' },
    { id: 'otherItems', label: 'Other one-time costs', format: 'currency', info: 'Fees, pet deposit, setup, movers and furniture.' },
    { id: 'equivalents', label: 'In months of rent', format: 'number', precision: 2, suffix: 'months', info: 'The total divided by one month of rent. A quick way to see how big the upfront cost is.' },
  ],
  compute: (v) => {
    const rent = num(v.rent);
    if (rent === null) return { total: null };
    const first = v.first === 'off' ? 0 : 1;
    const last = num(v.last) ?? 0, dep = num(v.deposit) ?? 0, brk = num(v.broker) ?? 0;
    const app = num(v.application) ?? 0, pet = num(v.pet) ?? 0, util = num(v.utilities) ?? 0;
    const mov = num(v.movers) ?? 0, furn = num(v.furniture) ?? 0;
    const people = num(v.people) ?? 1;
    if (rent <= 0) return { total: null, error: 'Enter a monthly rent above zero.' };
    if ([last, dep, brk, app, pet, util, mov, furn].some((x) => x < 0)) return { total: null, error: 'Costs cannot be negative.' };
    if (people < 1) return { total: null, error: 'Enter at least one person.' };
    const rentMonths = first + last + dep + brk;
    const rentItems = rent * rentMonths;
    const otherItems = app + pet + util + mov + furn;
    const total = rentItems + otherItems;
    const perPerson = total / people;
    const equivalents = total / rent;
    const parts = [
      { label: 'First month', value: rent * first },
      { label: 'Last month', value: rent * last },
      { label: 'Security deposit', value: rent * dep },
      { label: 'Broker fee', value: rent * brk },
      { label: 'Fees and pet', value: app + pet },
      { label: 'Utility setup', value: util },
      { label: 'Movers', value: mov },
      { label: 'Furniture', value: furn },
    ].filter((s) => s.value > 0);
    return {
      total, perPerson, rentItems, otherItems, equivalents,
      tone: equivalents > 4 ? 'warn' : 'ok',
      badge: `${equivalents.toFixed(1)} months of rent up front`,
      chart: {
        type: 'donut',
        title: 'Where the cash goes',
        slices: parts,
        format: { format: 'currency' },
        centerLabel: 'Total',
        centerValue: money(total, 0),
      },
      steps: [
        `Rent items = ${money(rent, 0)} × (${first} + ${+last.toFixed(2)} + ${+dep.toFixed(2)} + ${+brk.toFixed(2)}) = ${money(rentItems)}`,
        `Other one-time costs = ${money(otherItems)}`,
        `Total = ${money(rentItems)} + ${money(otherItems)} = ${money(total)}`,
        ...(people > 1 ? [`Per person = ${money(total)} ÷ ${people} = ${money(perPerson)}`] : []),
      ],
      note: 'Every figure is your own entry. Deposit limits, broker fees and what is refundable depend on where you live and your lease, so check your local rules and the lease before you pay.',
    };
  },
  content: {
    formula: [
      'Rent items = rent × (first month + last month + deposit months + broker months)',
      'Total = rent items + application fees + pet deposit + setup + movers + furniture',
      'Per person = total ÷ people; in months of rent = total ÷ rent',
    ],
    body: [
      'The rent is rarely the biggest cheque you write when you move. First and last month, a security deposit and a broker fee can each be a full month of rent, and the one-time costs of moving in stack on top.',
      'Enter the rent and how many months of it are due up front, then the dollar costs. The calculator totals the cash, splits it if you are sharing and shows the result in months of rent so you can compare places quickly.',
      'The figures are your own entries and nothing here limits them. Rules on deposits and fees vary, so check your local rules and the lease. Nothing here is legal or financial advice.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'Rent is $1,800 with first month, last month and a deposit due, so three months or $5,400. Add $50 of application fees, a $300 pet deposit, $150 of utility setup and $400 for movers, $900 in all. The total is $6,300, or 3.5 months of rent. Shared by two people with everything split, that is $3,150 each.',
        ],
      },
    ],
    faq: [
      { q: 'How much cash do I need to move into an apartment?', a: 'Add up the rent due at signing, the deposit and any fees, then the moving costs. With $1,800 rent, first and last month and a deposit, plus $900 of other costs, the default total is $6,300, or 3.5 months of rent.' },
      { q: 'How much can a landlord ask for as a deposit?', a: 'It depends on where you live, and some places cap deposits or ban some fees. This calculator has no limits built in, so check your local rules and enter what your lease says.' },
      { q: 'How much should I keep after moving?', a: 'Keep a cushion beyond the move-in cash so one surprise does not become debt. The emergency fund calculator shows a target based on your monthly costs.' },
      { q: 'How are shared costs split?', a: 'Evenly. The total, including the rent items, is divided by the number of people. With two people the default $6,300 becomes $3,150 each.' },
    ],
    sources: [],
  },
  related: ['prorated-rent', 'security-deposit-return', 'moving-cost', 'rent-split', 'emergency-fund'],
  examples: [
    // rent items 1800*(1+1+1+0) = 5400; other 50+300+150+400+0 = 900; total 6300; 6300/1800 = 3.5
    { values: { rent: 1800, first: 'on', last: 1, deposit: 1, broker: 0, application: 50, pet: 300, utilities: 150, movers: 400, furniture: 0, people: 1 }, expect: { total: 6300, perPerson: 6300, rentItems: 5400, otherItems: 900, equivalents: 3.5 }, tolerance: 0.01 },
    // shared by 2: 6300 / 2 = 3150
    { values: { rent: 1800, first: 'on', last: 1, deposit: 1, broker: 0, application: 50, pet: 300, utilities: 150, movers: 400, furniture: 0, people: 2 }, expect: { total: 6300, perPerson: 3150 }, tolerance: 0.01 },
    // rent 2000 x (1 + 0 + 1.5 + 1) = 7000; other 75+0+100+600+1000 = 1775; total 8775; /2 = 4387.5; /2000 = 4.3875
    { values: { rent: 2000, first: 'on', last: 0, deposit: 1.5, broker: 1, application: 75, pet: 0, utilities: 100, movers: 600, furniture: 1000, people: 2 }, expect: { total: 8775, perPerson: 4387.5, rentItems: 7000, otherItems: 1775, equivalents: 4.3875 }, tolerance: 0.01 },
    // first month off: 1000 x (0 + 0 + 1 + 0) = 1000; other 0; total 1000
    { values: { rent: 1000, first: 'off', last: 0, deposit: 1, broker: 0, application: 0, pet: 0, utilities: 0, movers: 0, furniture: 0, people: 1 }, expect: { total: 1000, equivalents: 1 }, tolerance: 0.01 },
  ],
});
