import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'retainer-effective-rate',
  title: 'Retainer Effective Hourly Rate Calculator',
  category: 'finance',
  description: 'See what a monthly client retainer really pays per hour. Enter retainer, hours included, hours worked and overage rate to get your effective rate.',
  keywords: ['retainer hourly rate', 'freelance retainer calculator', 'effective hourly rate retainer', 'retainer overage', 'monthly retainer hours'],
  updated: '2026-12-01',
  inputs: [
    { id: 'retainer', label: 'Monthly retainer', type: 'number', prefix: '$', default: 3000, min: 0, step: 100, info: 'The fixed fee the client pays each month.' },
    { id: 'included', label: 'Hours included', type: 'number', suffix: 'hrs', default: 20, min: 0.5, step: 1, info: 'Hours of work the retainer covers.' },
    { id: 'worked', label: 'Hours actually worked', type: 'number', suffix: 'hrs', default: 26, min: 0, step: 0.5, info: 'Hours you worked this month.' },
    { id: 'overage', label: 'Overage rate per hour', type: 'number', prefix: '$', default: 175, min: 0, step: 5, info: 'What you bill for hours beyond those included. Use 0 if you absorb them.' },
  ],
  outputs: [
    { id: 'effective', label: 'Effective hourly rate', format: 'currency', primary: true, info: 'Total billed ÷ hours worked.' },
    { id: 'total', label: 'Total billed', format: 'currency', info: 'Retainer + overage hours × overage rate.' },
    { id: 'fullRate', label: 'Rate if all included hours used', format: 'currency', info: 'Retainer ÷ hours included.' },
    { id: 'overHours', label: 'Overage hours', format: 'number', precision: 1, suffix: 'hrs', info: 'Hours worked beyond those included, never below 0.' },
    { id: 'remaining', label: 'Included hours left', format: 'number', precision: 1, suffix: 'hrs', info: 'Hours included minus hours worked, never below 0.' },
  ],
  compute: (v) => {
    const r = num(v.retainer), inc = num(v.included), w = num(v.worked), o = num(v.overage);
    if ([r, inc, w, o].some((x) => x === null)) return { effective: null };
    if (r! < 0 || inc! <= 0 || w! <= 0 || o! < 0) return { effective: null, error: 'Enter hours included and hours worked above 0, and a retainer and overage rate of 0 or more.' };
    const overHours = Math.max(0, w! - inc!);
    const remaining = Math.max(0, inc! - w!);
    const total = r! + overHours * o!;
    const effective = total / w!;
    const included = r! / inc!;
    return {
      effective,
      total,
      fullRate: included,
      overHours,
      remaining,
      chart: {
        type: 'bar',
        title: 'Hourly rate comparison',
        categories: ['Rate if all hours used', 'Effective rate', 'Overage rate'],
        series: [{ name: 'Per hour', values: [+included.toFixed(2), +effective.toFixed(2), o!] }],
        format: { format: 'currency' },
      },
      tone: effective >= included ? 'good' : 'warn',
      badge: effective >= included ? `${fmt(+effective.toFixed(2))} per hour` : 'Below your included-hours rate',
      steps: [
        `Overage hours = max(0, ${fmt(w!)} − ${fmt(inc!)}) = ${fmt(overHours)}`,
        `Total billed = ${fmt(r!)} + ${fmt(overHours)} × ${fmt(o!)} = ${fmt(+total.toFixed(2))}`,
        `Effective rate = ${fmt(+total.toFixed(2))} ÷ ${fmt(w!)} = ${fmt(+effective.toFixed(2))} per hour`,
      ],
      note: 'This covers billable work only. Time spent on admin, sales and unpaid revisions lowers your real hourly rate further.',
    };
  },
  content: {
    formula: [
      'Overage hours = max(0, hours worked − hours included)',
      'Total billed = retainer + overage hours × overage rate',
      'Effective rate = total billed ÷ hours worked',
    ],
    body: [
      'A retainer pays the same fee whether you use all the included hours or not. Work fewer hours and your effective rate goes up; work more and it falls unless you bill the extra.',
      'Enter an overage rate to see the effect of billing extra hours, or 0 if you absorb them. Compare the effective rate with your target rate.',
      'Everything runs in your browser and nothing is stored. See also the freelance rate calculator.',
    ],
    sections: [],
    faq: [
      { q: 'What is the effective rate on a $3,000 retainer for 20 hours when I work 26?', a: 'Overage is 6 hours at $175 = $1,050, so you bill $4,050. $4,050 ÷ 26 = $155.77 per hour.' },
      { q: 'What is the rate if I use exactly the included hours?', a: '$3,000 ÷ 20 = $150 per hour.' },
      { q: 'What if I work fewer hours than included?', a: 'On a $2,000 retainer for 10 hours with 7 worked, there is no overage and $2,000 ÷ 7 = $285.71 per hour, with 3 included hours left.' },
      { q: 'What if I do not bill the overage?', a: 'Set the overage rate to 0. With 26 hours worked on the $3,000 retainer, the rate becomes $3,000 ÷ 26 = $115.38.' },
    ],
    sources: [],
  },
  related: ['freelance-rate', 'real-hourly-wage', 'side-hustle-goal'],
  examples: [
    // over 26-20 = 6; total 3000+6*175 = 4050; effective 4050/26 = 155.769231; included 3000/20 = 150; remaining 0
    { values: { retainer: 3000, included: 20, worked: 26, overage: 175 }, expect: { effective: 155.769231, total: 4050, fullRate: 150, overHours: 6, remaining: 0 }, tolerance: 1e-6 },
    // over 0; total 2000; effective 2000/7 = 285.714286; included 2000/10 = 200; remaining 3
    { values: { retainer: 2000, included: 10, worked: 7, overage: 200 }, expect: { effective: 285.714286, total: 2000, fullRate: 200, overHours: 0, remaining: 3 }, tolerance: 1e-6 },
  ],
});
