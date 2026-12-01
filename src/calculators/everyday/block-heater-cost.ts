import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'block-heater-cost',
  title: 'Block Heater Cost Calculator',
  category: 'everyday',
  description: 'Work out what an engine block heater costs per winter night and per season, and how much a timer saves by running it only for the hours before you leave.',
  keywords: ['block heater cost', 'engine block heater electricity', 'block heater timer savings', 'how much does a block heater cost to run', 'engine heater kwh'],
  updated: '2026-12-01',
  inputs: [
    { id: 'watts', label: 'Heater power', type: 'number', suffix: 'W', default: 600, min: 0, step: 50, info: 'Check the label on the heater or in your manual.' },
    { id: 'hours', label: 'Hours plugged in a night', type: 'number', suffix: 'hours', default: 8, min: 0, max: 24, step: 0.5, info: 'How long it stays plugged in without a timer.' },
    { id: 'nights', label: 'Cold nights a winter', type: 'number', suffix: 'nights', default: 90, min: 0, max: 366, step: 5, info: 'Nights you plug in.' },
    { id: 'rate', label: 'Electricity rate', type: 'number', prefix: '$', suffix: '/kWh', default: 0.16, min: 0, step: 0.01, info: 'On your bill, per kilowatt-hour.' },
    { id: 'timer', label: 'Timer hours before leaving', type: 'number', suffix: 'hours', default: 3, min: 0, max: 24, step: 0.5, info: 'How long the heater would run with a timer.' },
  ],
  outputs: [
    { id: 'season', label: 'Cost a winter', format: 'currency', primary: true, info: 'Cost a night × cold nights.' },
    { id: 'night', label: 'Cost a night', format: 'currency', precision: 2, info: 'kWh a night × electricity rate.' },
    { id: 'kwh', label: 'Energy a night', format: 'number', precision: 2, suffix: 'kWh', info: 'Watts ÷ 1,000 × hours.' },
    { id: 'timerSeason', label: 'Cost a winter with a timer', format: 'currency', info: 'Watts ÷ 1,000 × timer hours × rate × nights.' },
    { id: 'saving', label: 'Saved by a timer', format: 'currency', info: 'Winter cost − winter cost with a timer.' },
  ],
  compute: (v) => {
    const w = num(v.watts), h = num(v.hours), n = num(v.nights), r = num(v.rate), t = num(v.timer);
    if ([w, h, n, r, t].some((x) => x === null)) return { season: null };
    if (w! < 0 || h! < 0 || n! < 0 || r! < 0 || t! < 0) return { season: null, error: 'Enter watts, hours, nights, rate and timer hours of 0 or more.' };
    const kwh = (w! / 1000) * h!;
    const night = kwh * r!;
    const season = night * n!;
    const timerHours = Math.min(t!, h!);
    const timerKwh = (w! / 1000) * timerHours;
    const timerNight = timerKwh * r!;
    const timerSeason = timerNight * n!;
    const saving = season - timerSeason;
    return {
      season,
      night,
      kwh,
      timerSeason,
      saving,
      tone: saving > 0 ? 'good' : 'ok',
      badge: saving > 0 ? `A timer saves $${fmt(+saving.toFixed(2))} a winter` : 'A timer would not save anything',
      chart: {
        type: 'bar',
        title: 'Cost of a winter of block heater use',
        categories: ['Plugged in all night', 'With a timer'],
        series: [{ name: 'Dollars', values: [+season.toFixed(2), +timerSeason.toFixed(2)] }],
        format: { format: 'currency' },
      },
      steps: [
        `Energy a night = ${fmt(w!)} W ÷ 1,000 × ${fmt(h!)} hours = ${fmt(+kwh.toFixed(3))} kWh`,
        `Cost a night = ${fmt(+kwh.toFixed(3))} kWh × $${fmt(r!)} = $${fmt(+night.toFixed(3))}`,
        `Cost a winter = $${fmt(+night.toFixed(3))} × ${fmt(n!)} nights = $${fmt(+season.toFixed(2))}`,
        `With a timer (${fmt(timerHours)} hours) = ${fmt(+timerKwh.toFixed(3))} kWh a night, $${fmt(+timerSeason.toFixed(2))} a winter`,
        `Saving = $${fmt(+season.toFixed(2))} − $${fmt(+timerSeason.toFixed(2))} = $${fmt(+saving.toFixed(2))}`,
      ],
      note: 'Timer hours are capped at the hours plugged in. Most of the warm-up happens in the first two to four hours, but check your vehicle manual. Any timer purchase cost is not included.',
    };
  },
  content: {
    formula: [
      'Energy a night (kWh) = watts ÷ 1,000 × hours plugged in',
      'Cost a night = kWh a night × rate per kWh',
      'Cost a winter = cost a night × cold nights',
      'Cost with a timer = watts ÷ 1,000 × smaller of (timer hours, hours plugged in) × rate × nights',
    ],
    body: [
      'A block heater warms your engine so it starts easily in the cold. It is a simple heating element, so its cost is power times time times your electricity rate. A 600 W heater left on for 8 hours uses 4.8 kWh.',
      'A timer can cut the bill because the engine does not need to stay warm all night. Plugging in for the last few hours before you leave often does most of the job. Check your vehicle manual for what it recommends.',
      'Everything runs in your browser and nothing is stored. See also the car idling cost calculator, which prices the fuel used by idling instead.',
    ],
    sections: [],
    faq: [
      { q: 'How much power does the heater use in a night?', a: 'A 600 W heater for 8 hours uses 0.6 × 8 = 4.8 kWh.' },
      { q: 'What does a night cost at $0.16 per kWh?', a: '4.8 kWh × $0.16 is about $0.77 a night.' },
      { q: 'What does a winter cost?', a: 'Over 90 cold nights that is $69.12.' },
      { q: 'How much does a 3-hour timer save?', a: 'A 3-hour timer uses 1.8 kWh a night, or $25.92 over 90 nights. That saves $43.20.' },
    ],
    sources: [],
  },
  related: ['car-idling-cost', 'electricity-cost', 'ev-winter-range'],
  examples: [
    // 0.6*8=4.8; 4.8*0.16=0.768; *90=69.12; timer 0.6*3=1.8; *0.16=0.288; *90=25.92; 69.12-25.92=43.2
    { values: { watts: 600, hours: 8, nights: 90, rate: 0.16, timer: 3 }, expect: { kwh: 4.8, night: 0.768, season: 69.12, timerSeason: 25.92, saving: 43.2 }, tolerance: 1e-6 },
    // 1.0*10=10 kWh; *0.2=2; *60=120; timer 12 clamps to 10, so same cost, saving 0
    { values: { watts: 1000, hours: 10, nights: 60, rate: 0.2, timer: 12 }, expect: { kwh: 10, night: 2, season: 120, timerSeason: 120, saving: 0 }, tolerance: 1e-6 },
  ],
});
