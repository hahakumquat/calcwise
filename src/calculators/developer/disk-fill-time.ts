import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'disk-fill-time',
  title: 'Disk Fill Time Calculator',
  category: 'developer',
  description: 'How many days until your disk is full? Enter total size, space used and daily growth to get days to full, days to your alert threshold and free space left.',
  keywords: ['when will my disk be full', 'disk full calculator', 'disk growth rate', 'storage runway', 'days until disk full'],
  updated: '2026-12-01',
  inputs: [
    { id: 'total', label: 'Total disk size', type: 'number', suffix: 'GB', default: 500, min: 0, step: 10, info: 'Capacity of the volume.' },
    { id: 'used', label: 'Space used now', type: 'number', suffix: 'GB', default: 320, min: 0, step: 10, info: 'Current usage.' },
    { id: 'growth', label: 'Growth per day', type: 'number', suffix: 'GB', default: 1.5, min: 0, step: 0.1, info: 'Average daily increase, from your monitoring.' },
    { id: 'threshold', label: 'Alert threshold', type: 'number', suffix: '%', default: 90, min: 1, max: 100, step: 1, info: 'The usage level at which you want to act.' },
  ],
  outputs: [
    { id: 'daysFull', label: 'Days until full', format: 'number', precision: 1, suffix: 'days', primary: true, info: 'Free space ÷ growth per day.' },
    { id: 'daysThreshold', label: 'Days until alert threshold', format: 'number', precision: 1, suffix: 'days', info: '(Total × threshold − used) ÷ growth, never below 0.' },
    { id: 'free', label: 'Free space now', format: 'number', precision: 1, suffix: 'GB', info: 'Total − used.' },
  ],
  compute: (v) => {
    const t = num(v.total), u = num(v.used), g = num(v.growth), th = num(v.threshold);
    if ([t, u, g, th].some((x) => x === null)) return { daysFull: null };
    if (t! <= 0 || u! < 0 || g! <= 0 || th! <= 0 || th! > 100) return { daysFull: null, error: 'Enter a total size and daily growth above 0, used space of 0 or more, and a threshold from 1 to 100.' };
    if (u! > t!) return { daysFull: null, error: 'Used space cannot be more than the total size.' };
    const free = t! - u!;
    const daysFull = free / g!;
    const daysThreshold = Math.max(0, (t! * th! / 100 - u!) / g!);
    return {
      daysFull,
      daysThreshold,
      free,
      tone: daysThreshold > 30 ? 'good' : daysThreshold > 7 ? 'ok' : 'warn',
      badge: daysThreshold === 0 ? 'Already past your threshold' : `${fmt(+daysThreshold.toFixed(1))} days to ${fmt(th!)}%`,
      steps: [
        `Free = ${fmt(t!)} − ${fmt(u!)} = ${fmt(+free.toFixed(2))} GB`,
        `Days until full = ${fmt(+free.toFixed(2))} ÷ ${fmt(g!)} = ${fmt(+daysFull.toFixed(2))}`,
        `Days to ${fmt(th!)}% = (${fmt(+(t! * th! / 100).toFixed(2))} − ${fmt(u!)}) ÷ ${fmt(g!)} = ${fmt(+daysThreshold.toFixed(2))}`,
      ],
      note: 'This assumes steady linear growth. Real disks grow in bursts, so treat the result as a rough runway and check your own trend.',
    };
  },
  content: {
    formula: [
      'Free space = total − used',
      'Days until full = free space ÷ growth per day',
      'Days to threshold = (total × threshold ÷ 100 − used) ÷ growth per day',
    ],
    body: [
      'A simple runway estimate: take the free space, divide by how fast it is shrinking, and you have the number of days before the disk fills. The alert threshold gives you the earlier date to act, because many systems misbehave well before 100%.',
      'Use an average growth rate from a few weeks of monitoring rather than a single day. Enter all sizes in the same unit.',
      'Everything runs in your browser and nothing is stored. See also the download time and uptime calculators.',
    ],
    sections: [],
    faq: [
      { q: 'How long until a 500 GB disk with 320 GB used is full at 1.5 GB a day?', a: 'Free space is 180 GB, and 180 ÷ 1.5 = 120 days.' },
      { q: 'How long until it reaches 90%?', a: '90% of 500 GB is 450 GB. (450 − 320) ÷ 1.5 = 86.7 days.' },
      { q: 'What if I am already past the threshold?', a: 'The days to threshold show 0 and the badge says you are already past it.' },
      { q: 'Does it work for MB or TB?', a: 'Yes. Use the same unit for total, used and growth, and read the answer in days.' },
    ],
    sources: [],
  },
  related: ['download-time', 'monthly-data-transfer', 'uptime-downtime'],
  examples: [
    // free 500-320 = 180; 180/1.5 = 120; (450-320)/1.5 = 86.6667
    { values: { total: 500, used: 320, growth: 1.5, threshold: 90 }, expect: { daysFull: 120, daysThreshold: 86.666667, free: 180 }, tolerance: 1e-4 },
    // free 300; 300/5 = 60; (800-700)/5 = 20
    { values: { total: 1000, used: 700, growth: 5, threshold: 80 }, expect: { daysFull: 60, daysThreshold: 20, free: 300 }, tolerance: 1e-6 },
  ],
});
