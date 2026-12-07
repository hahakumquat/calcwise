import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const SECONDS: Record<string, number> = { second: 1, minute: 60, hour: 3600, day: 86400 };

function hms(sec: number): string {
  const total = Math.ceil(sec - 1e-9);
  if (total < 1) return '0 s';
  const d = Math.floor(total / 86400);
  const h = Math.floor((total % 86400) / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const parts: string[] = [];
  if (d) parts.push(`${d} d`);
  if (h) parts.push(`${h} h`);
  if (m) parts.push(`${m} m`);
  if (s) parts.push(`${s} s`);
  return parts.join(' ');
}

export default defineCalculator({
  slug: 'api-rate-limit-budget',
  title: 'API Rate Limit Budget Calculator',
  category: 'developer',
  description: 'Convert an API rate limit to requests per second, minute, day and 30-day month, split it across users, and find how long a batch of requests takes.',
  keywords: ['api rate limit calculator', 'requests per minute to per day', 'rate limit budget', 'requests per second calculator', 'api quota calculator', 'how long to make n api requests'],
  updated: '2026-11-28',
  inputs: [
    { id: 'limit', label: 'Requests allowed', type: 'number', default: 100, min: 0, step: 1, info: 'The number of requests the provider allows per unit of time, as stated in its docs.' },
    { id: 'unit', label: 'Per', type: 'select', segmented: true, default: 'minute', options: [{ value: 'second', label: 'Second' }, { value: 'minute', label: 'Minute' }, { value: 'hour', label: 'Hour' }, { value: 'day', label: 'Day' }], info: 'The time window of the limit.' },
    { id: 'users', label: 'Users sharing the limit', type: 'number', default: 1, min: 1, step: 1, info: 'How many users, keys or services draw on the same limit. 1 means it is all yours.' },
    { id: 'total', label: 'Total requests to make (optional)', type: 'number', default: 50000, optional: true, min: 0, step: 1000, info: 'A batch size, such as a backfill or export. Leave blank to skip the time estimate.' },
  ],
  outputs: [
    { id: 'perDay', label: 'Requests per day', format: 'number', precision: 0, primary: true, info: 'The limit scaled to 24 hours (86,400 seconds), assuming you use it steadily.' },
    { id: 'perSec', label: 'Requests per second', format: 'number', precision: 4, info: 'The limit expressed per second.' },
    { id: 'perMin', label: 'Requests per minute', format: 'number', precision: 2, info: 'The limit expressed per minute.' },
    { id: 'perHour', label: 'Requests per hour', format: 'number', precision: 0, info: 'The limit expressed per hour.' },
    { id: 'perMonth', label: 'Requests per 30-day month', format: 'number', precision: 0, info: 'Requests per day times 30.' },
    { id: 'perUser', label: 'Per user per day', format: 'number', precision: 0, info: 'Requests per day divided by the number of users sharing the limit.' },
    { id: 'time', label: 'Time to finish your requests', format: 'text', info: 'Total requests divided by the rate, shown in days, hours, minutes and seconds. Shown only when you enter a total.' },
  ],
  compute: (v) => {
    const lim = num(v.limit);
    const users = num(v.users);
    const total = num(v.total);
    const secs = SECONDS[String(v.unit)];
    if (lim === null || users === null || !secs) return { perDay: null };
    if (lim <= 0) return { perDay: null, error: 'Requests allowed must be more than 0.' };
    if (users <= 0) return { perDay: null, error: 'Users must be at least 1.' };
    if (total !== null && total <= 0) return { perDay: null, error: 'Total requests must be more than 0, or leave it blank.' };
    const r = lim / secs;
    const perDay = r * 86400;
    const perUser = perDay / users;
    const time = total !== null ? hms(total / r) : null;
    const fmtN = (x: number) => (Math.round(x * 100) / 100).toLocaleString('en-US');
    return {
      perDay, perSec: r, perMin: r * 60, perHour: r * 3600, perMonth: perDay * 30, perUser, time,
      tone: 'ok',
      badge: `${fmtN(perDay)} a day`,
      note: 'Real APIs add burst limits, concurrency caps and monthly quotas on top of the headline rate, so check the provider docs.',
      chart: {
        type: 'bar',
        title: 'Requests allowed per window',
        categories: ['Second', 'Minute', 'Hour', 'Day'],
        series: [{ name: 'Requests', values: [r, r * 60, r * 3600, perDay].map((x) => Math.round(x * 100) / 100) }],
        format: { format: 'number' },
        horizontal: true,
      },
      steps: [
        `Per second = ${lim} ÷ ${secs} = ${+r.toFixed(4)}`,
        `Per day = ${+r.toFixed(4)} × 86,400 = ${fmtN(perDay)}; per 30 days = ${fmtN(perDay * 30)}`,
        `Per user per day = ${fmtN(perDay)} ÷ ${users} = ${fmtN(perUser)}`,
        total !== null ? `Time for ${total.toLocaleString('en-US')} requests = ${total} ÷ ${+r.toFixed(4)} = ${Math.ceil(total / r - 1e-9)} s = ${time}` : 'Enter a total number of requests to see how long it takes.',
      ],
    };
  },
  content: {
    formula: ['Per second r = limit ÷ seconds in the unit', 'Per day = r × 86,400;  per 30-day month = per day × 30', 'Per user per day = per day ÷ users', 'Time for N requests = N ÷ r seconds'],
    body: [
      'API providers state their limits in different windows: per second, per minute, per hour or per day. This calculator puts them on one scale so you can compare plans and plan batch jobs.',
      'A limit of 100 requests per minute is 1.6667 per second, 6,000 per hour, 144,000 per day and 4,320,000 over a 30-day month. A job of 50,000 requests at that rate takes 30,000 seconds, which is 500 minutes, or 8 h 20 m. If 4 users share a limit of 1,000 per hour, that is 24,000 a day, or 6,000 a day each.',
      'These figures assume you use the limit at a steady pace. Real APIs often add burst limits, concurrency caps, monthly quotas and penalties for retries, so treat the numbers as a ceiling and check the provider docs.',
    ],
    faq: [
      { q: 'How many requests per day is 100 per minute?', a: '144,000 requests a day: 100 ÷ 60 = 1.6667 per second, times 86,400 seconds. Over a 30-day month that is 4,320,000.' },
      { q: 'How long do 50,000 requests take at 100 per minute?', a: '500 minutes, which is 8 h 20 m, if you send them at a steady rate right up to the limit.' },
      { q: 'How do I split a limit between users?', a: 'Enter the number of users. 1,000 requests per hour is 24,000 a day, so 4 users get 6,000 a day each.' },
      { q: 'Is a month 30 days here?', a: 'Yes. The monthly figure is the daily figure times 30.' },
      { q: 'Does this cover burst limits and quotas?', a: 'No. It only converts the headline rate. Burst and quota rules differ by provider, so check the docs.' },
    ],
    sources: [],
  },
  related: ['uptime-downtime', 'download-time', 'ai-api-cost', 'nyquist-sampling-rate', 'pagination-offset-limit'],
  examples: [
    // 100/60 = 1.66667/s; *86400 = 144,000; *30 = 4,320,000; 50,000 / (100/60) = 30,000 s = 8 h 20 m
    { values: { limit: 100, unit: 'minute', users: 1, total: 50000 }, expect: { perDay: 144000, perMonth: 4320000, perSec: 100 / 60, perMin: 100, perHour: 6000, perUser: 144000, time: '8 h 20 m' }, tolerance: 1e-9 },
    // 1000/hour = 24,000/day; /4 = 6,000
    { values: { limit: 1000, unit: 'hour', users: 4, total: null }, expect: { perDay: 24000, perUser: 6000 }, tolerance: 1e-9 },
  ],
});
