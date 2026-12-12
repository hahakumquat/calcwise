import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { CURRENCY, money } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'child-dependent-care-credit',
  title: 'Child and Dependent Care Credit',
  category: 'finance',
  description: 'Estimate your child and dependent care tax credit from care costs, the expense cap, the lower earner\'s income, any FSA dollars and your tax bill.',
  keywords: ['child and dependent care credit calculator', 'form 2441 calculator', 'child care tax credit', 'dependent care credit', 'daycare tax credit'],
  updated: '2026-12-12',
  popular: false,
  inputs: [
    { id: 'expenses', label: 'Care expenses paid in the year', type: 'number', prefix: '$', default: 4800, min: 0, step: 100, info: 'Daycare, after-school care or day camp so you could work. Not overnight camp or school tuition.' },
    { id: 'persons', label: 'Qualifying persons', type: 'number', default: 1, min: 0, max: 10, step: 1, info: 'Children under 13 or dependents who cannot care for themselves. Only up to 2 count toward the cap.' },
    { id: 'cap', label: 'Expense cap per person', type: 'number', prefix: '$', default: 3000, min: 0, step: 100, info: 'Check the IRS figure for your year on the Form 2441 instructions.' },
    { id: 'earned', label: 'Lower earner\'s earned income', type: 'number', prefix: '$', default: 38000, min: 0, step: 1000, info: 'For a couple, the smaller of the two earned incomes. Expenses cannot exceed it.' },
    { id: 'rate', label: 'Credit rate', type: 'number', suffix: '%', default: 20, min: 0, max: 100, step: 1, info: 'Depends on your income. Look up your rate in the Form 2441 instructions, since the IRS figure can change.' },
    { id: 'fsa', label: 'Dependent-care FSA dollars used', type: 'number', prefix: '$', default: 0, min: 0, step: 100, info: 'Money you paid through an employer FSA cannot also count toward the credit.' },
    { id: 'tax', label: 'Income tax before credits', type: 'number', prefix: '$', default: 5000, min: 0, step: 100, info: 'The credit is not refundable, so it cannot be more than this.' },
  ],
  outputs: [
    { id: 'credit', label: 'Estimated credit', format: 'currency', precision: 2, primary: true, info: 'Counted expenses × credit rate, limited to your tax.' },
    { id: 'counted', label: 'Expenses that count', format: 'currency', precision: 2, info: 'The smallest of your expenses after FSA, the cap and the lower earner\'s income.' },
    { id: 'unused', label: 'Expenses that earn no credit', format: 'currency', precision: 2, info: 'Expenses after FSA minus the amount that counts.' },
    { id: 'raw', label: 'Credit if tax were unlimited', format: 'currency', precision: 2, info: 'Counted expenses × rate, before the tax limit.' },
    { id: 'limit', label: 'What limited the credit', format: 'text', info: 'The smallest limit that applied.' },
  ],
  compute: (v) => {
    const exp = num(v.expenses);
    const p = num(v.persons);
    const cap = num(v.cap);
    const earned = num(v.earned);
    const rate = num(v.rate);
    const fsa = num(v.fsa);
    const tax = num(v.tax);
    const all = [exp, p, cap, earned, rate, fsa, tax];
    if (all.some((x) => x === null || (x as number) < 0)) return { credit: null };
    const persons = Math.min(Math.floor(p!), 2);
    const capTotal = Math.max(0, cap! * persons - fsa!);
    const afterFsa = Math.max(0, exp! - fsa!);
    const counted = Math.max(0, Math.min(afterFsa, capTotal, earned!));
    const raw = counted * (Math.min(rate!, 100) / 100);
    const credit = Math.min(raw, tax!);
    const unused = afterFsa - counted;
    let limit = 'Nothing: all expenses count';
    if (credit < raw) limit = 'Your tax bill (credit is not refundable)';
    else if (counted < afterFsa) limit = counted === earned! && earned! <= capTotal ? 'Lower earner\'s income' : 'Expense cap';
    return {
      credit,
      counted,
      unused,
      raw,
      limit,
      tone: credit > 0 ? 'good' : 'warn',
      badge: credit === 0 ? 'No credit' : credit < raw ? 'Limited by your tax' : 'Full credit',
      note: `${money(counted)} of expenses count at ${rate}%. Estimate, not tax advice: check the cap and rate for your year on Form 2441.`,
      chart: {
        type: 'bar' as const,
        title: 'Where your care expenses go',
        categories: ['Expenses'],
        series: [
          { name: 'Counts toward credit', values: [counted] },
          { name: 'No credit', values: [unused] },
          { name: 'Paid through FSA', values: [Math.min(fsa!, exp!)] },
        ],
        format: CURRENCY,
        stacked: true,
      },
      steps: [
        `Cap total = ${money(cap!)} × ${persons} − ${money(fsa!)} FSA = ${money(capTotal)}`,
        `Counted = smallest of ${money(afterFsa)} expenses after FSA, ${money(capTotal)} cap, ${money(earned!)} earned income = ${money(counted)}`,
        `Credit before tax limit = ${money(counted)} × ${rate}% = ${money(raw)}`,
        `Credit = smaller of ${money(raw)} and ${money(tax!)} tax = ${money(credit)}`,
      ],
    };
  },
  content: {
    formula: [
      'Cap total = expense cap × qualifying persons (max 2) − FSA dollars',
      'Counted expenses = smallest of (expenses − FSA), cap total and lower earner\'s income',
      'Credit = smaller of (counted expenses × rate) and your income tax',
    ],
    body: [
      'The child and dependent care credit gives back a share of what you paid for care so you could work. The IRS caps the expenses per person, counts at most two people, and limits the expenses to the lower earner\'s income.',
      'Example: $4,800 of daycare for one child with a $3,000 cap counts $3,000. At a 20% rate the credit is $600 and $1,800 of expenses earn nothing. If $2,000 came through a dependent-care FSA, the cap total drops to $1,000 and the credit to $200.',
      'The cap and rate are inputs: check the Form 2441 instructions for your year. Who qualifies is not checked. This is an estimate, not tax advice. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'Who is a qualifying person?', a: 'Generally a child under 13 or a spouse or dependent who cannot care for themselves. Check the IRS rules for your case.' },
      { q: 'Why does an FSA reduce the credit?', a: 'The same dollars cannot be used twice. FSA money is subtracted from both your expenses and the cap total, so with $2,000 of FSA the default example falls from $600 to $200.' },
      { q: 'Does the lower earner matter?', a: 'Yes. Counted expenses cannot exceed the lower earner\'s earned income, so a part-time or low-earning partner can shrink the credit.' },
      { q: 'Is the credit refundable?', a: 'No. The federal credit only reduces tax you owe, so this calculator caps it at your income tax before credits.' },
      { q: 'Where do the cap and rate come from?', a: 'The IRS Form 2441 instructions. Both are editable here, so check the IRS figure for your year.' },
    ],
    sources: [
      { label: 'IRS: Child and Dependent Care Credit', url: 'https://www.irs.gov/taxtopics/tc602' },
    ],
  },
  related: ['dependent-care-fsa', 'child-tax-credit', 'baby-first-year-cost'],
  examples: [
    // cap total 3000; counted min(4800,3000,38000)=3000; raw 600; unused 1800
    { values: { expenses: 4800, persons: 1, cap: 3000, earned: 38000, rate: 20, fsa: 0, tax: 5000 }, expect: { credit: 600, counted: 3000, unused: 1800, raw: 600, limit: 'Expense cap' } },
    // FSA 2000: cap total 1000; counted min(2800,1000,38000)=1000; credit 200; unused 1800
    { values: { expenses: 4800, persons: 1, cap: 3000, earned: 38000, rate: 20, fsa: 2000, tax: 5000 }, expect: { credit: 200, counted: 1000, unused: 1800, raw: 200 } },
    // tax limit: counted 6000 (2 persons), raw 1200, tax 400 -> credit 400
    { values: { expenses: 9000, persons: 3, cap: 3000, earned: 60000, rate: 20, fsa: 0, tax: 400 }, expect: { credit: 400, counted: 6000, unused: 3000, raw: 1200 } },
    // lower earner 1500: counted 1500, raw 300, unused 3300
    { values: { expenses: 4800, persons: 1, cap: 3000, earned: 1500, rate: 20, fsa: 0, tax: 5000 }, expect: { credit: 300, counted: 1500, unused: 3300, limit: 'Lower earner\'s income' } },
  ],
});
