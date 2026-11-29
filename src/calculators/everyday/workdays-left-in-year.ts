import { defineCalculator } from '../../lib/types';
import { parseDate, DAY_MS } from '../../lib/math';
import { countWeekdays, plural } from '../../lib/helpers/everyday';

export default defineCalculator({
  slug: 'workdays-left-in-year',
  title: 'Workdays Left in the Year Calculator',
  category: 'everyday',
  description: 'Count the working days left until December 31, minus holidays and PTO, with the hours you will actually work and the share of days off.',
  keywords: ['workdays left in the year', 'working days left in 2026', 'business days left in the year', 'how many work days until the end of the year', 'pto days left', 'use it or lose it pto'],
  updated: '2026-11-30',
  inputs: [
    { id: 'start', label: 'Start date', type: 'date', default: 'today', info: 'The first day to count. It is included.' },
    { id: 'end', label: 'End date', type: 'date', default: '2026-12-31', info: 'The last day to count. It is included. Leave it at December 31 for the year-end check.' },
    { id: 'holidays', label: 'Paid holidays on weekdays', type: 'number', default: 1, min: 0, step: 1, optional: true, info: 'Holidays that fall Monday to Friday inside the window. Holidays on a weekend do not count here.' },
    { id: 'pto', label: 'PTO days left', type: 'number', default: 5, min: 0, step: 1, optional: true, info: 'Paid days off you still plan to take in the window.' },
    { id: 'hours', label: 'Hours per day', type: 'number', default: 8, min: 0, step: 0.25, optional: true, info: 'Hours in a normal working day.' },
  ],
  outputs: [
    { id: 'workdays', label: 'Workdays in the window', format: 'integer', suffix: 'days', primary: true, info: 'Monday to Friday days from start to end, both included, minus paid holidays.' },
    { id: 'weekdays', label: 'Weekdays (Mon–Fri)', format: 'integer', suffix: 'days', info: 'Before removing holidays.' },
    { id: 'worked', label: 'Days you will actually work', format: 'integer', suffix: 'days', info: 'Workdays minus PTO days.' },
    { id: 'hoursWorked', label: 'Working hours', format: 'number', precision: 1, suffix: 'hours', info: 'Days you will work times hours per day.' },
    { id: 'ptoShare', label: 'PTO share of workdays', format: 'number', precision: 1, suffix: '%', info: 'PTO days divided by workdays.' },
  ],
  compute: (v) => {
    const s = parseDate(v.start);
    const e = parseDate(v.end);
    if (!s || !e) return { workdays: null };
    if (e.getTime() < s.getTime()) return { workdays: null, error: 'The end date must be on or after the start date.' };
    const holidays = Number(v.holidays) || 0;
    const pto = Number(v.pto) || 0;
    const hours = Number(v.hours) || 0;
    if (![holidays, pto].every(Number.isInteger) || holidays < 0 || pto < 0 || hours < 0) return { workdays: null, error: 'Use whole numbers of days, and no negatives.' };
    const span = Math.round((e.getTime() - s.getTime()) / DAY_MS) + 1;
    const weekdays = countWeekdays(s, span);
    const workdays = weekdays - holidays;
    if (workdays < 0) return { workdays: null, error: 'You have more holidays than weekdays in this window.' };
    if (pto > workdays) return { workdays: null, error: `You have ${plural(pto, 'PTO day')} but only ${plural(workdays, 'workday')} in this window.` };
    const worked = workdays - pto;
    const hoursWorked = worked * hours;
    const ptoShare = workdays > 0 ? (pto / workdays) * 100 : 0;
    return {
      workdays,
      weekdays,
      worked,
      hoursWorked,
      ptoShare,
      badge: `${plural(worked, 'working day')} to go`,
      note: `${plural(workdays, 'workday')} in the window, ${plural(pto, 'day')} of PTO, so you will work ${plural(worked, 'day')} (${hoursWorked.toLocaleString('en-US', { maximumFractionDigits: 1 })} hours). Holidays are the number you enter; the calculator does not know your local calendar.`,
      chart: {
        type: 'donut',
        title: 'Weekdays in the window',
        format: { format: 'integer', suffix: 'days' },
        slices: [
          { label: 'Days worked', value: worked },
          { label: 'PTO', value: pto },
          { label: 'Holidays', value: holidays },
        ],
        centerValue: String(worked),
        centerLabel: 'days worked',
      },
      steps: [
        `Weekdays from start to end, both included = ${weekdays}`,
        `Workdays = ${weekdays} − ${holidays} holidays = ${workdays}`,
        `Days worked = ${workdays} − ${pto} PTO = ${worked}`,
        `Hours = ${worked} × ${hours} = ${hoursWorked}`,
      ],
    };
  },
  content: {
    formula: ['Weekdays = Mondays to Fridays from start to end, both included', 'Workdays = weekdays − paid holidays on weekdays', 'Days worked = workdays − PTO days', 'Working hours = days worked × hours per day'],
    body: [
      'Set a start date (today by default) and an end date (December 31 by default) to see how many working days are left. Both dates are counted.',
      'Holidays are not looked up for you, because they differ by country, state and employer. Count the ones that fall on a Monday to Friday in your window and type that number in. A holiday on a Saturday or Sunday should not be entered.',
      'PTO is taken out of the workdays. The result shows how many days you will actually be working, the hours that adds up to, and what share of the remaining workdays your time off covers. If your PTO expires at year end, that share shows how much of the stretch you would need to take off.',
      'For other date questions, see the PTO calculator for accrual, the year progress calculator for calendar days and the date difference calculator for any two dates.',
    ],
    faq: [
      { q: 'How many workdays are in December 2026?', a: 'From 2026-12-01 to 2026-12-31 there are 23 weekdays. With one paid holiday that leaves 22 workdays.' },
      { q: 'Are the start and end dates counted?', a: 'Yes. If either falls on a weekday it is counted, so one day to the same day is one workday.' },
      { q: 'Does it remove public holidays automatically?', a: 'No. Enter how many paid holidays fall on weekdays in your window. Holidays on weekends are not entered.' },
      { q: 'What if my PTO is more than my workdays?', a: 'The calculator shows a message instead of a result, because you cannot take more days off than there are workdays.' },
    ],
    sources: [{ label: 'Working time (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Working_time' }],
  },
  related: ['pto-calculator', 'year-progress', 'date-difference'],
  examples: [
    // Dec 2026: Dec 1 is a Tuesday. 31 days = 4 full weeks (20) + 3 days Tue, Wed, Thu (3) = 23 weekdays. 23-1 = 22. 22-5 = 17. 17*8 = 136. 5/22 = 22.727%.
    { values: { start: '2026-12-01', end: '2026-12-31', holidays: 1, pto: 5, hours: 8 }, expect: { weekdays: 23, workdays: 22, worked: 17, hoursWorked: 136, ptoShare: 22.727272727 }, tolerance: 1e-6 },
    // One weekday: Wed 2026-12-16 to itself.
    { values: { start: '2026-12-16', end: '2026-12-16', holidays: 0, pto: 0, hours: 8 }, expect: { weekdays: 1, workdays: 1, worked: 1, hoursWorked: 8 }, tolerance: 1e-9 },
    // Weekend only: Sat 2026-12-12 to Sun 2026-12-13.
    { values: { start: '2026-12-12', end: '2026-12-13', holidays: 0, pto: 0, hours: 8 }, expect: { weekdays: 0, workdays: 0, ptoShare: 0 }, tolerance: 1e-9 },
  ],
});
