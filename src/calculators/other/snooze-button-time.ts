import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'snooze-button-time',
  title: 'Snooze Button Time Calculator',
  category: 'other',
  description: 'How much time do you spend hitting snooze? Enter snoozes a morning and minutes each to see hours a year and the full waking days spent snoozing.',
  keywords: ['snooze button calculator', 'how much time do I waste snoozing', 'hours a year snoozing', 'alarm snooze time', 'snooze time per year'],
  updated: '2026-12-01',
  inputs: [
    { id: 'snoozes', label: 'Snoozes per morning', type: 'number', default: 3, min: 0, step: 1, info: 'How many times you hit snooze each morning.' },
    { id: 'minutes', label: 'Minutes per snooze', type: 'number', suffix: 'min', default: 9, min: 0, step: 1, info: 'Many phones use 9 or 10 minutes; check your own.' },
    { id: 'days', label: 'Mornings per week you snooze', type: 'number', default: 7, min: 0, max: 7, step: 1, info: 'On how many mornings a week you snooze.' },
    { id: 'waking', label: 'Waking hours in a day', type: 'number', suffix: 'h', default: 16, min: 1, max: 24, step: 1, info: 'Used to turn hours into waking days.' },
  ],
  outputs: [
    { id: 'perYear', label: 'Hours snoozing per year', format: 'number', precision: 1, suffix: 'hours', primary: true, info: 'Minutes a morning × mornings a week × 52 ÷ 60.' },
    { id: 'perMorning', label: 'Minutes per morning', format: 'integer', suffix: 'min', info: 'Snoozes × minutes per snooze.' },
    { id: 'wakingDays', label: 'Waking days per year', format: 'number', precision: 2, suffix: 'days', info: 'Hours a year ÷ waking hours in a day.' },
  ],
  compute: (v) => {
    const s = num(v.snoozes), m = num(v.minutes), d = num(v.days), w = num(v.waking);
    if ([s, m, d, w].some((x) => x === null)) return { perYear: null };
    if (s! < 0 || m! < 0 || d! < 0 || d! > 7 || w! < 1 || w! > 24) return { perYear: null, error: 'Enter snoozes and minutes of 0 or more, 0 to 7 mornings a week, and 1 to 24 waking hours.' };
    const perMorning = s! * m!;
    const perYear = perMorning * d! * 52 / 60;
    const wakingDays = perYear / w!;
    return {
      perYear,
      perMorning,
      wakingDays,
      chart: {
        type: 'bar',
        title: 'Snooze time',
        categories: ['Per week', 'Per month', 'Per year'],
        series: [{ name: 'Hours', values: [+(perMorning * d! / 60).toFixed(2), +(perYear / 12).toFixed(2), +perYear.toFixed(2)] }],
        format: { format: 'number' },
      },
      tone: perYear < 50 ? 'good' : perYear < 150 ? 'ok' : 'warn',
      badge: `${fmt(+wakingDays.toFixed(1))} waking days a year`,
      steps: [
        `Per morning = ${fmt(s!)} × ${fmt(m!)} = ${fmt(perMorning)} min`,
        `Per year = ${fmt(perMorning)} × ${fmt(d!)} × 52 ÷ 60 = ${fmt(+perYear.toFixed(2))} hours`,
        `Waking days = ${fmt(+perYear.toFixed(2))} ÷ ${fmt(w!)} = ${fmt(+wakingDays.toFixed(2))}`,
      ],
      note: 'A light-hearted estimate that uses 52 weeks a year. Snooze time is not always wasted if you are dozing, so it is just the time on the clock.',
    };
  },
  content: {
    formula: [
      'Minutes per morning = snoozes × minutes per snooze',
      'Hours per year = minutes per morning × mornings per week × 52 ÷ 60',
      'Waking days = hours per year ÷ waking hours per day',
    ],
    body: [
      'Three snoozes of nine minutes is only 27 minutes, which feels harmless until you multiply it by a year of mornings. This calculator does that sum and expresses it in hours and in whole waking days.',
      'It does not judge. If the extra minutes are part of your wake-up routine, you could simply set the alarm later and sleep straight through. Everything runs in your browser and nothing is stored.',
      'See also the time duration and screen time life calculators.',
    ],
    sections: [],
    faq: [
      { q: 'How much time is 3 snoozes of 9 minutes?', a: '3 × 9 = 27 minutes each morning.' },
      { q: 'How many hours a year is that?', a: '27 × 7 × 52 ÷ 60 = 163.8 hours a year if you snooze every morning.' },
      { q: 'How many waking days is that?', a: 'At 16 waking hours a day, 163.8 ÷ 16 = 10.24 waking days.' },
      { q: 'What if I only snooze on weekdays?', a: 'Set mornings per week to 5. One 10 minute snooze on 5 mornings a week is 43.3 hours a year.' },
    ],
    sources: [],
  },
  related: ['time-duration', 'screen-time-life', 'real-hourly-wage'],
  examples: [
    // 3*9 = 27; 27*7*52/60 = 9828/60 = 163.8; 163.8/16 = 10.2375
    { values: { snoozes: 3, minutes: 9, days: 7, waking: 16 }, expect: { perYear: 163.8, perMorning: 27, wakingDays: 10.2375 }, tolerance: 1e-6 },
    // 1*10 = 10; 10*5*52/60 = 2600/60 = 43.33333; /16 = 2.708333
    { values: { snoozes: 1, minutes: 10, days: 5, waking: 16 }, expect: { perYear: 43.333333, perMorning: 10, wakingDays: 2.708333 }, tolerance: 1e-4 },
  ],
});
