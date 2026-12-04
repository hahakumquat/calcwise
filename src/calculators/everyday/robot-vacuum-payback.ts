import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'robot-vacuum-payback',
  title: 'Robot Vacuum Payback Calculator',
  category: 'everyday',
  description: 'Is a robot vacuum worth it? Turn the cleaning hours it saves into money using your own value of an hour, then see the yearly net and payback in months.',
  keywords: ['is a robot vacuum worth it', 'robot vacuum payback', 'roomba worth the money', 'robot vacuum cost per year'],
  updated: '2026-12-04',
  inputs: [
    { id: 'price', label: 'Robot vacuum price', type: 'number', prefix: '$', default: 300, min: 0, step: 10, info: 'What you pay for the robot.' },
    { id: 'hours', label: 'Cleaning hours saved per week', type: 'number', default: 1.5, min: 0, step: 0.25, suffix: 'hours', info: 'Time you no longer spend vacuuming each week.' },
    { id: 'value', label: 'Value of an hour to you', type: 'number', prefix: '$', default: 15, min: 0, step: 1, info: 'Your own estimate of what an hour of your time is worth.' },
    { id: 'upkeep', label: 'Filters and brushes per year', type: 'number', prefix: '$', default: 30, min: 0, step: 5, info: 'Yearly cost of replacement parts.' },
  ],
  outputs: [
    { id: 'payback', label: 'Payback', format: 'number', precision: 2, suffix: 'months', primary: true, info: 'Price ÷ (net value per year ÷ 12).' },
    { id: 'net', label: 'Net value per year', format: 'currency', info: 'Value of time saved − upkeep.' },
    { id: 'valueYear', label: 'Value of time saved per year', format: 'currency', info: '52 × hours × value of an hour.' },
  ],
  compute: (v) => {
    const p = num(v.price), h = num(v.hours), val = num(v.value), u = num(v.upkeep);
    if ([p, h, val, u].some((x) => x === null)) return { payback: null };
    if ((p as number) < 0 || (h as number) < 0 || (val as number) < 0 || (u as number) < 0) return { payback: null, error: 'Values cannot be negative.' };
    const P = p as number, H = h as number, V = val as number, U = u as number;
    const valueYear = 52 * H * V;
    const net = valueYear - U;
    if (net <= 0) return { payback: null, net, valueYear, tone: 'bad', badge: 'Does not pay back at these numbers', note: 'The value of the time saved is no more than the upkeep. The value of an hour is your own estimate.' };
    const payback = P / (net / 12);
    return {
      payback, net, valueYear,
      tone: payback <= 12 ? 'good' : 'warn',
      badge: `Pays back in ${fmt(payback)} months`,
      note: 'The value of an hour is your own estimate, so change it to match how you see your time.',
      chart: { type: 'bar' as const, title: 'Per year', categories: ['Time saved', 'Upkeep', 'Net'], series: [{ name: 'Per year', values: [valueYear, U, net] }], format: { format: 'currency' as const }, highlight: 2 },
      steps: [
        `Value = 52 × ${fmt(H)} × $${fmt(V)} = $${fmt(valueYear)}`,
        `Net = $${fmt(valueYear)} − $${fmt(U)} = $${fmt(net)} a year`,
        `Payback = $${fmt(P)} ÷ ($${fmt(net)} ÷ 12) = ${fmt(payback)} months`,
      ],
    };
  },
  content: {
    formula: ['Value per year = 52 × hours saved × value of an hour', 'Net per year = value − upkeep', 'Payback months = price ÷ (net ÷ 12)'],
    body: [
      'A robot vacuum is really a purchase of time. This calculator prices that time with the value you choose, then divides the cost by the net you gain.',
      'The result depends on your own value of an hour, so it is a way to think it through, not a fact. A robot also will not replace deep cleaning of stairs and corners.',
      'Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'Is a robot vacuum worth it?', a: 'If the time it saves is worth more than its price and upkeep to you. With the defaults the saving is $1,170 a year against $30 of upkeep.' },
      { q: 'How is payback worked out?', a: '$1,170 − $30 = $1,140 net a year, or $95 a month. $300 ÷ $95 = 3.16 months.' },
      { q: 'What value of an hour should I use?', a: 'Whatever an hour of your free time is worth to you. A fair start is your take-home hourly pay.' },
      { q: 'Does it count the electricity?', a: 'No, it is a few cents a month.' },
    ],
  },
  related: ['payback-period', 'real-hourly-wage', 'cleaning-service-cost-per-year', 'diy-vs-hire'],
  examples: [
    // value 52*1.5*15=1170; net 1140; payback 300/95=3.15789
    { values: { price: 300, hours: 1.5, value: 15, upkeep: 30 }, expect: { valueYear: 1170, net: 1140, payback: 3.157895 }, tolerance: 1e-3 },
  ],
});
