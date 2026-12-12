import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { CURRENCY, money } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'lifetime-learning-credit',
  title: 'Lifetime Learning Credit Calculator',
  category: 'finance',
  description: 'Estimate your Lifetime Learning tax credit after the income phase-out. Enter tuition costs and income to see the credit and the share you keep.',
  keywords: ['lifetime learning credit calculator', 'llc tax credit', 'lifetime learning credit phase out', 'form 8863 calculator', 'education tax credit'],
  updated: '2026-12-12',
  popular: false,
  inputs: [
    { id: 'expenses', label: 'Qualified education expenses', type: 'number', prefix: '$', default: 6500, min: 0, step: 100, info: 'Tuition and required fees shown on Form 1098-T and your receipts.' },
    { id: 'rate', label: 'Credit rate', type: 'number', suffix: '%', default: 20, min: 0, max: 100, step: 1, info: 'Share of expenses credited. Check the IRS figure for your year.' },
    { id: 'limit', label: 'Expense limit', type: 'number', prefix: '$', default: 10000, min: 0, step: 500, info: 'Most expenses that count per return. Check the IRS figure for your year.' },
    { id: 'magi', label: 'Modified adjusted gross income', type: 'number', prefix: '$', default: 85000, min: 0, step: 1000, info: 'Your MAGI from your tax return or estimate.' },
    { id: 'start', label: 'Phase-out starts at', type: 'number', prefix: '$', default: 80000, min: 0, step: 1000, info: 'Income where the credit starts to shrink. Check the IRS figure for your filing status and year.' },
    { id: 'end', label: 'Phase-out ends at', type: 'number', prefix: '$', default: 90000, min: 0, step: 1000, info: 'Income at which the credit reaches zero. Check the IRS figure for your filing status and year.' },
  ],
  outputs: [
    { id: 'credit', label: 'Credit after phase-out', format: 'currency', precision: 2, primary: true, info: 'Full credit × the phase-out factor.' },
    { id: 'full', label: 'Credit before phase-out', format: 'currency', precision: 2, info: 'Rate × the smaller of your expenses and the limit.' },
    { id: 'factor', label: 'Share of credit kept', format: 'percent', precision: 0, info: '(End − income) ÷ (End − start), between 0% and 100%.' },
    { id: 'extra', label: 'Extra expenses that would raise the credit', format: 'currency', precision: 2, info: 'How much more you could spend before reaching the expense limit.' },
  ],
  compute: (v) => {
    const exp = num(v.expenses);
    const rate = num(v.rate);
    const lim = num(v.limit);
    const magi = num(v.magi);
    const s = num(v.start);
    const e = num(v.end);
    const all = [exp, rate, lim, magi, s, e];
    if (all.some((x) => x === null || (x as number) < 0)) return { credit: null };
    if (e! <= s!) return { credit: null };
    const counted = Math.min(exp!, lim!);
    const full = (Math.min(rate!, 100) / 100) * counted;
    const factor = Math.min(1, Math.max(0, (e! - magi!) / (e! - s!)));
    const credit = full * factor;
    const extra = Math.max(0, lim! - exp!);
    return {
      credit,
      full,
      factor,
      extra,
      tone: credit === 0 && full > 0 ? 'warn' : factor < 1 ? 'ok' : 'good',
      badge: factor === 1 ? 'Full credit' : factor === 0 ? 'Phased out completely' : `${Math.round(factor * 100)}% of the credit`,
      note: `${Math.round(factor * 100)}% of the ${money(full)} credit is kept at ${money(magi!)} of income. The credit is not refundable and eligibility is not checked. Estimate, not tax advice.`,
      chart: {
        type: 'bar' as const,
        title: 'Lifetime Learning credit',
        categories: ['Credit'],
        series: [
          { name: 'Kept', values: [credit] },
          { name: 'Lost to phase-out', values: [full - credit] },
        ],
        format: CURRENCY,
        stacked: true,
      },
      steps: [
        `Full credit = ${rate}% × smaller of ${money(exp!)} and ${money(lim!)} = ${money(full)}`,
        `Share kept = (${money(e!)} − ${money(magi!)}) ÷ (${money(e!)} − ${money(s!)}), limited to 0–100% = ${(factor * 100).toFixed(1)}%`,
        `Credit = ${money(full)} × ${(factor * 100).toFixed(1)}% = ${money(credit)}`,
      ],
    };
  },
  content: {
    formula: [
      'Full credit = rate × smaller of (expenses, expense limit)',
      'Share kept = (phase-out end − income) ÷ (phase-out end − phase-out start), limited to 0–100%',
      'Credit = full credit × share kept',
    ],
    body: [
      'The Lifetime Learning credit helps with tuition for college, graduate school and job-skill courses, with no limit on the number of years. It credits a share of your expenses up to a limit, then shrinks as your income rises through a phase-out range.',
      'Example: $6,500 of expenses at 20% gives $1,300. At $85,000 of income, halfway through an $80,000 to $90,000 range, you keep 50%, so the credit is $650. At $70,000 you keep the full $1,300.',
      'The rate, limit and phase-out range are inputs: check the IRS figure for your filing status and year. Eligibility is not checked. This is an estimate, not tax advice. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'Lifetime Learning credit or AOTC?', a: 'You cannot claim both for the same student in the same year. The American Opportunity credit is often larger for the first four years of college; see the AOTC calculator to compare.' },
      { q: 'Is the Lifetime Learning credit refundable?', a: 'No. It can reduce the tax you owe to zero but you do not get the rest back.' },
      { q: 'How does the phase-out work?', a: 'Below the start you keep the full credit. Between start and end it shrinks in a straight line, and at the end it is zero. At $85,000 in the default $80,000 to $90,000 range you keep 50%.' },
      { q: 'Which forms do I need?', a: 'Form 1098-T from the school and Form 8863 with your return. Check the IRS instructions for your year.' },
      { q: 'Where do the figures come from?', a: 'IRS Form 8863 instructions. The rate, limit and phase-out range are editable here, so check the IRS figure for your year.' },
    ],
    sources: [
      { label: 'IRS: Lifetime Learning Credit', url: 'https://www.irs.gov/credits-deductions/individuals/llc' },
    ],
  },
  related: ['aotc-credit', 'student-loan-interest-deduction', 'college-net-price'],
  examples: [
    // full 0.2*6500 = 1300; factor (90000-85000)/10000 = .5; credit 650; extra 10000-6500 = 3500
    { values: { expenses: 6500, rate: 20, limit: 10000, magi: 85000, start: 80000, end: 90000 }, expect: { full: 1300, factor: 0.5, credit: 650, extra: 3500 } },
    // under start: full 1300 kept
    { values: { expenses: 6500, rate: 20, limit: 10000, magi: 70000, start: 80000, end: 90000 }, expect: { full: 1300, factor: 1, credit: 1300, extra: 3500 } },
    // expenses 12000 capped at 10000 -> 2000; above end -> 0
    { values: { expenses: 12000, rate: 20, limit: 10000, magi: 95000, start: 80000, end: 90000 }, expect: { full: 2000, factor: 0, credit: 0, extra: 0 } },
  ],
});
