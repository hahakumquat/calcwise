import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

const fmt = (n: number, d = 1) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

// IRS Uniform Lifetime Table (Publication 590-B, effective 2022). Distribution period by age.
const TABLE: Record<number, number> = {
  73: 26.5, 74: 25.5, 75: 24.6, 76: 23.7, 77: 22.9, 78: 22.0, 79: 21.1, 80: 20.2, 81: 19.4, 82: 18.5,
  83: 17.7, 84: 16.8, 85: 16.0, 86: 15.2, 87: 14.4, 88: 13.7, 89: 12.9, 90: 12.2, 91: 11.5, 92: 10.8,
  93: 10.1, 94: 9.5, 95: 8.9, 96: 8.4, 97: 7.8, 98: 7.3, 99: 6.8, 100: 6.4,
};
const MAX_AGE = 100;

export default defineCalculator({
  slug: 'required-minimum-distribution',
  title: 'RMD Calculator (Required Minimum Distribution)',
  category: 'finance',
  description: 'Estimate your required minimum distribution from an IRA or 401(k): last year-end balance divided by the IRS Uniform Lifetime Table factor, plus a 5-year view.',
  keywords: ['rmd calculator', 'required minimum distribution calculator', 'ira rmd', '401k rmd', 'uniform lifetime table', 'rmd age 73', 'rmd age 75'],
  updated: '2026-11-30',
  inputs: [
    { id: 'balance', label: 'Account balance on Dec 31 last year', type: 'number', prefix: '$', default: 500000, min: 0, step: 1000, info: 'The value of the account on December 31 of the year before the distribution year. Add up traditional IRAs together; 401(k) plans are figured one plan at a time.' },
    { id: 'age', label: 'Age you turn this year', type: 'number', default: 75, min: 73, max: MAX_AGE, step: 1, suffix: 'years', info: 'The age you reach by December 31 of the distribution year. This calculator covers ages 73 to 100, the range of the Uniform Lifetime Table shown here.' },
    { id: 'growth', label: 'Expected yearly growth', type: 'number', default: 5, min: -50, max: 50, step: 0.5, suffix: '%', info: 'Used only for the 5-year projection. Assumed to apply to whatever stays in the account after each withdrawal.' },
    { id: 'taken', label: 'Already withdrawn this year (optional)', type: 'number', prefix: '$', min: 0, step: 500, optional: true, info: 'Optional. What you have already taken out for this year\'s RMD, across the accounts it covers. Leave blank to skip the shortfall and penalty lines; enter 0 if you have taken nothing.' },
  ],
  outputs: [
    { id: 'rmd', label: 'Required minimum distribution', format: 'currency', primary: true, info: 'Account balance ÷ the Uniform Lifetime Table factor for your age.' },
    { id: 'factor', label: 'Distribution period', format: 'number', precision: 1, suffix: 'years', info: 'The Uniform Lifetime Table factor for your age (IRS Publication 590-B).' },
    { id: 'rate', label: 'Share of balance withdrawn', format: 'percent', precision: 2, info: '1 ÷ the factor: the portion of the balance you must take out.' },
    { id: 'monthly', label: 'If taken monthly', format: 'currency', info: 'The RMD divided by 12. You can take it any way you like as long as the year total is met.' },
    { id: 'next', label: 'Estimated RMD next year', format: 'currency', info: 'Projected using your growth assumption: (balance − this year\'s RMD) × (1 + growth) ÷ next year\'s factor.' },
    { id: 'shortfall', label: 'Amount still to withdraw', format: 'currency', info: 'The RMD minus what you have already taken, never below zero. Shown only when you enter an amount withdrawn.' },
    { id: 'penalty25', label: 'Penalty on a shortfall (25%)', format: 'currency', info: 'The standard excise tax on the amount you failed to withdraw: 25% of the shortfall. Shown only when you enter an amount withdrawn.' },
    { id: 'penalty10', label: 'Penalty if corrected in time (10%)', format: 'currency', info: 'The reduced rate of 10% when the shortfall is taken out and the return corrected within the IRS correction window. Shown only when you enter an amount withdrawn.' },
  ],
  compute: (v) => {
    const bal = num(v.balance), ageRaw = num(v.age), g = num(v.growth);
    if (bal === null || ageRaw === null || g === null) return { rmd: null };
    if (bal < 0) return { rmd: null, error: 'Enter a balance of 0 or more.' };
    const age = Math.floor(ageRaw);
    if (age < 73 || age > MAX_AGE) return { rmd: null, error: `This calculator covers ages 73 to ${MAX_AGE}.` };
    const factor = TABLE[age];
    const rmd = bal / factor;

    const ages: string[] = [];
    const rmds: number[] = [];
    let b = bal;
    for (let i = 0; i < 5; i++) {
      const a = Math.min(age + i, MAX_AGE);
      const r = b / TABLE[a];
      ages.push(`Age ${age + i}`);
      rmds.push(r);
      b = (b - r) * (1 + g / 100);
    }
    const next = rmds[1];

    const takenRaw = num(v.taken);
    if (takenRaw !== null && takenRaw < 0) return { rmd: null, error: 'Enter an amount withdrawn of 0 or more.' };
    const hasTaken = takenRaw !== null;
    const shortfall = hasTaken ? Math.max(0, rmd - takenRaw) : 0;

    return {
      rmd, factor, rate: 1 / factor, monthly: rmd / 12, next,
      ...(hasTaken ? { shortfall, penalty25: shortfall * 0.25, penalty10: shortfall * 0.1 } : {}),
      tone: hasTaken && shortfall > 0 ? 'warn' : 'ok',
      badge: `${fmt(100 / factor, 2)}% of your balance`,
      note: `A ${money(bal, 0)} balance at age ${age} has a factor of ${fmt(factor, 1)}, so the minimum withdrawal is ${money(rmd)}. This assumes the Uniform Lifetime Table applies to you.${hasTaken ? (shortfall > 0 ? ` You have ${money(shortfall)} left to take; missing it carries a 25% excise tax (${money(shortfall * 0.25)}), or 10% (${money(shortfall * 0.1)}) if corrected in time.` : ' You have already met this year\'s RMD, so there is no shortfall penalty.') : ''}`,
      chart: {
        type: 'bar',
        title: `Projected RMD by year at ${fmt(g, 1)}% growth`,
        categories: ages,
        series: [{ name: 'RMD', values: rmds }],
        format: { format: 'currency' },
      },
      steps: [
        `Factor for age ${age} = ${fmt(factor, 1)} (Uniform Lifetime Table)`,
        `RMD = ${money(bal, 0)} ÷ ${fmt(factor, 1)} = ${money(rmd)}`,
        `Left after withdrawal = ${money(bal - rmd)}; grown ${fmt(g, 1)}% = ${money((bal - rmd) * (1 + g / 100))}`,
        `Next year's RMD = that balance ÷ factor for age ${Math.min(age + 1, MAX_AGE)} = ${money(next)}`,
      ...(hasTaken ? [`Shortfall = ${money(rmd)} − ${money(takenRaw, 0)} = ${money(shortfall)} (not below zero)`, `Penalty = ${money(shortfall)} × 25% = ${money(shortfall * 0.25)}, or × 10% = ${money(shortfall * 0.1)} if corrected in time`] : []),
      ],
    };
  },
  content: {
    formula: [
      'RMD = account balance on Dec 31 of last year ÷ distribution period (factor)',
      'Factor comes from the IRS Uniform Lifetime Table for the age you reach this year',
      'Shortfall = RMD − amount already withdrawn (not below zero); excise tax = 25% × shortfall, or 10% × shortfall if corrected in time',
      'Projection: next balance = (balance − RMD) × (1 + growth), then divide by the next factor',
    ],
    body: [
      'A required minimum distribution (RMD) is the least you must withdraw each year from most traditional IRAs and workplace retirement plans once you reach the required starting age. The amount is your prior year-end balance divided by a factor from the IRS Uniform Lifetime Table, published in IRS Publication 590-B. The factor shrinks as you age, so the share you withdraw grows each year.',
      'Example: a $500,000 balance at age 75 uses a factor of 24.6, so the RMD is $500,000 ÷ 24.6 = $20,325.20, or about 4.07% of the balance. The chart projects the next four years using the growth rate you enter, which is only an assumption, not a forecast.',
      'Things this simple version does not cover: it uses the Uniform Lifetime Table, which applies to most owners, but a different table applies if your sole beneficiary is a spouse more than 10 years younger. The starting age is 73 for people born 1951 to 1959 and 75 for those born in 1960 or later, so check which applies to you; this tool only accepts ages 73 and up. Rules for inherited accounts, Roth accounts and your first-year timing also differ. Confirm the figure with the IRS publications or a tax professional. If you enter what you have already withdrawn, the tool shows the shortfall and the excise tax on it: 25% of the amount not taken, reduced to 10% if you correct it within the IRS window. The IRS can waive the tax for a reasonable error. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'How do I calculate my RMD?', a: 'Divide your account balance on December 31 of last year by the Uniform Lifetime Table factor for the age you reach this year. For $500,000 at age 75 that is $500,000 ÷ 24.6 = $20,325.20.' },
      { q: 'What factor is used at age 75?', a: 'The factor at 75 is 24.6, which means about 4.07% of the balance (1 ÷ 24.6) must be withdrawn.' },
      { q: 'How does the RMD change from year to year?', a: 'With the default 5% growth, $500,000 at 75 gives $20,325.20. The $479,674.80 left grows to about $503,658.54, and at age 76 (factor 23.7) the RMD is about $21,251.42.' },
      { q: 'Does this work if my spouse is much younger?', a: 'No. If your only beneficiary is your spouse and they are more than 10 years younger, a different table (the Joint Life and Last Survivor table) may give a smaller RMD. This calculator does not use it.' },
      { q: 'What if I miss my RMD?', a: 'Take the missed amount as soon as you can, then file Form 5329 to report the shortfall. The excise tax is 25% of the amount not withdrawn, or 10% if you correct it within the IRS window. For $500,000 at 75 with $12,000 taken, the shortfall is $8,325.20, so the tax is $2,081.30 at 25% or $832.52 at 10%. You can ask the IRS to waive it by attaching a reasonable explanation. Check IRS Topic 558 and Publication 590-B for current rules.' },
    ],
  },
  related: ['retirement', 'safe-withdrawal-rate', 'ira-contribution-pace', 'withdrawal-tax-gross-up'],
  examples: [
    // 500000 / 24.6 = 20325.2032...
    { values: { balance: 500000, age: 75, growth: 5 }, expect: { rmd: 500000 / 24.6, factor: 24.6, rate: 1 / 24.6 }, tolerance: 1e-6 },
    // 300000 / 20.2 = 14851.4851...; monthly = /12 = 1237.6238
    { values: { balance: 300000, age: 80, growth: 0 }, expect: { rmd: 300000 / 20.2, factor: 20.2, monthly: 300000 / 20.2 / 12 }, tolerance: 1e-6 },
    // age 73: 100000 / 26.5 = 3773.5849; next: (100000-3773.5849)*1 /25.5 = 3773.5849*26.5/25.5 -> 96226.4151/25.5 = 3773.5849
    { values: { balance: 100000, age: 73, growth: 0 }, expect: { rmd: 100000 / 26.5, next: (100000 - 100000 / 26.5) / 25.5 }, tolerance: 1e-6 },
    // age 100 cap: 50000 / 6.4 = 7812.5
    { values: { balance: 50000, age: 100, growth: 0 }, expect: { rmd: 7812.5, factor: 6.4 }, tolerance: 1e-9 },
    // 500000 / 24.6 = 20325.2033; taken 12000 -> shortfall 8325.2033; x0.25 = 2081.3008; x0.10 = 832.5203
    { values: { balance: 500000, age: 75, growth: 5, taken: 12000 }, expect: { rmd: 500000 / 24.6, shortfall: 500000 / 24.6 - 12000, penalty25: (500000 / 24.6 - 12000) * 0.25, penalty10: (500000 / 24.6 - 12000) * 0.1 }, tolerance: 1e-6 },
    // taken 25000 exceeds the RMD of 20325.20 -> shortfall 0, no penalty
    { values: { balance: 500000, age: 75, growth: 5, taken: 25000 }, expect: { shortfall: 0, penalty25: 0, penalty10: 0 }, tolerance: 1e-9 },
  ],
});
