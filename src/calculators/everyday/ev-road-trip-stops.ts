import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const r1 = (x: number) => Math.round(x * 10) / 10;

export default defineCalculator({
  slug: 'ev-road-trip-stops',
  title: 'EV Road Trip Charging Stops Calculator',
  category: 'everyday',
  description: 'How many charging stops does your EV road trip need? Enter miles, range, cold loss, reserve and charge ceiling to get the stops and added minutes.',
  keywords: ['ev road trip charging stops', 'how many charges for ev trip', 'electric car trip planner', 'ev range winter road trip', 'ev charging stops calculator', 'ev trip added time'],
  updated: '2026-11-28',
  inputs: [
    { id: 'miles', label: 'Trip distance', type: 'number', default: 600, min: 1, step: 10, suffix: 'mi', info: 'Total miles for the trip.' },
    { id: 'range', label: 'Rated range', type: 'number', default: 280, min: 1, step: 5, suffix: 'mi', info: 'The range on a full charge from the maker or your car display.' },
    { id: 'loss', label: 'Cold or highway range loss', type: 'number', default: 20, min: 0, max: 80, step: 1, suffix: '%', info: 'An editable assumption, not a standard. Cold weather, highway speed, wind and hills cut real range.' },
    { id: 'reserve', label: 'Arrival reserve', type: 'number', default: 10, min: 0, max: 90, step: 1, suffix: '%', info: 'Charge you want left when you reach each charger or the end.' },
    { id: 'ceiling', label: 'Charge ceiling at stops', type: 'number', default: 80, min: 1, max: 100, step: 1, suffix: '%', info: 'Fast charging slows a lot near full, so many drivers stop at about 80 percent. Editable.' },
    { id: 'start', label: 'Starting charge', type: 'number', default: 100, min: 1, max: 100, step: 1, suffix: '%', info: 'Battery level when you leave.' },
    { id: 'minutes', label: 'Minutes per stop', type: 'number', default: 35, min: 0, step: 5, suffix: 'min', info: 'An editable assumption for a fast-charge stop including parking and plugging in. Check your car and charger.' },
  ],
  outputs: [
    { id: 'stops', label: 'Charging stops', primary: true, precision: 0, info: 'Whole stops needed after the first leg, rounded up.' },
    { id: 'added', label: 'Added time', precision: 0, suffix: 'min', info: 'Stops times minutes per stop.' },
    { id: 'effective', label: 'Effective full-charge range', precision: 1, suffix: 'mi', info: 'Rated range after the range loss.' },
    { id: 'firstLeg', label: 'First leg', precision: 1, suffix: 'mi', info: 'Effective range times (starting charge minus reserve).' },
    { id: 'laterLeg', label: 'Later legs', precision: 1, suffix: 'mi', info: 'Effective range times (charge ceiling minus reserve).' },
  ],
  compute: (v) => {
    const miles = num(v.miles), rng = num(v.range), loss = num(v.loss), reserve = num(v.reserve), ceiling = num(v.ceiling), start = num(v.start), mins = num(v.minutes);
    if ([miles, rng, loss, reserve, ceiling, start, mins].some((x) => x === null)) return { stops: null };
    if (miles! <= 0 || rng! <= 0) return { stops: null, error: 'Enter a trip distance and a range above zero.' };
    if (loss! < 0 || loss! >= 100 || reserve! < 0 || mins! < 0) return { stops: null, error: 'Range loss must be 0 to under 100 percent, and reserve and minutes cannot be negative.' };
    if (ceiling! <= reserve!) return { stops: null, error: 'The charge ceiling must be higher than the arrival reserve.' };
    if (start! <= reserve!) return { stops: null, error: 'The starting charge must be higher than the arrival reserve.' };

    const effective = rng! * (1 - loss! / 100);
    const firstLeg = effective * ((start! - reserve!) / 100);
    const laterLeg = effective * ((ceiling! - reserve!) / 100);
    const stops = miles! <= firstLeg ? 0 : Math.ceil((miles! - firstLeg) / laterLeg - 1e-9);
    const added = stops * mins!;
    return {
      stops,
      added,
      effective,
      firstLeg,
      laterLeg,
      tone: stops === 0 ? ('good' as const) : stops <= 2 ? ('ok' as const) : ('warn' as const),
      badge: stops === 0 ? 'No stops needed' : `${stops} stop${stops === 1 ? '' : 's'}, about ${added} min`,
      note: `A planning estimate. Hills, speed, temperature and whether chargers are free all change it, and the ${loss}% loss, ${ceiling}% ceiling and ${mins} minutes per stop are assumptions you can edit. Check your route for charger locations.`,
      chart: {
        type: 'bar',
        title: 'Miles covered (mi)',
        categories: ['First leg', 'Later leg (each)', 'Trip'],
        series: [{ name: 'mi', values: [firstLeg, laterLeg, miles!] }],
        format: { format: 'number' },
        highlight: 2,
      },
      steps: [
        `Effective range = ${rng} × (1 − ${loss}%) = ${r1(effective)} mi`,
        `First leg = ${r1(effective)} × (${start}% − ${reserve}%) = ${r1(firstLeg)} mi`,
        `Later leg = ${r1(effective)} × (${ceiling}% − ${reserve}%) = ${r1(laterLeg)} mi`,
        stops === 0 ? `${miles} mi ≤ ${r1(firstLeg)} mi, so no stops` : `Stops = ⌈(${miles} − ${r1(firstLeg)}) ÷ ${r1(laterLeg)}⌉ = ⌈${r1((miles! - firstLeg) / laterLeg * 100) / 100}⌉ = ${stops}`,
        `Added time = ${stops} × ${mins} min = ${added} min`,
      ],
    };
  },
  content: {
    formula: [
      'Effective range = rated range × (1 − range loss)',
      'First leg = effective range × (starting charge − reserve)',
      'Later leg = effective range × (charge ceiling − reserve)',
      'Stops = max(0, ⌈(trip miles − first leg) ÷ later leg⌉)',
    ],
    body: [
      'Start with a full battery, drive until you hit your reserve, charge to a ceiling, and repeat. This calculator counts the stops that pattern needs for a trip of a given length and how many minutes they add.',
      'Real range is lower than the rated figure in cold weather and at highway speed, so the range loss is a field you set. The 20 percent loss, the 80 percent ceiling and the 35 minutes per stop are our editable assumptions, not published figures. Fast charging slows near full, which is why a lower ceiling often saves time.',
      'It assumes chargers are where you need them. Hills, headwinds, charger queues and detours change the answer, so use it to plan and then check your route. Use the EV winter range and EV charging time calculators for more detail.',
    ],
    faq: [
      { q: 'How many stops do the defaults give?', a: 'Effective range is 280 × 0.80 = 224 mi. The first leg is 224 × 0.90 = 201.6 mi and each later leg 224 × 0.70 = 156.8 mi. (600 − 201.6) ÷ 156.8 = 2.54, so 3 stops.' },
      { q: 'How much time do the stops add?', a: '3 stops × 35 minutes = 105 minutes on the defaults. The 35 minutes is an editable assumption.' },
      { q: 'When are no stops needed?', a: 'When the trip is no longer than the first leg. With the defaults that is 201.6 mi or less.' },
      { q: 'Why must the ceiling be above the reserve?', a: 'If you only charge up to your reserve, each stop adds no usable miles, so no plan can finish the trip.' },
      { q: 'Is this exact?', a: 'No. It is a planning estimate. Hills, speed, weather and charger availability all change real stops.' },
    ],
    sources: [],
  },
  related: ['ev-winter-range', 'ev-charging-time', 'road-trip-time'],
  examples: [
    // 280 x 0.8 = 224; first 224 x 0.9 = 201.6; later 224 x 0.7 = 156.8; (600-201.6)/156.8 = 2.54 -> 3; 105 min
    { values: { miles: 600, range: 280, loss: 20, reserve: 10, ceiling: 80, start: 100, minutes: 35 }, expect: { stops: 3, added: 105, effective: 224, firstLeg: 201.6, laterLeg: 156.8 }, tolerance: 1e-6 },
    // 150 <= 201.6 -> 0 stops, 0 minutes
    { values: { miles: 150, range: 280, loss: 20, reserve: 10, ceiling: 80, start: 100, minutes: 35 }, expect: { stops: 0, added: 0, firstLeg: 201.6 }, tolerance: 1e-6 },
    // 300 mi: (300-201.6)/156.8 = 0.63 -> 1 stop, 35 min
    { values: { miles: 300, range: 280, loss: 20, reserve: 10, ceiling: 80, start: 100, minutes: 35 }, expect: { stops: 1, added: 35 }, tolerance: 1e-6 },
  ],
});
