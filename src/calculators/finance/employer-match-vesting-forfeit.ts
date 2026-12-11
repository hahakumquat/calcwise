import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

const SCHEDULE_NAMES: Record<string, string> = {
  graded: '6-year graded (20% a year from year 2)',
  cliff3: '3-year cliff',
  cliff1: '1-year cliff',
};

function vestedPct(schedule: string, years: number): number {
  const y = Math.floor(years);
  if (schedule === 'cliff3') return y >= 3 ? 100 : 0;
  if (schedule === 'cliff1') return y >= 1 ? 100 : 0;
  return Math.min(100, Math.max(0, (y - 1) * 20));
}

export default defineCalculator({
  slug: 'employer-match-vesting-forfeit',
  title: '401(k) Match Vesting Forfeit Calculator',
  seoTitle: '401(k) Match Vesting Forfeit Calculator',
  metaDescription: 'See how much of your employer 401(k) match you keep or forfeit if you leave now, under a graded or cliff vesting schedule and your years of service.',
  updated: '2026-12-11',
  category: 'finance',
  description: 'Enter your employer match balance, years of service and vesting schedule to see how much you keep and how much you forfeit if you quit.',
  keywords: ['401k vesting calculator', '401k vesting schedule if I quit', 'employer match forfeit', 'graded vesting vs cliff vesting', 'vested balance'],
  popular: false,
  inputs: [
    { id: 'balance', label: 'Employer match balance', type: 'number', prefix: '$', default: 18000, min: 0, step: 500, info: 'Only the money your employer put in (match and profit sharing), plus its growth. Your own contributions are always 100% yours.' },
    { id: 'years', label: 'Years of service', type: 'number', suffix: 'years', default: 3, min: 0, max: 50, step: 1, info: 'Completed years with the employer. Partial years are rounded down here. Check your plan for how it counts service.' },
    {
      id: 'schedule',
      label: 'Vesting schedule',
      type: 'select',
      default: 'graded',
      options: [
        { value: 'graded', label: 'Graded: 20% a year from year 2' },
        { value: 'cliff3', label: '3-year cliff' },
        { value: 'cliff1', label: '1-year cliff' },
      ],
      info: 'Your plan document or benefits portal shows the schedule. Many plans differ, so confirm yours.',
    },
  ],
  outputs: [
    { id: 'forfeited', label: 'Forfeited if you leave now', format: 'currency', precision: 0, primary: true, info: 'The unvested part of the employer match balance, which stays in the plan.' },
    { id: 'kept', label: 'Vested amount you keep', format: 'currency', precision: 0, info: 'Employer match balance times your vested percentage.' },
    { id: 'vested', label: 'Vested percentage', format: 'percent', precision: 0, info: 'Share of the employer match you own under the schedule.' },
  ],
  compute: (v) => {
    const balance = num(v.balance);
    const years = num(v.years);
    const schedule = typeof v.schedule === 'string' && SCHEDULE_NAMES[v.schedule] ? v.schedule : 'graded';
    if (balance === null || years === null) return { forfeited: null };
    if (balance < 0 || years < 0) return { forfeited: null, error: 'Balance and years cannot be negative.' };

    const pct = vestedPct(schedule, years);
    const kept = balance * (pct / 100);
    const forfeited = balance - kept;
    const tone = forfeited === 0 ? 'good' : pct >= 60 ? 'ok' : pct >= 20 ? 'warn' : 'bad';
    return {
      forfeited,
      kept,
      vested: pct / 100,
      tone,
      badge: `${pct}% vested`,
      chart: {
        type: 'donut',
        title: 'Your employer match balance',
        slices: [
          { label: 'Vested (you keep)', value: kept },
          { label: 'Forfeited', value: forfeited },
        ],
        format: { format: 'currency', precision: 0 },
        centerLabel: 'Vested',
        centerValue: `${pct}%`,
      },
      steps: [
        `Schedule: ${SCHEDULE_NAMES[schedule]}, ${Math.floor(years)} full year(s) of service`,
        `Vested = ${pct}%`,
        `Kept = ${money(balance, 0)} × ${pct}% = ${money(kept, 0)}`,
        `Forfeited = ${money(balance, 0)} − ${money(kept, 0)} = ${money(forfeited, 0)}`,
      ],
      note: `Under a ${SCHEDULE_NAMES[schedule]} schedule, ${Math.floor(years)} year(s) of service is ${pct}% vested, so you would keep ${money(kept, 0)} and forfeit ${money(forfeited, 0)} of the ${money(balance, 0)} employer balance. Your own contributions are always 100% yours.`,
    };
  },
  content: {
    formula: [
      'Graded (20% a year from year 2): vested % = min(100, max(0, (years − 1) × 20))',
      'Cliff: vested % = 0 before the cliff year, 100% from that year on',
      'Kept = employer balance × vested %; forfeited = employer balance − kept',
    ],
    body: [
      'Vesting decides how much of your employer match you own if you leave. Your own contributions, and their earnings, are always 100% vested. Only the employer money can be forfeited.',
      'With $18,000 of employer match, 3 years of service and a graded schedule of 20% a year from year 2, you are 40% vested. You keep $7,200 and forfeit $10,800.',
    ],
    sections: [
      {
        heading: 'Graded versus cliff vesting',
        paragraphs: [
          'A graded schedule vests a slice each year, so leaving later always keeps more. A cliff schedule vests nothing until a set date, then 100% at once. With a 3-year cliff, leaving at 2 years forfeits the whole $18,000, while staying to year 3 keeps all of it.',
          'Federal rules set the longest schedules a plan may use, and many employers choose faster ones or vest the match immediately. Check your plan document, because this tool uses only the three schedules listed.',
        ],
      },
      {
        heading: 'Before you quit',
        paragraphs: [
          'Check your vesting date. Waiting a few weeks for a cliff or the next graded step can be worth thousands. Plans also count service in their own way, so confirm how yours does.',
        ],
      },
    ],
    faq: [
      { q: 'How much of my 401(k) match do I keep if I leave?', a: 'The vested share. With $18,000 of employer match, 3 years of service and a graded schedule of 20% a year from year 2, you are 40% vested: you keep $7,200 and forfeit $10,800.' },
      { q: 'Are my own contributions ever forfeited?', a: 'No. Money you contribute from your paycheck, and its earnings, is always 100% vested. Only employer contributions are subject to vesting.' },
      { q: 'How does a cliff schedule work?', a: 'Nothing is vested until the cliff date, then everything is. With a 3-year cliff and $18,000 of match, 2 years of service forfeits $18,000, and 3 years forfeits $0.' },
      { q: 'How does the graded schedule here work?', a: 'You vest 20% for each year of service after the first: 0% at year 1, 20% at year 2, 40% at year 3, up to 100% at year 6.' },
      { q: 'Is my plan the same as these schedules?', a: 'Not necessarily. Plans may vest faster than the slowest schedules federal rules allow, or immediately. Use your plan document or benefits portal for your real schedule.' },
    ],
    sources: [
      { label: 'IRS: Retirement plans FAQs regarding 401(k) plans (vesting)', url: 'https://www.irs.gov/retirement-plans/retirement-plans-faqs-regarding-401k-plans' },
      { label: 'U.S. Department of Labor: Retirement plans, benefits and savings', url: 'https://www.dol.gov/general/topic/retirement' },
    ],
  },
  related: ['employer-match-calculator', '401k-max-out', '401k-loan', 'job-offer-comparison', 'severance-pay'],
  examples: [
    // graded, 3 yrs: (3-1)*20 = 40% vested; 18000*0.4 = 7200 kept; 18000-7200 = 10800 forfeited
    { values: { balance: 18000, years: 3, schedule: 'graded' }, expect: { forfeited: 10800, kept: 7200, vested: 0.4 }, tolerance: 1e-9 },
    // 3-year cliff, 2 yrs: 0% vested; kept 0; forfeited 18000
    { values: { balance: 18000, years: 2, schedule: 'cliff3' }, expect: { forfeited: 18000, kept: 0, vested: 0 }, tolerance: 1e-9 },
    // 3-year cliff, 3 yrs: 100% vested; forfeited 0
    { values: { balance: 18000, years: 3, schedule: 'cliff3' }, expect: { forfeited: 0, kept: 18000, vested: 1 }, tolerance: 1e-9 },
  ],
});
