import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { growthCharts, monthIdx, yr } from '../../lib/helpers/finance';
import { money, toMonths, YEAR_S } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'savings-goal',
  title: 'Savings Goal Calculator',
  category: 'finance',
  description: 'Find how much you need to save each month to reach a savings goal by a target date.',
  keywords: ['savings goal', 'monthly savings', 'how much to save', 'save for a house', 'emergency fund', 'sinking fund'],
  inputs: [
    { id: 'mode', label: 'What do you want to find?', type: 'select', default: 'deposit', options: [{ value: 'deposit', label: 'Monthly deposit needed' }, { value: 'time', label: 'Time to reach the goal' }], info: 'Choose the monthly deposit to hit a goal by a deadline, or how long a deposit you can afford will take to reach the goal.' },
    { id: 'goal', label: 'Savings goal', type: 'number', prefix: '$', default: 50000, min: 0, step: 500, info: 'The amount you want to have saved by the deadline, e.g. a down payment or emergency fund target.' },
    { id: 'current', label: 'Already saved', type: 'number', prefix: '$', default: 5000, min: 0, optional: true, info: 'Money you have already set aside for this goal. It keeps earning interest too.' },
    { id: 'rate', label: 'Annual interest rate', type: 'number', suffix: '%', default: 4, min: 0, step: 0.1, help: 'High-yield savings, CDs or expected investment return.', info: 'Expected yearly interest or return. Use about 4% for a high-yield savings account today, 0 to be cautious.' },
    { id: 'time', label: 'Time to reach goal', type: 'number', unit: 'time', units: ['yr', 'mo'], defaultUnit: 'yr', default: 5, min: 0, showWhen: { input: 'mode', is: 'deposit' }, info: 'How long until you need the money.' },
    { id: 'deposit', label: 'Monthly deposit', type: 'number', prefix: '$', default: 500, min: 0, step: 50, showWhen: { input: 'mode', is: 'time' }, info: 'The amount you can add at the end of every month. It must be above zero to ever reach the goal.' },
  ],
  outputs: [
    { id: 'monthsToGoal', label: 'Time to reach goal', format: 'number', precision: 1, suffix: 'months', primary: true, showWhen: { input: 'mode', is: 'time' }, info: 'How many months of deposits it takes for your balance to reach the goal, counting interest.' },
    { id: 'yearsToGoal', label: 'In years', format: 'number', precision: 1, suffix: 'years', showWhen: { input: 'mode', is: 'time' }, info: 'The same time expressed in years.' },
    { id: 'timeDeposits', label: 'Total you deposit', format: 'currency', showWhen: { input: 'mode', is: 'time' }, info: 'Your current savings plus every monthly deposit up to the month you hit the goal.' },
    { id: 'timeInterest', label: 'Interest earned', format: 'currency', showWhen: { input: 'mode', is: 'time' }, info: 'Balance at the goal month minus everything you deposited.' },
    { id: 'monthly', showWhen: { input: 'mode', is: 'deposit' }, label: 'Monthly deposit needed', format: 'currency', primary: true, info: 'The amount to deposit at the end of every month to hit the goal on time.' },
    { id: 'totalDeposits', showWhen: { input: 'mode', is: 'deposit' }, label: 'Total you deposit', format: 'currency', info: 'Your current savings plus all the monthly deposits.' },
    { id: 'interest', showWhen: { input: 'mode', is: 'deposit' }, label: 'Interest earned', format: 'currency', info: 'The part of the goal covered by interest rather than your own deposits.' },
    { id: 'months', showWhen: { input: 'mode', is: 'deposit' }, label: 'Number of deposits', format: 'integer', suffix: 'months', info: 'The number of monthly deposits until the deadline.' },
  ],
  compute: (v) => {
    const goal = num(v.goal);
    const current = num(v.current) ?? 0;
    const rate = num(v.rate);
    if (v.mode === 'time') {
      const d = num(v.deposit);
      if (goal === null || rate === null || d === null || goal < 0 || current < 0 || rate < 0 || d < 0) return { monthsToGoal: null };
      if (current >= goal) return { monthsToGoal: 0, yearsToGoal: 0, timeDeposits: current, timeInterest: 0, tone: 'good', badge: 'Already there', note: `You have already saved ${money(current)}, which meets your ${money(goal, 0)} goal.` };
      if (d <= 0) return { monthsToGoal: null, error: 'Enter a monthly deposit above zero. With no deposits, the goal can only be reached if interest alone grows your savings, which this mode does not model.' };
      const r = rate / 100 / 12;
      const months = r === 0 ? (goal - current) / d : Math.log((goal + d / r) / (current + d / r)) / Math.log(1 + r);
      if (!Number.isFinite(months) || months > 1200) return { monthsToGoal: null, error: 'At this deposit the goal is more than 100 years away. Raise the deposit or lower the goal.' };
      const whole = Math.ceil(months - 1e-9);
      const g = 1 + r;
      const idx = monthIdx(whole);
      const bal = (m: number) => current * g ** m + (r === 0 ? d * m : (d * (g ** m - 1)) / r);
      const totalDeposits = current + d * whole;
      return {
        monthsToGoal: months,
        yearsToGoal: months / 12,
        timeDeposits: totalDeposits,
        timeInterest: bal(whole) - totalDeposits,
        tone: months <= 60 ? 'good' : months <= 180 ? 'ok' : 'warn',
        badge: months <= 12 ? 'Under a year' : months <= 60 ? 'Within 5 years' : 'Long haul',
        chart: growthCharts(idx.map(yr), idx.map((m) => current + d * m), idx.map(bal), 'Deposits', 'Interest'),
        steps: [
          `Deposit ÷ monthly rate: ${money(d)} ÷ ${(r * 100).toFixed(4)}% = ${r === 0 ? 'n/a (0% rate)' : money(d / r)}`,
          r === 0 ? `Months = (${money(goal)} − ${money(current)}) ÷ ${money(d)} = ${months.toFixed(1)}` : `Months = ln((goal + d/r) ÷ (saved + d/r)) ÷ ln(1 + r) = ${months.toFixed(1)}`,
        ],
        note: `Depositing ${money(d)} a month reaches ${money(goal, 0)} in about ${months.toFixed(1)} months (${(months / 12).toFixed(1)} years); the goal is met with the ${whole}th deposit.`,
      };
    }
    const timeS = num(v.time);
    if (goal === null || rate === null || timeS === null || goal < 0 || current < 0 || rate < 0) return { monthly: null };
    const n = toMonths(timeS);
    if (n <= 0) return { monthly: null, error: 'Enter a time of at least one month.' };
    const g = 1 + rate / 100 / 12; // monthly compounding
    const growth = g ** n;
    const fromCurrent = current * growth;
    const shortfall = goal - fromCurrent;
    if (shortfall <= 0)
      return { chart: growthCharts(monthIdx(n).map(yr), monthIdx(n).map(() => current), monthIdx(n).map((m) => current * g ** m), 'Deposits', 'Interest'), monthly: 0, totalDeposits: current, interest: fromCurrent - current, months: n, note: `Your current savings alone grow to ${money(fromCurrent)} — no more deposits needed.` };
    const monthly = g === 1 ? shortfall / n : (shortfall * (g - 1)) / (growth - 1);
    const totalDeposits = current + monthly * n;
    const idx = monthIdx(n);
    return {
      monthly,
      totalDeposits,
      interest: goal - totalDeposits,
      months: n,
      chart: growthCharts(idx.map(yr), idx.map((m) => current + monthly * m), idx.map((m) => current * g ** m + (g === 1 ? monthly * m : (monthly * (g ** m - 1)) / (g - 1))), 'Deposits', 'Interest'),
      steps: [
        `Current savings grow to ${money(current)} × (1 + ${rate}%/12)^${n} = ${money(fromCurrent)}`,
        `Still needed from deposits: ${money(goal)} − ${money(fromCurrent)} = ${money(shortfall)}`,
        `Deposit = shortfall × i ÷ ((1 + i)^n − 1) = ${money(monthly)} per month`,
      ],
      note: `Saving ${money(monthly)} a month for ${n} months reaches ${money(goal, 0)}; interest covers ${money(goal - totalDeposits)} of it.`,
    };
  },
  content: {
    formula: ['Time to goal: n = ln((G + d/r) ÷ (C + d/r)) ÷ ln(1 + r), r = annual rate ÷ 12, d = monthly deposit, C = saved (r = 0: n = (G − C) ÷ d)', 'Deposit = (Goal − S·(1 + i)^n) × i ÷ ((1 + i)^n − 1)', 'i = annual rate ÷ 12, n = months, S = current savings'],
    body: [
      'Working backwards from a goal turns a vague plan — "save for a down payment" — into a concrete monthly number. The calculator first grows what you already have to the target date, then works out the level monthly deposit that covers the rest, assuming deposits at the end of each month and monthly compounding.',
      'For goals under about three years, the interest rate barely matters, so treat the result as roughly goal ÷ months. For longer goals, a higher-yield account or investing can noticeably cut the monthly amount, though investments can also lose value right when you need the money.',
      'Automating the deposit on payday is the most reliable way to stick to the plan. If the monthly figure is too high, extend the deadline or lower the goal and see how the numbers change.',
    ],
    faq: [
      { q: 'Where should I keep money for a short-term goal?', a: 'For goals within a few years, high-yield savings accounts, money market accounts, CDs or Treasury bills keep the money safe and earn interest. Stocks are better suited to goals at least five years away.' },
      { q: 'What if I can only save weekly or every two weeks?', a: 'Multiply the monthly figure by 12 and divide by 52 for weekly or by 26 for every two weeks. The result is close enough for planning.' },
      { q: 'What interest rate should I assume for time to goal?', a: 'Use the rate your account actually pays, about 4% for a high-yield savings account at the time of writing, or 0% to be cautious. With a $50,000 goal, $5,000 saved and $500 a month, 4% takes about 76.6 months (6.4 years) while 0% takes 90 months, so the rate matters more the longer the goal.' },
      { q: 'What does time to goal mode do with a part-month?', a: 'It shows the exact fractional figure, 76.6 months in the example, but deposits are made in whole months, so you actually reach the goal with the 77th deposit. If your deposit is zero or your savings already meet the goal, the calculator says so instead of giving a time. To build the habit first, try the savings challenge, and keep an emergency fund separate from this goal.' },
    ],
  },
  related: ['compound-interest', 'cd', 'investment', 'net-worth', 'emergency-fund', 'home-affordability', 'gift-budget', 'savings-challenge', 'subscription-cost', 'savings-rate-escalator'],
  examples: [
    // r = 0.04/12; d/r = 150,000; n = ln(200,000/155,000)/ln(1.0033333) = 76.595 months. Monthly loop: balance first passes $50,000 on deposit 77 (76 deposits give 49,604.35).
    { values: { mode: 'time', goal: 50000, current: 5000, rate: 4, deposit: 500 }, expect: { monthsToGoal: 76.595, yearsToGoal: 6.3829 }, tolerance: 0.0001 },
    // 0% rate: (12000 - 0) / 500 = 24 months
    { values: { mode: 'time', goal: 12000, current: null, rate: 0, deposit: 500 }, expect: { monthsToGoal: 24, timeInterest: 0 } },
    { values: { goal: 12000, current: null, rate: 0, time: 2 * YEAR_S }, expect: { monthly: 500, interest: 0 } },
    { values: { goal: 50000, current: 5000, rate: 4, time: 5 * YEAR_S }, expect: { monthly: 662.0768 }, tolerance: 0.00001 },
  ],
});
