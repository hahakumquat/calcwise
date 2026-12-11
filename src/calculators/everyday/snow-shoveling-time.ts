import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

function hm(min: number): string {
  const t = Math.round(min);
  const h = Math.floor(t / 60);
  const m = t % 60;
  return h === 0 ? `${m} min` : `${h} h ${m} min`;
}

export default defineCalculator({
  slug: 'snow-shoveling-time',
  title: 'Snow Shoveling Time Calculator',
  category: 'everyday',
  description: 'How long will it take to shovel your driveway? Enter its size, snow depth, shovel load and pace to get the volume, number of loads and total time with breaks.',
  keywords: ['snow shoveling time calculator', 'how long to shovel a driveway', 'driveway snow volume', 'shovel loads per driveway', 'snow clearing time estimate'],
  updated: '2026-12-11',
  inputs: [
    { id: 'length', label: 'Area length', type: 'number', suffix: 'ft', default: 40, min: 0, step: 1, info: 'Length of the driveway or path in feet.' },
    { id: 'width', label: 'Area width', type: 'number', suffix: 'ft', default: 12, min: 0, step: 1, info: 'Width of the driveway or path in feet.' },
    { id: 'depth', label: 'Snow depth', type: 'number', suffix: 'in', default: 6, min: 0, step: 0.5, info: 'Depth of snow in inches.' },
    { id: 'load', label: 'Shovel load', type: 'number', suffix: 'ft³', default: 0.3, min: 0.01, step: 0.05, info: 'Snow carried per scoop, in cubic feet. Your own estimate: it depends on your shovel and how wet the snow is.' },
    { id: 'rate', label: 'Loads per minute', type: 'number', default: 6, min: 0.1, step: 0.5, info: 'How many scoops you move per minute. Your own pace: time yourself for a minute.' },
    { id: 'breaks', label: 'Break time per hour', type: 'number', suffix: 'min', default: 10, min: 0, max: 59, step: 1, info: 'Minutes of rest in every hour of working time, from 0 to 59.' },
  ],
  outputs: [
    { id: 'total', label: 'Total time with breaks', format: 'number', precision: 1, suffix: 'min', primary: true, info: 'Shoveling minutes × 60 ÷ (60 − break minutes per hour).' },
    { id: 'hm', label: 'In hours and minutes', format: 'text', info: 'The total time rounded to the nearest minute.' },
    { id: 'volume', label: 'Snow volume', format: 'number', precision: 1, suffix: 'ft³', info: 'Length × width × depth in feet.' },
    { id: 'loads', label: 'Shovel loads', format: 'number', precision: 0, info: 'Volume ÷ load size.' },
    { id: 'shovel', label: 'Shoveling time only', format: 'number', precision: 1, suffix: 'min', info: 'Loads ÷ loads per minute, with no breaks.' },
  ],
  compute: (v) => {
    const l = num(v.length), w = num(v.width), d = num(v.depth), load = num(v.load), rate = num(v.rate), br = num(v.breaks);
    if ([l, w, d, load, rate, br].some((x) => x === null)) return { total: null };
    if (l! <= 0 || w! <= 0 || d! <= 0 || load! <= 0 || rate! <= 0) return { total: null, error: 'Enter a length, width, depth, shovel load and pace above 0.' };
    if (br! < 0 || br! >= 60) return { total: null, error: 'Break time per hour must be from 0 to 59 minutes.' };
    const volume = (l! * w! * d!) / 12;
    const loads = volume / load!;
    const shovel = loads / rate!;
    const total = (shovel * 60) / (60 - br!);
    return {
      total,
      hm: hm(total),
      volume,
      loads,
      shovel,
      tone: total <= 30 ? 'good' : total <= 90 ? 'ok' : 'warn',
      badge: hm(total),
      note: `About ${fmt(Math.round(loads))} shovel loads of snow. Every number here comes from your inputs, so adjust the load size and pace to match how you work.`,
      chart: {
        type: 'bar',
        title: 'Time (minutes)',
        categories: ['Shoveling only', 'With breaks'],
        series: [{ name: 'Minutes', values: [+shovel.toFixed(1), +total.toFixed(1)] }],
        format: { format: 'number' },
      },
      steps: [
        `Volume = ${fmt(l!)} × ${fmt(w!)} ft × ${fmt(d!)} in ÷ 12 = ${fmt(+volume.toFixed(2))} ft³`,
        `Loads = ${fmt(+volume.toFixed(2))} ÷ ${fmt(load!)} = ${fmt(+loads.toFixed(1))}`,
        `Shoveling = ${fmt(+loads.toFixed(1))} ÷ ${fmt(rate!)} per min = ${fmt(+shovel.toFixed(2))} min`,
        `With ${fmt(br!)} min of breaks per hour = ${fmt(+shovel.toFixed(2))} × 60 ÷ ${fmt(60 - br!)} = ${fmt(+total.toFixed(2))} min`,
      ],
    };
  },
  content: {
    formula: [
      'Volume (ft³) = length × width × depth in inches ÷ 12',
      'Loads = volume ÷ shovel load size',
      'Shoveling minutes = loads ÷ loads per minute',
      'Total minutes = shoveling minutes × 60 ÷ (60 − break minutes per hour)',
    ],
    body: [
      'Shoveling time is volume divided by how much snow you move per minute. The calculator turns the size of the area and the depth of snow into cubic feet, divides by the size of one scoop to count loads, then divides by your pace.',
      'Breaks are added as a share of each hour. If you rest 10 minutes in every hour, you only work 50 of every 60 minutes, so the total is the shoveling time times 60 ÷ 50.',
      'Shovel load and pace are your own inputs, not standards, and the calculator makes no claim about how hard or safe the work is for you. Heavy wet snow, drifts and ice will change the real numbers. Everything runs in your browser and nothing is stored.',
    ],
    sections: [],
    faq: [
      { q: 'How long to shovel a 40 by 12 foot driveway with 6 inches of snow?', a: 'The snow is 240 cubic feet. At 0.3 cubic feet a load that is 800 loads, and at 6 loads a minute that is 133.3 minutes of shoveling.' },
      { q: 'How do breaks change the time?', a: 'With 10 minutes of break in every hour, the 133.3 minutes of shoveling becomes 160 minutes in total, which is 2 hours 40 minutes.' },
      { q: 'How many shovel loads is that?', a: 'The default driveway takes 800 loads at 0.3 cubic feet each.' },
      { q: 'What load size and pace should I use?', a: 'There is no standard. Measure a typical scoop and time yourself for a minute, then enter your own figures.' },
    ],
    sources: [],
  },
  related: ['snow-shoveling-calories', 'snow-removal-payback', 'snow-blower-time-fuel', 'snowman-snow-volume', 'snow-water-equivalent'],
  examples: [
    // 40*12*6/12 = 240 ft3; /0.3 = 800 loads; /6 = 133.3333 min; *60/50 = 160 min (2 h 40 min)
    { values: { length: 40, width: 12, depth: 6, load: 0.3, rate: 6, breaks: 10 }, expect: { total: 160, hm: '2 h 40 min', volume: 240, loads: 800, shovel: 133.333333 }, tolerance: 1e-5 },
    // 20*10*3/12 = 50 ft3; /0.5 = 100 loads; /5 = 20 min; no breaks = 20 min
    { values: { length: 20, width: 10, depth: 3, load: 0.5, rate: 5, breaks: 0 }, expect: { total: 20, hm: '20 min', volume: 50, loads: 100, shovel: 20 }, tolerance: 1e-5 },
  ],
});
