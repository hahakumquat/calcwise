import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'volunteer-hours-value',
  title: 'Volunteer Hours Value Calculator',
  category: 'finance',
  description: 'Add up your volunteer hours for the year, their value at a rate you choose, your out-of-pocket costs and any employer volunteer grant.',
  keywords: ['volunteer hours value', 'value of volunteer time', 'volunteer hours calculator', 'employer volunteer grant', 'dollars for doers', 'year end giving recap'],
  updated: '2026-11-30',
  inputs: [
    { id: 'hoursMonth', label: 'Hours per month', type: 'number', default: 8, min: 0, step: 0.5, info: 'Your average volunteer hours in a month.' },
    { id: 'months', label: 'Months', type: 'number', default: 12, min: 1, max: 120, step: 1, info: 'How many months to count.' },
    { id: 'valueHour', label: 'Value per volunteer hour', type: 'number', prefix: '$', default: 30, min: 0, step: 1, info: 'Your own figure for what an hour is worth. Use a rate from the charity or a published estimate you trust; none is built in.' },
    { id: 'costs', label: 'Out-of-pocket costs', type: 'number', prefix: '$', default: 240, min: 0, step: 10, info: 'Money you spent while volunteering, such as supplies or travel. Use 0 if none.' },
    { id: 'grantHour', label: 'Employer grant per hour', type: 'number', prefix: '$', default: 15, min: 0, step: 1, info: 'If your employer donates a set amount per volunteer hour, enter it. Use 0 if there is no program.' },
    { id: 'grantCap', label: 'Employer grant cap', type: 'number', prefix: '$', default: 500, min: 0, step: 50, info: 'The most your employer will give in the year. Check your program rules.' },
    { id: 'wage', label: 'Your own hourly wage', type: 'number', prefix: '$', default: 25, min: 0, step: 1, info: 'Used only to show what the same hours would have earned you.' },
  ],
  outputs: [
    { id: 'hours', label: 'Total hours', format: 'number', precision: 1, suffix: 'hours', info: 'Hours per month × months.' },
    { id: 'value', label: 'Value of your time', format: 'currency', primary: true, info: 'Hours × value per volunteer hour.' },
    { id: 'netValue', label: 'Value after your costs', format: 'currency', info: 'Value of your time minus out-of-pocket costs.' },
    { id: 'grant', label: 'Employer grant', format: 'currency', info: 'The smaller of hours × grant per hour and the cap.' },
    { id: 'wageGivenUp', label: 'Pay for the same hours', format: 'currency', info: 'Hours × your hourly wage.' },
  ],
  compute: (v) => {
    const hm = num(v.hoursMonth), months = num(v.months), vh = num(v.valueHour), costs = num(v.costs) ?? 0, gh = num(v.grantHour) ?? 0, cap = num(v.grantCap) ?? 0, wage = num(v.wage) ?? 0;
    if (hm === null || months === null || vh === null) return { value: null };
    if (hm < 0 || vh < 0 || costs < 0 || gh < 0 || cap < 0 || wage < 0) return { value: null, error: 'Amounts cannot be negative.' };
    if (months < 1) return { value: null, error: 'Months must be at least 1.' };
    const hours = hm * months;
    const value = hours * vh;
    const netValue = value - costs;
    const grant = Math.min(hours * gh, cap);
    const wageGivenUp = hours * wage;
    const capped = hours * gh > cap;
    return {
      hours,
      value,
      netValue,
      grant,
      wageGivenUp,
      tone: 'good',
      badge: `${fmt(hours, hours % 1 ? 1 : 0)} hours given`,
      note: `${fmt(hours, hours % 1 ? 1 : 0)} hours at $${fmt(vh)} an hour is worth $${fmt(value)}. After $${fmt(costs)} of your own costs that is $${fmt(netValue)}. The employer grant is $${fmt(grant)}${capped ? ', held back by the cap' : ''}. The hourly value is your own figure.`,
      chart: {
        type: 'bar' as const,
        title: 'Your year of giving time',
        categories: ['Value of time', 'After costs', 'Employer grant', 'Pay for same hours'],
        series: [{ name: 'Dollars', values: [value, netValue, grant, wageGivenUp] }],
        format: { format: 'currency' as const },
        highlight: 0,
      },
      steps: [
        `Hours = ${fmt(hm, hm % 1 ? 1 : 0)} × ${fmt(months, 0)} = ${fmt(hours, hours % 1 ? 1 : 0)}`,
        `Value = ${fmt(hours, hours % 1 ? 1 : 0)} × $${fmt(vh)} = $${fmt(value)}`,
        `After costs = $${fmt(value)} − $${fmt(costs)} = $${fmt(netValue)}`,
        `Employer grant = min($${fmt(hours * gh)}, $${fmt(cap)}) = $${fmt(grant)}`,
        `Pay for the same hours = ${fmt(hours, hours % 1 ? 1 : 0)} × $${fmt(wage)} = $${fmt(wageGivenUp)}`,
      ],
    };
  },
  content: {
    formula: [
      'Hours = hours per month × months',
      'Value = hours × value per volunteer hour',
      'Value after costs = value − out-of-pocket costs',
      'Employer grant = min(hours × grant per hour, cap)',
      'Pay for the same hours = hours × your hourly wage',
    ],
    body: [
      'A year of volunteering is easy to forget by December. This page adds it up: your hours, what they are worth at a rate you pick, what you spent out of pocket and what an employer volunteer grant would add.',
      'The value per hour is your own figure. Charities and research groups publish estimates, but none is built in here, so use one you trust or one from the organisation you help. The wage line is only for comparison, to show what the same hours would have paid you.',
      'Out-of-pocket costs may be deductible only if you itemize, and the volunteer time itself is not. This calculator computes no tax; for the tax side of cash and goods, see the charitable giving calculator. Check your employer\'s rules for grant deadlines. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'How do I work out the value of my volunteer hours?', a: 'Multiply your hours by a value per hour you choose. 8 hours a month for 12 months is 96 hours, and at $30 an hour that is $2,880.' },
      { q: 'What do my costs do to the value?', a: 'They are subtracted. $2,880 less $240 of costs is $2,640.' },
      { q: 'How is the employer grant worked out?', a: 'It is hours times the grant per hour, up to the cap. 96 hours at $15 is $1,440, but the $500 cap limits it to $500.' },
      { q: 'Can I deduct volunteer time or costs?', a: 'This page computes no tax. Out-of-pocket costs may be deductible only if you itemize, and time is not. See the charitable giving tax value calculator and ask a tax professional.' },
    ],
  },
  related: ['charitable-giving-tax-value', 'cost-per-hour-entertainment', 'gift-budget', 'gold-melt-value'],
  examples: [
    // hours 8 × 12 = 96; value 96 × 30 = 2,880; net 2,880 − 240 = 2,640; grant min(96 × 15 = 1,440, 500) = 500; wage 96 × 25 = 2,400
    { values: { hoursMonth: 8, months: 12, valueHour: 30, costs: 240, grantHour: 15, grantCap: 500, wage: 25 }, expect: { hours: 96, value: 2880, netValue: 2640, grant: 500, wageGivenUp: 2400 }, tolerance: 0.01 },
  ],
});
