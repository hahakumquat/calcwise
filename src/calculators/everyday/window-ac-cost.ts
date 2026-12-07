import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'window-ac-cost',
  title: 'Window AC Electricity Cost Calculator',
  category: 'everyday',
  description: 'Estimate what a window air conditioner costs to run per hour and per season from its BTU rating, EER, daily hours, days of use and power price.',
  keywords: ['window air conditioner electricity cost', 'how much does it cost to run a window ac', 'window ac cost per hour', 'air conditioner btu eer cost', 'window ac summer cost'],
  updated: '2026-12-01',
  inputs: [
    { id: 'btu', label: 'Cooling capacity', type: 'number', suffix: 'BTU/h', default: 12000, min: 1000, step: 500, info: 'The BTU rating on the unit. Small rooms use about 5,000 to 8,000; larger rooms 12,000 or more.' },
    { id: 'eer', label: 'Energy efficiency ratio (EER)', type: 'number', default: 11, min: 1, step: 0.1, info: 'BTU of cooling per watt-hour, on the label or spec sheet. Window units are commonly about 9 to 12. If you only know CEER, it is a close substitute.' },
    { id: 'hours', label: 'Hours per day', type: 'number', suffix: 'h', default: 8, min: 0, max: 24, step: 0.5, info: 'Average hours per day the compressor is running. The unit cycles off at its set temperature, so use run time, not hours switched on.' },
    { id: 'days', label: 'Days of use per season', type: 'number', default: 120, min: 0, max: 366, step: 5, info: 'How many days a year you use the AC.' },
    { id: 'price', label: 'Electricity price', type: 'number', prefix: '$', suffix: '/kWh', default: 0.17, min: 0, step: 0.01, info: 'Your rate from the electric bill, in dollars per kWh.' },
  ],
  outputs: [
    { id: 'season', label: 'Cost per season', format: 'currency', primary: true, info: 'Cost per day × days of use.' },
    { id: 'perHour', label: 'Cost per hour', format: 'currency', precision: 3, info: 'kWh per hour × price.' },
    { id: 'daily', label: 'Cost per day', format: 'currency', info: 'Cost per hour × hours per day.' },
    { id: 'kwhHour', label: 'Energy per hour', format: 'number', precision: 3, suffix: 'kWh', info: 'BTU ÷ EER ÷ 1,000.' },
  ],
  compute: (v) => {
    const btu = num(v.btu), eer = num(v.eer), h = num(v.hours), d = num(v.days), p = num(v.price);
    if ([btu, eer, h, d, p].some((x) => x === null)) return { season: null };
    if (btu! <= 0 || eer! <= 0 || h! < 0 || h! > 24 || d! < 0 || d! > 366 || p! < 0) return { season: null, error: 'Enter BTU and EER above 0, hours from 0 to 24, days from 0 to 366 and a price of 0 or more.' };
    const watts = btu! / eer!;
    const kwhHour = watts / 1000;
    const perHour = kwhHour * p!;
    const daily = perHour * h!;
    const season = daily * d!;
    return {
      season, perHour, daily, kwhHour,
      tone: 'warn',
      badge: `${money(perHour, 2)} an hour`,
      note: `A ${fmt(btu!, 0)} BTU unit with an EER of ${fmt(eer!, 1)} draws about ${fmt(watts, 0)} W, or ${fmt(kwhHour, 3)} kWh an hour. Running ${fmt(h!)} hours a day for ${fmt(d!, 0)} days costs ${money(season)}. Real use varies with the weather and how often the compressor cycles.`,
      chart: {
        type: 'bar' as const,
        title: 'Window AC cost',
        categories: ['Per day', 'Per season'],
        series: [{ name: 'Cost', values: [daily, season] }],
        format: { format: 'currency', precision: 2 },
      },
      steps: [
        `Power draw: ${fmt(btu!, 0)} BTU/h ÷ ${fmt(eer!, 1)} EER = ${fmt(watts, 0)} W`,
        `Energy per hour: ${fmt(watts, 0)} ÷ 1,000 = ${fmt(kwhHour, 3)} kWh`,
        `Cost per hour: ${fmt(kwhHour, 3)} × ${money(p!)} = ${money(perHour, 3)}`,
        `Cost per day: ${money(perHour, 3)} × ${fmt(h!)} h = ${money(daily)}`,
        `Per season: ${money(daily)} × ${fmt(d!, 0)} days = ${money(season)}`,
      ],
    };
  },
  content: {
    formula: [
      'Power draw (W) = BTU per hour ÷ EER',
      'Energy per hour (kWh) = BTU ÷ EER ÷ 1,000',
      'Season cost = kWh per hour × hours per day × days × price per kWh',
    ],
    body: [
      'The efficiency ratio tells you how much cooling you get per unit of electricity. EER is the BTU of cooling delivered per watt-hour, so dividing the BTU rating by the EER gives the watts the unit draws while the compressor is running. Divide by 1,000 and you have kilowatt-hours per hour.',
      'The result assumes the compressor runs for the hours you enter. In mild weather an air conditioner cycles off once the room reaches the set temperature, so run time is lower than the time it is switched on. In a heat wave it may run nearly continuously. Fan-only time uses much less and is ignored.',
      'A higher EER means a lower bill. Compare with a ceiling fan, which uses far less power, using the ceiling fan cost calculator, or check other appliances with the electricity cost calculator.',
    ],
    faq: [
      { q: 'How much does it cost to run a window air conditioner per hour?', a: 'A 12,000 BTU unit with an EER of 11 draws 12,000 ÷ 11 = 1,091 W, or 1.091 kWh an hour. At $0.17 per kWh that is $0.185 an hour.' },
      { q: 'What does a whole season cost?', a: 'Running that unit 8 hours a day costs $1.48 a day. Over 120 days that is $178.04.' },
      { q: 'What is EER?', a: 'Energy efficiency ratio: BTU of cooling per watt-hour of electricity. A higher number means a more efficient unit.' },
      { q: 'Does a smaller AC cost less to run?', a: 'Per hour, yes: an 8,000 BTU unit with EER 9.8 draws about 816 W. But it must suit the room; an undersized unit runs constantly and cannot keep up.' },
    ],
    sources: [
      { label: 'U.S. Department of Energy: Room air conditioners', url: 'https://www.energy.gov/energysaver/room-air-conditioners' },
      { label: 'ENERGY STAR: Room air conditioners', url: 'https://www.energystar.gov/products/room_air_conditioners' },
    ],
  },
  related: ['electricity-cost', 'ceiling-fan-cost', 'dehumidifier-cost', 'window-condensation-humidity-limit'],
  examples: [
    // 12000/11 = 1090.909 W; kWh/h = 1.0909091; *0.17 = 0.1854545/h; *8 = 1.4836364/day; *120 = 178.03636
    { values: { btu: 12000, eer: 11, hours: 8, days: 120, price: 0.17 }, expect: { kwhHour: 1.0909090909090908, perHour: 0.18545454545454546, daily: 1.4836363636363636, season: 178.03636363636363 }, tolerance: 1e-9 },
    // 8000/9.8 = 816.3265 W; kWh/h = 0.8163265; *0.20 = 0.1632653/h; *6 = 0.9795918/day; *90 = 88.163265
    { values: { btu: 8000, eer: 9.8, hours: 6, days: 90, price: 0.2 }, expect: { kwhHour: 0.8163265306122449, season: 88.16326530612245 }, tolerance: 1e-9 },
  ],
});
