import { defineCalculator } from '../../lib/types';
import { num, parseDate, formatDate } from '../../lib/math';
import { addDays, daysBetween, fmtShortDate } from '../../lib/helpers/health';
import { isoDate } from '../../lib/helpers/everyday';

export default defineCalculator({
  slug: 'habit-formation-date',
  title: 'Habit Formation Date Calculator',
  category: 'health',
  description: 'Pick a start date and the number of days a habit takes to become automatic. See the date it should feel effortless, the halfway point and the week count.',
  keywords: ['habit formation calculator', 'how long to form a habit', '66 days to form a habit', 'habit start date calculator', '21 days habit myth', 'new habit timeline'],
  updated: '2026-12-10',
  inputs: [
    { id: 'start', label: 'Start date', type: 'date', default: '2027-01-01', info: 'The first day you do the habit.' },
    { id: 'days', label: 'Days to become automatic', type: 'number', default: 66, min: 1, max: 365, step: 1, suffix: 'days', info: 'A 2009 UCL study found a median of 66 days, with a range of 18 to 254 across people and habits. Simple habits tend to be quicker.' },
  ],
  outputs: [
    { id: 'ready', label: 'Habit should feel automatic by', format: 'text', primary: true, info: 'Start date plus the number of days.' },
    { id: 'weekday', label: 'Day of the week', format: 'text', info: 'The weekday of that date.' },
    { id: 'weeks', label: 'Weeks from start', format: 'number', precision: 2, suffix: 'weeks', info: 'Days divided by 7.' },
    { id: 'half', label: 'Halfway date', format: 'text', info: 'Start date plus half the days, rounded.' },
    { id: 'doy', label: 'Day of the year', format: 'integer', info: 'Where that date falls in its year, with 1 January as day 1.' },
  ],
  compute: (v) => {
    const start = parseDate(v.start);
    const n = num(v.days);
    if (!start || n === null) return { ready: null };
    if (n < 1 || n > 365 || !Number.isInteger(n)) return { ready: null, error: 'Enter a whole number of days from 1 to 365.' };
    const ready = addDays(start, n);
    const halfDays = Math.round(n / 2);
    const half = addDays(start, halfDays);
    const jan1 = new Date(Date.UTC(ready.getUTCFullYear(), 0, 1));
    const doy = daysBetween(jan1, ready) + 1;
    const weekday = ready.toLocaleDateString('en-US', { weekday: 'long', timeZone: 'UTC' });
    const xs: number[] = [], ys: number[] = [];
    const pts = Math.min(n, 30);
    for (let i = 0; i <= pts; i++) {
      const d = Math.round((n * i) / pts);
      xs.push(d);
      ys.push((d / n) * 100);
    }
    return {
      ready: formatDate(ready),
      weekday,
      weeks: n / 7,
      half: formatDate(half),
      doy,
      tone: 'ok',
      badge: `${n} days to go`,
      chart: {
        type: 'line',
        title: 'Progress toward automatic',
        x: xs, xLabel: 'Days since start', yLabel: 'Progress', yFormat: { format: 'number', suffix: '%' },
        series: [{ name: 'Progress', values: ys }],
        markers: [{ x: halfDays, label: `Halfway ${fmtShortDate(half)}` }],
      },
      steps: [
        `Ready date = ${isoDate(start)} + ${n} days = ${isoDate(ready)} (${weekday})`,
        `Weeks = ${n} ÷ 7 = ${+(n / 7).toFixed(2)}`,
        `Halfway = ${isoDate(start)} + ${halfDays} days = ${isoDate(half)}`,
        `Day of the year = ${isoDate(ready)} is day ${doy} of ${ready.getUTCFullYear()}`,
      ],
      note: 'The 66 day figure is a median from one study. Your own habit could take weeks less or months more, so treat the date as a rough milestone, not a deadline.',
    };
  },
  content: {
    formula: [
      'Automatic date = start date + days to automatic',
      'Weeks = days ÷ 7',
      'Halfway date = start date + days ÷ 2, rounded',
    ],
    body: [
      'Most people have heard that a habit takes 21 days. There is no good evidence for that number. In a 2009 study at University College London, volunteers picked a daily behaviour and tracked how automatic it felt. The median time to reach a plateau was 66 days, and individuals ranged from 18 to 254 days.',
      'Enter your start date and how many days you want to plan for. The calculator gives the date the habit should feel automatic, plus a halfway checkpoint. Simple habits, like a glass of water with breakfast, tended to settle faster than ones that take effort, like exercise.',
      'The 66 figure is a median from one study with a modest sample, not a promise. Use the date as a milestone to look forward to.',
    ],
    faq: [
      { q: 'What is the result in the example?', a: 'Starting on 1 January 2027 with 66 days gives Monday 8 March 2027, which is 9.43 weeks later. The halfway date is 3 February and 8 March is day 67 of the year.' },
      { q: 'Is it really 21 days?', a: 'No. The 21 day idea is a myth that traces back to a 1960 book by a plastic surgeon about patients adjusting to their new appearance. The UCL study found a median of 66 days, with a very wide range.' },
      { q: 'What if I miss a day?', a: 'In the study, missing a single day did not noticeably hurt the habit-forming process. Getting back to it the next day matters more than a perfect streak. This calculator does not push the date back for missed days.' },
      { q: 'Why does an exercise habit take longer than drinking water?', a: 'The more effort and complexity a behaviour needs, the longer it takes to feel automatic. In the study, simple habits such as drinking water formed faster than doing 50 sit-ups. For harder habits, try entering 100 days or more.' },
      { q: 'Does the habit compound?', a: 'Small daily habits add up over time. To see how, try the habit compounding calculator.' },
    ],
    sources: [{ label: 'Lally P. et al. (2009). How are habits formed: Modelling habit formation in the real world. European Journal of Social Psychology, 40:998', url: 'https://doi.org/10.1002/ejsp.674' }],
  },
  related: ['habit-compounding', 'step-goal-ramp', 'plank-hold-progression', 'no-spend-challenge', 'rep-challenge'],
  examples: [
    // 2027-01-01 + 66 d = 2027-03-08 (Mon); 66/7 = 9.428571; Jan31+Feb28+8 = day 67
    { values: { start: '2027-01-01', days: 66 }, expect: { weeks: 9.428571, doy: 67 }, tolerance: 0.01 },
    // 2027-01-04 + 66 = 2027-03-11 (Thu); 31+28+11 = day 70
    { values: { start: '2027-01-04', days: 66 }, expect: { doy: 70 }, tolerance: 0.01 },
    // 2027-02-01 + 18 = 2027-02-19 (Fri); 31+19 = day 50
    { values: { start: '2027-02-01', days: 18 }, expect: { weeks: 2.571429, doy: 50 }, tolerance: 0.01 },
    // 2027-01-01 + 254 = 2027-09-12 (Sun); day 255
    { values: { start: '2027-01-01', days: 254 }, expect: { weeks: 36.285714, doy: 255 }, tolerance: 0.01 },
  ],
});
