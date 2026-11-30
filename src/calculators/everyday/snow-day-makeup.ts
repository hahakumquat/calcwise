import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 0) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'snow-day-makeup',
  title: 'Snow Day Makeup Days Calculator',
  category: 'everyday',
  description: 'Count how many snow days a school year can absorb and how many makeup days are left once the built-in spare days run out.',
  keywords: ['snow day makeup days', 'how many snow days before makeup', 'school days required calculator', 'snow days left', 'school calendar buffer days'],
  updated: '2026-11-30',
  inputs: [
    { id: 'required', label: 'School days required', type: 'number', default: 180, min: 1, max: 250, step: 1, suffix: 'days', info: 'The minimum number of instructional days your district must provide.' },
    { id: 'scheduled', label: 'Days on the calendar', type: 'number', default: 182, min: 1, max: 250, step: 1, suffix: 'days', info: 'Total school days the calendar schedules before any closures.' },
    { id: 'used', label: 'Snow days so far', type: 'number', default: 5, min: 0, max: 100, step: 1, suffix: 'days', info: 'Days school has been closed for weather this year.' },
  ],
  outputs: [
    { id: 'makeup', label: 'Makeup days needed', format: 'number', precision: 0, suffix: 'days', primary: true, info: 'Snow days used minus spare days, never below 0.' },
    { id: 'spare', label: 'Spare days in the calendar', format: 'number', precision: 0, suffix: 'days', info: 'Days on the calendar minus days required.' },
    { id: 'left', label: 'Snow days left before makeup', format: 'number', precision: 0, suffix: 'days', info: 'Spare days minus snow days used, never below 0.' },
    { id: 'remaining', label: 'Days held after closures', format: 'number', precision: 0, suffix: 'days', info: 'Days on the calendar minus snow days used.' },
  ],
  compute: (v) => {
    const r = num(v.required), s = num(v.scheduled), u = num(v.used);
    if ([r, s, u].some((x) => x === null)) return { makeup: null };
    if (r! < 1 || s! < r! || u! < 0) return { makeup: null };
    const spare = s! - r!;
    const makeup = Math.max(0, u! - spare);
    const left = Math.max(0, spare - u!);
    const remaining = s! - u!;
    return {
      makeup,
      spare,
      left,
      remaining,
      tone: makeup > 0 ? 'bad' : 'good',
      badge: makeup > 0 ? `${fmt(makeup)} makeup day${makeup === 1 ? '' : 's'} needed` : `${fmt(left)} snow day${left === 1 ? '' : 's'} to spare`,
      note: `The calendar has ${fmt(s!)} days and ${fmt(r!)} are required, so ${fmt(spare)} can be lost before anything must be made up. After ${fmt(u!)} snow days, ${makeup > 0 ? `${fmt(makeup)} must be added back` : `${fmt(left)} more can be lost`}. Your district's own rules (for example hours rather than days, or state waivers) decide the real answer.`,
      chart: {
        type: 'bar' as const,
        title: 'Days on the calendar',
        categories: ['Required', 'Spare', 'Snow days used'],
        series: [{ name: 'Days', values: [r!, spare, u!] }],
        format: { format: 'number' as const, precision: 0 },
        highlight: 2,
      },
      steps: [
        `Spare days = ${fmt(s!)} − ${fmt(r!)} = ${fmt(spare)}`,
        `Makeup days = max(0, ${fmt(u!)} − ${fmt(spare)}) = ${fmt(makeup)}`,
        `Snow days left = max(0, ${fmt(spare)} − ${fmt(u!)}) = ${fmt(left)}`,
      ],
    };
  },
  content: {
    formula: [
      'Spare days = days on the calendar − days required',
      'Makeup days = max(0, snow days used − spare days)',
    ],
    body: [
      'Many school calendars schedule a few more days than the minimum so that some snow days can be absorbed without extending the year. Those extra days are the buffer. Once the buffer is gone, every further closure has to be made up.',
      'Example: a calendar with 182 days and a 180 day requirement has 2 spare days. After 5 snow days, 5 − 2 = 3 days must be made up. With only 1 snow day, 1 spare day would remain.',
      'Rules differ by district and state. Some count hours instead of days, some allow remote learning days, and some waive the requirement after severe weather, so treat this as a quick estimate and check with your school. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'How many snow days can a school have before makeup days?', a: 'As many as the spare days on the calendar. With 182 scheduled and 180 required, that is 2.' },
      { q: 'How many makeup days after 5 snow days?', a: 'With 2 spare days, 5 − 2 = 3 makeup days are needed.' },
      { q: 'Does this follow my state rules?', a: 'No. It uses simple day counts. Many districts count hours or have waivers, so confirm with your school.' },
    ],
  },
  related: ['school-break-childcare', 'wind-chill', 'snow-water-equivalent'],
  examples: [
    // spare 182-180 = 2; makeup 5-2 = 3; left 0; remaining 177
    { values: { required: 180, scheduled: 182, used: 5 }, expect: { spare: 2, makeup: 3, left: 0, remaining: 177 }, tolerance: 1e-9 },
    // spare 185-180 = 5; makeup 0; left 5-1 = 4; remaining 184
    { values: { required: 180, scheduled: 185, used: 1 }, expect: { spare: 5, makeup: 0, left: 4, remaining: 184 }, tolerance: 1e-9 },
  ],
});
