import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'mover-tip',
  title: 'How Much to Tip Movers Calculator',
  category: 'everyday',
  description: 'Work out a moving-day tip two ways: a rule-of-thumb amount per mover per hour, or a percent of the bill. See the total, each mover\'s share and the split.',
  keywords: ['how much to tip movers', 'mover tip calculator', 'tip for movers per hour', 'moving day tip', 'tipping movers percentage'],
  updated: '2026-12-12',
  inputs: [
    { id: 'movers', label: 'Number of movers', type: 'number', default: 3, min: 1, step: 1, info: 'Movers on the crew, not counting the driver if you tip the crew lead separately.' },
    { id: 'hours', label: 'Hours worked', type: 'number', suffix: 'h', default: 6, min: 0, step: 0.25, info: 'Hours the crew worked on your move.' },
    { id: 'rate', label: 'Tip per mover per hour', type: 'number', prefix: '$', default: 5, min: 0, step: 1, info: 'A rule of thumb many people use is a few dollars per mover per hour. There is no official rate.' },
    { id: 'bill', label: 'Total moving bill', type: 'number', prefix: '$', default: 1200, min: 1, step: 10, info: 'The bill before the tip.' },
    { id: 'pct', label: 'Percent-of-bill tip', type: 'number', suffix: '%', default: 15, min: 0, step: 1, info: 'The other common rule of thumb: a percentage of the bill, often 10 to 20 percent for good service.' },
  ],
  outputs: [
    { id: 'hourly', label: 'Tip by the hour (total)', format: 'currency', primary: true, info: 'Movers × hours × tip per mover per hour.' },
    { id: 'perMover', label: 'Per mover (hourly method)', format: 'currency', info: 'The hourly-method tip divided by the number of movers.' },
    { id: 'share', label: 'Hourly tip as a share of the bill', format: 'percent', precision: 1, info: 'Hourly-method tip ÷ total bill.' },
    { id: 'pctTip', label: 'Tip by percent of bill (total)', format: 'currency', info: 'Bill × percent.' },
    { id: 'pctPerMover', label: 'Per mover (percent method)', format: 'currency', info: 'The percent-method tip divided by the number of movers.' },
  ],
  compute: (v) => {
    const n = num(v.movers), h = num(v.hours), r = num(v.rate), b = num(v.bill), pc = num(v.pct);
    if ([n, h, r, b, pc].some((x) => x === null)) return { hourly: null };
    if (n! < 1 || h! < 0 || r! < 0 || b! <= 0 || pc! < 0) return { hourly: null, error: 'Enter at least 1 mover, a bill above 0 and no negative amounts.' };
    const hourly = n! * h! * r!;
    const perMover = hourly / n!;
    const share = hourly / b!;
    const pctTip = b! * (pc! / 100);
    const pctPerMover = pctTip / n!;
    return {
      hourly, perMover, share, pctTip, pctPerMover,
      tone: 'ok',
      badge: `$${fmt(+perMover.toFixed(2))} each`,
      chart: {
        type: 'bar',
        title: 'Tip per mover by method',
        categories: ['By the hour', 'Percent of bill'],
        series: [{ name: 'Per mover', values: [+perMover.toFixed(2), +pctPerMover.toFixed(2)] }],
        format: { format: 'currency' },
      },
      steps: [
        `Hourly tip = ${fmt(n!)} movers × ${fmt(h!)} h × $${fmt(r!)} = $${fmt(+hourly.toFixed(2))}`,
        `Per mover = $${fmt(+hourly.toFixed(2))} ÷ ${fmt(n!)} = $${fmt(+perMover.toFixed(2))}`,
        `Percent method = $${fmt(b!)} × ${fmt(pc!)}% = $${fmt(+pctTip.toFixed(2))}, or $${fmt(+pctPerMover.toFixed(2))} each`,
      ],
      note: 'Both methods are rules of thumb, not rules. Tip more for stairs, heavy items, bad weather or great care, and hand it to the crew in cash or ask the company how it prefers to pay tips.',
    };
  },
  content: {
    formula: [
      'Hourly tip = movers × hours × tip per mover per hour',
      'Per mover = tip ÷ movers',
      'Percent tip = bill × percent',
    ],
    body: [
      'There is no fixed rule for tipping movers. Two rules of thumb are common: a few dollars per mover per hour, or a percentage of the bill. This calculator shows both so you can compare them and pick a number that feels fair for the work.',
      'Enter the crew size, the hours they worked and your chosen hourly tip, then the total bill and a percentage. You get the total, the amount per mover and how the hourly tip compares with the bill.',
      'Tipping is up to you. Many people tip more for a hard job, such as stairs, heavy furniture or a long day in the heat, and less if the service was poor.',
    ],
    sections: [],
    faq: [
      { q: 'How much to tip 3 movers for 6 hours?', a: 'At $5 per mover per hour, the tip is 3 × 6 × $5 = $90, which is $30 per mover. On a $1,200 bill that is 7.5 percent.' },
      { q: 'What is a percent-of-bill tip?', a: 'On a $1,200 bill, 15 percent is $180, or $60 each for 3 movers. Both amounts come from rules of thumb, not an official standard.' },
      { q: 'Should I tip each mover or the crew lead?', a: 'Either works. Many people hand the total to the lead to split, or give each mover their share directly in cash.' },
      { q: 'Do I have to tip movers?', a: 'No. Tipping is optional and a thank-you for good service. Check whether a gratuity is already on your bill.' },
    ],
    sources: [],
  },
  related: ['moving-cost', 'holiday-tipping-budget', 'tip'],
  examples: [
    // 3*6*5 = 90; 90/3 = 30; 90/1200 = 0.075; 1200*0.15 = 180; 180/3 = 60
    { values: { movers: 3, hours: 6, rate: 5, bill: 1200, pct: 15 }, expect: { hourly: 90, perMover: 30, share: 0.075, pctTip: 180, pctPerMover: 60 } },
    // 2*4*4 = 32; 16 each; 32/800 = 0.04; 800*0.10 = 80; 40 each
    { values: { movers: 2, hours: 4, rate: 4, bill: 800, pct: 10 }, expect: { hourly: 32, perMover: 16, share: 0.04, pctTip: 80, pctPerMover: 40 } },
  ],
});
