import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { CURRENCY, STANDARD_DEDUCTION, federalIncomeTax, money } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'marriage-tax-penalty',
  title: 'Marriage Tax Penalty Calculator',
  category: 'finance',
  description: 'See whether filing jointly costs you a marriage penalty or gives a bonus. Compare federal income tax as two single filers against one joint return.',
  keywords: ['marriage tax penalty calculator', 'marriage tax bonus', 'married filing jointly vs single', 'marriage penalty tax brackets', 'tax cost of getting married'],
  updated: '2026-12-12',
  popular: false,
  inputs: [
    { id: 'a', label: 'Your wages', type: 'number', prefix: '$', default: 120000, min: 0, step: 1000, info: 'Your yearly taxable wages. Only the standard deduction is subtracted.' },
    { id: 'b', label: 'Partner wages', type: 'number', prefix: '$', default: 60000, min: 0, step: 1000, info: 'Your partner\'s yearly taxable wages. Enter 0 if they do not work.' },
  ],
  outputs: [
    { id: 'diff', label: 'Marriage penalty (negative = bonus)', format: 'currency', precision: 2, primary: true, info: 'Joint tax minus the two single taxes. Positive is a penalty, negative is a bonus.' },
    { id: 'single', label: 'Tax as two single filers', format: 'currency', precision: 2, info: 'Each person pays tax on wages minus the single standard deduction.' },
    { id: 'joint', label: 'Tax filing jointly', format: 'currency', precision: 2, info: 'Combined wages minus the married filing jointly standard deduction.' },
    { id: 'label', label: 'Result', format: 'text', info: '"Marriage penalty", "Marriage bonus" or "No difference".' },
  ],
  compute: (v) => {
    const a = num(v.a);
    const b = num(v.b);
    if (a === null || b === null || a < 0 || b < 0) return { diff: null };
    const ta = federalIncomeTax(a - STANDARD_DEDUCTION.single, 'single').tax;
    const tb = federalIncomeTax(b - STANDARD_DEDUCTION.single, 'single').tax;
    const single = ta + tb;
    const joint = federalIncomeTax(a + b - STANDARD_DEDUCTION.mfj, 'mfj').tax;
    const diff = joint - single;
    const rounded = Math.round(diff * 100) / 100;
    const label = rounded > 0 ? 'Marriage penalty' : rounded < 0 ? 'Marriage bonus' : 'No difference';
    return {
      diff: rounded,
      single,
      joint,
      label,
      tone: rounded > 0 ? 'warn' : 'good',
      badge: label,
      note: rounded > 0
        ? `Filing jointly costs ${money(rounded)} more in federal income tax than two single returns. Estimate, not tax advice.`
        : rounded < 0
          ? `Filing jointly saves ${money(-rounded)} in federal income tax versus two single returns. Estimate, not tax advice.`
          : 'Joint and single tax come out the same. Estimate, not tax advice.',
      chart: {
        type: 'bar' as const,
        title: 'Federal income tax',
        categories: ['Two single filers', 'Married filing jointly'],
        series: [{ name: 'Tax', values: [single, joint] }],
        format: CURRENCY,
      },
      steps: [
        `You: ${money(a)} − ${money(STANDARD_DEDUCTION.single, 0)} deduction, tax ${money(ta)}`,
        `Partner: ${money(b)} − ${money(STANDARD_DEDUCTION.single, 0)} deduction, tax ${money(tb)}`,
        `Joint: ${money(a + b)} − ${money(STANDARD_DEDUCTION.mfj, 0)} deduction, tax ${money(joint)}`,
        `Difference = ${money(joint)} − ${money(single)} = ${money(rounded)}`,
      ],
    };
  },
  content: {
    formula: [
      'Single tax = bracket tax on (wages − single standard deduction), for each person',
      'Joint tax = bracket tax on (combined wages − joint standard deduction)',
      'Marriage penalty = joint tax − (your single tax + partner single tax)',
    ],
    body: [
      'A marriage penalty means a couple pays more federal income tax filing jointly than they would as two single people. A marriage bonus is the reverse. This calculator runs both returns on wages alone and shows the gap.',
      'Example: wages of $120,000 and $60,000 give $17,570 + $5,020 = $22,590 as singles and $21,940 jointly, a bonus of $650. Two earners at $90,000 each pay the same either way. At $700,000 each the joint return costs $10,250 more.',
      'Only federal income tax, the standard deduction and wages are modelled. State tax, FICA, the Additional Medicare tax, credits, itemizing and marriage-linked benefits are not. Married filing separately is not compared. This is an estimate, not tax advice. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'Why do couples with similar incomes see no change?', a: 'Up to the 32% bracket the joint brackets are exactly double the single ones, and the joint standard deduction is double too. Two equal earners at moderate income therefore pay the same, for example $90,000 each gives a difference of $0.00.' },
      { q: 'Why is there a penalty at the top?', a: 'The joint 37% bracket does not start at double the single threshold, so two very high earners reach it sooner. At $700,000 each this calculator shows a $10,250 penalty.' },
      { q: 'Why can there be a bonus?', a: 'When one partner earns much more, the joint brackets are wider than the single ones, so some income that was taxed at a high rate alone is taxed at a lower rate jointly. $120,000 and $60,000 give a $650 bonus.' },
      { q: 'What is not included?', a: 'State tax, FICA, the Additional Medicare tax, credits, itemized deductions, investment income and marriage-linked benefits are not modelled. Only wages and the standard deduction are.' },
      { q: 'What about married filing separately?', a: 'It is not compared here. It rarely beats filing jointly, but some situations differ, so check with a tax professional.' },
    ],
    sources: [
      { label: 'IRS: Federal income tax rates and brackets', url: 'https://www.irs.gov/filing/federal-income-tax-rates-and-brackets' },
    ],
  },
  related: ['income-tax', 'take-home-pay', 'bracket-headroom'],
  examples: [
    // single A taxable 103,900: 1,240 + 38,000*12% (4,560) + 53,500*22% (11,770) = 17,570; B taxable 43,900: 1,240 + 31,500*12% = 5,020; joint taxable 147,800: 2,480 + 76,000*12% (9,120) + 47,000*22% (10,340) = 21,940
    { values: { a: 120000, b: 60000 }, expect: { single: 22590, joint: 21940, diff: -650, label: 'Marriage bonus', tone: 'good' } },
    // 700,000 each: single 209,000.25 each; joint 428,250.50
    { values: { a: 700000, b: 700000 }, expect: { single: 418000.5, joint: 428250.5, diff: 10250, label: 'Marriage penalty', tone: 'warn' } },
    // 90,000 each: both sides 21,940
    { values: { a: 90000, b: 90000 }, expect: { single: 21940, joint: 21940, diff: 0, label: 'No difference' } },
    // one earner 40,000: single 23,900*... = 2,620; joint taxable 7,800*10% = 780
    { values: { a: 40000, b: 0 }, expect: { single: 2620, joint: 780, diff: -1840 } },
  ],
});
