import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money, pct } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'raise-needed-to-keep-up',
  title: 'Raise Needed to Keep Up With Inflation',
  category: 'finance',
  description: 'Find the raise you need to keep your buying power, and see whether the raise you were offered is a real raise or a pay cut after inflation.',
  keywords: ['raise to keep up with inflation', 'is my raise a pay cut', 'cost of living raise', 'real raise after inflation', 'salary vs inflation'],
  inputs: [
    { id: 'salary', label: 'Current salary', type: 'number', prefix: '$', default: 70000, min: 0, step: 1000, info: 'Your yearly pay before the raise.' },
    { id: 'inflation', label: 'Inflation over the year', type: 'number', suffix: '%', default: 3.2, min: -10, max: 100, step: 0.1, info: 'The price rise you want to match. You enter it yourself: this page has no live data, so use a recent official figure or your own estimate.' },
    { id: 'raise', label: 'Raise you were offered', type: 'number', suffix: '%', default: 3, min: -50, max: 200, step: 0.1, info: 'The percentage raise on offer. Enter 0 for no raise.' },
  ],
  outputs: [
    { id: 'needed', label: 'Raise needed to break even', format: 'currency', primary: true, info: 'Salary × inflation: the extra pay that keeps your buying power the same.' },
    { id: 'newSalary', label: 'Salary needed', format: 'currency', info: 'Current salary × (1 + inflation).' },
    { id: 'realChange', label: 'Real change from your offer', format: 'percent', precision: 2, info: '(1 + raise) ÷ (1 + inflation) − 1. Negative means a pay cut in buying power.' },
    { id: 'power', label: 'Buying power gained or lost', format: 'currency', info: 'Offered salary in today\'s money minus your current salary. Negative means you lose ground.' },
  ],
  compute: (v) => {
    const salary = num(v.salary);
    const i = num(v.inflation);
    const r = num(v.raise);
    if (salary === null || i === null || r === null || salary < 0 || i <= -100 || r <= -100) return { needed: null };
    const offered = salary * (1 + r / 100);
    const real = (1 + r / 100) / (1 + i / 100) - 1;
    const power = offered / (1 + i / 100) - salary;
    return {
      needed: (salary * i) / 100,
      newSalary: salary * (1 + i / 100),
      realChange: real,
      power,
      tone: real >= 0 ? 'good' : 'bad',
      badge: real >= 0 ? 'A real raise' : 'A pay cut after inflation',
      chart: { type: 'bar', title: 'Salary vs what it takes', categories: ['Current', 'Offered', 'Needed to keep up'], series: [{ name: 'Salary', values: [salary, offered, salary * (1 + i / 100)] }], format: { format: 'currency' }, highlight: 1 },
      steps: [
        `Salary needed = ${money(salary)} × (1 + ${i}%) = ${money(salary * (1 + i / 100))}`,
        `Offered salary = ${money(salary)} × (1 + ${r}%) = ${money(offered)}`,
        `Real change = (1 + ${r}%) ÷ (1 + ${i}%) − 1 = ${pct(real)}`,
        `In today's money the offer is ${money(offered / (1 + i / 100))}, so ${power >= 0 ? 'you gain' : 'you lose'} ${money(Math.abs(power))}`,
      ],
      note: real >= 0 ? `A ${r}% raise beats ${i}% inflation by ${pct(real)} in buying power.` : `A ${r}% raise against ${i}% inflation is a ${pct(-real)} cut in buying power, about ${money(-power)} a year.`,
    };
  },
  content: {
    formula: ['Raise needed = salary × inflation', 'Salary needed = salary × (1 + inflation)', 'Real change = (1 + raise) ÷ (1 + inflation) − 1', 'Buying power change = offered salary ÷ (1 + inflation) − current salary'],
    body: [
      'If prices rise 3.2% and your pay rises less than that, you can buy less than before even though the number on your payslip went up. The raise that just holds your ground is your salary times the inflation rate.',
      'On $70,000 with 3.2% inflation you need $2,240, taking you to $72,240. A 2% raise gives $71,400. Divide by 1.032 to see it in last year\'s money: $69,186.05, which is $813.95 less than you earn now, a real change of −1.16%.',
      'You enter the inflation figure yourself, since this page does not use a live feed. Your own inflation can differ from the headline number depending on rent, food and transport. The personal inflation rate calculator helps with that.',
      'Use the result as a talking point in a pay review, not a guarantee. Employers weigh budget, performance and the market as well.',
    ],
    faq: [
      { q: 'How much of a raise do I need to keep up with inflation?', a: 'Your salary times the inflation rate. At 3.2% inflation, $70,000 needs a $2,240 raise to $72,240.' },
      { q: 'Is a 2% raise a pay cut when inflation is 3.2%?', a: 'In buying power, yes. 1.02 ÷ 1.032 − 1 = −1.16%. A $71,400 salary buys what $69,186 did, about $814 less than your current pay.' },
      { q: 'Why not just subtract inflation from the raise?', a: 'Subtracting is close for small numbers (2% − 3.2% = −1.2%), but the exact method divides: (1 + raise) ÷ (1 + inflation) − 1. The gap grows when inflation is high.' },
      { q: 'Which inflation number should I use?', a: 'Use the latest official yearly figure for your country, or your own estimate if your spending is unusual. The tool does not fetch it for you.' },
    ],
  },
  related: ['inflation', 'real-rate-of-return', 'raise-calculator', 'personal-inflation-rate'],
  examples: [
    // 70,000 x 3.2% = 2,240; 72,240; 1.02/1.032 - 1 = -0.011628; 71,400 / 1.032 = 69,186.05 -> -813.95
    { values: { salary: 70000, inflation: 3.2, raise: 2 }, expect: { needed: 2240, newSalary: 72240, realChange: -0.011628, power: -813.95 }, tolerance: 0.01 },
    // 3% raise at 2% inflation: 1.03/1.02 - 1 = 0.009804
    { values: { salary: 50000, inflation: 2, raise: 3 }, expect: { needed: 1000, realChange: 0.009804 }, tolerance: 1e-5 },
  ],
});
