import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { hmsToSeconds } from '../../lib/helpers/health';

const fmt = (x: number, d = 2) => Number(x.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });
/** m:ss, or m:ss.s when not a whole second; h:mm:ss over an hour. */
function clock(s: number): string {
  const r = Math.round(s * 10) / 10;
  const whole = Math.floor(r);
  const frac = Math.round((r - whole) * 10);
  const h = Math.floor(whole / 3600), m = Math.floor((whole % 3600) / 60), sec = whole % 60;
  const ss = String(sec).padStart(2, '0') + (frac ? `.${frac}` : '');
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
}
const MILE = 1609.344;
const STANDARD: [string, number][] = [
  ['400 m', 400], ['800 m', 800], ['1500 m', 1500], ['1 mile', MILE], ['3000 m', 3000], ['5000 m', 5000], ['10,000 m', 10000],
];

export default defineCalculator({
  slug: 'track-laps',
  title: 'Running Track Laps and Lap Time Calculator',
  category: 'sports',
  description: 'Convert a distance into laps of a running track, with full laps plus leftover metres, and get your lap time and time per 100 m from a goal time.',
  keywords: ['track laps calculator', 'how many laps is a mile', 'laps to distance', 'lap time calculator', 'how many laps is 5k', '400m track laps'],
  updated: '2026-11-29',
  inputs: [
    { id: 'distance', label: 'Distance', type: 'number', unit: 'length', units: ['m', 'km', 'mi'], defaultUnit: 'm', default: 5000, min: 0, info: 'The distance you want to run. Switch the unit to kilometres or miles if you prefer.' },
    { id: 'track', label: 'Track length (one lap)', type: 'number', unit: 'length', units: ['m', 'yd', 'km', 'mi'], defaultUnit: 'm', default: 400, min: 0, help: 'A standard outdoor track is 400 m for one lap in the inside lane.', info: 'The length of one lap. Many outdoor tracks are 400 m in the inside lane, and many indoor tracks are 200 m. Outer lanes are longer.' },
    { id: 'hours', label: 'Goal time — hours', type: 'number', suffix: 'h', min: 0, step: 1, optional: true, help: 'Leave all three goal fields blank to skip lap times.', info: 'Whole hours of the finish time you want. Leave blank for runs under an hour.' },
    { id: 'minutes', label: 'Goal time — minutes', type: 'number', suffix: 'min', default: 25, min: 0, step: 1, optional: true, info: 'Minutes of the finish time you want, such as 25 for a 25:00 5K.' },
    { id: 'seconds', label: 'Goal time — seconds', type: 'number', suffix: 's', default: 0, min: 0, step: 1, optional: true, info: 'Seconds of the finish time you want.' },
  ],
  outputs: [
    { id: 'laps', label: 'Laps', format: 'number', precision: 3, primary: true, info: 'Distance divided by the track length, including the part of a lap.' },
    { id: 'fullLaps', label: 'Full laps', format: 'integer', info: 'Whole laps only, with the leftover distance shown separately.' },
    { id: 'leftover', label: 'Plus leftover', format: 'number', precision: 2, suffix: 'm', info: 'The distance beyond the full laps, in metres.' },
    { id: 'lapTime', label: 'Lap time for your goal', format: 'text', info: 'Goal time divided by the number of laps: the average time for each lap. Shown when you enter a goal time.' },
    { id: 'per100', label: 'Time per 100 m', format: 'text', info: 'Goal time divided by distance in hundreds of metres. Shown when you enter a goal time.' },
  ],
  compute: (v) => {
    const d = num(v.distance), track = num(v.track);
    if (d === null || track === null) return { laps: null };
    if (d <= 0) return { laps: null, error: 'Enter a distance above 0.' };
    if (track <= 0) return { laps: null, error: 'Enter a track length above 0.' };
    const laps = d / track;
    const full = Math.floor(laps + 1e-9);
    const leftover = Math.max(0, d - full * track);
    const t = hmsToSeconds(v.hours, v.minutes, v.seconds);
    const out: Record<string, unknown> = { laps, fullLaps: full, leftover, lapTime: null, per100: null };
    const steps = [
      `Laps = ${fmt(d, 3)} m / ${fmt(track, 3)} m = ${fmt(laps, 3)}.`,
      `That is ${full} full ${full === 1 ? 'lap' : 'laps'} plus ${fmt(leftover, 2)} m.`,
    ];
    let badge = `${fmt(laps, 2)} laps`;
    if (t !== null && t > 0) {
      const lap = t / laps;
      const p100 = t / (d / 100);
      out.lapTime = `${clock(lap)} per lap`;
      out.per100 = `${clock(p100)} per 100 m`;
      steps.push(`Lap time = ${clock(t)} / ${fmt(laps, 3)} laps = ${clock(lap)}.`, `Time per 100 m = ${clock(t)} / ${fmt(d / 100, 2)} = ${clock(p100)}.`);
      badge = `${clock(lap)} per lap`;
    }
    return {
      ...out,
      tone: 'ok',
      badge,
      chart: {
        type: 'bar' as const,
        title: `Laps of a ${fmt(track, 0)} m track for common distances`,
        categories: STANDARD.map(([n]) => n),
        series: [{ name: 'Laps', values: STANDARD.map(([, m]) => m / track) }],
        format: { format: 'number' as const },
      },
      steps,
      note: 'Distances are measured along the inside lane. Running in an outer lane covers extra distance on every lap, so lanes are staggered at the start in races.',
    };
  },
  content: {
    formula: [
      'Laps = distance / track length',
      'Lap time = goal time / laps',
      'Time per 100 m = goal time / (distance / 100)',
    ],
    body: [
      'A standard outdoor running track is 400 metres around in the inside lane, so 4 laps make 1,600 m and 12.5 laps make 5,000 m. Enter any distance and the calculator gives the laps, split into full laps plus the leftover metres.',
      'Add a goal time and it also works out the average lap time and the time per 100 m, which is handy for planning a track workout or pacing a 5K on the oval.',
      'Track length is editable. Use 200 for a typical indoor track, or enter your own. Remember the numbers assume the inside lane: staying in an outer lane adds distance on each lap.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          '5,000 m on a 400 m track is 5,000 / 400 = 12.5 laps. A goal of 25:00 (1,500 s) gives 1,500 / 12.5 = 120 s, or 2:00 per lap, which is 30 s per 100 m.',
          'One mile is 1,609.344 m, which is 4.023 laps: 4 full laps plus 9.34 m.',
        ],
      },
    ],
    faq: [
      { q: 'How many laps is a mile on a 400 m track?', a: '1,609.344 / 400 = 4.023 laps, which is 4 laps plus 9.34 m. Four laps is 1,600 m, a little short of a mile.' },
      { q: 'How many laps is a 5K?', a: '5,000 / 400 = 12.5 laps on a 400 m track.' },
      { q: 'What lap time do I need for a 25 minute 5K?', a: '1,500 s / 12.5 laps = 120 s, so 2:00 per lap, or 30 s per 100 m.' },
      { q: 'Why might my real distance differ?', a: 'The 400 m figure is for the inside lane. Outer lanes are longer, so running in them covers more ground per lap.' },
    ],
    sources: [],
  },
  related: ['pace', 'pace-splits', 'race-time-predictor', 'swim-pace-per-100'],
  examples: [
    // 5000 / 400 = 12.5 laps; 12 full + 200 m; 1500 s / 12.5 = 120 s = 2:00; 1500 / 50 = 30 s per 100 m.
    { values: { distance: 5000, track: 400, hours: null, minutes: 25, seconds: 0 }, expect: { laps: 12.5, fullLaps: 12, leftover: 200, lapTime: '2:00 per lap', per100: '0:30 per 100 m' } },
    // 1609.344 / 400 = 4.02336 laps; 4 full + 9.344 m; no goal time.
    { values: { distance: 1609.344, track: 400, hours: null, minutes: null, seconds: null }, expect: { laps: 4.02336, fullLaps: 4, leftover: 9.344 } },
    { values: { distance: 5000, track: 0, hours: null, minutes: null, seconds: null }, expect: { error: 'Enter a track length above 0.' } },
  ],
});
