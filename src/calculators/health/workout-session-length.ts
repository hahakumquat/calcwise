import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'workout-session-length',
  title: 'Workout Length Calculator',
  category: 'health',
  description: 'Estimate how long your gym session will take from the number of exercises, sets, time per set, rest between sets, warm-up and cool-down.',
  keywords: ['how long will my workout take', 'workout duration calculator', 'gym session length', 'sets and rest time total'],
  updated: '2026-12-04',
  inputs: [
    { id: 'ex', label: 'Exercises', type: 'number', default: 5, min: 1, step: 1, info: 'How many different exercises you plan.' },
    { id: 'sets', label: 'Sets each', type: 'number', default: 3, min: 1, step: 1, info: 'Sets per exercise.' },
    { id: 'sec', label: 'Seconds per set', type: 'number', default: 40, min: 1, step: 5, suffix: 's', info: 'How long one set takes.' },
    { id: 'rest', label: 'Rest between sets', type: 'number', default: 90, min: 0, step: 15, suffix: 's', info: 'Rest after each set except the last.' },
    { id: 'warm', label: 'Warm-up', type: 'number', default: 8, min: 0, step: 1, suffix: 'min', info: 'Minutes before your first set.' },
    { id: 'cool', label: 'Cool-down', type: 'number', default: 5, min: 0, step: 1, suffix: 'min', info: 'Minutes after your last set.' },
  ],
  outputs: [
    { id: 'total', label: 'Total session length', format: 'number', precision: 1, suffix: 'min', primary: true, info: '(Work + rest) ÷ 60 + warm-up + cool-down.' },
    { id: 'sets_total', label: 'Total sets', format: 'integer', info: 'Exercises × sets each.' },
    { id: 'work', label: 'Time working', format: 'number', precision: 1, suffix: 'min', info: 'Total sets × seconds per set ÷ 60.' },
    { id: 'restMin', label: 'Time resting', format: 'number', precision: 1, suffix: 'min', info: '(Total sets − 1) × rest ÷ 60.' },
  ],
  compute: (v) => {
    const e = num(v.ex), s = num(v.sets), sec = num(v.sec), r = num(v.rest), w = num(v.warm), c = num(v.cool);
    if ([e, s, sec, r, w, c].some((x) => x === null)) return { total: null };
    if ((e as number) < 1 || (s as number) < 1 || (sec as number) <= 0 || (r as number) < 0 || (w as number) < 0 || (c as number) < 0) return { total: null, error: 'Enter at least one exercise and one set, and no negative times.' };
    const n = (e as number) * (s as number);
    const work = (n * (sec as number)) / 60;
    const restMin = ((n - 1) * (r as number)) / 60;
    const total = work + restMin + (w as number) + (c as number);
    return {
      total, sets_total: n, work, restMin,
      tone: 'good',
      badge: `About ${fmt(total, 0)} minutes`,
      note: 'This assumes you rest only between sets and move between exercises quickly. Add time if you wait for equipment.',
      chart: { type: 'bar' as const, title: 'Where the time goes (minutes)', categories: ['Warm-up', 'Working', 'Resting', 'Cool-down'], series: [{ name: 'Minutes', values: [w as number, work, restMin, c as number] }], format: { format: 'number' as const, decimals: 1 } },
      steps: [
        `Total sets = ${fmt(e as number, 0)} × ${fmt(s as number, 0)} = ${fmt(n, 0)}`,
        `Work = ${fmt(n, 0)} × ${fmt(sec as number, 0)} s = ${fmt(work, 1)} min; rest = ${fmt(n - 1, 0)} × ${fmt(r as number, 0)} s = ${fmt(restMin, 1)} min`,
        `Total = ${fmt(work, 1)} + ${fmt(restMin, 1)} + ${fmt(w as number, 0)} + ${fmt(c as number, 0)} = ${fmt(total, 1)} min`,
      ],
    };
  },
  content: {
    formula: ['Total sets = exercises × sets each', 'Work minutes = total sets × seconds per set ÷ 60', 'Rest minutes = (total sets − 1) × rest seconds ÷ 60', 'Session = work + rest + warm-up + cool-down'],
    body: [
      'Most of a gym session is rest. Counting sets and rest times shows how long a plan really takes before you commit to it.',
      'The estimate leaves out time spent changing weights, waiting for a machine or walking between stations, so treat it as a minimum.',
      'Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'How long does a workout of 5 exercises take?', a: 'With 3 sets each, 40 seconds per set and 90 seconds of rest, about 44 minutes including a warm-up and cool-down.' },
      { q: 'How is the rest counted?', a: '15 sets have 14 rests of 90 seconds, which is 21 minutes.' },
      { q: 'How much is time working?', a: '15 sets × 40 seconds is 10 minutes.' },
      { q: 'How can I make it shorter?', a: 'Shorten rest, cut a set or pair exercises back to back.' },
    ],
  },
  related: ['interval-workout-time', 'workout-volume', 'calories-burned', 'heart-rate-zones'],
  examples: [
    // sets 15; work 600s=10; rest 14*90=1260s=21; total 10+21+8+5=44
    { values: { ex: 5, sets: 3, sec: 40, rest: 90, warm: 8, cool: 5 }, expect: { sets_total: 15, work: 10, restMin: 21, total: 44 }, tolerance: 1e-6 },
  ],
});
