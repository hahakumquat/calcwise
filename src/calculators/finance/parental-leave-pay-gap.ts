import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'parental-leave-pay-gap',
  title: 'Parental Leave Pay Gap Calculator',
  category: 'finance',
  description: 'Find how much pay you lose on parental leave from your salary, weeks off and paid weeks, and how much to save each month before it starts.',
  keywords: ['parental leave pay gap', 'maternity leave pay calculator', 'paternity leave income loss', 'how much to save for parental leave', 'unpaid leave savings'],
  updated: '2026-12-12',
  popular: false,
  inputs: [
    { id: 'salary', label: 'Annual salary (before tax)', type: 'number', prefix: '$', default: 78000, min: 0, step: 1000, info: 'Your gross yearly pay. The calculator divides it by 52 for weekly pay.' },
    { id: 'weeks', label: 'Weeks of leave', type: 'number', default: 12, min: 1, step: 1, info: 'Total weeks you plan to be away from work.' },
    { id: 'full', label: 'Weeks paid at full pay', type: 'number', default: 2, min: 0, step: 1, info: 'Weeks your employer pays 100% of your salary.' },
    { id: 'partial', label: 'Weeks paid at partial pay', type: 'number', default: 6, min: 0, step: 1, info: 'Weeks paid at a share of your salary, from an employer plan or a state program.' },
    { id: 'pct', label: 'Partial pay rate', type: 'number', suffix: '%', default: 60, min: 0, max: 100, step: 1, info: 'Share of normal weekly pay during the partial weeks.' },
    { id: 'months', label: 'Months until leave starts', type: 'number', default: 6, min: 1, step: 1, info: 'Whole months you have to save before the leave begins.' },
  ],
  outputs: [
    { id: 'gap', label: 'Income gap during leave', format: 'currency', precision: 2, primary: true, info: 'Normal pay for the leave weeks minus the pay you receive.' },
    { id: 'received', label: 'Pay received during leave', format: 'currency', precision: 2, info: 'Full-pay weeks plus partial-pay weeks at the partial rate.' },
    { id: 'normal', label: 'Normal pay for the same weeks', format: 'currency', precision: 2, info: 'Weeks of leave × weekly pay.' },
    { id: 'unpaid', label: 'Unpaid weeks', format: 'number', precision: 0, suffix: 'weeks', info: 'Weeks of leave minus full-pay and partial-pay weeks.' },
    { id: 'perMonth', label: 'Save per month before leave', format: 'currency', precision: 2, info: 'Income gap ÷ months until leave starts.' },
  ],
  compute: (v) => {
    const salary = num(v.salary);
    const weeks = num(v.weeks);
    const full = num(v.full);
    const partial = num(v.partial);
    const pct = num(v.pct);
    const months = num(v.months);
    if (salary === null || weeks === null || full === null || partial === null || pct === null || months === null) return { gap: null };
    if (salary < 0 || weeks <= 0 || full < 0 || partial < 0 || pct < 0 || pct > 100 || months < 1) return { gap: null };
    const unpaid = Math.round((weeks - full - partial) * 1e9) / 1e9;
    if (unpaid < 0) return { gap: null, error: 'Full-pay weeks plus partial-pay weeks cannot be more than the weeks of leave.' };
    const weekly = salary / 52;
    const received = full * weekly + partial * (pct / 100) * weekly;
    const normal = weeks * weekly;
    const gap = normal - received;
    const perMonth = gap / months;
    const share = normal > 0 ? gap / normal : 0;
    return {
      gap,
      received,
      normal,
      unpaid,
      perMonth,
      tone: share <= 0.25 ? 'good' : share <= 0.5 ? 'ok' : 'warn',
      badge: `${fmt(share * 100, 0)}% of normal pay lost`,
      note: `Over ${fmt(weeks)} weeks you would normally earn ${money(normal)} before tax and receive ${money(received)}, a gap of ${money(gap)}. Saving ${money(perMonth)} a month for ${fmt(months)} months covers it. This is gross pay; apply your own tax rate to the gap.`,
      chart: {
        type: 'bar' as const,
        title: 'Pay for the leave weeks',
        categories: ['Normal pay', 'Pay received', 'Gap'],
        series: [{ name: 'Amount', values: [+normal.toFixed(2), +received.toFixed(2), +gap.toFixed(2)] }],
        format: { format: 'currency' as const },
        highlight: 2,
      },
      steps: [
        `Weekly pay = ${money(salary)} ÷ 52 = ${money(weekly)}`,
        `Received = ${fmt(full)} × ${money(weekly)} + ${fmt(partial)} × ${fmt(pct)}% × ${money(weekly)} = ${money(received)}`,
        `Normal pay = ${fmt(weeks)} × ${money(weekly)} = ${money(normal)}; gap = ${money(normal)} − ${money(received)} = ${money(gap)}`,
        `Unpaid weeks = ${fmt(weeks)} − ${fmt(full)} − ${fmt(partial)} = ${fmt(unpaid)}; save ${money(gap)} ÷ ${fmt(months)} = ${money(perMonth)} a month`,
      ],
    };
  },
  content: {
    formula: [
      'Weekly pay = annual salary ÷ 52',
      'Pay received = full-pay weeks × weekly pay + partial-pay weeks × partial rate × weekly pay',
      'Income gap = weeks of leave × weekly pay − pay received',
      'Save per month = income gap ÷ months until leave starts',
    ],
    body: [
      'Parental leave is often only partly paid. This calculator compares what you would normally earn during your leave with what you will actually receive, so you know how much to set aside before it starts.',
      'Example: a $78,000 salary is $1,500 a week. A 12-week leave with 2 weeks at full pay and 6 weeks at 60% pays $3,000 + $5,400 = $8,400. Normal pay for 12 weeks is $18,000, so the gap is $9,600. Four weeks are unpaid. Saved over 6 months, that is $1,600 a month.',
      'Figures are gross, before tax, and benefits costs such as health premiums are not included. Apply your own tax rate to the gap for a take-home estimate. This is not legal advice: leave rights and pay depend on your employer, FMLA eligibility and your state program. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'How big is the pay gap on a typical leave?', a: 'With a $78,000 salary, 12 weeks of leave, 2 weeks at full pay and 6 weeks at 60%, you receive $8,400 against $18,000 of normal pay. The gap is $9,600.' },
      { q: 'How much should I save each month?', a: 'Divide the gap by the months you have left. A $9,600 gap with 6 months to go means saving $1,600 a month.' },
      { q: 'Does it include the cost of benefits?', a: 'No. Health premiums and other benefit costs are not counted. Add them to your savings target yourself.' },
      { q: 'Is the result before or after tax?', a: 'Before tax. Use gross figures and apply your own tax rate to the gap to estimate the take-home shortfall.' },
      { q: 'Does this cover FMLA or state programs?', a: 'No, and it is not legal advice. Enter the paid weeks and pay rate that your employer or state program gives you.' },
    ],
    sources: [],
  },
  related: ['baby-first-year-cost', 'savings-goal', 'emergency-fund', 'childcare-vs-work'],
  examples: [
    // weekly 78000/52 = 1500; received 2*1500 + 6*0.6*1500 = 3000 + 5400 = 8400; normal 12*1500 = 18000; gap 9600; unpaid 12-2-6 = 4; 9600/6 = 1600
    { values: { salary: 78000, weeks: 12, full: 2, partial: 6, pct: 60, months: 6 }, expect: { received: 8400, normal: 18000, gap: 9600, unpaid: 4, perMonth: 1600 }, tolerance: 0.001 },
  ],
});
