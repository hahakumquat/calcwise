import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

/** Minutes after the hour (0 <= m < 60) where the minute hand is `angle` degrees from the hour hand, either side. */
function solve(hour: number, angle: number): number[] {
  const h = hour % 12;
  const found: number[] = [];
  for (const sign of [1, -1]) {
    for (const k of [-1, 0, 1]) {
      const d = sign * angle + 360 * k;
      const m = (30 * h + d) / 5.5;
      if (m >= -1e-9 && m < 60 - 1e-9 && !found.some((x) => Math.abs(x - m) < 1e-7)) found.push(Math.max(0, m));
    }
  }
  return found.sort((a, b) => a - b);
}
function clockText(hour: number, minFloat: number): string {
  const total = Math.round(minFloat * 60);
  return `${hour}:${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}
const smaller = (hour: number, minute: number) => {
  const diff = Math.abs(30 * (hour % 12) + 0.5 * minute - 6 * minute);
  return Math.min(diff, 360 - diff);
};

export default defineCalculator({
  slug: 'clock-angle',
  title: 'Clock Hand Angle Calculator',
  category: 'math',
  description: 'Find the angle between the hour and minute hands at any time, or the exact time within an hour when the hands make a chosen angle, with the working shown.',
  keywords: ['angle between clock hands calculator', 'clock angle problem', 'hour and minute hand angle', 'when are clock hands at 90 degrees', 'clock hands overlap'],
  updated: '2026-12-01',
  inputs: [
    { id: 'mode', label: 'Mode', type: 'select', segmented: true, default: 'angle', options: [{ value: 'angle', label: 'Angle at a time' }, { value: 'time', label: 'Time at an angle' }], info: 'Pick the angle at a given time, or find when the hands make a chosen angle.' },
    { id: 'hour', label: 'Hour', type: 'number', default: 3, min: 1, max: 12, step: 1, info: 'The hour on the clock, 1 to 12.' },
    { id: 'minute', label: 'Minute', type: 'number', default: 40, min: 0, max: 59, step: 1, showWhen: { input: 'mode', is: 'angle' }, info: 'The minute, 0 to 59.' },
    { id: 'target', label: 'Target angle', type: 'number', default: 90, min: 0, max: 180, step: 1, suffix: '°', showWhen: { input: 'mode', is: 'time' }, info: 'The angle between the hands you want, from 0 to 180 degrees.' },
  ],
  outputs: [
    { id: 'smaller', label: 'Angle between the hands', format: 'number', precision: 2, suffix: '°', primary: true, showWhen: { input: 'mode', is: 'angle' }, info: 'The smaller of the difference and 360 minus the difference.' },
    { id: 'hourHand', label: 'Hour hand position', format: 'number', precision: 2, suffix: '°', showWhen: { input: 'mode', is: 'angle' }, info: '30 × hour + 0.5 × minute, measured clockwise from 12.' },
    { id: 'minuteHand', label: 'Minute hand position', format: 'number', precision: 2, suffix: '°', showWhen: { input: 'mode', is: 'angle' }, info: '6 × minute, measured clockwise from 12.' },
    { id: 'difference', label: 'Difference between hands', format: 'number', precision: 2, suffix: '°', showWhen: { input: 'mode', is: 'angle' }, info: 'The absolute gap between the two hand positions.' },
    { id: 'reflex', label: 'Larger angle', format: 'number', precision: 2, suffix: '°', showWhen: { input: 'mode', is: 'angle' }, info: '360 minus the smaller angle: the way round the other side.' },
    { id: 'minute1', label: 'First time (minutes past the hour)', format: 'number', precision: 4, suffix: 'min', primary: true, showWhen: { input: 'mode', is: 'time' }, info: 'The earliest minute in this hour when the hands make the angle.' },
    { id: 'time1', label: 'First time', format: 'text', showWhen: { input: 'mode', is: 'time' }, info: 'The same moment as hour:minute:second, rounded to the second.' },
    { id: 'time2', label: 'Second time in this hour', format: 'text', showWhen: { input: 'mode', is: 'time' }, info: 'A second moment in the same hour, if the hands make the angle twice. Blank if not.' },
  ],
  compute: (v) => {
    const mode = v.mode === 'time' ? 'time' : 'angle';
    const hr = num(v.hour);
    if (hr === null || hr < 1 || hr > 12 || Math.floor(hr) !== hr) return { smaller: null, minute1: null };
    const xs = Array.from({ length: 60 }, (_, i) => i);
    const curve = xs.map((m) => smaller(hr, m));
    if (mode === 'angle') {
      const mn = num(v.minute);
      if (mn === null || mn < 0 || mn > 59 || Math.floor(mn) !== mn) return { smaller: null };
      const hourHand = 30 * (hr % 12) + 0.5 * mn;
      const minuteHand = 6 * mn;
      const difference = Math.abs(hourHand - minuteHand);
      const sm = Math.min(difference, 360 - difference);
      const reflex = 360 - sm;
      const label = sm === 0 ? 'Hands overlap' : sm === 90 ? 'Right angle' : sm === 180 ? 'Straight line' : sm < 90 ? 'Acute angle' : 'Obtuse angle';
      return {
        smaller: sm, hourHand, minuteHand, difference, reflex,
        tone: 'ok',
        badge: label,
        note: 'Hands overlap every 12 ÷ 11 hours, about 65.45 minutes, and are at 180° about every 65.45 minutes too, offset by half that.',
        chart: {
          type: 'line',
          title: `Angle between the hands during ${hr} o'clock`,
          x: xs,
          xLabel: 'Minutes past the hour',
          yLabel: 'Degrees',
          yFormat: { format: 'number', suffix: '°' },
          series: [{ name: 'Smaller angle', values: curve }],
          markers: [{ x: mn, label: `${hr}:${String(mn).padStart(2, '0')}` }],
        },
        steps: [
          `Hour hand = 30 × ${hr % 12} + 0.5 × ${mn} = ${fmt(hourHand)}°`,
          `Minute hand = 6 × ${mn} = ${fmt(minuteHand)}°`,
          `Difference = |${fmt(hourHand)} − ${fmt(minuteHand)}| = ${fmt(difference)}°; smaller angle = min(${fmt(difference)}, ${fmt(360 - difference)}) = ${fmt(sm)}°`,
        ],
      };
    }
    const t = num(v.target);
    if (t === null || t < 0 || t > 180) return { minute1: null };
    const sols = solve(hr, t);
    if (!sols.length) return { minute1: null, error: 'The hands do not make that angle during this hour.' };
    return {
      minute1: sols[0],
      time1: clockText(hr, sols[0]),
      time2: sols[1] !== undefined ? clockText(hr, sols[1]) : '',
      tone: 'ok',
      badge: `${clockText(hr, sols[0])}`,
      note: 'Times are within the hour you chose, rounded to the second.',
      chart: {
        type: 'line',
        title: `Angle between the hands during ${hr} o'clock`,
        x: xs,
        xLabel: 'Minutes past the hour',
        yLabel: 'Degrees',
        yFormat: { format: 'number', suffix: '°' },
        series: [{ name: 'Smaller angle', values: curve }],
        markers: sols.map((m) => ({ x: +m.toFixed(2), label: `${fmt(t, 0)}°` })),
      },
      steps: [
        `Minute hand minus hour hand = 6m − (30 × ${hr % 12} + 0.5m) = 5.5m − ${30 * (hr % 12)}`,
        `Set that equal to ±${fmt(t)}° (plus or minus a full turn): m = (${30 * (hr % 12)} ± ${fmt(t)}) ÷ 5.5`,
        `Keep the answers from 0 up to 60: ${sols.map((m) => fmt(m, 4)).join(' and ')} minutes past ${hr}`,
      ],
    };
  },
  content: {
    formula: ['Hour hand = 30 × (hour mod 12) + 0.5 × minute', 'Minute hand = 6 × minute', 'Smaller angle = min(|hour hand − minute hand|, 360 − |hour hand − minute hand|)', 'Time at an angle: minute = (30 × hour ± angle) ÷ 5.5'],
    body: [
      'The minute hand turns 6 degrees every minute. The hour hand turns 30 degrees every hour, which is 0.5 degrees a minute. Subtract the two positions and take the smaller way round to get the angle between the hands.',
      'Example: at 3:40 the hour hand is at 30 × 3 + 0.5 × 40 = 110 degrees and the minute hand at 6 × 40 = 240, a difference of 130 degrees, with 230 the long way round. At 9:15 the hand positions are 277.5 and 90, a difference of 187.5, so the smaller angle is 172.5 degrees.',
      'To go the other way, solve 5.5 × minute = 30 × hour ± angle. A right angle after 2:00 gives (60 + 90) ÷ 5.5 = 27.27 minutes, which is about 2:27:16. The hands overlap every 12 ÷ 11 hours, about 65.45 minutes. For units see the angle converter, and for clock formats see the military time converter.',
    ],
    faq: [
      { q: 'What is the angle between the hands at 3:40?', a: 'The hour hand is at 110 degrees and the minute hand at 240, so the difference is 130 degrees (230 the long way round).' },
      { q: 'What is the angle at 9:15?', a: 'The hands are at 277.5 and 90 degrees, a difference of 187.5, so the smaller angle is 172.5 degrees.' },
      { q: 'When are the hands at 90 degrees after 2:00?', a: 'At 27.27 minutes past 2, which is about 2:27:16.' },
      { q: 'How often do the hands overlap?', a: 'Every 12 ÷ 11 hours, about 65.45 minutes, which is 11 times in 12 hours.' },
    ],
  },
  related: ['angle-converter', 'military-time-converter', 'guitar-fret-positions'],
  examples: [
    // 3:40 -> hour 110, minute 240, diff 130, reflex 230
    { values: { mode: 'angle', hour: 3, minute: 40, target: null }, expect: { hourHand: 110, minuteHand: 240, difference: 130, smaller: 130, reflex: 230 }, tolerance: 1e-9 },
    // 9:15 -> hour 277.5, minute 90, diff 187.5, smaller 172.5
    { values: { mode: 'angle', hour: 9, minute: 15, target: null }, expect: { hourHand: 277.5, minuteHand: 90, difference: 187.5, smaller: 172.5 }, tolerance: 1e-9 },
    // 90 degrees after 2:00 -> (60 + 90) / 5.5 = 27.2727 min = 2:27:16 (27.2727 x 60 = 1636.36 s -> 27:16)
    { values: { mode: 'time', hour: 2, minute: null, target: 90 }, expect: { minute1: 150 / 5.5, time1: '2:27:16' }, tolerance: 1e-9 },
  ],
});
