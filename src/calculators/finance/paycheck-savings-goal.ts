import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });
const PER_YEAR: Record<string, number> = { weekly: 52, biweekly: 26, semimonthly: 24, monthly: 12 };

export default defineCalculator({
  slug: 'paycheck-savings-goal',
  title: 'Savings Per Paycheck Calculator',
  category: 'finance',
  description: 'Find out how much to set aside from each paycheck to reach a savings goal by your deadline, with the monthly and weekly equivalents. No interest assumed.',
  keywords: ['how much to save per paycheck', 'savings per paycheck calculator', 'save per paycheck for a goal', 'biweekly savings goal calculator', 'paycheck savings plan', 'savings goal by date'],
  updated: '2026-11-30',
  popular: false,
  inputs: [
    { id: 'goal', label: 'Savings goal', type: 'number', prefix: '$', default: 6000, min: 0, step: 100, info: 'The total amount you want to have by the deadline.' },
    { id: 'saved', label: 'Already saved', type: 'number', prefix: '$', default: 1000, min: 0, step: 100, info: 'What you have set aside for this goal today.' },
    { id: 'weeks', label: 'Weeks until the deadline', type: 'number', default: 26, min: 1, step: 1, info: 'How many weeks you have. 26 weeks is about six months, 52 is a year.' },
    {
      id: 'freq', label: 'Pay frequency', type: 'select', default: 'biweekly',
      options: [
        { value: 'weekly', label: 'Weekly (52 a year)' },
        { value: 'biweekly', label: 'Every two weeks (26 a year)' },
        { value: 'semimonthly', label: 'Twice a month (24 a year)' },
        { value: 'monthly', label: 'Monthly (12 a year)' },
      ],
      info: 'How often you are paid.',
    },
    { id: 'takehome', label: 'Take-home pay per paycheck (optional)', type: 'number', prefix: '$', default: 2000, optional: true, min: 0, step: 50, info: 'Fill in to see what share of each paycheck the saving takes. Leave blank to skip.' },
  ],
  outputs: [
    { id: 'perCheck', label: 'Save from each paycheck', format: 'currency', precision: 2, primary: true, info: '(goal − already saved) ÷ number of paychecks before the deadline.' },
    { id: 'paychecks', label: 'Paychecks before the deadline', format: 'integer', info: 'Whole paychecks only: weeks × paychecks per year ÷ 52, rounded down.' },
    { id: 'perMonth', label: 'Per month', format: 'currency', precision: 2, info: 'Per paycheck × paychecks per year ÷ 12.' },
    { id: 'perWeek', label: 'Per week', format: 'currency', precision: 2, info: 'Per paycheck × paychecks per year ÷ 52.' },
    { id: 'share', label: 'Share of take-home pay', format: 'percent', precision: 2, info: 'Per paycheck ÷ take-home pay per paycheck. Shown only if you enter take-home pay.' },
  ],
  compute: (v) => {
    const goal = num(v.goal);
    const saved = num(v.saved);
    const weeks = num(v.weeks);
    const take = num(v.takehome);
    const f = PER_YEAR[String(v.freq)];
    if (goal === null || saved === null || weeks === null || !f) return { perCheck: null };
    if (goal <= 0) return { perCheck: null, error: 'Enter a savings goal above 0.' };
    if (saved < 0) return { perCheck: null, error: 'Enter an amount saved of 0 or more.' };
    if (saved >= goal) return { perCheck: null, error: 'You are already there: what you have saved meets or beats your goal.' };
    const paychecks = Math.floor((weeks * f) / 52 + 1e-9);
    if (weeks <= 0 || paychecks < 1) return { perCheck: null, error: 'Give yourself at least one full pay period before the deadline. Every two weeks needs 2 weeks, monthly needs about 5.' };
    if (take !== null && take <= 0) return { perCheck: null, error: 'Take-home pay must be above 0, or leave it blank.' };

    const need = goal - saved;
    const perCheck = need / paychecks;
    const perMonth = (perCheck * f) / 12;
    const perWeek = (perCheck * f) / 52;
    const share = take !== null ? perCheck / take : null;

    const step = Math.max(1, Math.ceil(paychecks / 12));
    const x: number[] = [];
    const bal: number[] = [];
    for (let i = 0; i <= paychecks; i += step) { x.push(i); bal.push(+(saved + perCheck * i).toFixed(2)); }
    if (x[x.length - 1] !== paychecks) { x.push(paychecks); bal.push(+goal.toFixed(2)); }

    const tone = share === null ? 'ok' : share <= 0.1 ? 'good' : share <= 0.2 ? 'ok' : share <= 0.35 ? 'warn' : 'bad';
    const badge = share === null ? 'Plan ready' : share <= 0.1 ? 'Easy lift' : share <= 0.2 ? 'Doable' : share <= 0.35 ? 'A stretch' : 'Heavy lift';

    return {
      perCheck,
      paychecks,
      perMonth,
      perWeek,
      share,
      tone,
      badge,
      chart: {
        type: 'line',
        title: 'Balance paycheck by paycheck',
        x,
        xLabel: 'Paychecks',
        yFormat: { format: 'currency' },
        series: [{ name: 'Saved so far', values: bal }],
      },
      steps: [
        `Still needed = ${fmt(goal)} − ${fmt(saved)} = ${fmt(need)}`,
        `Paychecks = ${fmt(weeks, 2)} weeks × ${f} ÷ 52, rounded down = ${paychecks}`,
        `Per paycheck = ${fmt(need)} ÷ ${paychecks} = ${fmt(perCheck)}`,
        `Per month = ${fmt(perCheck)} × ${f} ÷ 12 = ${fmt(perMonth)}; per week = ${fmt(perCheck)} × ${f} ÷ 52 = ${fmt(perWeek)}`,
        ...(share !== null ? [`Share of take-home = ${fmt(perCheck)} ÷ ${fmt(take as number)} = ${fmt(share * 100)}%`] : []),
      ],
      note: `Put ${fmt(perCheck)} aside from each of ${paychecks} paychecks to go from ${fmt(saved)} to ${fmt(goal)}${share !== null ? `, about ${fmt(share * 100, 1)}% of your take-home pay` : ''}. Interest is not included.`,
    };
  },
  content: {
    formula: [
      'Paychecks = floor(weeks × paychecks per year ÷ 52)',
      'Per paycheck = (goal − already saved) ÷ paychecks',
      'Per month = per paycheck × paychecks per year ÷ 12',
      'Per week = per paycheck × paychecks per year ÷ 52',
      'Share of take-home = per paycheck ÷ take-home pay',
    ],
    body: [
      'A savings goal is easier to hit when it is turned into one number you can set up as an automatic transfer on payday. This calculator counts the whole paychecks you will receive before your deadline and divides what you still need evenly across them.',
      'It assumes no interest. If your account pays interest you will need slightly less, so treat the result as a safe upper figure. Only whole paychecks count, so a deadline that falls just before a payday will not include that payday.',
      'For $6,000 with $1,000 already saved, 26 weeks and a biweekly schedule, there are 13 paychecks, so you need to save $384.62 from each. That is $833.33 a month, $192.31 a week and 19.23% of a $2,000 paycheck.',
      'If the share of take-home pay feels too high, the two levers are more time or a smaller goal. Try doubling the weeks and see how the per-paycheck amount falls.',
    ],
    faq: [
      { q: 'How much should I save from each paycheck for a goal?', a: 'Subtract what you have saved from the goal and divide by the paychecks before the deadline. For a $6,000 goal with $1,000 saved, 26 weeks and biweekly pay, that is $5,000 ÷ 13 = $384.62 per paycheck.' },
      { q: 'How many paychecks are there in 26 weeks?', a: 'Weeks × paychecks per year ÷ 52, rounded down. Biweekly pay gives 26 × 26 ÷ 52 = 13 paychecks. Weekly pay gives 26, semi-monthly 12 and monthly 6.' },
      { q: 'What is the monthly equivalent?', a: 'Per paycheck × paychecks per year ÷ 12. At $384.62 biweekly that is 384.62 × 26 ÷ 12 = $833.33 a month.' },
      { q: 'Does this include interest?', a: 'No. It spreads the shortfall evenly with no interest, so an account that pays interest would need slightly less from you.' },
      { q: 'What if I have already reached my goal?', a: 'If what you have saved is at or above the goal, the calculator tells you that you are already there instead of showing a payment.' },
    ],
    sources: [
      { label: 'Consumer Financial Protection Bureau: saving for a goal', url: 'https://www.consumerfinance.gov/consumer-tools/money-as-you-grow/' },
    ],
  },
  related: ['savings-goal', 'paycheck-bill-planner', 'paychecks-per-year', 'college-savings-goal'],
  examples: [
    // need 5000; paychecks = floor(26*26/52)=13; 5000/13=384.6154; month 384.6154*26/12=833.33; week *26/52=192.31; share 384.6154/2000=0.192308
    { values: { goal: 6000, saved: 1000, weeks: 26, freq: 'biweekly', takehome: 2000 }, expect: { perCheck: 384.62, paychecks: 13, perMonth: 833.33, perWeek: 192.31, share: 0.192308 }, tolerance: 0.001 },
    // need 1000; paychecks = 10*52/52 = 10; 100 each; month 100*52/12=433.33; share 100/800=0.125
    { values: { goal: 1000, saved: 0, weeks: 10, freq: 'weekly', takehome: 800 }, expect: { perCheck: 100, paychecks: 10, perMonth: 433.33, share: 0.125 }, tolerance: 0.001 },
  ],
});
