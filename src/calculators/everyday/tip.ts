import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'tip',
  title: 'Tip Calculator',
  category: 'everyday',
  description: 'Work out the tip and total for a restaurant bill and split it evenly between people.',
  keywords: ['gratuity', 'split the bill', 'restaurant tip', 'how much to tip', 'bill splitter'],
  popular: true,
  inputs: [
    { id: 'bill', label: 'Bill amount', type: 'number', prefix: '$', default: 85, min: 0, step: 0.01, info: 'The total on the check. Many people use the subtotal before tax; either is fine.' },
    { id: 'pct', label: 'Tip', type: 'number', suffix: '%', default: 18, min: 0, step: 1, info: 'The tip as a percentage of the bill. 15–20% is customary for table service in the US.' },
    { id: 'people', label: 'Number of people', type: 'number', default: 2, min: 1, step: 1, info: 'How many people are splitting the bill evenly. Use 1 if you are paying alone.' },
    { id: 'taxPct', label: 'Sales tax in the bill', type: 'number', suffix: '%', default: 0, min: 0, step: 0.1, optional: true, help: 'Only used with the pre-tax switch below.', info: 'The sales tax rate already included in the bill amount. Used only when you tip on the pre-tax amount.' },
    { id: 'preTax', label: 'Tip on the pre-tax amount', type: 'toggle', default: false, info: 'Works out the tip on the bill before sales tax: bill ÷ (1 + tax rate). You still pay the full bill plus that tip.' },
    { id: 'roundUp', label: 'Round each share up to the next dollar', type: 'toggle', default: false, info: 'Rounds every person’s share up to a whole dollar; the extra cents are added to the tip.' },
  ],
  outputs: [
    { id: 'tip', label: 'Tip', format: 'currency', primary: true, info: 'The total tip to leave for the whole table.' },
    { id: 'total', label: 'Total with tip', format: 'currency', info: 'Bill plus tip — the full amount paid.' },
    { id: 'perPerson', label: 'Each person pays', format: 'currency', info: 'Total with tip divided evenly between everyone.' },
    { id: 'tip15', label: 'Tip at 15%', format: 'currency', info: 'A 15% tip on the same base, for comparison.' },
    { id: 'tip18', label: 'Tip at 18%', format: 'currency', info: 'An 18% tip on the same base, for comparison.' },
    { id: 'tip20', label: 'Tip at 20%', format: 'currency', info: 'A 20% tip on the same base, for comparison.' },
    { id: 'tip25', label: 'Tip at 25%', format: 'currency', info: 'A 25% tip on the same base, for comparison.' },
    { id: 'tipPerPerson', label: 'Tip per person', format: 'currency', info: 'Each person’s share of the tip.' },
  ],
  compute: (v) => {
    const bill = num(v.bill);
    const pct = num(v.pct);
    const people = num(v.people);
    if (bill === null || pct === null || bill < 0 || pct < 0 || !people || people < 1 || !Number.isInteger(people)) return { tip: null };
    const taxPct = num(v.taxPct) ?? 0;
    if (taxPct < 0) return { tip: null };
    const base = v.preTax === 'on' ? bill / (1 + taxPct / 100) : bill;
    let tip = (base * pct) / 100;
    let share = (bill + tip) / people;
    let note: string | undefined;
    if (v.roundUp === 'on') {
      const rounded = Math.ceil(share - 1e-9);
      tip += (rounded - share) * people;
      share = rounded;
      if (base > 0) note = `Rounding up makes the effective tip ${((tip / base) * 100).toFixed(1)}%.`;
    }
    return {
      tip,
      total: bill + tip,
      perPerson: share,
      tip15: base * 0.15,
      tip18: base * 0.18,
      tip20: base * 0.2,
      tip25: base * 0.25,
      tipPerPerson: tip / people,
      chart: {
        type: 'donut',
        title: people > 1 ? 'Each person’s share' : 'What you pay',
        format: { format: 'currency' },
        slices: [
          { label: 'Bill', value: bill / people },
          { label: 'Tip', value: tip / people },
        ],
        centerValue: `$${share.toFixed(2)}`,
        centerLabel: people > 1 ? 'per person' : 'total',
      },
      note,
      steps: [base === bill ? `Tip = $${bill} × ${pct}% = $${((bill * pct) / 100).toFixed(2)}` : `Pre-tax amount = $${bill} ÷ ${1 + taxPct / 100} = $${base.toFixed(2)}; tip = ${pct}% × $${base.toFixed(2)} = $${((base * pct) / 100).toFixed(2)}`, `Total ÷ ${people} = $${share.toFixed(2)} each`],
    };
  },
  content: {
    formula: ['Tip = bill × tip % ÷ 100', 'Per person = (bill + tip) ÷ people'],
    body: [
      'Multiply the bill by the tip percentage, add it to the bill and divide by the number of people. Turn on rounding if you would rather each person pays a whole-dollar amount; the extra goes to the tip and the effective percentage is shown.',
      'In the United States, 15–20% is the usual range for table service, with 18–20% now common in cities. Many people tip on the pre-tax amount; if you want to, enter the subtotal before tax as the bill.',
      'Customs differ widely: in much of Europe a service charge is often already included, and in Japan tipping is generally not expected. Check the receipt for a service charge before adding a tip on top.',
    ],
    faq: [
      { q: 'What is a quick way to work out 20% in my head?', a: 'Move the decimal point one place left to get 10%, then double it. For a $64 bill, 10% is $6.40 and 20% is $12.80.' },
      { q: 'Should I tip on tax?', a: 'Etiquette guides generally say tipping on the pre-tax subtotal is fine. The difference is small — on a $100 meal with 8% tax it is about $1.50 at 18%.' },
      { q: 'Should I tip on the pre-tax or post-tax amount?', a: 'Both are common and etiquette guides accept either. Turn on the pre-tax switch and enter your tax rate to tip on the amount before tax. On an $85 bill that includes 8.5% tax, an 18% tip is $14.10 on the pre-tax amount versus $15.30 on the full bill.' },
      { q: 'Do I still tip if a service charge is already included?', a: 'Usually not, or only a little extra for exceptional service. Check the receipt: a mandatory service charge or auto-gratuity is already the tip, and adding a full tip on top means paying twice.' },
    ],
  },
  related: ['bill-splitter', 'unit-price', 'percentage', 'hours-worked'],
  examples: [
    { values: { bill: 85, pct: 18, people: 2, roundUp: 'off' }, expect: { tip: 15.3, total: 100.3, perPerson: 50.15, tipPerPerson: 7.65 } },
    // pre-tax: 85 / 1.085 = 78.3410; 18% = 14.1014; 20% = 15.6682; 15% = 11.7512; 25% = 19.5853
    { values: { bill: 85, pct: 18, people: 2, taxPct: 8.5, preTax: 'on', roundUp: 'off' }, expect: { tip: 14.10138, tip15: 11.75115, tip20: 15.6682, tip25: 19.58525 }, tolerance: 0.001 },
    { values: { bill: 85, pct: 18, people: 2, roundUp: 'on' }, expect: { perPerson: 51, total: 102, tip: 17 } },
  ],
});
