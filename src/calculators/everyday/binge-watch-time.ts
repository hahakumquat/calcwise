import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const DAY_MS = 86400000;

function parseDate(v: unknown): Date | null {
  if (typeof v !== 'string') return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
  if (!m) return null;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return Number.isNaN(d.getTime()) ? null : d;
}

const fmtDate = (d: Date) => d.toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });

export default defineCalculator({
  slug: 'binge-watch-time',
  title: 'Binge-Watch Time Calculator',
  category: 'everyday',
  description: 'Find how many hours it takes to watch a whole series from seasons, episodes and minutes per episode, plus days at your daily viewing time and a finish date.',
  keywords: ['binge watch calculator', 'how long to watch a tv series', 'tv show time calculator', 'how many hours to watch whole series', 'series watch time', 'episode runtime calculator'],
  updated: '2026-11-28',
  inputs: [
    { id: 'seasons', label: 'Seasons', type: 'number', default: 8, min: 1, max: 100, step: 1, info: 'How many seasons you plan to watch.' },
    { id: 'episodes', label: 'Episodes per season', type: 'number', default: 10, min: 1, max: 500, step: 1, info: 'The average number of episodes in each season. Use the average if seasons differ.' },
    { id: 'epMin', label: 'Minutes per episode', type: 'number', default: 45, min: 1, max: 600, step: 1, info: 'The typical runtime of one episode, without ads or recaps if you skip them.' },
    { id: 'perDay', label: 'Hours watched per day', type: 'number', default: 2, min: 0, max: 24, step: 0.25, info: 'How many hours of the show you will actually watch each day. Must be more than 0.' },
    { id: 'start', label: 'Start date (optional)', type: 'date', optional: true, info: 'The day you start watching. Leave blank to skip the finish date.' },
  ],
  outputs: [
    { id: 'hours', label: 'Total hours', format: 'number', precision: 2, primary: true, info: 'Seasons times episodes times minutes, divided by 60.' },
    { id: 'minutes', label: 'Total minutes', format: 'integer', info: 'Seasons times episodes per season times minutes per episode.' },
    { id: 'fullDays', label: 'Days of nonstop viewing', format: 'number', precision: 2, info: 'Total hours divided by 24: how long it would take with no sleep or breaks.' },
    { id: 'days', label: 'Days at your daily pace', format: 'integer', info: 'Total hours divided by hours per day, rounded up to a whole day.' },
    { id: 'finish', label: 'Finish date', format: 'text', info: 'Start date plus the days at your daily pace. Shown only when you enter a start date.' },
  ],
  compute: (v) => {
    const s = num(v.seasons);
    const e = num(v.episodes);
    const m = num(v.epMin);
    const h = num(v.perDay);
    if (s === null || e === null || m === null || h === null) return { hours: null };
    if (s < 0 || e < 0 || m < 0) return { hours: null, error: 'Seasons, episodes and minutes cannot be negative.' };
    if (h <= 0) return { hours: null, error: 'Hours watched per day must be more than 0.' };
    const minutes = s * e * m;
    const hours = minutes / 60;
    const fullDays = hours / 24;
    const days = Math.ceil(+(hours / h).toFixed(9));
    const start = parseDate(v.start);
    const end = start ? new Date(start.getTime() + days * DAY_MS) : null;
    const hh = Math.round(hours * 100) / 100;
    return {
      hours, minutes, fullDays, days,
      finish: end ? fmtDate(end) : null,
      tone: 'ok',
      badge: `${hh} hours, ${days} ${days === 1 ? 'day' : 'days'} at ${h} h a day`,
      note: end ? 'The finish date is the start date plus the number of days, so watching on the start day itself counts as day 0.' : 'Add a start date to see the finish date.',
      chart: {
        type: 'bar',
        title: 'Hours per season',
        categories: Array.from({ length: Math.min(s, 20) }, (_, i) => `S${i + 1}`),
        series: [{ name: 'Hours', values: Array.from({ length: Math.min(s, 20) }, () => Math.round((e * m / 60) * 100) / 100) }],
        format: { format: 'number' },
      },
      steps: [
        `Total minutes = ${s} × ${e} × ${m} = ${minutes}`,
        `Hours = ${minutes} ÷ 60 = ${+hours.toFixed(4)}`,
        `Nonstop days = ${+hours.toFixed(4)} ÷ 24 = ${+fullDays.toFixed(4)}`,
        `Days at ${h} h a day = ${+hours.toFixed(4)} ÷ ${h} = ${+(hours / h).toFixed(4)}, rounded up to ${days}`,
      ],
    };
  },
  content: {
    formula: ['Total minutes = seasons × episodes per season × minutes per episode', 'Hours = minutes ÷ 60', 'Days = round up(hours ÷ hours per day)', 'Finish date = start date + days'],
    body: [
      'Before you start a long series it helps to know what you are signing up for. Enter the seasons, the episodes in each and the runtime of one episode, and this calculator gives total hours, how many days it takes at your own daily viewing time, and a finish date if you add a start date.',
      'Take 8 seasons of 10 episodes at 45 minutes. That is 8 × 10 × 45 = 3,600 minutes, or 60 hours. Watched nonstop that is 2.5 days. At 2 hours a day it takes 30 days. Another example: 3 seasons of 12 episodes at 22 minutes is 792 minutes, or 13.2 hours. At 1.5 hours a day that is 8.8 days, rounded up to 9.',
      'Seasons and episode counts are averages, so a show with uneven seasons will be a little off. Runtimes often include credits and recaps you may skip. This is plain arithmetic on your own numbers.',
    ],
    faq: [
      { q: 'How long does it take to watch 8 seasons of 10 episodes?', a: 'At 45 minutes an episode, 8 × 10 × 45 = 3,600 minutes, which is 60 hours. At 2 hours a day that takes 30 days.' },
      { q: 'How is the number of days worked out?', a: 'Total hours divided by hours per day, rounded up to a whole day. 13.2 hours at 1.5 hours a day is 8.8, so 9 days.' },
      { q: 'What does days of nonstop viewing mean?', a: 'Total hours divided by 24, as if you watched with no sleep or breaks. 60 hours is 2.5 days.' },
      { q: 'How is the finish date calculated?', a: 'It is the start date plus the days at your daily pace. The start day counts as day 0, so a 30-day plan starting on the 1st finishes on the 31st.' },
      { q: 'Can hours per day be zero?', a: 'No. It must be more than 0, or the calculator cannot work out a number of days.' },
    ],
    sources: [],
  },
  related: ['screen-time-life', 'time-duration', 'reading-goal'],
  examples: [
    // 8*10*45 = 3600 min = 60 h; 60/2 = 30 days; 60/24 = 2.5
    { values: { seasons: 8, episodes: 10, epMin: 45, perDay: 2, start: null }, expect: { minutes: 3600, hours: 60, fullDays: 2.5, days: 30 }, tolerance: 1e-9 },
    // 3*12*22 = 792 min = 13.2 h; 13.2/1.5 = 8.8 -> 9
    { values: { seasons: 3, episodes: 12, epMin: 22, perDay: 1.5, start: null }, expect: { minutes: 792, hours: 13.2, days: 9 }, tolerance: 1e-9 },
    // start 2026-12-01 + 30 days = 2026-12-31 (Thursday)
    { values: { seasons: 8, episodes: 10, epMin: 45, perDay: 2, start: '2026-12-01' }, expect: { finish: 'Thu, Dec 31, 2026' }, tolerance: 0 },
  ],
});
