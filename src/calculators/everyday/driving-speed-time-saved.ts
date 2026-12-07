import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'driving-speed-time-saved',
  title: 'Driving Faster: Time Saved vs Fuel Cost',
  category: 'everyday',
  description: 'Compare two cruising speeds on one trip. See the minutes saved, the extra fuel cost and what each minute saved costs, using your own mpg at each speed.',
  keywords: ['is driving faster worth it', 'time saved driving faster', 'fuel cost of driving 75 vs 65', 'speed vs mpg trip cost', 'minutes saved by speeding up'],
  updated: '2026-11-30',
  inputs: [
    { id: 'miles', label: 'Trip distance', type: 'number', suffix: 'mi', default: 100, min: 0, step: 10, info: 'Miles driven at cruising speed.' },
    { id: 'slow', label: 'Slower speed', type: 'number', suffix: 'mph', default: 65, min: 1, step: 1, info: 'Average speed for the slower option.' },
    { id: 'fast', label: 'Faster speed', type: 'number', suffix: 'mph', default: 75, min: 1, step: 1, info: 'Average speed for the faster option. Check posted limits.' },
    { id: 'mpgSlow', label: 'MPG at slower speed', type: 'number', suffix: 'mpg', default: 30, min: 1, step: 0.5, info: 'Your fuel economy at the slower speed.' },
    { id: 'mpgFast', label: 'MPG at faster speed', type: 'number', suffix: 'mpg', default: 26, min: 1, step: 0.5, info: 'Your fuel economy at the faster speed. The default is an example; use your own figure.' },
    { id: 'gas', label: 'Gas price', type: 'number', prefix: '$', default: 3.4, min: 0, step: 0.05, info: 'Price per gallon.' },
  ],
  outputs: [
    { id: 'saved', label: 'Minutes saved', format: 'number', precision: 1, suffix: 'min', primary: true, info: 'Slower trip minutes − faster trip minutes.' },
    { id: 'extraCost', label: 'Extra fuel cost', format: 'currency', info: '(Gallons at fast − gallons at slow) × gas price.' },
    { id: 'perMin', label: 'Cost per minute saved', format: 'currency', precision: 3, info: 'Extra fuel cost ÷ minutes saved.' },
    { id: 'perHour', label: 'Implied value of your time per hour', format: 'currency', info: 'Cost per minute saved × 60. Speeding up only pays if your time is worth more than this.' },
  ],
  compute: (v) => {
    const mi = num(v.miles), s = num(v.slow), f = num(v.fast), ms = num(v.mpgSlow), mf = num(v.mpgFast), g = num(v.gas);
    if ([mi, s, f, ms, mf, g].some((x) => x === null)) return { saved: null };
    if (mi! < 0 || s! <= 0 || f! <= 0 || ms! <= 0 || mf! <= 0 || g! < 0) return { saved: null, error: 'Enter speeds and mpg above 0, and a distance and gas price of 0 or more.' };
    if (f! <= s!) return { saved: null, error: 'The faster speed must be higher than the slower speed.' };
    const tSlow = (mi! / s!) * 60, tFast = (mi! / f!) * 60;
    const saved = tSlow - tFast;
    const galSlow = mi! / ms!, galFast = mi! / mf!;
    const costSlow = galSlow * g!, costFast = galFast * g!;
    const extraCost = costFast - costSlow;
    const perMin = saved > 0 ? extraCost / saved : 0;
    const perHour = perMin * 60;
    return {
      saved,
      extraCost,
      perMin,
      perHour,
      tone: extraCost <= 0 ? 'good' : 'ok',
      badge: saved > 0 ? `${fmt(+saved.toFixed(1))} min saved for $${fmt(+extraCost.toFixed(2))}` : 'No time saved',
      chart: {
        type: 'bar',
        title: 'Trip time in minutes',
        categories: [`${fmt(s!)} mph`, `${fmt(f!)} mph`],
        series: [{ name: 'Minutes', values: [+tSlow.toFixed(2), +tFast.toFixed(2)] }],
        format: { format: 'number' },
      },
      steps: [
        `Time at ${fmt(s!)} mph = ${fmt(mi!)} ÷ ${fmt(s!)} × 60 = ${fmt(+tSlow.toFixed(2))} min`,
        `Time at ${fmt(f!)} mph = ${fmt(mi!)} ÷ ${fmt(f!)} × 60 = ${fmt(+tFast.toFixed(2))} min`,
        `Minutes saved = ${fmt(+tSlow.toFixed(2))} − ${fmt(+tFast.toFixed(2))} = ${fmt(+saved.toFixed(2))}`,
        `Fuel = ${fmt(mi!)} ÷ ${fmt(ms!)} = ${fmt(+galSlow.toFixed(3))} gal ($${fmt(+costSlow.toFixed(2))}) vs ${fmt(mi!)} ÷ ${fmt(mf!)} = ${fmt(+galFast.toFixed(3))} gal ($${fmt(+costFast.toFixed(2))})`,
        `Extra cost = $${fmt(+extraCost.toFixed(2))}; per minute saved = $${fmt(+perMin.toFixed(3))}; per hour = $${fmt(+perHour.toFixed(2))}`,
      ],
      note: 'Time saved is simple distance over speed and ignores traffic, stops and hills. Speed limits apply and this is not safety or legal advice. Use your own mpg figures, since the defaults are examples only.',
    };
  },
  content: {
    formula: [
      'Minutes = miles ÷ mph × 60',
      'Minutes saved = minutes at slower speed − minutes at faster speed',
      'Gallons = miles ÷ mpg at that speed',
      'Extra fuel cost = (gallons at faster speed − gallons at slower speed) × gas price',
      'Cost per minute saved = extra fuel cost ÷ minutes saved; per hour = × 60',
    ],
    body: [
      'Driving faster saves less time than it feels like, because each extra mph shortens the trip by a smaller amount. Fuel economy usually drops at higher speeds, so the trip also costs more.',
      'Enter the same trip at two speeds with the mpg you actually get at each. The result shows the minutes saved, the extra fuel cost and what each saved minute costs.',
      'The hourly figure is the value of time at which the faster option breaks even on fuel. It covers fuel only and is not safety or legal advice. Always follow posted limits. See also the road trip time and gas cost calculators.',
    ],
    sections: [],
    faq: [
      { q: 'How much time does 75 mph save over 65 mph on 100 miles?', a: '100 miles takes 92.31 minutes at 65 mph and 80.00 minutes at 75 mph, so you save 12.31 minutes.' },
      { q: 'How much more fuel does it use?', a: 'At 30 mpg you use 3.333 gallons ($11.33) and at 26 mpg you use 3.846 gallons ($13.08), an extra $1.74 at $3.40 a gallon.' },
      { q: 'What does each minute saved cost?', a: 'About $0.142 a minute, which is $8.50 an hour of time saved.' },
      { q: 'Are the mpg figures standard?', a: 'No. They are example values. Fuel economy varies by vehicle, so enter your own figures for each speed.' },
    ],
    sources: [],
  },
  related: ['road-trip-time', 'gas-cost', 'stopping-distance', 'boat-hull-speed'],
  examples: [
    // 100/65*60 = 92.3077; 100/75*60 = 80; saved 12.3077; gal 3.3333 vs 3.8462; extra = 0.51282*3.4 = 1.74359; /12.3077 = 0.141667; *60 = 8.5
    { values: { miles: 100, slow: 65, fast: 75, mpgSlow: 30, mpgFast: 26, gas: 3.4 }, expect: { saved: 12.307692, extraCost: 1.743590, perMin: 0.141667, perHour: 8.5 }, tolerance: 1e-4 },
    // 60 mi: 60/60*60 = 60; 60/120*60 = 30; saved 30; same mpg 30: extra 0; per min 0
    { values: { miles: 60, slow: 60, fast: 120, mpgSlow: 30, mpgFast: 30, gas: 3, }, expect: { saved: 30, extraCost: 0, perMin: 0, perHour: 0 }, tolerance: 1e-6 },
  ],
});
