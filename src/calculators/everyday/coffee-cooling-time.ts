import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

const toC = (x: number, si: boolean) => (si ? x : ((x - 32) * 5) / 9);
const fromC = (x: number, si: boolean) => (si ? x : (x * 9) / 5 + 32);

export default defineCalculator({
  slug: 'coffee-cooling-time',
  title: 'Coffee Cooling Time Calculator',
  category: 'everyday',
  description: 'Estimate how many minutes your coffee or tea takes to cool to a drinkable temperature using Newton\'s law of cooling, in °C or °F, with a cooling curve.',
  keywords: ['coffee cooling time', 'how long for coffee to cool', 'newton\'s law of cooling calculator', 'tea cooling time', 'drinkable coffee temperature', 'hot drink cooling calculator'],
  updated: '2026-11-29',
  inputs: [
    {
      id: 'unit', label: 'Units', type: 'select', default: 'si', segmented: true,
      options: [{ value: 'si', label: '°C' }, { value: 'us', label: '°F' }],
      info: 'Pick Celsius or Fahrenheit for every temperature on this page.',
    },
    { id: 't0', label: 'Starting drink temperature', type: 'number', default: 90, step: 1, info: 'Temperature of the drink when poured. Fresh coffee is often 85 to 95 °C (185 to 203 °F).' },
    { id: 'ta', label: 'Room temperature', type: 'number', default: 20, step: 1, info: 'Air temperature around the mug. The drink cools toward this value.' },
    { id: 'target', label: 'Target temperature', type: 'number', default: 60, step: 1, info: 'The temperature you want to drink it at. Must be above room temperature and below the starting temperature.' },
    { id: 'k', label: 'Cooling constant k (per minute)', type: 'number', default: 0.03, min: 0.001, max: 1, step: 0.005, info: 'An assumption, not a fixed value. It depends on the mug, lid and stirring, so time your own drink to find it. Open mugs are often near 0.03 to 0.05.' },
    { id: 'elapsed', label: 'Minutes elapsed (optional)', type: 'number', optional: true, min: 0, step: 1, placeholder: 'Optional', info: 'Optional. Enter minutes since pouring to see the temperature now.' },
  ],
  outputs: [
    { id: 'minutes', label: 'Time to reach target (min)', format: 'number', precision: 1, primary: true, info: 'time = ln((T0 − Ta) ÷ (T − Ta)) ÷ k, where T0 is the start, Ta is the room and T is the target.' },
    { id: 'now', label: 'Temperature after the minutes elapsed', format: 'number', precision: 1, suffix: '°', info: 'T(t) = Ta + (T0 − Ta) × e^(−k t), in your chosen units.' },
  ],
  compute: (v) => {
    const si = v.unit !== 'us';
    const t0 = num(v.t0), ta = num(v.ta), tg = num(v.target), k = num(v.k);
    const el = num(v.elapsed);
    if (t0 === null || ta === null || tg === null || k === null) return { minutes: null };
    if (k <= 0) return { minutes: null, error: 'Enter a cooling constant above 0.' };
    if (!(tg > ta)) return { minutes: null, error: 'The target must be above room temperature, because a drink never cools below the room.' };
    if (!(tg < t0)) return { minutes: null, error: 'The target must be below the starting temperature.' };
    if (el !== null && el < 0) return { minutes: null, error: 'Minutes elapsed cannot be negative.' };
    const T0 = toC(t0, si), Ta = toC(ta, si), Tg = toC(tg, si);
    const minutes = Math.log((T0 - Ta) / (Tg - Ta)) / k;
    const at = (t: number) => fromC(Ta + (T0 - Ta) * Math.exp(-k * t), si);
    const out: Record<string, unknown> = { minutes };
    const u = si ? '°C' : '°F';
    const steps = [
      `(T0 − Ta) ÷ (T − Ta) = ${fmt(T0 - Ta, 6)} ÷ ${fmt(Tg - Ta, 6)} = ${fmt((T0 - Ta) / (Tg - Ta), 5)} (in °C)`,
      `time = ln(${fmt((T0 - Ta) / (Tg - Ta), 5)}) ÷ ${fmt(k)} = ${fmt(minutes, 5)} min`,
    ];
    if (el !== null) {
      out.now = at(el);
      steps.push(`T(${fmt(el)}) = ${fmt(ta)} + (${fmt(t0)} − ${fmt(ta)}) × e^(−${fmt(k)} × ${fmt(el)}) = ${fmt(at(el), 5)} ${u}`);
    }
    const end = Math.max(Math.ceil(minutes * 1.5), el !== null ? Math.ceil(el) : 0, 5);
    const n = 20;
    const xs = Array.from({ length: n + 1 }, (_, i) => +((end * i) / n).toFixed(2));
    return {
      ...out,
      tone: 'ok',
      badge: `About ${Math.round(minutes)} min to ${fmt(tg)} ${u}`,
      chart: {
        type: 'line',
        title: `Drink temperature over time (${u})`,
        x: xs,
        xLabel: 'Minutes',
        yLabel: u,
        series: [
          { name: 'Drink', values: xs.map(at) },
          { name: 'Room', values: xs.map(() => ta) },
        ],
        markers: [{ x: +minutes.toFixed(2), label: 'Target' }],
      },
      steps,
      note: 'The cooling constant k is an assumption. Real drinks cool faster when stirred or in a wide open mug and slower with a lid, so measure your own k for a better answer.',
    };
  },
  content: {
    formula: ['T(t) = Ta + (T0 − Ta) × e^(−k t)', 'time = ln((T0 − Ta) ÷ (T − Ta)) ÷ k'],
    body: [
      'Newton\'s law of cooling says a hot drink loses heat at a rate proportional to how much hotter it is than the room. It cools quickly at first, then slowly as it nears room temperature. The curve is T(t) = Ta + (T0 − Ta) × e^(−k t), where k is the cooling constant per minute.',
      'For coffee at 90 °C in a 20 °C room with k = 0.03, the time to reach 60 °C is ln(70 ÷ 40) ÷ 0.03 = 0.5596 ÷ 0.03 = 18.65 minutes. After 10 minutes it is at 20 + 70 × e^(−0.3) = 71.86 °C. Cocoa at 80 °C cooling to 55 °C with k = 0.05 takes ln(60 ÷ 35) ÷ 0.05 = 10.78 minutes.',
      'The value of k is the weak point. It depends on your mug, whether it has a lid, the milk you add and how much air moves around it, so treat the result as an estimate. To measure it, take the temperature twice a few minutes apart and solve for k.',
    ],
    faq: [
      { q: 'How long does coffee take to cool to 60 °C?', a: 'From 90 °C in a 20 °C room with k = 0.03 per minute, about 18.65 minutes. A different mug will change k and the answer.' },
      { q: 'What is the cooling constant k?', a: 'It is how quickly your drink loses heat, per minute. It is not a universal value: lids, thick ceramic and still air lower it, while stirring and wide mugs raise it. The default of 0.03 is only an assumption.' },
      { q: 'Why can I not pick a target at or below room temperature?', a: 'A drink only cools toward the room temperature and never reaches it in finite time, so the formula would divide by zero or take the log of a negative number.' },
      { q: 'What temperature is coffee safe to drink?', a: 'This calculator does not judge safety. Many people find about 55 to 65 °C (130 to 150 °F) comfortable, but you should always test a sip first.' },
      { q: 'Does adding milk change the result?', a: 'Milk lowers the starting temperature. Enter the temperature after adding it, or your answer will be too long.' },
    ],
    sources: [],
  },
  related: ['cold-brew-dilution', 'dew-point', 'specific-heat-energy'],
  examples: [
    // ln(70/40) = 0.559616; / 0.03 = 18.6539 min; 20 + 70 e^-0.3 = 20 + 70*0.740818 = 71.8573
    { values: { unit: 'si', t0: 90, ta: 20, target: 60, k: 0.03, elapsed: 10 }, expect: { minutes: 18.6539, now: 71.8573 }, tolerance: 0.00001 },
    // ln(60/35) = 0.538997; / 0.05 = 10.7799 min
    { values: { unit: 'si', t0: 80, ta: 20, target: 55, k: 0.05 }, expect: { minutes: 10.7799 }, tolerance: 0.00001 },
  ],
});
