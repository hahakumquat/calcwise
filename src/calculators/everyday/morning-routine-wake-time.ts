import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { parseClock, formatHM } from '../../lib/helpers/everyday';

/** Minutes after midnight (may be negative) -> "7:03 AM (previous day)". */
const clock = (totalMin: number) => {
  const m = Math.round(totalMin);
  const days = Math.floor(m / 1440);
  const inDay = m - days * 1440;
  const h24 = Math.floor(inDay / 60);
  const mm = inDay % 60;
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  const t = `${h12}:${String(mm).padStart(2, '0')} ${h24 < 12 ? 'AM' : 'PM'}`;
  if (days === 0) return t;
  const back = -days;
  return `${t} (${back === 1 ? 'previous day' : `${back} days earlier`})`;
};

export default defineCalculator({
  slug: 'morning-routine-wake-time',
  title: 'Morning Routine Wake-Up Time Calculator',
  category: 'everyday',
  description: 'Work out what time to wake up from when you must leave home. Add minutes for shower, dressing, breakfast, grooming, your own step and a buffer.',
  keywords: ['morning routine calculator', 'what time should i wake up', 'wake up time calculator', 'morning routine planner', 'how early should i wake up'],
  updated: '2026-12-04',
  inputs: [
    { id: 'leave', label: 'Time you must leave home', type: 'text', default: '08:00', placeholder: 'HH:MM or 8:00 am', info: 'In 24-hour (08:00) or 12-hour (8:00 am) format.' },
    { id: 'shower', label: 'Shower', type: 'number', default: 12, min: 0, max: 240, step: 1, suffix: 'min', info: 'Minutes from turning the water on to being dry.' },
    { id: 'dressing', label: 'Getting dressed', type: 'number', default: 10, min: 0, max: 240, step: 1, suffix: 'min', info: 'Choosing and putting on clothes.' },
    { id: 'breakfast', label: 'Breakfast and coffee', type: 'number', default: 15, min: 0, max: 240, step: 1, suffix: 'min', info: 'Making and eating breakfast.' },
    { id: 'grooming', label: 'Hair and teeth', type: 'number', default: 10, min: 0, max: 240, step: 1, suffix: 'min', info: 'Brushing teeth, hair, skincare.' },
    { id: 'custom', label: 'Your own step (pets, workout, kids)', type: 'number', default: 0, min: 0, max: 240, step: 1, suffix: 'min', info: 'Anything else you do every morning.' },
    { id: 'buffer', label: 'Buffer', type: 'number', default: 10, min: 0, max: 240, step: 1, suffix: 'min', info: 'Spare time for things that go wrong.' },
  ],
  outputs: [
    { id: 'wake', label: 'Wake up at', format: 'text', primary: true, info: 'Leave time minus the total minutes of your routine.' },
    { id: 'total', label: 'Routine plus buffer', format: 'text', info: 'All the steps added together.' },
  ],
  compute: (v) => {
    if (typeof v.leave === 'string' && v.leave.trim() === '') return { wake: null, note: 'Enter the time you must leave.' };
    const leave = parseClock(v.leave);
    if (leave === null) return { wake: null, error: 'Enter the time like 08:00 or 8:00 am.' };
    const parts = [num(v.shower), num(v.dressing), num(v.breakfast), num(v.grooming), num(v.custom), num(v.buffer)];
    if (parts.some((p) => p === null)) return { wake: null, note: 'Fill in every field.' };
    const mins = parts as number[];
    if (mins.some((p) => p < 0)) return { wake: null, error: 'Minutes cannot be negative.' };
    const total = mins.reduce((a, b) => a + b, 0);
    const wakeAt = (leave % 1440) - total;
    return {
      wake: clock(wakeAt),
      total: formatHM(total),
      tone: 'ok',
      badge: `Wake ${clock(wakeAt)}`,
      chart: {
        type: 'bar',
        title: 'Where your morning goes (minutes)',
        categories: ['Shower', 'Dressing', 'Breakfast', 'Hair/teeth', 'Own step', 'Buffer'],
        series: [{ name: 'Minutes', values: mins }],
        format: { format: 'number', precision: 0 },
      },
      steps: [
        `Total = ${mins.join(' + ')} = ${total} min (${formatHM(total)})`,
        `Wake = leave ${clock(leave % 1440)} - ${formatHM(total)} = ${clock(wakeAt)}`,
      ],
    };
  },
  content: {
    formula: ['Wake-up time = time you leave home - (shower + dressing + breakfast + hair and teeth + your own step + buffer)'],
    body: [
      'Most people guess how long a morning takes and guess low. This calculator works backwards from the time you must leave: it adds up every step of your routine plus a buffer and subtracts the total, so you see the real alarm time.',
      'All the minutes are your own estimates. Time yourself for a few mornings and use the average, and keep the buffer honest, because a lost key or a slow kettle is normal.',
      'If the answer is earlier than you like, cut a step or move the leave time rather than skipping the buffer. To work out bedtime from the alarm, use the sleep calculator.',
    ],
    faq: [
      { q: 'What time should I wake up to leave at 8:00 AM?', a: 'With 12 minutes for the shower, 10 dressing, 15 breakfast, 10 hair and teeth and a 10 minute buffer, the total is 57 minutes, so wake at 7:03 AM.' },
      { q: 'What if I leave very early?', a: 'If the result falls before midnight it is shown as the previous day, which tells you the routine does not fit.' },
      { q: 'How long should the buffer be?', a: 'That is your choice. Ten minutes is only a starting point; use more if your mornings often run late.' },
      { q: 'Does it include the commute?', a: 'No. It ends when you walk out of the door. Use the airport leave time calculator for travel time before a flight.' },
    ],
    sources: [],
  },
  related: ['airport-leave-time', 'declutter-pace', 'jigsaw-puzzle-time'],
  examples: [
    // 12+10+15+10+0+10 = 57; 480 - 57 = 423 = 7:03 AM.
    { values: { leave: '08:00', shower: 12, dressing: 10, breakfast: 15, grooming: 10, custom: 0, buffer: 10 }, expect: { wake: '7:03 AM', total: '0 h 57 min' } },
    // 20+10+15+10+30+15 = 100; 06:30 = 390; 390-100 = 290 = 4:50 AM.
    { values: { leave: '06:30', shower: 20, dressing: 10, breakfast: 15, grooming: 10, custom: 30, buffer: 15 }, expect: { wake: '4:50 AM', total: '1 h 40 min' } },
  ],
});
