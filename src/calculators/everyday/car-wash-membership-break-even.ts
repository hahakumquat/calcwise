import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'car-wash-membership-break-even',
  title: 'Car Wash Membership Break-Even Calculator',
  category: 'everyday',
  description: 'Is an unlimited car wash plan worth it? Enter the single wash price, monthly fee and your washes to see the break-even point and yearly saving.',
  keywords: ['car wash membership worth it', 'unlimited car wash break even', 'car wash subscription calculator', 'how many washes to break even', 'monthly car wash plan vs pay per wash'],
  updated: '2026-11-30',
  inputs: [
    { id: 'single', label: 'Price per single wash', type: 'number', prefix: '$', default: 15, min: 0.01, step: 0.5, info: 'What you pay for one wash without a plan.' },
    { id: 'plan', label: 'Membership per month', type: 'number', prefix: '$', default: 30, min: 0, step: 0.5, info: 'The monthly fee of the unlimited plan.' },
    { id: 'washes', label: 'Washes you actually do a month', type: 'number', default: 3, min: 0, step: 1, info: 'Be honest. Count what you really do, not what you plan to do.' },
  ],
  outputs: [
    { id: 'saveMonth', label: 'Saving per month', format: 'currency', primary: true, info: 'Pay-per-wash cost − membership. Negative means the plan costs you more.' },
    { id: 'breakEven', label: 'Break-even washes a month', format: 'number', precision: 1, info: 'Membership ÷ single wash price.' },
    { id: 'payPerWash', label: 'Pay-per-wash cost a month', format: 'currency', info: 'Single wash price × washes.' },
    { id: 'saveYear', label: 'Saving per year', format: 'currency', info: '12 × saving per month.' },
  ],
  compute: (v) => {
    const s = num(v.single), p = num(v.plan), w = num(v.washes);
    if ([s, p, w].some((x) => x === null)) return { saveMonth: null };
    if (s! <= 0 || p! < 0 || w! < 0) return { saveMonth: null, error: 'Enter a single wash price above 0 and values of 0 or more.' };
    const breakEven = p! / s!;
    const payPerWash = s! * w!;
    const saveMonth = payPerWash - p!;
    const saveYear = saveMonth * 12;
    const wins = saveMonth >= 0;
    return {
      saveMonth,
      breakEven,
      payPerWash,
      saveYear,
      tone: wins ? 'good' : 'warn',
      badge: wins ? `Plan saves $${fmt(+saveMonth.toFixed(2))} a month` : `Plan loses $${fmt(+(-saveMonth).toFixed(2))} a month`,
      chart: {
        type: 'bar',
        title: 'Cost per month',
        categories: ['Pay per wash', 'Membership'],
        series: [{ name: 'Dollars', values: [+payPerWash.toFixed(2), +p!.toFixed(2)] }],
        format: { format: 'currency' },
      },
      steps: [
        `Break-even = $${fmt(p!)} ÷ $${fmt(s!)} = ${fmt(+breakEven.toFixed(2))} washes a month`,
        `Pay per wash = $${fmt(s!)} × ${fmt(w!)} = $${fmt(+payPerWash.toFixed(2))}`,
        `Saving a month = $${fmt(+payPerWash.toFixed(2))} − $${fmt(p!)} = $${fmt(+saveMonth.toFixed(2))}`,
        `Saving a year = $${fmt(+saveMonth.toFixed(2))} × 12 = $${fmt(+saveYear.toFixed(2))}`,
      ],
      note: 'Check the small print for contract length, cancellation fees and whether the plan covers more than one vehicle. Taxes and tips are not included.',
    };
  },
  content: {
    formula: [
      'Break-even washes = membership per month ÷ single wash price',
      'Pay-per-wash month = single wash price × washes',
      'Saving per month = pay-per-wash month − membership',
      'Saving per year = 12 × saving per month',
    ],
    body: [
      'An unlimited plan wins once you wash more often than the monthly fee divided by the single price. Below that, paying per wash is cheaper.',
      'Enter the single wash price, the monthly fee and how many washes you really do in a typical month. Winter road salt can push the number up, but a plan you rarely use is still money gone.',
      'Everything runs in your browser and nothing is stored. For other membership maths see the warehouse membership break-even calculator and the bulk buy break-even calculator.',
    ],
    sections: [],
    faq: [
      { q: 'How many washes to break even at $15 a wash and $30 a month?', a: 'Break-even is 30 ÷ 15 = 2 washes a month. A third wash is where the plan starts to save you money.' },
      { q: 'How much does the plan save at 3 washes a month?', a: 'Three single washes cost $45 against $30 for the plan, so you save $15 a month.' },
      { q: 'What is the saving over a year?', a: '$15 a month × 12 is $180 a year, as long as you keep washing 3 times a month.' },
      { q: 'What if I wash only once a month?', a: 'You would pay $15 singly against $30 for the plan, so the plan loses $15 a month. The calculator shows a negative saving in that case.' },
    ],
    sources: [],
  },
  related: ['warehouse-membership-break-even', 'bulk-buy-break-even', 'commute-cost', 'car-idling-cost'],
  examples: [
    // break-even 30/15 = 2; 3*15 = 45; 45-30 = 15; *12 = 180
    { values: { single: 15, plan: 30, washes: 3 }, expect: { saveMonth: 15, breakEven: 2, payPerWash: 45, saveYear: 180 }, tolerance: 1e-6 },
    // 1 wash at $12 vs $25 plan: break-even 2.0833; pay 12; save -13; year -156
    { values: { single: 12, plan: 25, washes: 1 }, expect: { saveMonth: -13, breakEven: 2.083333, payPerWash: 12, saveYear: -156 }, tolerance: 1e-4 },
  ],
});
