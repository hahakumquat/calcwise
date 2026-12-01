import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'sauna-session-cost',
  title: 'Home Sauna Cost Per Session',
  category: 'everyday',
  description: 'Work out what a home sauna costs to run: electricity per session including heat-up, per week and per year, and the cost per hour spent inside.',
  keywords: ['home sauna cost per session', 'is a home sauna expensive to run', 'sauna electricity cost', 'sauna heater kwh', 'sauna running cost per year'],
  updated: '2026-12-01',
  inputs: [
    { id: 'kw', label: 'Heater power', type: 'number', suffix: 'kW', default: 6, min: 0.1, step: 0.1, info: 'Check the heater label or manual for its kW rating.' },
    { id: 'pre', label: 'Preheat time', type: 'number', suffix: 'min', default: 30, min: 0, step: 5, info: 'Minutes the heater runs before you get in.' },
    { id: 'ses', label: 'Session time', type: 'number', suffix: 'min', default: 45, min: 1, step: 5, info: 'Minutes you spend with the heater on while you use it.' },
    { id: 'wk', label: 'Sessions a week', type: 'number', default: 3, min: 0, step: 1, info: 'How often you use it in a typical week.' },
    { id: 'rate', label: 'Electricity rate', type: 'number', prefix: '$', suffix: 'per kWh', default: 0.16, min: 0, step: 0.01, info: 'Your price per kWh, from your bill.' },
  ],
  outputs: [
    { id: 'cost', label: 'Cost per session', format: 'currency', primary: true, info: 'kWh a session × electricity rate.' },
    { id: 'kwh', label: 'Energy per session', format: 'number', precision: 2, suffix: 'kWh', info: 'Heater kW × (preheat + session minutes) ÷ 60.' },
    { id: 'week', label: 'Cost per week', format: 'currency', info: 'Cost per session × sessions a week.' },
    { id: 'year', label: 'Cost per year', format: 'currency', info: 'Cost per week × 52.' },
    { id: 'hour', label: 'Cost per hour inside', format: 'currency', info: 'Cost per session ÷ session hours.' },
  ],
  compute: (v) => {
    const kw = num(v.kw), pre = num(v.pre), ses = num(v.ses), wk = num(v.wk), r = num(v.rate);
    if ([kw, pre, ses, wk, r].some((x) => x === null)) return { cost: null };
    if (kw! <= 0 || pre! < 0 || ses! <= 0 || wk! < 0 || r! < 0) {
      return { cost: null, error: 'Enter a heater power and session time above 0, and preheat, sessions and rate of 0 or more.' };
    }
    const kwh = (kw! * (pre! + ses!)) / 60;
    const cost = kwh * r!;
    const week = cost * wk!;
    const year = week * 52;
    const hour = cost / (ses! / 60);
    return {
      cost,
      kwh,
      week,
      year,
      hour,
      tone: 'ok',
      badge: `$${fmt(+year.toFixed(2))} a year`,
      chart: {
        type: 'donut',
        title: 'Energy per session',
        slices: [
          { label: 'Preheat', value: +((kw! * pre!) / 60).toFixed(3) },
          { label: 'Session', value: +((kw! * ses!) / 60).toFixed(3) },
        ],
        format: { format: 'number' },
      },
      steps: [
        `Energy = ${fmt(kw!)} kW × (${fmt(pre!)} + ${fmt(ses!)}) min ÷ 60 = ${fmt(+kwh.toFixed(2))} kWh`,
        `Cost per session = ${fmt(+kwh.toFixed(2))} kWh × $${fmt(r!)} = $${fmt(+cost.toFixed(2))}`,
        `Per week = $${fmt(+cost.toFixed(2))} × ${fmt(wk!)} = $${fmt(+week.toFixed(2))}`,
        `Per year = $${fmt(+week.toFixed(2))} × 52 = $${fmt(+year.toFixed(2))}`,
        `Per hour inside = $${fmt(+cost.toFixed(2))} ÷ ${fmt(+(ses! / 60).toFixed(2))} h = $${fmt(+hour.toFixed(2))}`,
      ],
      note: 'This assumes the heater draws full power the whole time, so it is an upper bound. Thermostats cycle the element, and real use is often lower.',
    };
  },
  content: {
    formula: [
      'Energy per session (kWh) = heater kW × (preheat minutes + session minutes) ÷ 60',
      'Cost per session = energy × electricity rate',
      'Cost per week = cost per session × sessions a week',
      'Cost per year = cost per week × 52',
      'Cost per hour inside = cost per session ÷ (session minutes ÷ 60)',
    ],
    body: [
      'A home sauna heater is a big electrical load, and much of a session can be the heat-up before you step in. This calculator counts both the preheat and the time you spend inside.',
      'It assumes the heater runs at full power the whole time. A thermostat usually cycles the element on and off, so your real bill is often lower, and this figure works as an upper bound.',
      'Everything runs in your browser and nothing is stored. For a similar running-cost estimate, see the hot tub cost calculator.',
    ],
    sections: [],
    faq: [
      { q: 'How much energy does one session use?', a: '6 kW × (30 + 45) minutes ÷ 60 is 7.5 kWh.' },
      { q: 'What does one session cost?', a: '7.5 kWh × $0.16 is $1.20.' },
      { q: 'What does it cost per week?', a: '$1.20 × 3 sessions is $3.60.' },
      { q: 'What does it cost per year?', a: '$3.60 × 52 weeks is $187.20.' },
      { q: 'What is the cost per hour inside?', a: '$1.20 ÷ 0.75 hours is $1.60 an hour.' },
    ],
    sources: [],
  },
  related: ['hot-tub-cost', 'fireplace-cost-per-hour', 'electricity-cost'],
  examples: [
    // 6*75/60=7.5; *.16=1.2; *3=3.6; *52=187.2; 1.2/.75=1.6
    { values: { kw: 6, pre: 30, ses: 45, wk: 3, rate: 0.16 }, expect: { kwh: 7.5, cost: 1.2, week: 3.6, year: 187.2, hour: 1.6 }, tolerance: 1e-6 },
    // 4.5*80/60=6; *.25=1.5; *2=3; *52=156; 1.5/1=1.5
    { values: { kw: 4.5, pre: 20, ses: 60, wk: 2, rate: 0.25 }, expect: { kwh: 6, cost: 1.5, week: 3, year: 156, hour: 1.5 }, tolerance: 1e-6 },
  ],
});
