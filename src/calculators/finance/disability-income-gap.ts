import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'disability-income-gap',
  title: 'Disability Income Gap Calculator',
  category: 'finance',
  description: 'See how much pay you lose on short-term disability from your benefit percentage, cap and waiting period, and how long your savings would cover the gap.',
  keywords: ['short term disability pay calculator', 'how much does short term disability pay', 'disability income gap', 'std benefit calculator', 'disability waiting period pay loss'],
  updated: '2026-12-12',
  popular: false,
  inputs: [
    { id: 'gross', label: 'Monthly gross pay', type: 'number', prefix: '$', default: 5500, min: 0, step: 100, info: 'Your normal pay each month before tax.' },
    { id: 'pct', label: 'Benefit as a share of pay', type: 'number', suffix: '%', default: 60, min: 0, max: 100, step: 1, info: 'Check your plan summary. Many plans pay a percentage of pay.' },
    { id: 'cap', label: 'Monthly benefit cap', type: 'number', prefix: '$', default: 4000, min: 0, step: 100, info: 'The most the plan pays per month. Use a very large number if there is no cap.' },
    { id: 'wait', label: 'Waiting period', type: 'number', suffix: 'days', default: 14, min: 0, step: 1, info: 'Days after the disability starts before benefits begin.' },
    { id: 'pto', label: 'Sick or PTO days to cover the wait', type: 'number', suffix: 'days', default: 5, min: 0, step: 1, info: 'Paid days off you can use during the waiting period.' },
    { id: 'months', label: 'Months on benefit', type: 'number', default: 3, min: 0, step: 1, info: 'How many months you expect to be on the benefit.' },
    { id: 'savings', label: 'Savings available', type: 'number', prefix: '$', default: 12000, min: 0, step: 500, info: 'Cash you could use to cover the shortfall.' },
  ],
  outputs: [
    { id: 'gap', label: 'Monthly pay gap', format: 'currency', precision: 2, primary: true, info: 'Normal monthly pay minus the monthly benefit.' },
    { id: 'benefit', label: 'Monthly benefit', format: 'currency', precision: 2, info: 'The lower of the benefit percentage of pay and the cap.' },
    { id: 'waitLoss', label: 'Pay lost in the waiting period', format: 'currency', precision: 2, info: 'Unpaid waiting days ÷ 30 × monthly pay.' },
    { id: 'shortfall', label: 'Total shortfall', format: 'currency', precision: 2, info: 'Waiting-period loss plus the monthly gap over the months on benefit.' },
    { id: 'lasts', label: 'Months your savings last', format: 'number', precision: 1, suffix: 'months', info: 'Savings after the waiting-period loss, divided by the monthly gap.' },
  ],
  compute: (v) => {
    const gross = num(v.gross);
    const pct = num(v.pct);
    const cap = num(v.cap);
    const wait = num(v.wait);
    const pto = num(v.pto);
    const months = num(v.months);
    const savings = num(v.savings);
    if (gross === null || pct === null || cap === null || wait === null || pto === null || months === null || savings === null) return { gap: null };
    if (gross < 0 || pct < 0 || pct > 100 || cap < 0 || wait < 0 || pto < 0 || months < 0 || savings < 0) return { gap: null };
    const benefit = Math.min((pct / 100) * gross, cap);
    const gap = gross - benefit;
    const unpaidDays = Math.max(0, wait - pto);
    const waitLoss = (unpaidDays / 30) * gross;
    const shortfall = waitLoss + months * gap;
    const left = Math.max(0, savings - waitLoss);
    const lasts = gap > 0 ? left / gap : null;
    const share = gross > 0 ? gap / gross : 0;
    return {
      gap,
      benefit,
      waitLoss,
      shortfall,
      lasts,
      tone: share <= 0.25 ? 'good' : share <= 0.5 ? 'ok' : 'warn',
      badge: `${fmt(share * 100, 0)}% of pay not covered`,
      note: gap > 0
        ? `The benefit pays ${money(benefit)} a month against ${money(gross)} of normal pay, a gap of ${money(gap)}. With ${fmt(unpaidDays)} unpaid waiting days and ${fmt(months)} months on benefit the shortfall is ${money(shortfall)}. Your savings would cover the gap for about ${fmt(lasts ?? 0, 1)} months after the waiting period. This is arithmetic, not insurance advice; read your plan summary.`
        : `The benefit covers all of your normal pay, so there is no monthly gap. Waiting-period loss is ${money(waitLoss)}. This is arithmetic, not insurance advice; read your plan summary.`,
      chart: {
        type: 'bar' as const,
        title: 'Monthly pay on disability',
        categories: ['Normal pay', 'Benefit', 'Gap'],
        series: [{ name: 'Per month', values: [+gross.toFixed(2), +benefit.toFixed(2), +gap.toFixed(2)] }],
        format: { format: 'currency' as const },
        highlight: 2,
      },
      steps: [
        `Benefit = lower of ${fmt(pct)}% × ${money(gross)} and the ${money(cap)} cap = ${money(benefit)}`,
        `Monthly gap = ${money(gross)} − ${money(benefit)} = ${money(gap)}`,
        `Waiting loss = (${fmt(wait)} − ${fmt(pto)} PTO days) ÷ 30 × ${money(gross)} = ${money(waitLoss)}`,
        `Shortfall = ${money(waitLoss)} + ${fmt(months)} × ${money(gap)} = ${money(shortfall)}`,
      ],
    };
  },
  content: {
    formula: [
      'Monthly benefit = lower of (benefit % × monthly pay) and the monthly cap',
      'Monthly gap = monthly pay − monthly benefit',
      'Waiting-period loss = max(0, waiting days − PTO days) ÷ 30 × monthly pay',
      'Total shortfall = waiting-period loss + months on benefit × monthly gap',
      'Months savings last = (savings − waiting-period loss) ÷ monthly gap',
    ],
    body: [
      'Short-term disability rarely replaces all of your pay. Plans often pay a percentage of salary, stop at a monthly cap, and start only after a waiting period. This calculator shows the monthly gap, the pay you lose while you wait, and how long your savings would cover it.',
      'Example: on $5,500 a month, a plan paying 60% with a $4,000 cap pays $3,300, leaving a $2,200 monthly gap. A 14-day wait with 5 PTO days leaves 9 unpaid days, or $1,650. Over 3 months on benefit the shortfall is $1,650 + $6,600 = $8,250, and $12,000 of savings lasts about 4.7 months after the wait.',
      'Plans differ, and tax treatment of the benefit depends on who pays the premium; neither is modelled here. This covers short-term disability only, not long-term plans. Read your plan summary before relying on any figure. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'How much does short-term disability pay?', a: 'It depends on the plan. With a 60% benefit and a $4,000 cap on $5,500 of monthly pay, it pays $3,300 a month, leaving a $2,200 gap.' },
      { q: 'How is the waiting-period loss calculated?', a: 'Waiting days minus the PTO days you can use, divided by 30, times monthly pay. With 14 days and 5 PTO days that is 9 ÷ 30 × $5,500 = $1,650.' },
      { q: 'How long would my savings last?', a: 'Subtract the waiting-period loss from savings and divide by the monthly gap. $12,000 − $1,650 = $10,350, and $10,350 ÷ $2,200 is about 4.7 months.' },
      { q: 'Is the benefit taxable?', a: 'It can be, depending on who pays the premium. This calculator does not model tax, so treat the figures as gross.' },
      { q: 'Does this cover long-term disability?', a: 'No. It models a single percentage, cap and waiting period, which suits short-term plans. Long-term plans have different rules, so read your plan summary.' },
    ],
    sources: [],
  },
  related: ['emergency-fund', 'savings-runway', 'unpaid-sick-day-cost'],
  examples: [
    // benefit min(0.6*5500, 4000) = 3300; gap 2200; waitLoss (14-5)/30*5500 = 1650; shortfall 1650 + 3*2200 = 8250; lasts (12000-1650)/2200 = 4.7045
    { values: { gross: 5500, pct: 60, cap: 4000, wait: 14, pto: 5, months: 3, savings: 12000 }, expect: { benefit: 3300, gap: 2200, waitLoss: 1650, shortfall: 8250, lasts: 4.7045 }, tolerance: 0.001 },
  ],
});
