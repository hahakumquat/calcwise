import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { formatHM } from '../../lib/helpers/everyday';

// Naismith's rule (1892): 5 km/h on the flat plus 1 hour per 600 m climbed.
// Imperial equivalent: 3 mph plus 1 hour per 2,000 ft climbed.
const RULES = {
  metric: { speed: 5, perHour: 600, dist: 'km', climb: 'm', rate: 'km/h' },
  imperial: { speed: 3, perHour: 2000, dist: 'mi', climb: 'ft', rate: 'mph' },
} as const;

const fmt = (n: number) => String(Math.round(n * 100) / 100);

export default defineCalculator({
  slug: 'hiking-time-naismith',
  title: 'Hiking Time Calculator (Naismith’s Rule)',
  category: 'everyday',
  description: 'Estimate how long a hike takes with Naismith’s rule: 5 km/h on the flat plus an hour per 600 m climbed, or 3 mph plus an hour per 2,000 ft. Adjust the pace.',
  keywords: ['naismith rule calculator', 'hiking time calculator', 'how long will this hike take', 'naismith’s rule', 'hike duration estimate', 'hiking time with elevation gain'],
  updated: '2026-12-11',
  inputs: [
    { id: 'unit', label: 'Units', type: 'select', default: 'metric', segmented: true, info: 'Metric uses km and metres. Imperial uses miles and feet.', options: [{ value: 'metric', label: 'km / m' }, { value: 'imperial', label: 'mi / ft' }] },
    { id: 'distance', label: 'Distance', type: 'number', default: 12, min: 0, step: 0.5, info: 'Total distance of the route, in km or miles to match the units above.' },
    { id: 'ascent', label: 'Total ascent', type: 'number', default: 600, min: 0, step: 10, info: 'All the height you climb over the route, in metres or feet. Count every uphill, not just the net gain.' },
    { id: 'pace', label: 'Pace factor', type: 'number', suffix: '%', default: 100, min: 50, max: 250, step: 5, info: '100 is Naismith’s pace. 120 means 20 percent slower, for example with a heavy pack or snow. 80 means 20 percent faster.' },
  ],
  outputs: [
    { id: 'time', label: 'Moving time', format: 'text', primary: true, info: 'Walking time only, with no rest stops, at your pace factor.' },
    { id: 'flat', label: 'Flat-walking time', format: 'text', info: 'Time for the distance alone at the flat speed, scaled by your pace factor.' },
    { id: 'climb', label: 'Climbing time', format: 'text', info: 'Extra time for the total ascent, scaled by your pace factor.' },
    { id: 'speed', label: 'Average speed', format: 'number', precision: 2, info: 'Distance divided by moving time, in km/h or mph.' },
    { id: 'hours', label: 'Moving time in hours', format: 'number', precision: 2, suffix: 'h', info: 'The same moving time as a decimal number of hours.' },
  ],
  compute: (v) => {
    const d = num(v.distance);
    const a = num(v.ascent);
    const p = num(v.pace);
    if (d === null || a === null || p === null) return { time: null };
    if (d < 0 || a < 0) return { time: null, error: 'Distance and ascent cannot be negative.' };
    if (p < 50 || p > 250) return { time: null, error: 'Pace factor must be between 50 and 250 percent.' };
    if (d === 0) return { time: null, error: 'Distance must be greater than zero.' };
    const r = v.unit === 'imperial' ? RULES.imperial : RULES.metric;
    const k = p / 100;
    const flatH = (d / r.speed) * k;
    const climbH = (a / r.perHour) * k;
    const hours = flatH + climbH;
    const speed = d / hours;
    return {
      time: formatHM(hours * 60),
      flat: formatHM(flatH * 60),
      climb: formatHM(climbH * 60),
      speed,
      hours,
      tone: 'good',
      badge: 'No rest stops included',
      note: 'This is moving time only. Add time for breaks, photos and lunch, and allow extra in snow, mud or bad weather.',
      steps: [
        `Flat: ${fmt(d)} ${r.dist} ÷ ${r.speed} ${r.rate} = ${fmt(d / r.speed)} h`,
        `Climb: ${fmt(a)} ${r.climb} ÷ ${r.perHour} ${r.climb} per hour = ${fmt(a / r.perHour)} h`,
        `Pace factor ${fmt(p)}%: (${fmt(d / r.speed)} + ${fmt(a / r.perHour)}) × ${fmt(k)} = ${fmt(hours)} h`,
        `Average speed = ${fmt(d)} ÷ ${fmt(hours)} = ${fmt(speed)} ${r.rate}`,
      ],
      chart: {
        type: 'bar',
        title: 'Where the time goes (hours)',
        categories: ['Flat walking', 'Climbing', 'Total'],
        series: [{ name: 'Hours', values: [flatH, climbH, hours] }],
        format: { format: 'number', precision: 2 },
      },
    };
  },
  content: {
    formula: [
      'Metric: hours = km ÷ 5 + metres climbed ÷ 600',
      'Imperial: hours = miles ÷ 3 + feet climbed ÷ 2,000',
      'Final time = hours × pace factor ÷ 100',
    ],
    body: [
      'Naismith’s rule is a classic way to estimate walking time in hills. It was proposed by the Scottish mountaineer William W. Naismith in 1892: allow one hour for every 5 km (3 miles) on the flat, and add one hour for every 600 m (about 2,000 ft) of ascent.',
      'Enter the distance and the total height you will climb, and the calculator adds the two parts together. The pace factor lets you scale the whole estimate: use 120 if you expect to be 20 percent slower than the rule, for instance with a heavy pack, snow or a tired group, and a value under 100 if you are faster.',
      'The result is moving time only. It has no rest stops, so add breaks separately. This calculator does not adjust for descent or for very steep terrain.',
    ],
    sections: [
      {
        heading: 'Worked examples',
        paragraphs: [
          'A 12 km route with 600 m of ascent: 12 ÷ 5 = 2.4 h on the flat, plus 600 ÷ 600 = 1.0 h of climbing, so 3.4 h or 3 h 24 min. The average speed is 12 ÷ 3.4 = 3.53 km/h.',
          'An 8 mile route with 2,000 ft of ascent: 8 ÷ 3 = 2.67 h plus 1.0 h gives 3.67 h, which is 3 h 40 min, an average of 2.18 mph.',
        ],
      },
    ],
    faq: [
      { q: 'What is Naismith’s rule?', a: 'A rule of thumb for hill walking time: one hour per 5 km on the flat plus one hour per 600 m climbed (3 mph plus an hour per 2,000 ft in imperial units). For 12 km and 600 m it gives 3 h 24 min.' },
      { q: 'Does it count descent?', a: 'No. This calculator uses the basic rule with ascent only. It does not include any correction for steep descents.' },
      { q: 'What if I am carrying a heavy pack or there is snow?', a: 'Raise the pace factor. A value of 120 adds 20 percent to the whole estimate, so the 3 h 24 min example becomes about 4 h 05 min.' },
      { q: 'Does the time include breaks?', a: 'No. It is moving time only. Add your own allowance for rests, food and photos.' },
      { q: 'How do I find the total ascent?', a: 'Use your route map, a GPS track or a trail website that lists elevation gain. Count every climb along the way, including ones you give back later.' },
    ],
    sources: [],
  },
  related: ['hiking-pack-weight', 'camping-water-needed', 'treadmill-incline-gain', 'rucking-calories'],
  examples: [
    // 12/5 = 2.4 h, 600/600 = 1 h, total 3.4 h = 204 min; 12/3.4 = 3.5294.
    { values: { unit: 'metric', distance: 12, ascent: 600, pace: 100 }, expect: { time: '3 h 24 min', flat: '2 h 24 min', climb: '1 h 0 min', speed: 3.5294, hours: 3.4 }, tolerance: 0.001 },
    // 8/3 = 2.6667 h, 2000/2000 = 1 h, total 3.6667 h = 220 min; 8/3.6667 = 2.1818.
    { values: { unit: 'imperial', distance: 8, ascent: 2000, pace: 100 }, expect: { time: '3 h 40 min', speed: 2.1818 }, tolerance: 0.001 },
    // 5 km flat: 1 h.
    { values: { unit: 'metric', distance: 5, ascent: 0, pace: 100 }, expect: { time: '1 h 0 min', hours: 1 }, tolerance: 1e-9 },
    // 12 km, 600 m, 120%: 3.4 x 1.2 = 4.08 h = 244.8 min -> 4 h 45 min.
    { values: { unit: 'metric', distance: 12, ascent: 600, pace: 120 }, expect: { time: '4 h 5 min', hours: 4.08 }, tolerance: 1e-9 },
  ],
});
