import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'heated-floor-cost',
  title: 'Heated Floor Cost: Electric Radiant Per Month',
  category: 'everyday',
  description: 'What does an electric heated floor cost to run? Enter area, watts per square foot, hours, thermostat duty and your rate for daily, monthly and seasonal cost.',
  keywords: ['electric radiant floor heating cost', 'heated bathroom floor cost per month', 'how much does heated tile floor cost to run', 'floor heating mat running cost', 'underfloor heating cost per day'],
  updated: '2026-12-01',
  inputs: [
    { id: 'area', label: 'Heated floor area', type: 'number', suffix: 'sq ft', default: 100, min: 0, step: 5, info: 'Only the area covered by the heating mat or cable.' },
    { id: 'wsf', label: 'Power density', type: 'number', suffix: 'W/sq ft', default: 12, min: 0, step: 1, info: 'Printed on the mat. Most electric floor mats are 12 to 15 watts per square foot.' },
    { id: 'hours', label: 'Hours on per day', type: 'number', suffix: 'h', default: 6, min: 0, max: 24, step: 0.5, info: 'Hours the system is switched on each day.' },
    { id: 'duty', label: 'Thermostat duty cycle', type: 'number', suffix: '%', default: 60, min: 0, max: 100, step: 5, info: 'Share of the on-time the heating element actually draws power. Once the floor is warm the thermostat cycles it off.' },
    { id: 'days', label: 'Days used per season', type: 'number', suffix: 'days', default: 120, min: 0, max: 366, step: 5, info: 'Number of days you run the floor in a heating season.' },
    { id: 'rate', label: 'Electricity price', type: 'number', prefix: '$', suffix: '/kWh', default: 0.16, min: 0, step: 0.01, info: 'All-in price per kWh from your bill.' },
  ],
  outputs: [
    { id: 'season', label: 'Cost per season', format: 'currency', primary: true, info: 'Cost per day × days used per season.' },
    { id: 'perDay', label: 'Cost per day', format: 'currency', info: 'kWh per day × electricity price.' },
    { id: 'perMonth', label: 'Cost per 30 days', format: 'currency', info: 'Cost per day × 30.' },
    { id: 'kwhDay', label: 'Energy per day', format: 'number', precision: 2, suffix: 'kWh', info: 'Area × W/sq ft ÷ 1,000 × hours × duty cycle.' },
    { id: 'kwhSeason', label: 'Energy per season', format: 'number', precision: 0, suffix: 'kWh', info: 'Energy per day × days used.' },
  ],
  compute: (v) => {
    const a = num(v.area), w = num(v.wsf), h = num(v.hours), d = num(v.duty), n = num(v.days), r = num(v.rate);
    if ([a, w, h, d, n, r].some((x) => x === null)) return { season: null };
    if (a! < 0 || w! < 0 || h! < 0 || h! > 24 || d! < 0 || d! > 100 || n! < 0 || n! > 366 || r! < 0) return { season: null, error: 'Enter hours from 0 to 24, duty from 0 to 100, days up to 366 and other values of 0 or more.' };
    const kwhDay = (a! * w!) / 1000 * h! * (d! / 100);
    const perDay = kwhDay * r!;
    const perMonth = perDay * 30;
    const kwhSeason = kwhDay * n!;
    const season = perDay * n!;
    return {
      season, perDay, perMonth, kwhDay, kwhSeason,
      tone: 'ok',
      badge: `${money(perMonth, 0)} per month`,
      note: `${fmt(a!)} sq ft at ${fmt(w!)} W/sq ft draws ${fmt(+((a! * w!) / 1000).toFixed(2))} kW. Over ${fmt(h!)} hours at ${fmt(d!)}% duty that is ${fmt(+kwhDay.toFixed(2))} kWh, or ${money(perDay)} a day and ${money(season)} over ${fmt(n!)} days. Floors with good insulation underneath cycle off more, which lowers the duty cycle.`,
      chart: {
        type: 'bar',
        title: 'Cost to run',
        categories: ['Per day', 'Per 30 days', 'Per season'],
        series: [{ name: 'Cost', values: [+perDay.toFixed(2), +perMonth.toFixed(2), +season.toFixed(2)] }],
        format: { format: 'currency' },
      },
      steps: [
        `Power = ${fmt(a!)} × ${fmt(w!)} ÷ 1,000 = ${fmt(+((a! * w!) / 1000).toFixed(3))} kW`,
        `Energy per day = ${fmt(+((a! * w!) / 1000).toFixed(3))} × ${fmt(h!)} h × ${fmt(d!)}% = ${fmt(+kwhDay.toFixed(3))} kWh`,
        `Cost per day = ${fmt(+kwhDay.toFixed(3))} × ${money(r!)} = ${money(perDay)}`,
        `Season = ${money(perDay)} × ${fmt(n!)} days = ${money(season)}`,
      ],
    };
  },
  content: {
    formula: ['kW = area × W per sq ft ÷ 1,000', 'kWh per day = kW × hours × duty cycle', 'Cost per day = kWh per day × price per kWh', 'Season cost = cost per day × days used'],
    body: [
      'An electric floor heating mat is a resistance heater, so its running cost is simply its power draw times the hours it runs times your electricity price. A 100 square foot floor at 12 watts per square foot draws 1.2 kW. Running 6 hours a day at a 60 percent duty cycle uses 4.32 kWh, which is $0.69 a day at $0.16 per kWh and about $82.94 over 120 days.',
      'The duty cycle is the part people forget. A thermostat turns the heating element off once the floor reaches temperature, so it rarely draws full power for the whole time it is on. 50 to 70 percent is a common range, lower with insulation under the heating mat and higher in a cold, uninsulated slab. Set it to 100 percent for a worst case.',
      'A programmable thermostat that only warms the floor when you use the room is the easiest way to cut the bill. A small bathroom floor often costs only a few dollars a month. Whole-house floors cost far more, so use your real area.',
    ],
    sections: [],
    faq: [
      { q: 'How much does a heated bathroom floor cost to run?', a: 'A 100 sq ft floor at 12 W/sq ft, 6 hours a day, 60 percent duty and $0.16 per kWh costs $0.69 a day, or about $20.74 per 30 days.' },
      { q: 'How many watts per square foot is a floor heating mat?', a: 'Most electric floor mats are 12 to 15 watts per square foot. The number is printed on the mat or its spec sheet.' },
      { q: 'What is the thermostat duty cycle?', a: 'The share of the time the element actually draws power. Once the floor is warm the thermostat cycles it off, so it is below 100 percent.' },
      { q: 'Is a heated floor expensive to run?', a: 'In a small room used a few hours a day it costs little. Large areas running all day cost much more, so enter your own area and hours.' },
    ],
    sources: [
      { label: 'U.S. Department of Energy: Radiant heating', url: 'https://www.energy.gov/energysaver/radiant-heating' },
    ],
  },
  related: ['electricity-cost', 'personal-heater-cost', 'heating-cost', 'electric-blanket-cost', 'heated-driveway-cost'],
  examples: [
    // kW = 100*12/1000 = 1.2; kWh/day = 1.2*6*0.6 = 4.32; $/day = 4.32*0.16 = 0.6912; 30d = 20.736; season = 518.4 kWh, 82.944
    { values: { area: 100, wsf: 12, hours: 6, duty: 60, days: 120, rate: 0.16 }, expect: { kwhDay: 4.32, perDay: 0.6912, perMonth: 20.736, kwhSeason: 518.4, season: 82.944 }, tolerance: 1e-9 },
    // kW = 50*15/1000 = 0.75; kWh/day = 0.75*4*0.5 = 1.5; 30 days = 45 kWh; $9 at 0.20
    { values: { area: 50, wsf: 15, hours: 4, duty: 50, days: 30, rate: 0.2 }, expect: { kwhDay: 1.5, kwhSeason: 45, season: 9 }, tolerance: 1e-9 },
  ],
});
