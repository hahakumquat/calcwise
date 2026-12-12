import { defineCalculator } from '../../lib/types';
import type { ChartSpec } from '../../lib/types';
import { num } from '../../lib/math';
import { CURRENCY, money } from '../../lib/helpers/finance';

const MAX_MONTHS = 600;

interface Month { starter: number; match: number; debt: number; fund: number; hsa: number; ira: number; rest: number; cash: number; debtLeft: number }

const STEP_NAMES: [keyof Omit<Month, 'cash' | 'debtLeft'>, string][] = [
  ['starter', 'Starter emergency fund'],
  ['match', 'Employer match'],
  ['debt', 'High-interest debt'],
  ['fund', 'Full emergency fund'],
  ['hsa', 'HSA'],
  ['ira', 'IRA'],
  ['rest', 'Everything else'],
];

export default defineCalculator({
  slug: 'where-to-invest-next',
  title: 'Where to Invest Next Calculator',
  metaDescription: 'Put your monthly savings in a common order: starter fund, employer match, debt, full emergency fund, HSA, IRA. See this month\'s split and the months to finish.',
  updated: '2026-12-12',
  category: 'finance',
  description: 'See where your next dollar goes in a common order of operations and how many months until the debt is gone and the emergency fund is full.',
  keywords: ['where to invest next', 'where should my next dollar go', 'order of operations money', 'savings priority order', 'financial waterfall calculator'],
  popular: false,
  inputs: [
    { id: 'avail', label: 'Money available each month', type: 'number', prefix: '$', default: 1500, min: 0, step: 50, info: 'What you can put toward savings, debt and investing each month.' },
    { id: 'starter', label: 'Starter emergency fund target', type: 'number', prefix: '$', default: 2000, min: 0, step: 100, info: 'A small buffer to build first.' },
    { id: 'cash', label: 'Cash saved now', type: 'number', prefix: '$', default: 1200, min: 0, step: 100, info: 'Your current emergency savings.' },
    { id: 'match', label: 'Employer match contribution needed each month', type: 'number', prefix: '$', default: 300, min: 0, step: 25, info: 'The amount you must put in each month to get the full employer match.' },
    { id: 'debt', label: 'High-interest debt balance', type: 'number', prefix: '$', default: 4000, min: 0, step: 100, info: 'Whatever debt you decide is worth clearing before investing.' },
    { id: 'fund', label: 'Full emergency fund target', type: 'number', prefix: '$', default: 15000, min: 0, step: 500, info: 'Your bigger buffer, often several months of expenses.' },
    { id: 'hsa', label: 'HSA contribution each month', type: 'number', prefix: '$', default: 0, min: 0, step: 25, info: 'Enter 0 if you have no HSA. Check the IRS limit divided by 12.' },
    { id: 'ira', label: 'IRA contribution each month', type: 'number', prefix: '$', default: 600, min: 0, step: 25, info: 'Annual IRA limit divided by 12. Check the IRS limit for your year.' },
  ],
  outputs: [
    { id: 'plan', label: 'This month\'s plan', format: 'text', primary: true, info: 'The first step that gets money this month, and the amount.' },
    { id: 'starterOut', label: 'Starter emergency fund', format: 'currency', precision: 2, info: 'This month\'s amount toward the starter fund.' },
    { id: 'matchOut', label: 'Employer match', format: 'currency', precision: 2, info: 'This month\'s amount toward the full employer match.' },
    { id: 'debtOut', label: 'High-interest debt', format: 'currency', precision: 2, info: 'This month\'s amount paid toward the debt.' },
    { id: 'fundOut', label: 'Full emergency fund', format: 'currency', precision: 2, info: 'This month\'s amount toward the full emergency fund.' },
    { id: 'hsaOut', label: 'HSA', format: 'currency', precision: 2, info: 'This month\'s HSA contribution.' },
    { id: 'iraOut', label: 'IRA', format: 'currency', precision: 2, info: 'This month\'s IRA contribution.' },
    { id: 'restOut', label: 'Everything else', format: 'currency', precision: 2, info: 'What is left: 401(k) beyond the match, a taxable account, or other goals.' },
    { id: 'months', label: 'Months until debt is gone and fund is full', format: 'integer', suffix: 'months', info: 'Simulated month by month, without interest, returns or raises. Blank means it does not finish within 50 years.' },
  ],
  compute: (v) => {
    const avail = num(v.avail);
    const starter = num(v.starter);
    const cash0 = num(v.cash);
    const match = num(v.match);
    const debt0 = num(v.debt);
    const fund = num(v.fund);
    const hsa = num(v.hsa);
    const ira = num(v.ira);
    if (avail === null || starter === null || cash0 === null || match === null || debt0 === null || fund === null || hsa === null || ira === null) return { plan: null };
    if ([avail, starter, cash0, match, debt0, fund, hsa, ira].some((x) => x < 0)) return { plan: null, error: 'Amounts cannot be negative.' };

    const run: Month[] = [];
    let cash = cash0;
    let debt = debt0;
    let done: number | null = null;
    if (cash >= fund && debt <= 0) done = 0;
    for (let m = 1; m <= MAX_MONTHS && done === null; m++) {
      let rem = avail;
      const s = Math.min(rem, Math.max(0, starter - cash)); cash += s; rem -= s;
      const mt = Math.min(rem, match); rem -= mt;
      const d = Math.min(rem, debt); debt -= d; rem -= d;
      const f = Math.min(rem, Math.max(0, fund - cash)); cash += f; rem -= f;
      const h = Math.min(rem, hsa); rem -= h;
      const i = Math.min(rem, ira); rem -= i;
      run.push({ starter: s, match: mt, debt: d, fund: f, hsa: h, ira: i, rest: rem, cash, debtLeft: debt });
      if (cash >= fund && debt <= 0) done = m;
    }

    // Month 1 split. If already finished, show what one month would look like with the same rules.
    let first = run[0];
    if (!first) {
      let rem = avail;
      const s = Math.min(rem, Math.max(0, starter - cash0)); rem -= s;
      const mt = Math.min(rem, match); rem -= mt;
      const f = Math.min(rem, Math.max(0, fund - cash0 - s)); rem -= f;
      const h = Math.min(rem, hsa); rem -= h;
      const i = Math.min(rem, ira); rem -= i;
      first = { starter: s, match: mt, debt: 0, fund: f, hsa: h, ira: i, rest: rem, cash: cash0, debtLeft: 0 };
    }

    const top = STEP_NAMES.find(([k]) => first[k] > 0);
    const plan = top ? `${top[1]}: ${money(first[top[0]])}` : 'Nothing to allocate this month';
    const horizon = done === null ? Math.min(run.length, 120) : Math.max(done, 1);
    const shown = run.slice(0, Math.min(horizon, 120));
    const xs = shown.map((_, i) => i + 1);

    const charts: ChartSpec[] = [];
    const slices = STEP_NAMES.map(([k, label]) => ({ label, value: first[k] })).filter((s) => s.value > 0);
    if (slices.length) charts.push({ type: 'donut', title: 'Where this month goes', slices, format: CURRENCY, centerLabel: 'Per month', centerValue: money(avail, 0) });
    if (shown.length > 1) {
      charts.push({
        type: 'line',
        title: 'Cash saved and debt left',
        x: xs,
        xLabel: 'Month',
        yFormat: CURRENCY,
        series: [
          { name: 'Cash saved', values: shown.map((r) => r.cash) },
          { name: 'Debt left', values: shown.map((r) => r.debtLeft) },
        ],
      });
    }

    return {
      plan,
      starterOut: first.starter,
      matchOut: first.match,
      debtOut: first.debt,
      fundOut: first.fund,
      hsaOut: first.hsa,
      iraOut: first.ira,
      restOut: first.rest,
      months: done,
      tone: done === null ? 'warn' : 'good',
      badge: done === null ? 'Not within 50 years' : done === 0 ? 'Already there' : `${done} months to go`,
      chart: charts.length === 1 ? charts[0] : charts,
      steps: [
        `Month 1 with ${money(avail, 0)}: starter ${money(first.starter, 0)}, match ${money(first.match, 0)}, debt ${money(first.debt, 0)}, full fund ${money(first.fund, 0)}`,
        `Then HSA ${money(first.hsa, 0)}, IRA ${money(first.ira, 0)}, everything else ${money(first.rest, 0)}`,
        done === null ? 'Debt and the full fund are not both done within 50 years at these amounts.' : `Debt reaches $0 and cash reaches ${money(fund, 0)} after ${done} months.`,
      ],
      note: done === null
        ? 'At these amounts the debt or the full emergency fund is never finished. Try a larger monthly amount or lower targets. Interest, returns and raises are not modelled.'
        : `A common order, not a rule. Interest on debt, investment returns, taxes and raises are not modelled. Not financial advice.`,
    };
  },
  content: {
    formula: [
      '1 Starter fund = min(money left, starter target − cash)',
      '2 Employer match = min(money left, match needed)',
      '3 Debt = min(money left, debt balance)',
      '4 Full emergency fund = min(money left, full target − cash)',
      '5 HSA, 6 IRA = min(money left, amount), 7 the rest goes to other investing',
    ],
    body: [
      'Many people follow a simple order for spare money: a small buffer first, then any free employer match, then costly debt, then a bigger emergency fund, then tax-advantaged accounts like an HSA and IRA, then everything else. This calculator applies that order each month and shows where your money goes now and how long the first four steps take.',
      'Example: with $1,500 a month, a $2,000 starter target and $1,200 saved, month 1 sends $800 to the starter fund, $300 to the match and $400 to debt. After 15 months the $4,000 debt is gone and the cash reaches $15,000.',
      'This is a rule of thumb, not advice, and you can reorder it to suit you. Debt interest, investment returns, taxes and pay changes are not modelled.',
    ],
    faq: [
      { q: 'Why this order?', a: 'It is a widely shared flow: a small buffer, then free employer money, then costly debt, then a bigger buffer, then tax-advantaged accounts. It is a rule of thumb, not advice. With the defaults it takes 15 months to clear $4,000 of debt and reach a $15,000 fund.' },
      { q: 'What counts as high-interest debt?', a: 'You choose. Many people use anything with a rate above what they expect to earn investing. Enter only the balance you want cleared before investing.' },
      { q: 'Where do the HSA and IRA come in?', a: 'After the full emergency fund in this order. Some people reorder, so try other amounts. With the defaults, month 15 sends $200 to the IRA once the fund is full.' },
      { q: 'What is not modelled?', a: 'Interest on debt, investment returns, taxes and changing pay. Balances move only by what you put in, so real timelines are usually somewhat different.' },
    ],
    sources: [
      { label: 'IRS: Retirement plans and IRA contribution limits', url: 'https://www.irs.gov/retirement-plans/plan-participant-employee/retirement-topics-ira-contribution-limits' },
    ],
  },
  related: ['emergency-fund', 'debt-vs-invest', 'employer-match-calculator', 'hsa-invest-vs-spend', 'roth-vs-traditional'],
  examples: [
    // month 1: starter min(1500, 2000-1200)=800; match 300; debt min(400,4000)=400; rest 0. Debt gone month 4 (400+3x1200=4000);
    // months 5-14 fund 1200 each (cash 2000 -> 14000); month 15 fund 1000 (-> 15000), IRA 200. Done at 15.
    { values: { avail: 1500, starter: 2000, cash: 1200, match: 300, debt: 4000, fund: 15000, hsa: 0, ira: 600 }, expect: { starterOut: 800, matchOut: 300, debtOut: 400, fundOut: 0, hsaOut: 0, iraOut: 0, restOut: 0, months: 15, plan: 'Starter emergency fund: $800.00' }, tolerance: 1e-6 },
    // starter already met (5000 >= 1000); match 500; no debt; fund min(2500, 15000) = 2500; full after (20000-5000)/2500 = 6 months
    { values: { avail: 3000, starter: 1000, cash: 5000, match: 500, debt: 0, fund: 20000, hsa: 350, ira: 625 }, expect: { starterOut: 0, matchOut: 500, debtOut: 0, fundOut: 2500, hsaOut: 0, iraOut: 0, restOut: 0, months: 6, plan: 'Employer match: $500.00' }, tolerance: 1e-6 },
  ],
});
