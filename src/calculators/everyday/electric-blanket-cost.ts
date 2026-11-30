import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'electric-blanket-cost',
  title: 'Electric Blanket Running Cost Calculator',
  category: 'everyday',
  description: 'Find what an electric blanket costs to run per night and per winter from its watts, hours and your electricity rate, and compare it with a space heater.',
  keywords: ['electric blanket cost to run', 'electric blanket running cost per night', 'how much electricity does an electric blanket use', 'electric blanket vs space heater', 'heated blanket kwh'],
  updated: '2026-11-30',
  inputs: [
    { id: 'watts', label: 'Blanket power', type: 'number', suffix: 'W', default: 100, min: 0, step: 5, info: 'The wattage on the blanket label. Many bed blankets are 60 to 200 W.' },
    { id: 'hours', label: 'Hours on per night', type: 'number', suffix: 'h', default: 3, min: 0, max: 24, step: 0.5, info: 'Hours at full power. A blanket on a low setting, or one you switch off at bedtime, uses less, so enter the real on-time.' },
    { id: 'nights', label: 'Nights used per season', type: 'number', default: 90, min: 0, max: 366, step: 1, info: 'About 90 nights is three winter months.' },
    { id: 'rate', label: 'Electricity rate', type: 'number', prefix: '$', suffix: '/kWh', default: 0.17, min: 0, step: 0.01, info: 'Your price per kilowatt-hour from your bill.' },
    { id: 'heaterW', label: 'Space heater power to compare', type: 'number', suffix: 'W', default: 1500, min: 0, step: 50, info: 'The heater you would otherwise run. 1,500 W is a typical portable heater on high.' },
    { id: 'heaterH', label: 'Heater hours per night', type: 'number', suffix: 'h', default: 4, min: 0, max: 24, step: 0.5, info: 'How long the heater would run each night at full power.' },
  ],
  outputs: [
    { id: 'night', label: 'Blanket cost per night', format: 'currency', primary: true, info: 'Watts × hours ÷ 1,000 × your rate.' },
    { id: 'season', label: 'Blanket cost per season', format: 'currency', info: 'Cost per night × nights.' },
    { id: 'kwh', label: 'Blanket energy per season (kWh)', format: 'number', precision: 1, info: 'Watts × hours × nights ÷ 1,000.' },
    { id: 'heaterSeason', label: 'Heater cost per season', format: 'currency', info: 'Heater watts × heater hours × nights ÷ 1,000 × rate.' },
    { id: 'saving', label: 'Heater cost minus blanket cost', format: 'currency', info: 'How much more the heater costs over the season. Negative means the blanket costs more.' },
  ],
  compute: (v) => {
    const w = num(v.watts), h = num(v.hours), n = num(v.nights), r = num(v.rate), hw = num(v.heaterW), hh = num(v.heaterH);
    if ([w, h, n, r, hw, hh].some((x) => x === null)) return { night: null };
    if (w! < 0 || h! < 0 || h! > 24 || n! < 0 || r! < 0 || hw! < 0 || hh! < 0 || hh! > 24) return { night: null };
    const kwhNight = (w! * h!) / 1000;
    const night = kwhNight * r!;
    const season = night * n!;
    const kwh = kwhNight * n!;
    const heaterNight = ((hw! * hh!) / 1000) * r!;
    const heaterSeason = heaterNight * n!;
    const saving = heaterSeason - season;
    return {
      night,
      season,
      kwh,
      heaterSeason,
      saving,
      tone: 'good',
      badge: `${money(night)} a night`,
      chart: {
        type: 'bar',
        title: 'Cost per season',
        categories: ['Electric blanket', 'Space heater'],
        series: [{ name: 'Cost', values: [+season.toFixed(2), +heaterSeason.toFixed(2)] }],
        format: { format: 'currency' },
      },
      steps: [
        `Energy per night = ${w} W × ${h} h ÷ 1,000 = ${+kwhNight.toFixed(3)} kWh`,
        `Cost per night = ${+kwhNight.toFixed(3)} × ${money(r!)} = ${money(night, 3)}`,
        `Season = ${money(night, 3)} × ${n} nights = ${money(season)} (${+kwh.toFixed(1)} kWh)`,
        `Heater = ${hw} W × ${hh} h × ${n} nights ÷ 1,000 × ${money(r!)} = ${money(heaterSeason)}`,
      ],
      note: 'This assumes the blanket runs at its rated watts for the hours you enter. Many blankets cycle on and off with a controller, so real use is often lower. The two options also warm different things: a blanket warms you, a heater warms the room.',
    };
  },
  content: {
    formula: [
      'kWh per night = watts × hours ÷ 1,000',
      'Cost per night = kWh per night × price per kWh',
      'Cost per season = cost per night × nights',
      'Heater cost = heater watts × heater hours × nights ÷ 1,000 × price per kWh',
    ],
    body: [
      'An electric blanket is a low-power heater. A 100 watt blanket running for 3 hours uses 0.3 kWh, which at 17 cents per kWh is about 5 cents a night. Over 90 nights that is 27 kWh and $4.59.',
      'A 1,500 watt space heater running 4 hours uses 6 kWh a night, or $1.02, which is $91.80 over the same 90 nights. The gap is $87.21. The comparison is only a rough guide, because a blanket warms one person and a heater warms a room.',
      'Use the label wattage and your real on-time. If your blanket has a thermostat or a low setting it will use less than the rated watts. To compare with other heating, see the space heater vs furnace cost calculator.',
    ],
    sections: [],
    faq: [
      { q: 'How much does a 100 watt electric blanket cost per night?', a: 'At 3 hours and 17 cents per kWh it uses 0.3 kWh, which costs 5.1 cents.' },
      { q: 'What does it cost over a winter?', a: 'For 90 nights at those settings, 27 kWh and $4.59.' },
      { q: 'How does that compare with a space heater?', a: 'A 1,500 W heater for 4 hours a night costs $1.02 a night, or $91.80 for 90 nights, so $87.21 more than the blanket.' },
      { q: 'Does it use full power all night?', a: 'Not usually. Controllers cycle the element, so real use is often below the rated watts. The calculator uses the hours at full power that you enter.' },
    ],
    sources: [],
  },
  related: ['heating-cost', 'electricity-rate-from-bill', 'space-heater-size', 'heating-fuel-cost', 'hot-tub-cost', 'draft-sealing-payback'],
  examples: [
    // 100 × 3 / 1000 = 0.3 kWh; × 0.17 = 0.051; × 90 = 4.59; kWh 27; heater 1.5 × 4 = 6 kWh × 0.17 = 1.02 × 90 = 91.80; diff 87.21
    { values: { watts: 100, hours: 3, nights: 90, rate: 0.17, heaterW: 1500, heaterH: 4 }, expect: { night: 0.051, season: 4.59, kwh: 27, heaterSeason: 91.8, saving: 87.21 }, tolerance: 1e-6 },
    // 60 × 8 / 1000 = 0.48; × 0.20 = 0.096; × 120 = 11.52; kWh 57.6; heater 1 × 6 = 6 × 0.2 = 1.2 × 120 = 144; diff 132.48
    { values: { watts: 60, hours: 8, nights: 120, rate: 0.2, heaterW: 1000, heaterH: 6 }, expect: { night: 0.096, season: 11.52, kwh: 57.6, heaterSeason: 144, saving: 132.48 }, tolerance: 1e-6 },
  ],
});
