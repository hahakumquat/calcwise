import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'playback-speed-time-saved',
  title: 'Playback Speed Time Saved Calculator',
  category: 'everyday',
  description: 'Is 1.5x worth it? Enter weekly podcast or audiobook hours and your playback speed to see the hours and days you save in a year.',
  keywords: ['podcast playback speed time saved', 'is 1.5x worth it', 'audiobook speed calculator', 'listening at 2x time saved', 'how much time does 1.5x save'],
  updated: '2026-11-30',
  inputs: [
    { id: 'hours', label: 'Hours of audio per week', type: 'number', suffix: 'h', default: 7, min: 0, step: 0.5, info: 'Podcast, audiobook and lecture time at normal 1x length.' },
    { id: 'speed', label: 'Playback speed', type: 'number', suffix: 'x', default: 1.5, min: 1, max: 3, step: 0.05, info: 'For example 1.25, 1.5 or 2.' },
  ],
  outputs: [
    { id: 'days', label: 'Days saved per year', format: 'number', precision: 1, suffix: 'days', primary: true, info: 'Hours saved per year ÷ 24.' },
    { id: 'savedYear', label: 'Hours saved per year', format: 'number', precision: 1, suffix: 'h', info: 'Hours saved per week × 52.' },
    { id: 'savedWeek', label: 'Hours saved per week', format: 'number', precision: 2, suffix: 'h', info: 'Hours of audio − hours of audio ÷ speed.' },
    { id: 'timeAtSpeed', label: 'Listening time per week', format: 'number', precision: 2, suffix: 'h', info: 'Hours of audio ÷ speed.' },
  ],
  compute: (v) => {
    const h = num(v.hours), s = num(v.speed);
    if (h === null || s === null) return { days: null };
    if (h < 0 || s < 1 || s > 3) return { days: null, error: 'Enter hours of 0 or more and a speed between 1x and 3x.' };
    const timeAtSpeed = h / s;
    const savedWeek = h - timeAtSpeed;
    const savedYear = savedWeek * 52;
    const days = savedYear / 24;
    return {
      days,
      savedYear,
      savedWeek,
      timeAtSpeed,
      tone: 'ok',
      badge: `${fmt(+days.toFixed(1))} days saved a year`,
      chart: {
        type: 'bar',
        title: 'Listening hours per year',
        categories: ['At 1x', `At ${fmt(s)}x`],
        series: [{ name: 'Hours', values: [+(h * 52).toFixed(2), +(timeAtSpeed * 52).toFixed(2)] }],
        format: { format: 'number', precision: 0 },
      },
      steps: [
        `Time at speed = ${fmt(h)} h ÷ ${fmt(s)} = ${fmt(+timeAtSpeed.toFixed(3))} h a week`,
        `Saved per week = ${fmt(h)} − ${fmt(+timeAtSpeed.toFixed(3))} = ${fmt(+savedWeek.toFixed(3))} h`,
        `Saved per year = ${fmt(+savedWeek.toFixed(3))} × 52 = ${fmt(+savedYear.toFixed(2))} h`,
        `Days = ${fmt(+savedYear.toFixed(2))} ÷ 24 = ${fmt(+days.toFixed(2))}`,
      ],
      note: 'These are 24-hour days, not waking days. Faster speeds save time but can cost comprehension on dense material.',
    };
  },
  content: {
    formula: [
      'Time at speed = hours of audio ÷ playback speed',
      'Saved per week = hours of audio − time at speed',
      'Saved per year = saved per week × 52',
      'Days saved = saved per year ÷ 24',
    ],
    body: [
      'Playing audio faster shrinks the time it takes by a simple ratio. At 1.5x, one hour of audio takes 40 minutes, so a third of your listening time comes back.',
      'Enter how many hours of podcasts, audiobooks or lectures you get through each week at normal speed, then your usual playback speed. The calculator shows the weekly and yearly time saved and converts it into 24-hour days.',
      'Everything runs in your browser and nothing is stored. For related time maths see the screen time life calculator and the reading goal calculator.',
    ],
    sections: [],
    faq: [
      { q: 'How much time does 1.5x save on 7 hours a week?', a: 'You listen for 4.67 hours instead of 7, so you save 2.33 hours a week. Over 52 weeks that is 121.3 hours.' },
      { q: 'How many days is that a year?', a: '121.3 hours ÷ 24 is about 5.1 days of 24 hours saved each year.' },
      { q: 'What fraction of time does 1.5x save?', a: 'One third. Time taken is 1 ÷ 1.5 = 0.667 of the original, so you save 1 − 0.667 = 0.333.' },
      { q: 'Does 2x save twice as much as 1.5x?', a: 'No. Going from 1x to 1.5x saves 33% of the time, while 1x to 2x saves 50%. The gains shrink as speed rises.' },
    ],
    sources: [],
  },
  related: ['screen-time-life', 'reading-goal', 'commute-cost', 'driving-speed-time-saved'],
  examples: [
    // 7/1.5 = 4.6667; saved 2.3333/wk; *52 = 121.3333 h; /24 = 5.05556 days
    { values: { hours: 7, speed: 1.5 }, expect: { days: 5.055556, savedYear: 121.333333, savedWeek: 2.333333, timeAtSpeed: 4.666667 }, tolerance: 1e-4 },
    // 10 h at 2x: 5 h, saved 5/wk, 260 h/yr, 10.8333 days
    { values: { hours: 10, speed: 2 }, expect: { days: 10.833333, savedYear: 260, savedWeek: 5, timeAtSpeed: 5 }, tolerance: 1e-4 },
  ],
});
