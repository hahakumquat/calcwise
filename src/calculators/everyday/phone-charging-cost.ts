import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'phone-charging-cost',
  title: 'Phone Charging Cost Calculator',
  category: 'everyday',
  description: 'See how much electricity it costs to charge your phone per charge, month and year from battery size, charges per day, charger efficiency and your power price.',
  keywords: ['phone charging cost', 'how much does it cost to charge a phone', 'cost to charge iphone per year', 'phone charger electricity cost', 'cost of charging a phone per month'],
  updated: '2026-12-01',
  inputs: [
    { id: 'mah', label: 'Battery capacity', type: 'number', suffix: 'mAh', default: 5000, min: 1, step: 100, info: 'Battery size from the spec sheet, in milliamp-hours.' },
    { id: 'volts', label: 'Battery voltage', type: 'number', suffix: 'V', default: 3.85, min: 0.1, step: 0.05, info: 'Nominal cell voltage. Most phone batteries are between 3.7 and 3.9 V.' },
    { id: 'eff', label: 'Charging efficiency', type: 'number', suffix: '%', default: 80, min: 1, max: 100, step: 5, info: 'Share of wall power that ends up in the battery. 70 to 85% is a common range; this is an assumption, not a measurement.' },
    { id: 'charges', label: 'Full charges per day', type: 'number', default: 1, min: 0, step: 0.25, info: 'Count two half-charges as one full charge.' },
    { id: 'price', label: 'Electricity price', type: 'number', prefix: '$', suffix: '/kWh', default: 0.17, min: 0, step: 0.01, info: 'Your rate from the electric bill, in dollars per kWh.' },
  ],
  outputs: [
    { id: 'yearly', label: 'Cost per year', format: 'currency', primary: true, info: 'Wall energy per year × price.' },
    { id: 'monthly', label: 'Cost per month', format: 'currency', precision: 2, info: 'Yearly cost ÷ 12.' },
    { id: 'perCharge', label: 'Cost per full charge', format: 'currency', precision: 4, info: 'Wall energy per charge × price.' },
    { id: 'kwhYear', label: 'Energy per year', format: 'number', precision: 2, suffix: 'kWh', info: 'Wall energy per charge × charges per day × 365.' },
  ],
  compute: (v) => {
    const mah = num(v.mah), volts = num(v.volts), eff = num(v.eff), ch = num(v.charges), p = num(v.price);
    if ([mah, volts, eff, ch, p].some((x) => x === null)) return { yearly: null };
    if (mah! <= 0 || volts! <= 0 || eff! <= 0 || eff! > 100 || ch! < 0 || p! < 0) return { yearly: null, error: 'Enter a battery size and voltage above 0, an efficiency from 1 to 100 and values of 0 or more elsewhere.' };
    const batteryKwh = (mah! * volts!) / 1e6;
    const wallKwh = batteryKwh / (eff! / 100);
    const perCharge = wallKwh * p!;
    const kwhYear = wallKwh * ch! * 365;
    const yearly = kwhYear * p!;
    const monthly = yearly / 12;
    return {
      yearly, monthly, perCharge, kwhYear,
      tone: 'ok',
      badge: `${money(monthly)} a month`,
      note: `A full charge draws about ${fmt(wallKwh * 1000, 1)} Wh from the wall and costs ${money(perCharge, 4)}. Charging ${fmt(ch!)} times a day is ${fmt(kwhYear)} kWh and ${money(yearly)} a year.`,
      chart: {
        type: 'bar' as const,
        title: 'Charging cost',
        categories: ['Per month', 'Per year'],
        series: [{ name: 'Cost', values: [monthly, yearly] }],
        format: { format: 'currency', precision: 2 },
      },
      steps: [
        `Battery energy: ${fmt(mah!, 0)} mAh × ${fmt(volts!)} V ÷ 1,000,000 = ${fmt(batteryKwh, 5)} kWh`,
        `From the wall: ${fmt(batteryKwh, 5)} ÷ ${fmt(eff! / 100)} = ${fmt(wallKwh, 5)} kWh`,
        `Per year: ${fmt(wallKwh, 5)} × ${fmt(ch!)} × 365 = ${fmt(kwhYear, 3)} kWh`,
        `Cost: ${fmt(kwhYear, 3)} × ${money(p!)} = ${money(yearly)} a year`,
      ],
    };
  },
  content: {
    formula: [
      'Battery energy (kWh) = mAh × volts ÷ 1,000,000',
      'Wall energy per charge = battery energy ÷ charging efficiency',
      'Cost per year = wall energy × charges per day × 365 × price per kWh',
    ],
    body: [
      'A phone battery stores very little energy, so charging it costs only a dollar or two a year. The calculator multiplies the battery size by its voltage to get watt-hours, adds the energy lost as heat in the charger and cable, then prices it at your rate.',
      'Charging efficiency is an assumption and varies by charger and cable, which is why it is an editable input. The result is an estimate. Everything runs in your browser and nothing is stored.',
      'For bigger loads use the electricity cost calculator, or see the standby power cost calculator for chargers left plugged in.',
    ],
    faq: [
      { q: 'How much does it cost to charge a phone for a year?', a: 'A 5,000 mAh, 3.85 V battery holds 19.25 Wh. At 80% efficiency it draws 24.06 Wh from the wall. One charge a day is 8.78 kWh a year, which at $0.17 per kWh costs $1.49.' },
      { q: 'What does one charge cost?', a: 'In that example 0.0240625 kWh × $0.17 = $0.0041, less than half a cent.' },
      { q: 'What about a smaller battery charged twice a day?', a: 'A 3,000 mAh, 3.7 V phone at 70% efficiency charged twice a day at $0.30 per kWh uses 11.58 kWh a year and costs $3.47.' },
      { q: 'Does a charger left plugged in cost extra?', a: 'A little. Idle chargers draw a small standby load, which this calculator does not include.' },
    ],
    sources: [],
  },
  related: ['electricity-cost', 'standby-power-cost', 'battery-runtime'],
  examples: [
    // 5000*3.85/1e6 = 0.01925 kWh; /0.8 = 0.0240625; *365 = 8.7828125; *0.17 = 1.4930781; /12 = 0.1244232; per charge 0.0240625*0.17 = 0.0040906
    { values: { mah: 5000, volts: 3.85, eff: 80, charges: 1, price: 0.17 }, expect: { kwhYear: 8.7828125, yearly: 1.493078125, monthly: 0.12442317708333335, perCharge: 0.004090625 }, tolerance: 1e-9 },
    // 3000*3.7/1e6 = 0.0111; /0.7 = 0.0158571; *2*365 = 11.575714; *0.30 = 3.472714
    { values: { mah: 3000, volts: 3.7, eff: 70, charges: 2, price: 0.3 }, expect: { kwhYear: 11.575714285714286, yearly: 3.4727142857142854 }, tolerance: 1e-9 },
  ],
});
