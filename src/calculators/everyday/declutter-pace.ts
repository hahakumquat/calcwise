import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const f0 = (n: number) => Math.round(n).toLocaleString('en-US');
const f2 = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 2 });

export default defineCalculator({
  slug: 'declutter-pace',
  title: 'Declutter Pace Calculator: Items Per Day',
  category: 'everyday',
  description: 'Work out how many items to clear each day to declutter your home by your deadline, with weekly rest days built in and a count of spare items.',
  keywords: ['declutter calculator', 'how many items a day to declutter', 'minimalism challenge calculator', 'declutter schedule', 'items per day declutter'],
  updated: '2026-12-04',
  inputs: [
    { id: 'items', label: 'Items to clear', type: 'number', default: 600, min: 1, max: 1000000, step: 10, info: 'How many things you want to donate, sell or throw out in total.' },
    { id: 'days', label: 'Days available', type: 'number', default: 90, min: 1, max: 3650, step: 1, info: 'Calendar days from today to your deadline.' },
    { id: 'rest', label: 'Rest days per week', type: 'number', default: 1, min: 0, max: 6, step: 1, info: 'Days each week you will not declutter at all.' },
  ],
  outputs: [
    { id: 'perDay', label: 'Items to clear per active day', format: 'number', precision: 0, primary: true, info: 'Items divided by active days, rounded up to a whole item.' },
    { id: 'restDays', label: 'Rest days', format: 'number', precision: 0, info: 'Whole weeks in your window times rest days per week.' },
    { id: 'activeDays', label: 'Active days', format: 'number', precision: 0, info: 'Days available minus rest days.' },
    { id: 'spare', label: 'Spare items', format: 'number', precision: 0, info: 'How far the rounded-up daily pace overshoots your target.' },
  ],
  compute: (v) => {
    const i = num(v.items), d = num(v.days), r = num(v.rest);
    if ([i, d, r].some((x) => x === null)) return { perDay: null };
    if ((i as number) <= 0 || (d as number) <= 0 || (r as number) < 0) return { perDay: null, error: 'Enter at least 1 item and 1 day, and zero or more rest days.' };
    const items = i as number, days = Math.floor(d as number), rest = Math.floor(r as number);
    const restDays = Math.floor(days / 7) * rest;
    const activeDays = days - restDays;
    if (activeDays <= 0) return { perDay: null, restDays, activeDays, error: 'No active days left. Lower the rest days per week or add more days.' };
    const exact = items / activeDays;
    const perDay = Math.ceil(items / activeDays);
    const spare = perDay * activeDays - items;
    const tone = perDay <= 5 ? 'good' : perDay <= 15 ? 'ok' : perDay <= 30 ? 'warn' : 'bad';
    return {
      perDay,
      restDays,
      activeDays,
      spare,
      tone,
      badge: `${f0(perDay)} item${perDay === 1 ? '' : 's'} a day`,
      note: `Clear ${f0(perDay)} item${perDay === 1 ? '' : 's'} on each of ${f0(activeDays)} active days to finish ${f0(items)} items in ${f0(days)} days. That clears ${f0(perDay * activeDays)}, so ${f0(spare)} spare. Count whatever suits you, such as boxes or bags instead of single items.`,
      chart: {
        type: 'bar' as const,
        title: 'Days in your window',
        categories: ['Active days', 'Rest days'],
        series: [{ name: 'Days', values: [activeDays, restDays] }],
        format: { format: 'number' as const, precision: 0 },
        highlight: 0,
      },
      steps: [
        `Rest days = floor(${f0(days)} ÷ 7) × ${f0(rest)} = ${f0(restDays)}`,
        `Active days = ${f0(days)} − ${f0(restDays)} = ${f0(activeDays)}`,
        `Per active day = ${f0(items)} ÷ ${f0(activeDays)} = ${f2(exact)}, rounded up to ${f0(perDay)}`,
        `Cleared = ${f0(perDay)} × ${f0(activeDays)} = ${f0(perDay * activeDays)}, spare ${f0(spare)}`,
      ],
    };
  },
  content: {
    formula: [
      'Rest days = whole weeks in the window × rest days per week',
      'Active days = days available − rest days',
      'Items per active day = items to clear ÷ active days, rounded up',
    ],
    body: [
      'A big declutter feels easier when it is cut into a daily number. Enter how many items you want gone, how many days you have, and how many days a week you will rest. The calculator gives the number to clear on each active day so you finish on time.',
      'Rest days are counted as whole weeks in your window times your weekly rest days. Leftover days that do not fill a week are all treated as active, which keeps the pace on the safe side.',
      'The pace is rounded up to a whole item, so you may clear a few more than your target. Those spare items are shown too. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'How many items a day do I need to declutter 600 items in 90 days?', a: 'With 1 rest day a week, 90 days has 12 rest days and 78 active days. 600 ÷ 78 = 7.69, which rounds up to 8 items a day.' },
      { q: 'How are rest days counted?', a: 'Whole weeks in your window times rest days per week. For 90 days that is floor(90 ÷ 7) = 12 weeks, so 12 × 1 = 12 rest days.' },
      { q: 'Why does it say I will clear more than my target?', a: 'The pace is rounded up to whole items. 8 items on each of 78 active days is 624, which is 24 more than 600.' },
      { q: 'What happens with no rest days?', a: 'All 90 days are active, so the pace is 600 ÷ 90 = 6.67, which rounds up to 7 items a day.' },
      { q: 'What counts as an item?', a: 'Whatever you decide. Many people count single objects, but boxes or bags work too, as long as you use the same unit for your total and your daily count.' },
    ],
  },
  related: ['inbox-zero-days', 'storage-unit-break-even', 'resale-profit-calculator', 'cost-per-use'],
  examples: [
    // rest = floor(90/7)=12 x 1 = 12; active = 78; 600/78 = 7.69 -> 8; spare = 8x78 - 600 = 24
    { values: { items: 600, days: 90, rest: 1 }, expect: { restDays: 12, activeDays: 78, perDay: 8, spare: 24 }, tolerance: 1e-9 },
    // no rest: active 90; 600/90 = 6.67 -> 7; spare = 630 - 600 = 30
    { values: { items: 600, days: 90, rest: 0 }, expect: { restDays: 0, activeDays: 90, perDay: 7, spare: 30 }, tolerance: 1e-9 },
    // 30 days, 2 rest: floor(30/7)=4 x 2 = 8; active 22; 100/22 = 4.55 -> 5; spare = 110 - 100 = 10
    { values: { items: 100, days: 30, rest: 2 }, expect: { restDays: 8, activeDays: 22, perDay: 5, spare: 10 }, tolerance: 1e-9 },
  ],
});
