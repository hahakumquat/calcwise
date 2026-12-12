import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const money = (n: number) => '$' + Math.round(n).toLocaleString('en-US');

export default defineCalculator({
  slug: '529-to-roth-rollover',
  title: '529 to Roth IRA Rollover Calculator',
  category: 'finance',
  description: 'See how much of a leftover 529 balance can move to a Roth IRA, how much per year under the IRA limit, and how many years the rollover takes.',
  keywords: ['529 to roth ira rollover', '529 to roth calculator', 'secure 2.0 529 rollover', '529 roth rollover limit', 'leftover 529 funds'],
  updated: '2026-12-12',
  inputs: [
    { id: 'balance', label: '529 balance', type: 'number', prefix: '$', default: 40000, min: 0, step: 1000, info: 'The current balance of the 529 account you want to roll over from.' },
    { id: 'recent', label: 'Contributions and earnings from the last 5 years', type: 'number', prefix: '$', default: 8000, min: 0, step: 500, info: 'Money contributed in the last 5 years, plus the earnings on it, is generally not eligible. Check your plan statement and the IRS rules.' },
    { id: 'cap', label: 'Lifetime rollover cap', type: 'number', prefix: '$', default: 35000, min: 0, step: 1000, info: 'SECURE 2.0 sets a lifetime cap per beneficiary. The default is a placeholder, so check irs.gov and edit it if needed.' },
    { id: 'limit', label: 'Annual IRA contribution limit', type: 'number', prefix: '$', default: 7500, min: 0, step: 500, info: 'The yearly IRA limit changes over time. The default is a placeholder, so check irs.gov and edit it if needed.' },
    { id: 'other', label: 'Other IRA contributions this year', type: 'number', prefix: '$', default: 0, min: 0, step: 500, info: 'Anything the beneficiary already put into a traditional or Roth IRA each year. It uses up part of the same annual limit.' },
  ],
  outputs: [
    { id: 'amount', label: 'Eligible to roll over', format: 'currency', precision: 0, primary: true, info: 'The smaller of (balance − recent contributions and earnings) and the lifetime cap.' },
    { id: 'yearly', label: 'Rollover per year', format: 'currency', precision: 0, info: 'IRA limit − other IRA contributions, never below zero.' },
    { id: 'years', label: 'Years to finish', format: 'text', info: 'Eligible amount ÷ yearly amount, rounded up.' },
    { id: 'last', label: 'Final year amount', format: 'currency', precision: 0, info: 'What is left to roll over in the last year.' },
  ],
  compute: (v) => {
    const b = num(v.balance), r = num(v.recent), c = num(v.cap), l = num(v.limit), o = num(v.other);
    if ([b, r, c, l, o].some((x) => x === null)) return { amount: null };
    if (b! < 0 || r! < 0 || c! < 0 || l! < 0 || o! < 0) return { amount: null, error: 'Enter values of 0 or more.' };
    const amount = Math.min(Math.max(0, b! - r!), c!);
    const yearly = Math.max(0, l! - o!);
    if (amount === 0) {
      return { amount: 0, yearly, years: 'Nothing to roll over', last: 0, tone: 'warn', badge: 'Nothing eligible', note: 'General information, not tax advice. Check the current rules on irs.gov.' };
    }
    if (yearly === 0) {
      return { amount, yearly: 0, years: 'No room this year', last: null, tone: 'warn', badge: 'No IRA room left', note: 'Other IRA contributions use the whole annual limit, so nothing can be rolled over. General information, not tax advice.' };
    }
    const years = Math.ceil(amount / yearly);
    const last = amount - (years - 1) * yearly;
    return {
      amount,
      yearly,
      years: `${years} year${years === 1 ? '' : 's'}`,
      last,
      tone: 'good',
      badge: `${money(amount)} over ${years} year${years === 1 ? '' : 's'}`,
      steps: [
        `Eligible = min(${money(b!)} − ${money(r!)}, ${money(c!)}) = ${money(amount)}`,
        `Per year = ${money(l!)} − ${money(o!)} = ${money(yearly)}`,
        `Years = ${money(amount)} ÷ ${money(yearly)}, rounded up = ${years}; final year = ${money(last)}`,
      ],
      chart: years > 15 ? undefined : {
        type: 'bar',
        title: 'Rollover each year',
        categories: Array.from({ length: years }, (_, i) => `Year ${i + 1}`),
        series: [{ name: 'Rollover', values: Array.from({ length: years }, (_, i) => (i === years - 1 ? last : yearly)) }],
        format: { format: 'currency', precision: 0 },
      },
      note: 'General information, not tax advice. The 529 must have been open 15 years, the Roth IRA must be in the beneficiary\'s name, and the beneficiary needs earned income at least equal to the rollover. Check irs.gov for current rules.',
    };
  },
  content: {
    formula: [
      'Eligible = smaller of (529 balance − contributions and earnings from the last 5 years) and the lifetime cap',
      'Per year = annual IRA limit − other IRA contributions this year (never below zero)',
      'Years = eligible ÷ per year, rounded up; final year = eligible − (years − 1) × per year',
    ],
    body: [
      'SECURE 2.0 lets some leftover 529 money move into a Roth IRA for the account beneficiary, instead of being withdrawn with tax and a penalty on the earnings. The move is capped over the beneficiary\'s lifetime, and each year it also counts toward the normal IRA contribution limit.',
      'This calculator does the arithmetic only. It takes your balance, removes the recent contributions and earnings, applies the lifetime cap, then divides by what the yearly IRA limit leaves. With the defaults, $40,000 less $8,000 leaves $32,000, which at $7,500 a year takes 5 years with $2,000 in the last one.',
      'The cap and limit defaults are placeholders that change over time, so check irs.gov and edit the fields. Generally the 529 must have been open for 15 years, the Roth IRA must be in the beneficiary\'s name, and the beneficiary needs earned income. Not tax advice; confirm with your plan and a tax professional. Everything runs in your browser.',
    ],
    sections: [],
    faq: [
      { q: 'How much of my 529 can I roll into a Roth IRA?', a: 'The calculator uses the smaller of your balance minus the last 5 years of contributions and earnings, and the lifetime cap. At the defaults ($40,000 balance, $8,000 recent, $35,000 cap) that is $32,000.' },
      { q: 'How long does the rollover take?', a: 'Each year you can roll over up to the IRA limit minus other IRA contributions. At $7,500 a year, $32,000 takes 5 years, with $2,000 in the final year.' },
      { q: 'What if I also contribute to an IRA?', a: 'That uses part of the same yearly limit. With a $50,000 balance and $2,500 of other contributions, $35,000 is eligible at $5,000 a year, so it takes 7 years with $5,000 in the last one.' },
      { q: 'What conditions apply?', a: 'Generally the 529 must have been open 15 years, the Roth IRA must belong to the beneficiary, and the beneficiary needs earned income. Rules can change, so check irs.gov. This is not tax advice.' },
    ],
    sources: [
      { label: 'SECURE 2.0 Act of 2022, section 126 (529 to Roth IRA rollovers)', url: 'https://www.congress.gov/bill/117th-congress/house-bill/2617' },
      { label: 'IRS Publication 970: Tax Benefits for Education', url: 'https://www.irs.gov/publications/p970' },
    ],
  },
  related: ['529-superfund-gift', 'roth-ira', '529-state-deduction', 'ira-contribution-pace'],
  examples: [
    // eligible min(40000-8000, 35000) = 32000; yearly 7500; ceil(32000/7500)=5; last 32000-4*7500=2000
    { values: { balance: 40000, recent: 8000, cap: 35000, limit: 7500, other: 0 }, expect: { amount: 32000, yearly: 7500, last: 2000 } },
    // eligible min(50000-8000=42000, 35000) = 35000; yearly 7500-2500=5000; 35000/5000 = 7 years; last 35000-6*5000=5000
    { values: { balance: 50000, recent: 8000, cap: 35000, limit: 7500, other: 2500 }, expect: { amount: 35000, yearly: 5000, last: 5000 } },
  ],
});
