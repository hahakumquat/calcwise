import { defineCalculator } from '../../lib/types';
import { num, parseDate, formatDate, DAY_MS } from '../../lib/math';
import { isoDate } from '../../lib/helpers/everyday';

export default defineCalculator({
  slug: 'pill-refill-date',
  title: 'Prescription Refill Date Calculator',
  category: 'health',
  description: 'Find the date your pills run out and the date to reorder, from the pills you have, your dose, doses per day and how many days a refill takes.',
  keywords: ['when will my medication run out', 'refill date calculator', 'prescription refill date', 'pill supply days', 'medication run out date'],
  updated: '2026-12-01',
  inputs: [
    { id: 'pills', label: 'Pills on hand', type: 'number', default: 60, min: 1, step: 1, info: 'The number of pills in the bottle or pack right now.' },
    { id: 'perDose', label: 'Pills per dose', type: 'number', default: 1, min: 0.5, step: 0.5, info: 'How many pills you take each time. Follow your prescription label.' },
    { id: 'dosesPerDay', label: 'Doses per day', type: 'number', default: 2, min: 0.5, step: 0.5, info: 'How many times a day you take a dose.' },
    { id: 'start', label: 'Count from', type: 'date', default: 'today', info: 'The first day you count the pills from, usually today.' },
    { id: 'lead', label: 'Reorder lead days', type: 'number', default: 7, min: 0, step: 1, suffix: 'days', info: 'How many days before you run out you want to reorder, to allow for delays and holiday closures.' },
  ],
  outputs: [
    { id: 'days', label: 'Days of supply', format: 'integer', primary: true, suffix: 'days', info: 'Pills ÷ (pills per dose × doses per day), rounded down to whole days.' },
    { id: 'runOut', label: 'Run-out date', format: 'text', info: 'Start date plus the days of supply.' },
    { id: 'reorder', label: 'Reorder by', format: 'text', info: 'Run-out date minus the lead days.' },
    { id: 'runOutIso', label: 'Run-out date (yyyy-mm-dd)', format: 'text', info: 'The run-out date in year-month-day form.' },
    { id: 'reorderIso', label: 'Reorder by (yyyy-mm-dd)', format: 'text', info: 'The reorder date in year-month-day form.' },
  ],
  compute: (v) => {
    const p = num(v.pills), d = num(v.perDose), n = num(v.dosesPerDay), l = num(v.lead);
    const start = parseDate(v.start);
    if (p === null || d === null || n === null || l === null || !start || p <= 0 || d <= 0 || n <= 0 || l < 0) return { days: null };
    const days = Math.floor(p / (d * n) + 1e-9);
    const runOut = new Date(start.getTime() + days * DAY_MS);
    const reorder = new Date(runOut.getTime() - l * DAY_MS);
    return {
      days,
      runOut: formatDate(runOut),
      reorder: formatDate(reorder),
      runOutIso: isoDate(runOut),
      reorderIso: isoDate(reorder),
      tone: days > l ? 'good' : 'warn',
      badge: days > l ? `Reorder by ${isoDate(reorder)}` : 'Reorder now',
      note: 'Not medical advice. Follow your prescriber and pharmacist.',
      chart: {
        type: 'bar',
        title: 'Days until you run out vs reorder',
        categories: ['Reorder in', 'Run out in'],
        series: [{ name: 'Days', values: [Math.max(0, days - l), days] }],
        format: { format: 'integer', suffix: 'days' },
        highlight: 0,
      },
      steps: [
        `Days = ${p} ÷ (${d} × ${n}) = ${(p / (d * n)).toFixed(2)}, rounded down to ${days}`,
        `Run out = ${isoDate(start)} + ${days} days = ${isoDate(runOut)}`,
        `Reorder by = ${isoDate(runOut)} − ${l} days = ${isoDate(reorder)}`,
      ],
    };
  },
  content: {
    formula: ['Days of supply = floor(pills ÷ (pills per dose × doses per day))', 'Run-out date = start date + days of supply', 'Reorder by = run-out date − lead days'],
    body: [
      'Divide the pills you have by the pills you take each day to get the days of supply, then count that many days forward from your start date. Subtract a lead time so the refill arrives before you run out.',
      'Example: 60 pills at one pill twice a day is 30 days. Counting from 2026-12-01, you run out on 2026-12-31 and should reorder by 2026-12-24 with a 7 day lead. Another example: 90 pills at one a day is 90 days, running out on 2027-03-01.',
      'Holidays and travel can delay pharmacies, so a longer lead is safer. This is a counting tool, not medical advice. Follow your prescriber. For cost, see the supplement cost per day calculator.',
    ],
    faq: [
      { q: 'When will 60 pills run out at two a day?', a: '60 ÷ 2 is 30 days, so counting from 2026-12-01 they run out on 2026-12-31.' },
      { q: 'When should I reorder?', a: 'With a 7 day lead, reorder by 2026-12-24, which is 7 days before the run-out date.' },
      { q: 'How long do 90 pills last at one a day?', a: '90 days. From 2026-12-01 that is 2027-03-01.' },
    ],
  },
  related: ['supplement-cost-per-day', 'blood-donation-next-date'],
  examples: [
    // 60/(1x2)=30; 2026-12-01 + 30 = 2026-12-31; -7 = 2026-12-24
    { values: { pills: 60, perDose: 1, dosesPerDay: 2, start: '2026-12-01', lead: 7 }, expect: { days: 30, runOutIso: '2026-12-31', reorderIso: '2026-12-24' } },
    // 90 days from Dec 1: Dec has 30 left ->Dec31 (30), Jan 31 (61), Feb 28 (89), Mar 1 (90)
    { values: { pills: 90, perDose: 1, dosesPerDay: 1, start: '2026-12-01', lead: 7 }, expect: { days: 90, runOutIso: '2027-03-01' } },
  ],
});
