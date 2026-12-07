import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { CURRENCY, money } from '../../lib/helpers/finance';

const PENALTY = 0.1; // IRC 72(t)(1) additional tax
const ACCESS_AGE = 59.5;

export default defineCalculator({
  slug: 'rule-of-55',
  title: 'Rule of 55 Calculator',
  category: 'finance',
  description: 'Check if the Rule of 55 lets you take 401(k) money penalty-free after leaving your job, and how long your balance lasts until age 59.5.',
  keywords: ['rule of 55 calculator', 'rule of 55 401k', 'rule of 55 retirement', 'penalty free 401k withdrawal at 55', 'leave job at 55 401k', 'retire at 55 401k'],
  updated: '2026-12-02',
  popular: false,
  inputs: [
    { id: 'age', label: 'Your age when you leave the job', type: 'number', suffix: 'years', default: 55, min: 18, max: 100, step: 0.5, info: 'Your exact age on the day you separate from service (quit, laid off or retire). Used to count the years until 59.5.' },
    { id: 'turns', label: 'I turn the threshold age later in the year I leave', type: 'toggle', default: false, info: 'The rule looks at the calendar year, not your birthday. If you leave at 54 but turn 55 before December 31 of the same year, you still qualify. Turn this on for that case.' },
    { id: 'safety', label: 'Public safety employee', type: 'toggle', default: false, info: 'Certain public safety employees of a state or local government (and some federal ones) qualify from age 50 instead of 55. Check your plan to see if your job counts.' },
    { id: 'plan', label: 'Where the money is', type: 'select', default: 'current', options: [{ value: 'current', label: 'Plan of the employer I am leaving' }, { value: 'other', label: 'IRA or an old employer plan' }], info: 'The exception only covers the plan of the employer you separate from. IRAs and plans from earlier employers do not qualify unless the money was rolled into your current employer plan before you left.' },
    { id: 'balance', label: 'Balance in that 401(k)', type: 'number', prefix: '$', default: 600000, min: 0, step: 10000, info: 'The current balance of the plan you can draw from under the rule.' },
    { id: 'spending', label: 'Yearly withdrawal you need', type: 'number', prefix: '$', default: 40000, min: 0, step: 1000, info: 'The gross amount you plan to take out each year until 59.5. It is ordinary taxable income, so budget for tax on top.' },
    { id: 'ret', label: 'Expected return', type: 'number', suffix: '%', default: 5, min: 0, max: 20, step: 0.5, info: 'Yearly growth on the money left in the plan. Used only for how long the balance lasts. The headline need ignores growth.' },
  ],
  outputs: [
    { id: 'avoided', label: 'Penalty avoided', format: 'currency', precision: 0, primary: true, info: '10% of the amount you draw before 59.5, but only if you qualify for the exception. Zero if you do not qualify.' },
    { id: 'status', label: 'Rule of 55 status', format: 'text', info: 'Whether the inputs meet the exception based on age, calendar year and which plan holds the money.' },
    { id: 'years', label: 'Years until 59.5', format: 'number', precision: 1, suffix: 'years', info: '59.5 minus your age when you leave, never below zero.' },
    { id: 'needed', label: 'Withdrawals needed before 59.5', format: 'currency', precision: 0, info: 'Yearly withdrawal × years until 59.5, with no growth.' },
    { id: 'penaltyIfNot', label: 'Penalty if the rule does not apply', format: 'currency', precision: 0, info: '10% of the amount you would draw before 59.5 without an exception. Income tax is separate.' },
    { id: 'lastsFlat', label: 'Balance lasts (no growth)', format: 'number', precision: 1, suffix: 'years', info: 'Balance ÷ yearly withdrawal.' },
    { id: 'lastsGrowth', label: 'Balance lasts (with growth)', format: 'text', info: 'Years the balance covers the yearly withdrawal at your expected return, with withdrawals at the end of each year.' },
  ],
  compute: (v) => {
    const age = num(v.age);
    const bal = num(v.balance);
    const w = num(v.spending);
    const rp = num(v.ret ?? 0) ?? 0;
    if ([age, bal, w].some((x) => x === null)) return { avoided: null };
    if (bal! < 0 || w! < 0 || rp < 0) return { avoided: null, error: 'Values cannot be negative.' };
    if (w! <= 0) return { avoided: null, error: 'Enter a yearly withdrawal above $0.' };
    const safety = v.safety === 'on';
    const turns = v.turns === 'on';
    const current = v.plan !== 'other';
    const threshold = safety ? 50 : 55;
    const ageMet = age! >= threshold || (turns && age! + 1 >= threshold);
    const eligible = current && ageMet;
    const years = Math.max(0, ACCESS_AGE - age!);
    const needed = w! * years;
    const drawn = Math.min(needed, bal!);
    const penaltyIfNot = drawn * PENALTY;
    const avoided = eligible ? penaltyIfNot : 0;
    const lastsFlat = bal! / w!;
    const r = rp / 100;
    let lastsG: number | null; // null = never runs out
    if (r === 0) lastsG = lastsFlat;
    else if (r * bal! >= w!) lastsG = null;
    else lastsG = -Math.log(1 - (r * bal!) / w!) / Math.log(1 + r);
    const lastsText = lastsG === null ? 'Never runs out' : `${lastsG.toFixed(1)} years`;
    const gap = bal! < needed;

    let status: string;
    let tone: 'good' | 'ok' | 'warn' | 'bad';
    if (years === 0) { status = 'Not needed, you are past 59.5'; tone = 'good'; }
    else if (!current) { status = 'Does not apply to this account'; tone = 'bad'; }
    else if (!ageMet) { status = `Not met, needs age ${threshold} in the year you leave`; tone = 'bad'; }
    else if (gap) { status = 'Qualifies, but the balance runs short'; tone = 'warn'; }
    else { status = 'Qualifies'; tone = 'good'; }

    const horizon = Math.min(45, Math.max(Math.ceil(years), lastsG === null ? 0 : Math.ceil(lastsG)) + 1);
    const x: number[] = [];
    const vals: number[] = [];
    let b = bal!;
    for (let t = 0; t <= horizon; t++) {
      x.push(+(age! + t).toFixed(1));
      vals.push(Math.round(b));
      b = Math.max(0, b * (1 + r) - w!);
    }

    return {
      avoided,
      status,
      years,
      needed,
      penaltyIfNot,
      lastsFlat,
      lastsGrowth: lastsText,
      tone,
      badge: eligible ? (years === 0 ? 'Past 59.5' : 'Rule of 55 applies') : years === 0 ? 'Past 59.5' : 'Rule not met',
      note: years === 0
        ? 'You are already 59.5 or older, so the 10% early-withdrawal tax no longer applies to your own withdrawals. Income tax still does.'
        : eligible
          ? `Leaving at ${age}, you would draw about ${money(drawn, 0)} before 59.5 and avoid a ${money(penaltyIfNot, 0)} penalty. The withdrawals are still taxed as income. Check your plan rules, since plans do not have to allow partial withdrawals.`
          : current
            ? `The exception needs you to leave in or after the calendar year you turn ${threshold}. Without it, drawing ${money(drawn, 0)} before 59.5 could cost ${money(penaltyIfNot, 0)} in penalty, unless another exception applies.`
            : `The exception covers only the plan of the employer you leave. IRAs and old employer plans are not covered, so drawing ${money(drawn, 0)} before 59.5 could cost ${money(penaltyIfNot, 0)} in penalty unless another exception applies.`,
      chart: {
        type: 'line' as const,
        title: 'Plan balance if you draw the yearly amount',
        x,
        xLabel: 'Age',
        yFormat: CURRENCY,
        series: [{ name: 'Balance', values: vals }],
      },
      steps: [
        `Years to 59.5 = ${ACCESS_AGE} − ${age} = ${years}`,
        `Withdrawals needed = ${money(w!, 0)} × ${years} = ${money(needed, 0)}`,
        `Penalty at 10% of ${money(drawn, 0)} = ${money(penaltyIfNot, 0)}${eligible ? ', avoided under the rule' : ', still owed because the rule does not apply'}`,
        `Balance lasts ${money(bal!, 0)} ÷ ${money(w!, 0)} = ${lastsFlat.toFixed(1)} years with no growth`,
      ],
    };
  },
  content: {
    formula: [
      'Years to 59.5 = max(0, 59.5 − age when you leave)',
      'Withdrawals needed = yearly withdrawal × years to 59.5',
      'Penalty avoided = 10% × min(withdrawals needed, balance), if you qualify',
      'Years the balance lasts = −ln(1 − r × balance ÷ withdrawal) ÷ ln(1 + r), or balance ÷ withdrawal when r = 0',
    ],
    body: [
      'Most withdrawals from a 401(k) before age 59½ carry a 10% additional tax on top of income tax. The Rule of 55 is an exception in IRC section 72(t)(2)(A)(v): if you separate from service in or after the calendar year you turn 55, distributions from that employer\'s plan are not hit by the 10% tax. The test is the calendar year, so someone who turns 55 in December can leave in January of that year and qualify.',
      'It has limits. It applies only to the plan of the employer you just left, not to IRAs or plans from earlier employers, unless you rolled that money into the current plan before leaving. Rolling a 401(k) into an IRA afterwards gives up the exception for that money. Certain public safety employees qualify from age 50. Withdrawals are still ordinary income, and your plan decides whether to allow partial withdrawals, so some plans only pay a lump sum.',
      'Example: you leave at 55 with $600,000 in the plan and need $40,000 a year. That is 4.5 years to 59.5, so $180,000 of withdrawals and $18,000 of penalty avoided. With no growth the balance covers 15 years. This is general information, not tax advice. Check your plan rules and a tax professional. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'How much penalty does the Rule of 55 save?', a: 'If you leave at 55 and draw $40,000 a year, you take $180,000 over the 4.5 years to 59.5. The 10% additional tax would have been $18,000, and the rule avoids it. Income tax still applies.' },
      { q: 'Is it the year I turn 55 or my birthday?', a: 'The calendar year. You must leave your job in or after the year you turn 55. Leaving at 54 still works if you turn 55 later that same year. Use the toggle for that case.' },
      { q: 'Does it work for an IRA or an old 401(k)?', a: 'No. It covers only the plan of the employer you separated from. IRAs and old employer plans are excluded unless the money was rolled into your current employer plan before you left.' },
      { q: 'Are the withdrawals tax-free?', a: 'No. They are ordinary income. The rule only removes the 10% additional tax. Pre-tax money is taxed at your regular rates.' },
      { q: 'How long does $600,000 last at $40,000 a year?', a: 'With no growth it lasts 15 years. At a 5% return it lasts about 28.4 years, assuming withdrawals at the end of each year.' },
      { q: 'Do public safety workers get a different age?', a: 'Yes. Certain public safety employees can qualify from age 50. Check your plan to see if your job counts.' },
    ],
    sources: [
      { label: 'IRS: Topic no. 558, Additional tax on early distributions from retirement plans other than IRAs', url: 'https://www.irs.gov/taxtopics/tc558' },
      { label: 'IRC section 72(t), Cornell Legal Information Institute', url: 'https://www.law.cornell.edu/uscode/text/26/72' },
    ],
  },
  related: ['early-retirement-bridge', 'early-withdrawal-penalty', 'sepp-72t-payment', 'roth-conversion-ladder', 'flip-70-rule'],
  examples: [
    // years 59.5-55=4.5; needed 4.5*40000=180000; penalty 18000; flat 600000/40000=15; r=0 so growth=15
    { values: { age: 55, turns: 'off', safety: 'off', plan: 'current', balance: 600000, spending: 40000, ret: 0 }, expect: { avoided: 18000, years: 4.5, needed: 180000, penaltyIfNot: 18000, lastsFlat: 15, status: 'Qualifies', lastsGrowth: '15.0 years' } },
    // 5%: n = -ln(1-0.05*600000/40000)/ln(1.05) = -ln(0.25)/ln(1.05) = 28.41
    { values: { age: 55, turns: 'off', safety: 'off', plan: 'current', balance: 600000, spending: 40000, ret: 5 }, expect: { avoided: 18000, lastsGrowth: '28.4 years' } },
    // age 54, not turning 55: not met. years 5.5; needed 220000; penalty 22000 owed; avoided 0
    { values: { age: 54, turns: 'off', safety: 'off', plan: 'current', balance: 600000, spending: 40000, ret: 5 }, expect: { avoided: 0, years: 5.5, needed: 220000, penaltyIfNot: 22000, status: 'Not met, needs age 55 in the year you leave' } },
    // age 54 but turns 55 that year: qualifies, same 22000 avoided
    { values: { age: 54, turns: 'on', safety: 'off', plan: 'current', balance: 600000, spending: 40000, ret: 5 }, expect: { avoided: 22000, status: 'Qualifies' } },
    // balance 100000 < needed 180000: drawn 100000, penalty avoided 10000
    { values: { age: 55, turns: 'off', safety: 'off', plan: 'current', balance: 100000, spending: 40000, ret: 0 }, expect: { avoided: 10000, lastsFlat: 2.5, status: 'Qualifies, but the balance runs short' } },
    // IRA: rule does not apply
    { values: { age: 57, turns: 'off', safety: 'off', plan: 'other', balance: 600000, spending: 40000, ret: 0 }, expect: { avoided: 0, years: 2.5, needed: 100000, penaltyIfNot: 10000, status: 'Does not apply to this account' } },
  ],
});
