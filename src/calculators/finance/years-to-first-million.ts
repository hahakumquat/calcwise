import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

const MAX_MONTHS = 1200; // 100 years

export default defineCalculator({
  slug: 'years-to-first-million',
  title: 'How Long to Save $1 Million Calculator',
  seoTitle: 'How Long to Save $1 Million? Years Calculator',
  metaDescription: 'Find how many years it takes to reach $1 million from your savings, monthly contribution and expected return, with a growth chart and contributions vs growth.',
  updated: '2026-12-11',
  category: 'finance',
  description: 'Enter what you have saved, what you add each month and an expected return to see how many years it takes to reach $1 million (or any target).',
  keywords: ['how long to save a million dollars', 'years to first million', 'how long to save $1 million', 'time to reach 1 million', 'millionaire calculator'],
  popular: false,
  inputs: [
    { id: 'current', label: 'Current savings', type: 'number', prefix: '$', default: 50000, min: 0, step: 1000, info: 'What you have invested or saved today. Use 0 if you are starting from scratch.' },
    { id: 'monthly', label: 'Monthly contribution', type: 'number', prefix: '$', default: 2000, min: 0, step: 100, info: 'What you add at the end of each month.' },
    { id: 'rate', label: 'Annual return', type: 'number', suffix: '%', default: 7, min: 0, max: 30, step: 0.1, info: 'Expected yearly return before inflation and tax, compounded monthly. 7% is a common long-run stock-market assumption, not a promise.' },
    { id: 'target', label: 'Target', type: 'number', prefix: '$', default: 1000000, min: 1, step: 10000, info: 'The balance you want to reach. Change it for any other milestone.' },
  ],
  outputs: [
    { id: 'years', label: 'Years to reach your target', format: 'number', precision: 2, suffix: 'years', primary: true, info: 'Months needed divided by 12. The balance is checked at the end of each month.' },
    { id: 'months', label: 'Months', format: 'number', precision: 0, info: 'The first month-end at which the balance is at or above the target.' },
    { id: 'finalBalance', label: 'Balance at that point', format: 'currency', precision: 0, info: 'The balance at the end of that month, slightly above the target.' },
    { id: 'contributed', label: 'Total you put in', format: 'currency', precision: 0, info: 'Current savings plus all monthly contributions.' },
    { id: 'growthShare', label: 'Share from investment growth', format: 'percent', precision: 1, info: '(Balance − total you put in) ÷ balance.' },
  ],
  compute: (v) => {
    const current = num(v.current);
    const monthly = num(v.monthly);
    const rate = num(v.rate);
    const target = num(v.target);
    if (current === null || monthly === null || rate === null || target === null) return { years: null };
    if (current < 0 || monthly < 0 || rate < 0 || target <= 0) return { years: null, error: 'Savings, contribution and return cannot be negative, and the target must be above zero.' };

    const i = rate / 100 / 12;
    let balance = current;
    let months = 0;
    const xs: number[] = [0];
    const bal: number[] = [balance];
    const put: number[] = [balance];
    while (balance < target && months < MAX_MONTHS) {
      balance = balance * (1 + i) + monthly;
      months++;
      xs.push(months / 12);
      bal.push(balance);
      put.push(current + monthly * months);
    }
    if (balance < target) return { years: null, error: 'At these numbers the target is not reached within 100 years. Raise the contribution or the return.' };

    const years = months / 12;
    const contributed = current + monthly * months;
    const growth = balance - contributed;
    const growthShare = growth / balance;
    const tone = years <= 10 ? 'good' : years <= 20 ? 'ok' : years <= 35 ? 'warn' : 'bad';
    const step = Math.max(1, Math.ceil(months / 120));
    const pick = (a: number[]) => a.filter((_, k) => k % step === 0 || k === a.length - 1);
    const xp = pick(xs);
    return {
      years,
      months,
      finalBalance: balance,
      contributed,
      growthShare,
      tone,
      badge: `${years.toFixed(1)} years`,
      chart: {
        type: 'line',
        title: 'Balance and what you put in',
        x: xp,
        xLabel: 'Years',
        xFormat: { format: 'number', precision: 0 },
        yFormat: { format: 'currency', precision: 0 },
        series: [
          { name: 'Balance', values: pick(bal) },
          { name: 'Total you put in', values: pick(put) },
        ],
      },
      steps: [
        `Monthly rate = ${rate}% ÷ 12 = ${(i * 100).toFixed(4)}%`,
        `Each month: balance = balance × (1 + ${(i * 100).toFixed(4)}%) + ${money(monthly, 0)}, starting from ${money(current, 0)}`,
        `The balance first reaches ${money(target, 0)} after ${months} months: ${money(balance, 2)}`,
        `Years = ${months} ÷ 12 = ${years.toFixed(2)}`,
        `Put in: ${money(current, 0)} + ${months} × ${money(monthly, 0)} = ${money(contributed, 0)}; growth = ${money(growth, 0)} (${(growthShare * 100).toFixed(1)}%)`,
      ],
      note: `Starting with ${money(current, 0)} and adding ${money(monthly, 0)} a month at ${rate}% a year, you reach ${money(target, 0)} after ${months} months (${years.toFixed(2)} years). You put in ${money(contributed, 0)} and growth supplies the other ${(growthShare * 100).toFixed(1)}%. Returns are not guaranteed and this ignores inflation and tax.`,
    };
  },
  content: {
    formula: [
      'Each month: balance = balance × (1 + annual return ÷ 12) + monthly contribution',
      'Months = number of month-ends until balance ≥ target; years = months ÷ 12',
      'Total put in = current savings + monthly contribution × months; growth share = (balance − put in) ÷ balance',
    ],
    body: [
      'This calculator answers one question: how long until you have $1 million (or any target you choose)? It adds your monthly contribution at the end of each month, grows the balance at your expected return, and counts the months until the target is reached.',
      'With $50,000 saved, $2,000 a month and a 7% annual return, the balance first passes $1,000,000 after 212 months, which is 17.67 years. At that point the balance is $1,005,335, of which $474,000 is money you put in and about 52.9% is growth.',
    ],
    sections: [
      {
        heading: 'What moves the answer most',
        paragraphs: [
          'Early on, your contributions do most of the work. Later, growth on the existing balance does. Raising the monthly amount shortens the timeline at any return, while a higher return helps most when the balance is already large.',
          'Returns vary from year to year. Treat the result as a planning estimate, and try a lower return such as 5% to see a more cautious timeline.',
        ],
      },
      {
        heading: 'Savings rate or fixed contribution?',
        paragraphs: [
          'This page uses a fixed dollar contribution toward a fixed target. If you would rather start from your income and savings rate and work out how long until you can stop working, use the Savings Rate & Years to FI calculator.',
          'The result is in nominal dollars. $1 million will buy less in the future than it does today, so you may want a higher target.',
        ],
      },
    ],
    faq: [
      { q: 'How long does it take to save $1 million?', a: 'With $50,000 saved, $2,000 a month and a 7% annual return, it takes 212 months, or 17.67 years. Different savings, contributions or returns change this a lot.' },
      { q: 'How much of the million is my own money?', a: 'In the default case you put in $474,000 ($50,000 plus 212 × $2,000). The remaining $531,335, about 52.9% of the balance, is investment growth.' },
      { q: 'How is the balance calculated?', a: 'Every month the balance is multiplied by 1 + (annual return ÷ 12) and then your contribution is added. The first month-end at or above the target gives the answer.' },
      { q: 'What if I start from zero?', a: 'Enter 0 for current savings. The timeline is longer because there is no starting balance to grow.' },
      { q: 'What if the target is never reached?', a: 'If it would take more than 100 years, for example with no contributions and a 0% return, the calculator asks you to raise the contribution or the return.' },
      { q: 'Does this account for inflation or taxes?', a: 'No. The figures are before tax and in future dollars. Lower the return by the inflation rate to approximate results in today\'s dollars.' },
    ],
    sources: [
      { label: 'SEC Investor.gov: Compound interest calculator', url: 'https://www.investor.gov/financial-tools-calculators/calculators/compound-interest-calculator' },
      { label: 'CFPB: Saving and investing', url: 'https://www.consumerfinance.gov/consumer-tools/' },
    ],
  },
  related: ['years-to-fi', 'compound-interest', 'savings-goal', 'net-worth-milestones', 'rule-of-72'],
  examples: [
    // Loop: balance = balance*(1+0.07/12)+2000 from 50000; month 211 = 997,516.03, month 212 = 1,005,334.88
    // years = 212/12 = 17.6667; put in = 50000 + 2000*212 = 474000; growth share = 531334.88/1005334.88 = 0.52851
    { values: { current: 50000, monthly: 2000, rate: 7, target: 1000000 }, expect: { years: 17.6667, months: 212, finalBalance: 1005334.88, contributed: 474000, growthShare: 0.52851 }, tolerance: 1e-3 },
    // 0% return: 100000 + 5000 * m >= 1,000,000 -> m = 180 months = 15 years; balance exactly 1,000,000; no growth
    { values: { current: 100000, monthly: 5000, rate: 0, target: 1000000 }, expect: { years: 15, months: 180, finalBalance: 1000000, contributed: 1000000, growthShare: 0 }, tolerance: 1e-6 },
  ],
});
