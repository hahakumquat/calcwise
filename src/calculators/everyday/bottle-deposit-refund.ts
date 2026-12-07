import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const money = (n: number) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const f0 = (n: number) => Math.round(n).toLocaleString('en-US');
const f2 = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 2 });

export default defineCalculator({
  slug: 'bottle-deposit-refund',
  title: 'Bottle Deposit Refund Calculator',
  category: 'everyday',
  description: 'Add up what returning cans and bottles earns you in deposit refunds per week and per year, and how many containers and weeks you need to reach a savings goal.',
  keywords: ['bottle deposit calculator', 'can return money', 'how many cans for 100 dollars', 'bottle refund per year', 'container deposit refund'],
  updated: '2026-12-02',
  inputs: [
    { id: 'perWeek', label: 'Containers returned per week', type: 'number', default: 30, min: 0, max: 100000, step: 1, info: 'Cans and bottles you take back in a typical week.' },
    { id: 'deposit', label: 'Deposit per container', type: 'number', default: 0.1, min: 0, max: 10, step: 0.01, prefix: '$', info: 'The refund value printed on the label or set where you live.' },
    { id: 'goal', label: 'Savings goal', type: 'number', default: 200, min: 0, max: 10000000, step: 10, prefix: '$', info: 'An amount you want the refunds to add up to.' },
  ],
  outputs: [
    { id: 'year', label: 'Refunds per year', format: 'currency', primary: true, info: 'Containers per week × deposit × 52.' },
    { id: 'week', label: 'Refunds per week', format: 'currency', info: 'Containers per week × deposit.' },
    { id: 'containers', label: 'Containers for your goal', format: 'number', precision: 0, info: 'Goal ÷ deposit, rounded up.' },
    { id: 'weeks', label: 'Weeks to reach your goal', format: 'number', precision: 0, suffix: 'weeks', info: 'Containers needed ÷ containers per week, rounded up.' },
  ],
  compute: (v) => {
    const n = num(v.perWeek), d = num(v.deposit), g = num(v.goal);
    if (n === null || d === null || g === null) return { year: null, note: 'Fill in every field.' };
    if (n < 0 || d < 0 || g < 0) return { year: null, error: 'Values cannot be negative.' };
    if (d === 0) return { year: null, error: 'Enter a deposit above $0.' };
    const week = n * d;
    const year = week * 52;
    const containers = Math.ceil(Math.round((g / d) * 1e9) / 1e9);
    if (n === 0) return { year, week, containers, weeks: 'Never', tone: 'warn', badge: 'No containers returned', note: 'With no containers returned each week the goal is never reached.' };
    const exact = containers / n;
    const weeks = Math.ceil(exact);
    return {
      year, week, containers, weeks,
      tone: 'good',
      badge: `${f0(weeks)} weeks to ${money(g)}`,
      note: `${f0(n)} containers a week at ${money(d)} each earns ${money(week)} a week, or ${money(year)} a year. Reaching ${money(g)} takes ${f0(containers)} containers, about ${f2(exact)} weeks, rounded up to ${f0(weeks)}.`,
      chart: { type: 'bar', title: 'Refunds', categories: ['Per week', 'Per month (4.33 weeks)'], series: [{ name: 'Refunds', values: [+week.toFixed(2), +(week * 52 / 12).toFixed(2)] }], format: { format: 'currency' }, highlight: 0 },
      steps: [
        `Per week = ${f0(n)} × ${money(d)} = ${money(week)}`,
        `Per year = ${money(week)} × 52 = ${money(year)}`,
        `Containers for goal = ${money(g)} ÷ ${money(d)} = ${f0(containers)}`,
        `Weeks = ${f0(containers)} ÷ ${f0(n)} = ${f2(exact)}, rounded up to ${f0(weeks)}`,
      ],
    };
  },
  content: {
    formula: ['Refunds per week = containers per week × deposit', 'Refunds per year = refunds per week × 52', 'Containers for goal = goal ÷ deposit, rounded up', 'Weeks to goal = containers needed ÷ containers per week, rounded up'],
    body: [
      'Where a container deposit applies, every can or bottle you return is worth a small refund. Enter how many you return each week, the deposit and a savings goal to see how the pennies add up.',
      'At 30 containers a week and a $0.10 deposit you earn $3.00 a week, which is $156.00 over 52 weeks. A $200 goal needs 2,000 containers, and at 30 a week that is 66.67 weeks, rounded up to 67.',
      'Deposit amounts differ by place and container, so enter the one on your label or receipt. This assumes the same deposit on every container and ignores any handling fees. Everything runs in your browser and nothing is stored.',
    ],
    faq: [
      { q: 'How much do I earn returning 30 containers a week?', a: 'At a $0.10 deposit, 30 containers earn $3.00 a week, which is $156.00 a year.' },
      { q: 'How many containers do I need for $200?', a: 'At $0.10 each you need 2,000 containers (200 ÷ 0.10).' },
      { q: 'How long to reach $200 at 30 containers a week?', a: '2,000 ÷ 30 = 66.67, so it takes 67 weeks.' },
    ],
    sources: [],
  },
  related: ['bottled-water-vs-filter', 'trash-bags-per-year', 'excess-baggage-fee'],
  examples: [
    // week 30*0.1 = 3; year 156; containers 200/0.1 = 2000; weeks 2000/30 = 66.67 -> 67
    { values: { perWeek: 30, deposit: 0.1, goal: 200 }, expect: { year: 156, week: 3, containers: 2000, weeks: 67 }, tolerance: 1e-9 },
    // week 20*0.05 = 1; year 52; containers 500/0.05 = 10000; weeks 10000/20 = 500 exactly
    { values: { perWeek: 20, deposit: 0.05, goal: 500 }, expect: { year: 52, week: 1, containers: 10000, weeks: 500 }, tolerance: 1e-9 },
  ],
});
