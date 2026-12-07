import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const money = (x: number) => `$${(Math.round(x * 100) / 100).toFixed(2)}`;

export default defineCalculator({
  slug: 'babysitter-cost',
  title: 'Babysitter Cost Calculator for Holidays',
  category: 'everyday',
  description: 'How much to pay a babysitter on a holiday night: enter the hourly rate, hours, children, extra-child fee and holiday premium to get the total with tip.',
  keywords: ['how much to pay a babysitter new years eve', 'babysitter cost calculator', 'holiday babysitter rate', 'babysitter pay for multiple kids', 'babysitting rate per hour', 'babysitter holiday premium'],
  updated: '2026-11-29',
  inputs: [
    { id: 'rate', label: 'Hourly rate', type: 'number', default: 20, min: 0, step: 0.5, prefix: '$', info: 'The sitter\'s rate for one child. Rates vary by area and experience.' },
    { id: 'hours', label: 'Hours', type: 'number', default: 6, min: 0, step: 0.25, info: 'Total hours the sitter will be with the children.' },
    { id: 'children', label: 'Children', type: 'number', default: 3, min: 1, step: 1, info: 'How many children the sitter will watch.' },
    { id: 'extraFee', label: 'Extra fee per additional child, per hour (editable)', type: 'number', default: 3, min: 0, step: 0.5, prefix: '$', info: 'A local norm, not a rule. Many sitters add $2 to $5 an hour per extra child.' },
    { id: 'premium', label: 'Holiday premium (editable)', type: 'number', default: 25, min: 0, step: 5, suffix: '%', info: 'A local norm, not a rule. Many sitters charge 25 to 50% more on holidays. Ask your sitter.' },
    { id: 'extra', label: 'Tip or transport (optional)', type: 'number', prefix: '$', min: 0, step: 1, optional: true, info: 'A tip or a ride home. Leave blank to skip.' },
  ],
  outputs: [
    { id: 'total', label: 'Total to pay', format: 'currency', precision: 2, primary: true, info: 'Base pay plus holiday premium plus tip or transport.' },
    { id: 'hourly', label: 'Hourly rate with kids', format: 'currency', precision: 2, info: 'Rate plus (children − 1) × extra fee.' },
    { id: 'base', label: 'Base pay', format: 'currency', precision: 2, info: 'Hourly rate with kids × hours.' },
    { id: 'premiumAmt', label: 'Holiday premium', format: 'currency', precision: 2, info: 'Base pay × premium percent.' },
  ],
  compute: (v) => {
    const rate = num(v.rate);
    const hours = num(v.hours);
    const children = num(v.children);
    const fee = num(v.extraFee);
    const prem = num(v.premium);
    const extra = num(v.extra);
    if (rate === null || hours === null || children === null || fee === null || prem === null) return { total: null };
    if (rate < 0 || hours < 0 || fee < 0 || prem < 0 || (extra !== null && extra < 0)) return { total: null, error: 'Values cannot be negative.' };
    if (children < 1) return { total: null, error: 'Enter at least 1 child.' };

    const hourly = rate + (children - 1) * fee;
    const base = hourly * hours;
    const premiumAmt = base * prem / 100;
    const total = base + premiumAmt + (extra ?? 0);
    const steps = [
      `Hourly with kids = ${money(rate)} + ${children - 1} × ${money(fee)} = ${money(hourly)}`,
      `Base = ${money(hourly)} × ${hours} h = ${money(base)}`,
      `Premium = ${money(base)} × ${prem}% = ${money(premiumAmt)}`,
    ];
    if (extra !== null && extra > 0) steps.push(`Plus ${money(extra)} tip or transport`);
    steps.push(`Total = ${money(total)}`);
    return {
      total,
      hourly,
      base,
      premiumAmt,
      tone: 'good',
      badge: `${money(total)} total`,
      chart: {
        type: 'bar',
        title: 'Where the money goes',
        categories: ['Base pay', 'Holiday premium', 'Tip or transport'],
        series: [{ name: 'Amount', values: [base, premiumAmt, extra ?? 0] }],
        format: { format: 'currency', precision: 0 },
      },
      steps,
      note: 'The extra-child fee and holiday premium are local norms, not rules. Agree on the rate with your sitter before the night.',
    };
  },
  content: {
    formula: [
      'Hourly with kids = rate + (children − 1) × extra fee',
      'Base = hourly with kids × hours',
      'Premium = base × premium percent',
      'Total = base + premium + tip or transport',
    ],
    body: [
      'Holiday nights are when sitters are in demand, and many charge more. Enter the usual hourly rate, the hours, the number of children and any extra-child fee, then add the holiday premium your sitter asks for.',
      'The extra-child fee and the premium are common local norms, not rules, so both are editable. The premium applies to the base pay only, not to the tip.',
      'For the rest of the season, see the holiday tipping budget and the date night budget.',
    ],
    faq: [
      { q: 'How much to pay a babysitter on New Year\'s Eve?', a: 'At $20 an hour for 6 hours with 3 children at $3 extra each, the hourly is $26 and base is $156. A 25% premium adds $39, so the total is $195.' },
      { q: 'What if I add transport?', a: 'A $10 ride adds to the total: $195 + $10 = $205.' },
      { q: 'Does the premium apply to the tip?', a: 'No. It applies to base pay only. The tip or transport is added after.' },
      { q: 'Is a 25% holiday premium standard?', a: 'No. It is a common norm, but it varies. Ask your sitter and change the field.' },
    ],
  },
  related: ['holiday-tipping-budget', 'date-night-budget', 'tip', 'school-lunch-cost'],
  examples: [
    // hourly 20 + 2x3 = 26; base 26x6 = 156; premium 156 x .25 = 39; total 195; +10 = 205.
    { values: { rate: 20, hours: 6, children: 3, extraFee: 3, premium: 25, extra: 10 }, expect: { hourly: 26, base: 156, premiumAmt: 39, total: 205 } },
    // one child: hourly 20; base 100; premium 0; total 100.
    { values: { rate: 20, hours: 5, children: 1, extraFee: 3, premium: 0 }, expect: { hourly: 20, base: 100, total: 100 } },
  ],
});
