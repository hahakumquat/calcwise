import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'summer-internship-savings',
  title: 'Summer Internship Savings Calculator',
  category: 'finance',
  description: 'Estimate how much you can save from a summer internship after tax, housing, spending and one-time move costs, plus your savings rate and savings per week.',
  keywords: ['summer internship savings', 'how much can i save from a summer internship', 'internship take home pay', 'internship budget calculator', 'summer job savings calculator'],
  updated: '2026-12-12',
  inputs: [
    { id: 'rate', label: 'Hourly pay', type: 'number', prefix: '$', default: 24, min: 0, step: 0.5, info: 'Your hourly rate before tax.' },
    { id: 'hours', label: 'Hours per week', type: 'number', default: 40, min: 0, step: 1, info: 'Paid hours in a typical week.' },
    { id: 'weeks', label: 'Weeks', type: 'number', default: 10, min: 1, step: 1, info: 'Length of the internship in weeks.' },
    { id: 'tax', label: 'Tax withheld', type: 'number', suffix: '%', default: 12, min: 0, max: 100, step: 0.5, info: 'Your own estimate of the share of pay withheld. Short jobs often have lower withholding.' },
    { id: 'housing', label: 'Housing per week', type: 'number', prefix: '$', default: 150, min: 0, step: 5, info: 'Rent or sublet cost per week. Use 0 if you live at home.' },
    { id: 'other', label: 'Other spending per week', type: 'number', prefix: '$', default: 120, min: 0, step: 5, info: 'Food, transit, going out and everything else.' },
    { id: 'oneTime', label: 'One-time move and commute costs', type: 'number', prefix: '$', default: 300, min: 0, step: 25, info: 'Travel, deposits, work clothes and similar costs.' },
  ],
  outputs: [
    { id: 'saved', label: 'Saved by the end', format: 'currency', primary: true, info: 'Net pay minus all costs. Negative means the internship costs more than it pays.' },
    { id: 'net', label: 'Take-home pay', format: 'currency', info: 'Gross pay × (1 − tax withheld).' },
    { id: 'savingsRate', label: 'Savings rate', format: 'percent', precision: 1, info: 'Saved ÷ take-home pay.' },
    { id: 'perWeek', label: 'Saved per week', format: 'currency', info: 'Saved ÷ weeks.' },
  ],
  compute: (v) => {
    const r = num(v.rate), h = num(v.hours), w = num(v.weeks), t = num(v.tax), ho = num(v.housing), o = num(v.other), ot = num(v.oneTime);
    if ([r, h, w, t, ho, o, ot].some((x) => x === null)) return { saved: null };
    if ([r, h, t, ho, o, ot].some((x) => (x as number) < 0) || (w as number) < 1 || (t as number) > 100) return { saved: null, error: 'Enter zero or more for pay and costs, tax from 0 to 100, and at least 1 week.' };
    const rate = r as number, hours = h as number, weeks = w as number, tax = (t as number) / 100, housing = ho as number, other = o as number, oneTime = ot as number;
    const gross = rate * hours * weeks;
    const taxAmt = gross * tax;
    const net = gross - taxAmt;
    const costs = (housing + other) * weeks + oneTime;
    const saved = net - costs;
    const savingsRate = net > 0 ? saved / net : null;
    const perWeek = saved / weeks;
    const positive = saved >= 0;
    return {
      saved,
      net,
      savingsRate,
      perWeek,
      tone: positive ? 'good' : 'warn',
      badge: positive ? `You keep $${fmt(saved)}` : `You lose $${fmt(-saved)}`,
      note: positive
        ? `Take-home pay of $${fmt(net)} less $${fmt(costs)} of costs leaves $${fmt(saved)}, or $${fmt(perWeek)} a week.`
        : `Costs of $${fmt(costs)} are more than take-home pay of $${fmt(net)}. Cutting housing or weekly spending is the quickest fix.`,
      chart: {
        type: 'bar' as const,
        title: 'Where the summer goes',
        categories: ['Take-home', 'Costs', 'Saved'],
        series: [{ name: 'Amount', values: [net, costs, saved] }],
        format: { format: 'currency' as const },
        highlight: 2,
      },
      steps: [
        `Gross = $${fmt(rate)} × ${fmt(hours, 0)} hours × ${fmt(weeks, 0)} weeks = $${fmt(gross)}`,
        `Take-home = $${fmt(gross)} − $${fmt(taxAmt)} tax = $${fmt(net)}`,
        `Costs = ($${fmt(housing)} + $${fmt(other)}) × ${fmt(weeks, 0)} + $${fmt(oneTime)} = $${fmt(costs)}`,
        `Saved = $${fmt(net)} − $${fmt(costs)} = $${fmt(saved)}`,
      ],
    };
  },
  content: {
    formula: [
      'Gross pay = hourly pay × hours per week × weeks',
      'Take-home = gross × (1 − tax withheld)',
      'Costs = (housing + other spending) × weeks + one-time costs',
      'Saved = take-home − costs; savings rate = saved ÷ take-home',
    ],
    body: [
      'A summer internship can be the biggest block of savings you build in a year, but housing and one-time costs can shrink it fast. This calculator turns your hourly pay into take-home pay, subtracts weekly and one-time costs, and shows what is left.',
      'The tax figure is your own estimate of what is withheld, because rates depend on where you work and your situation. Check your pay stub once you start and update it.',
      'Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'How much can I save from a summer internship?', a: 'At $24 an hour for 40 hours over 10 weeks, gross pay is $9,600. With 12% withheld, take-home is $8,448. Costs of $3,000 leave $5,448 saved.' },
      { q: 'How are the costs worked out?', a: 'Weekly housing plus other spending, times the weeks, plus one-time costs: ($150 + $120) × 10 + $300 = $3,000.' },
      { q: 'What is the savings rate?', a: 'Saved divided by take-home pay: $5,448 ÷ $8,448 is about 64.5%.' },
      { q: 'How much is that per week?', a: '$5,448 ÷ 10 weeks = $544.80 a week.' },
      { q: 'What tax rate should I use?', a: 'Use a figure from a pay stub if you have one. This is an estimate of the share withheld, not a tax calculation.' },
    ],
  },
  related: ['take-home-pay', 'savings-rate-calculator', 'savings-goal', 'hours-of-work-cost', 'job-offer-comparison'],
  examples: [
    // gross = 24 × 40 × 10 = 9600; net = 9600 × 0.88 = 8448; costs = 270 × 10 + 300 = 3000; saved = 5448; rate = 5448 / 8448 = 0.644886...; per week = 544.8
    { values: { rate: 24, hours: 40, weeks: 10, tax: 12, housing: 150, other: 120, oneTime: 300 }, expect: { net: 8448, saved: 5448, savingsRate: 5448 / 8448, perWeek: 544.8 }, tolerance: 1e-6 },
    // gross = 15 × 20 × 8 = 2400; net = 2400; costs = 400 × 8 + 0 = 3200; saved = −800
    { values: { rate: 15, hours: 20, weeks: 8, tax: 0, housing: 250, other: 150, oneTime: 0 }, expect: { net: 2400, saved: -800, perWeek: -100 }, tolerance: 1e-9 },
  ],
});
