import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 1) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });
const FT_PER_M = 1 / 0.3048;
const KN_TO_MPH = 1.150779448;
const KN_TO_KMH = 1.852;

export default defineCalculator({
  slug: 'boat-hull-speed',
  title: 'Boat Hull Speed Calculator (Displacement Hulls)',
  category: 'everyday',
  description: 'Estimate the hull speed of a sailboat or displacement boat from its waterline length, in knots, mph and km/h, and see how close your cruising speed is to it.',
  metaDescription: 'Calculate displacement hull speed from waterline length: 1.34 times the square root of LWL in feet, shown in knots, mph and km/h. Free sailboat calculator.',
  keywords: ['hull speed calculator', 'sailboat hull speed', 'waterline length speed', 'displacement hull speed formula', 'speed length ratio', 'boat speed knots'],
  updated: '2026-12-02',
  popular: false,
  inputs: [
    { id: 'unit', label: 'Length unit', type: 'select', default: 'ft', options: [{ value: 'ft', label: 'Feet' }, { value: 'm', label: 'Metres' }], info: 'The unit you use for waterline length.' },
    { id: 'lwl', label: 'Waterline length (LWL)', type: 'number', default: 25, min: 1, step: 0.5, info: 'Length of the hull where it meets the water when loaded, not the overall length. It is usually 80 to 90 percent of length overall on a sailboat.' },
    { id: 'speed', label: 'Your cruising speed (optional)', type: 'number', suffix: 'kn', default: 5, optional: true, min: 0, step: 0.1, info: 'Your typical speed through the water in knots. Leave blank to skip the comparison.' },
  ],
  outputs: [
    { id: 'knots', label: 'Hull speed', format: 'number', precision: 2, suffix: 'kn', primary: true, info: 'Approximate top practical speed of a displacement hull: 1.34 × √LWL in feet, in knots.' },
    { id: 'mph', label: 'Hull speed in mph', format: 'number', precision: 2, suffix: 'mph', info: 'Knots × 1.15078.' },
    { id: 'kmh', label: 'Hull speed in km/h', format: 'number', precision: 2, suffix: 'km/h', info: 'Knots × 1.852.' },
    { id: 'pct', label: 'Your speed vs hull speed', format: 'percent', precision: 0, info: 'Your cruising speed as a share of hull speed. Above 100 percent needs planing or a very easily driven hull.' },
  ],
  compute: (v) => {
    const l = num(v.lwl);
    const sp = num(v.speed);
    if (l === null) return { knots: null };
    if (l <= 0) return { knots: null, error: 'Enter a waterline length above 0.' };
    if (sp !== null && sp < 0) return { knots: null, error: 'Speed cannot be negative.' };
    const unit = v.unit === 'm' ? 'm' : 'ft';
    const lft = unit === 'm' ? l * FT_PER_M : l;
    const kn = 1.34 * Math.sqrt(lft);
    const lengths = [15, 20, 25, 30, 35, 40, 50];
    const pct = sp !== null ? sp / kn : undefined;
    return {
      knots: kn,
      mph: kn * KN_TO_MPH,
      kmh: kn * KN_TO_KMH,
      ...(pct !== undefined ? { pct } : {}),
      tone: 'ok',
      badge: `${fmt(kn, 1)} knots`,
      note: pct !== undefined
        ? `A ${fmt(lft, 1)} ft waterline gives about ${fmt(kn, 2)} knots. At ${fmt(sp as number, 1)} knots you are at ${fmt(pct * 100, 0)} percent of hull speed.`
        : `A ${fmt(lft, 1)} ft waterline gives about ${fmt(kn, 2)} knots, or ${fmt(kn * KN_TO_MPH, 1)} mph.`,
      chart: {
        type: 'bar' as const,
        title: 'Hull speed by waterline length',
        categories: lengths.map((x) => `${x} ft`),
        series: [{ name: 'Hull speed', values: lengths.map((x) => 1.34 * Math.sqrt(x)) }],
        format: { suffix: 'kn', format: 'number' as const },
      },
      steps: [
        unit === 'm' ? `LWL = ${fmt(l, 2)} m ÷ 0.3048 = ${fmt(lft, 2)} ft` : `LWL = ${fmt(lft, 2)} ft`,
        `Hull speed = 1.34 × √${fmt(lft, 2)} = 1.34 × ${fmt(Math.sqrt(lft), 3)} = ${fmt(kn, 2)} knots`,
        `Knots × 1.15078 = ${fmt(kn * KN_TO_MPH, 2)} mph; knots × 1.852 = ${fmt(kn * KN_TO_KMH, 2)} km/h`,
      ],
    };
  },
  content: {
    formula: ['Hull speed (knots) = 1.34 × √LWL (feet)', 'Speed-length ratio = speed (knots) ÷ √LWL (feet), so hull speed is a ratio of about 1.34'],
    body: [
      'A displacement hull pushes water aside rather than riding over it, and it makes a wave that travels at a speed set by its length. When the boat reaches the speed whose wave length equals the waterline length, the bow and stern waves lock together and drag climbs steeply. The rule of thumb for that speed is 1.34 times the square root of the waterline length in feet, giving knots.',
      'Example: a 25 ft waterline gives 1.34 × √25 = 1.34 × 5 = 6.7 knots, which is 7.71 mph or 12.41 km/h. A boat with an 8 m waterline is 26.25 ft, so √26.25 = 5.123 and hull speed is 6.87 knots. At 5 knots, the 25 ft boat is at 75 percent of hull speed.',
      'Hull speed is a guide, not a wall. Light, narrow boats and multihulls can exceed it by a wide margin, and heavy boats may struggle to reach it. Use waterline length, not overall length. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'How do I calculate hull speed?', a: 'Take the square root of the waterline length in feet and multiply by 1.34. A 25 ft waterline gives 1.34 × 5 = 6.7 knots.' },
      { q: 'Is hull speed a hard limit?', a: 'No. It is where drag rises sharply for a displacement hull. Light, narrow or planing boats go faster, and heavy boats may not reach it under sail.' },
      { q: 'Should I use overall length or waterline length?', a: 'Use waterline length, measured where the hull meets the water. It is shorter than overall length on most boats, so using overall length overstates hull speed.' },
      { q: 'How do I convert knots to mph and km/h?', a: 'One knot is 1.15078 mph and 1.852 km/h, so 6.7 knots is about 7.71 mph or 12.41 km/h.' },
      { q: 'Why do some sources use 1.34 and others 1.4?', a: 'The constant comes from wave theory (about 1.34 in knots with feet) and some designers round it up. This calculator uses 1.34, the common figure.' },
    ],
    sources: [
      { label: 'Wikipedia: Hull speed', url: 'https://en.wikipedia.org/wiki/Hull_speed' },
      { label: 'Wikipedia: Knot (unit)', url: 'https://en.wikipedia.org/wiki/Knot_(unit)' },
    ],
  },
  related: ['speed-converter', 'fuel-tank-runtime', 'beaufort-scale'],
  examples: [
    // 1.34*sqrt(25) = 6.7 kn; *1.150779448 = 7.710222; *1.852 = 12.4084; 5/6.7 = 0.746269
    { values: { unit: 'ft', lwl: 25, speed: 5 }, expect: { knots: 6.7, mph: 7.7102223, kmh: 12.4084, pct: 0.7462687 }, tolerance: 1e-5 },
    // 8 m / 0.3048 = 26.246719 ft; sqrt = 5.123253; *1.34 = 6.865028 kn; *1.852 = 12.71398 km/h
    { values: { unit: 'm', lwl: 8, speed: 6 }, expect: { knots: 6.865028, kmh: 12.71398 }, tolerance: 1e-5 },
  ],
});
