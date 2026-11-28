import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fv = (P: number, C: number, r: number, n: number) => {
  const i = r / 12;
  return i === 0 ? P + C * n : P * (1 + i) ** n + (C * ((1 + i) ** n - 1)) / i;
};

export default defineCalculator({
  slug: 'required-return-for-goal',
  title: 'Required Return for a Goal Calculator',
  category: 'finance',
  description: 'Find the average annual return you need to turn a starting balance and monthly contributions into a target amount in a set number of years.',
  keywords: ['required rate of return calculator', 'what return do i need', 'rate needed to reach goal', 'required return calculator', 'what interest rate do i need to reach a savings goal', 'rate of return needed'],
  updated: '2026-11-28',
  inputs: [
    { id: 'start', label: 'Starting balance', type: 'number', prefix: '$', default: 10000, min: 0, step: 500, info: 'What you have invested or saved today.' },
    { id: 'monthly', label: 'Monthly contribution', type: 'number', prefix: '$', default: 500, min: 0, step: 50, info: 'How much you add at the end of each month.' },
    { id: 'years', label: 'Years', type: 'number', default: 10, min: 1, max: 80, step: 1, info: 'How long you have to reach the goal.' },
    { id: 'target', label: 'Target amount', type: 'number', prefix: '$', default: 100000, min: 1, step: 1000, info: 'The balance you want at the end.' },
  ],
  outputs: [
    { id: 'rate', label: 'Required annual return', format: 'percent', precision: 2, primary: true, info: 'The average annual rate (compounded monthly) that makes your balance reach the target.' },
    { id: 'contributed', label: 'Total you put in', format: 'currency', precision: 0, info: 'Starting balance plus all monthly contributions. This is the target you would hit at 0%.' },
    { id: 'growth', label: 'Growth needed', format: 'currency', precision: 0, info: 'The part of the target that has to come from returns rather than your own money.' },
    { id: 'check', label: 'Balance at that rate', format: 'currency', precision: 2, info: 'The balance after the full period at the returned rate. It should equal the target within a dollar.' },
  ],
  compute: (v) => {
    const P = num(v.start);
    const C = num(v.monthly);
    const y = num(v.years);
    const T = num(v.target);
    if (P === null || C === null || y === null || T === null) return { rate: null };
    if (P < 0 || C < 0) return { rate: null, error: 'Balance and contribution cannot be negative.' };
    if (y <= 0 || T <= 0) return { rate: null, error: 'Years and target must be more than 0.' };
    const n = Math.round(y * 12);
    const put = P + C * n;
    if (T <= put) {
      return {
        rate: 0, contributed: put, growth: 0, check: put,
        tone: 'good', badge: 'Already on track at 0%',
        note: 'Your own deposits already reach the target, so no return is needed.',
        steps: [`At 0%, balance = ${P} + ${C} × ${n} = ${put}, which is at least ${T}.`],
      };
    }
    if (fv(P, C, 0.5, n) < T) {
      return { rate: null, error: 'No annual return up to 50% reaches this target. Try more years, a bigger contribution or a lower target.' };
    }
    let lo = 0;
    let hi = 0.5;
    for (let k = 0; k < 200; k++) {
      const mid = (lo + hi) / 2;
      if (fv(P, C, mid, n) < T) lo = mid;
      else hi = mid;
    }
    const r = (lo + hi) / 2;
    const check = fv(P, C, r, n);
    const high = r > 0.1;
    const rates = [0, 0.02, 0.04, 0.06, 0.08, 0.1];
    return {
      rate: r, contributed: put, growth: T - put, check,
      tone: high ? 'warn' : 'ok',
      badge: high ? 'Above a typical long-run assumption' : 'Within a typical long-run range',
      note: high
        ? 'This is higher than the 6% to 10% often used as a long-run stock-market assumption, so the goal may need more time, a bigger contribution or a lower target. It is a required average, not a forecast.'
        : 'This is the average return needed, not a forecast. Real returns vary year to year and are not guaranteed.',
      chart: {
        type: 'bar',
        title: 'Final balance at different annual returns',
        categories: rates.map((x) => `${Math.round(x * 100)}%`),
        series: [{ name: 'Balance', values: rates.map((x) => Math.round(fv(P, C, x, n))) }],
        format: { format: 'currency' },
      },
      steps: [
        `Months n = ${y} × 12 = ${n}`,
        `Total put in = ${P} + ${C} × ${n} = ${put}`,
        `Solve ${P} × (1 + i)^${n} + ${C} × ((1 + i)^${n} − 1) ÷ i = ${T}, with i = rate ÷ 12, by bisection`,
        `Rate = ${(r * 100).toFixed(4)}%, which gives a balance of ${check.toFixed(2)}`,
      ],
    };
  },
  content: {
    formula: ['Balance = P × (1 + i)^n + C × ((1 + i)^n − 1) ÷ i', 'i = annual rate ÷ 12, n = years × 12', 'Solve for the rate that makes balance = target (bisection between 0% and 50%)'],
    body: [
      'Most calculators start with a rate and give you a balance. This one runs the other way: you say where you want to end up, and it finds the average annual return you would need to get there with your starting balance and monthly contributions.',
      'With $10,000 to start, $500 a month and 10 years, you put in $70,000. At 0% you would end with exactly that. At 5% the balance is $94,111.23, and at 6% it is $100,133.64. To reach $100,000 the rate needed is 5.9786%, about 5.98% a year, which gives $100,000.00 within a dollar.',
      'The rate is solved by bisection: the calculator tries rates between 0% and 50% and narrows in until the final balance matches your target. If your own deposits already reach the target it says so and returns 0%. If even 50% a year cannot get there, it tells you.',
      'The answer is a required average. Real returns swing from year to year and are never guaranteed, so treat the result as a reality check on how ambitious a goal is, not a forecast.',
    ],
    faq: [
      { q: 'What return do I need to turn $10,000 and $500 a month into $100,000 in 10 years?', a: 'About 5.98% a year, compounded monthly. At 6% the balance is $100,133.64 and at 5% it is $94,111.23.' },
      { q: 'What if my deposits already reach the target?', a: 'The calculator returns 0% and says you are already on track. Here that happens when the target is at most the starting balance plus all contributions.' },
      { q: 'Why does it say the return is above a typical assumption?', a: 'When the required return is above 10% a year, it is higher than the 6% to 10% often used for long-run stock-market planning. It is a prompt to adjust time, savings or target, not a rule.' },
      { q: 'Is this a forecast?', a: 'No. It is the average return that would be required. Actual returns vary and are not guaranteed.' },
      { q: 'How is the rate compounded?', a: 'Monthly. The annual rate is divided by 12, and contributions are added at the end of each month.' },
    ],
    sources: [],
  },
  related: ['savings-goal', 'cagr-calculator', 'investment', 'rule-of-72'],
  examples: [
    // FV(5.9786%) = 100,000 (5% -> 94,111.23, 6% -> 100,133.64)
    { values: { start: 10000, monthly: 500, years: 10, target: 100000 }, expect: { rate: 0.0597862441, contributed: 70000, growth: 30000, check: 100000 }, tolerance: 1e-6 },
    // P only: (1+i)^120 = 2 -> i = 2^(1/120) - 1 = 0.0057929, rate = 12 i = 6.9515%
    { values: { start: 10000, monthly: 0, years: 10, target: 20000 }, expect: { rate: 12 * (2 ** (1 / 120) - 1) }, tolerance: 1e-7 },
    // target 60,000 <= 10,000 + 500 x 120 = 70,000 -> 0%
    { values: { start: 10000, monthly: 500, years: 10, target: 60000 }, expect: { rate: 0, contributed: 70000 }, tolerance: 0 },
  ],
});
