import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 0) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'commute-true-cost',
  title: 'True Cost of a Commute Calculator',
  category: 'finance',
  description: 'Add up fuel, parking, tolls, car wear and the value of your time to see what your commute really costs per day and per year.',
  keywords: ['how much does my commute cost', 'true cost of commuting', 'commute cost calculator', 'cost of driving to work', 'commute cost vs salary', 'return to office commute cost'],
  updated: '2026-12-12',
  inputs: [
    { id: 'miles', label: 'Round-trip miles per day', type: 'number', default: 24, min: 0, step: 1, suffix: 'mi', info: 'Distance there and back on a workday.' },
    { id: 'mpg', label: 'Fuel economy', type: 'number', default: 25, min: 1, step: 1, suffix: 'mpg', info: 'Miles per gallon your car gets on this route.' },
    { id: 'fuel', label: 'Fuel price per gallon', type: 'number', prefix: '$', default: 3.5, min: 0, step: 0.05, info: 'What you pay per gallon.' },
    { id: 'parking', label: 'Parking per day', type: 'number', prefix: '$', default: 8, min: 0, step: 0.5, info: 'Daily parking at or near work. Use 0 if free.' },
    { id: 'tolls', label: 'Tolls per day', type: 'number', prefix: '$', default: 2, min: 0, step: 0.25, info: 'Total tolls for the round trip.' },
    { id: 'wear', label: 'Wear and tear per mile', type: 'number', prefix: '$', default: 0.1, min: 0, step: 0.01, info: 'Tires, maintenance and depreciation per mile driven. 10 cents is a modest estimate.' },
    { id: 'minutes', label: 'Commute time per day', type: 'number', default: 40, min: 0, step: 5, suffix: 'min', info: 'Total minutes spent commuting there and back.' },
    { id: 'rate', label: 'Hourly value of your time', type: 'number', prefix: '$', default: 30, min: 0, step: 1, info: 'What an hour of your time is worth to you, for example your hourly pay.' },
    { id: 'days', label: 'Commuting days per year', type: 'number', default: 230, min: 1, max: 366, step: 1, suffix: 'days', info: 'Days a year you travel to work.' },
  ],
  outputs: [
    { id: 'yearTotal', label: 'Total yearly cost (cash + time)', format: 'currency', primary: true, info: '(Daily cash cost + daily time value) × days per year.' },
    { id: 'dailyCash', label: 'Daily cash cost', format: 'currency', info: 'Fuel + parking + tolls + wear for one commuting day.' },
    { id: 'fuelDay', label: 'Fuel per day', format: 'currency', info: 'Miles ÷ mpg × fuel price.' },
    { id: 'wearDay', label: 'Wear and tear per day', format: 'currency', info: 'Miles × wear per mile.' },
    { id: 'yearCash', label: 'Yearly cash cost', format: 'currency', info: 'Daily cash cost × days per year.' },
    { id: 'hours', label: 'Hours a year spent commuting', format: 'number', precision: 1, suffix: 'h', info: 'Minutes per day ÷ 60 × days per year.' },
    { id: 'timeValue', label: 'Yearly value of that time', format: 'currency', info: 'Hours per year × hourly value of your time.' },
  ],
  compute: (v) => {
    const miles = num(v.miles);
    const mpg = num(v.mpg);
    const fuel = num(v.fuel);
    const parking = num(v.parking);
    const tolls = num(v.tolls);
    const wear = num(v.wear);
    const minutes = num(v.minutes);
    const rate = num(v.rate);
    const days = num(v.days);
    if ([miles, mpg, fuel, parking, tolls, wear, minutes, rate, days].some((x) => x === null)) return { yearTotal: null };
    if (miles! < 0 || mpg! <= 0 || fuel! < 0 || parking! < 0 || tolls! < 0 || wear! < 0 || minutes! < 0 || rate! < 0 || days! < 1) return { yearTotal: null };
    const fuelDay = (miles! / mpg!) * fuel!;
    const wearDay = miles! * wear!;
    const dailyCash = fuelDay + parking! + tolls! + wearDay;
    const yearCash = dailyCash * days!;
    const hours = (minutes! / 60) * days!;
    const timeValue = hours * rate!;
    const yearTotal = yearCash + timeValue;
    return {
      yearTotal,
      dailyCash,
      fuelDay,
      wearDay,
      yearCash,
      hours,
      timeValue,
      tone: 'ok' as const,
      badge: `$${fmt(dailyCash, 2)} cash a day`,
      note: `Your commute costs $${fmt(dailyCash, 2)} in cash each day, or $${fmt(yearCash, 2)} a year. You also spend ${fmt(hours, 1)} hours a year on it, worth $${fmt(timeValue, 2)} at $${fmt(rate!, 2)} an hour, for a total of $${fmt(yearTotal, 2)}.`,
      chart: {
        type: 'bar',
        title: 'Yearly commute cost by part ($)',
        categories: ['Fuel', 'Parking', 'Tolls', 'Wear and tear', 'Time'],
        series: [{ name: 'Per year', values: [fuelDay * days!, parking! * days!, tolls! * days!, wearDay * days!, timeValue] }],
        format: { format: 'currency' },
      },
      steps: [
        `Fuel = ${fmt(miles!)} ÷ ${fmt(mpg!)} × $${fmt(fuel!, 2)} = $${fmt(fuelDay, 2)}`,
        `Wear = ${fmt(miles!)} × $${fmt(wear!, 2)} = $${fmt(wearDay, 2)}`,
        `Daily cash = $${fmt(fuelDay, 2)} + $${fmt(parking!, 2)} + $${fmt(tolls!, 2)} + $${fmt(wearDay, 2)} = $${fmt(dailyCash, 2)}`,
        `Yearly cash = $${fmt(dailyCash, 2)} × ${fmt(days!)} = $${fmt(yearCash, 2)}`,
        `Time = ${fmt(minutes!)} ÷ 60 × ${fmt(days!)} = ${fmt(hours, 1)} h × $${fmt(rate!, 2)} = $${fmt(timeValue, 2)}`,
        `Total = $${fmt(yearCash, 2)} + $${fmt(timeValue, 2)} = $${fmt(yearTotal, 2)}`,
      ],
    };
  },
  content: {
    formula: [
      'Daily cash cost = (miles ÷ mpg × fuel price) + parking + tolls + (miles × wear per mile)',
      'Time value = minutes per day ÷ 60 × hourly value of your time',
      'Yearly cost = (daily cash cost + daily time value) × commuting days per year',
    ],
    body: [
      'Most people count only the fuel when they think about the cost of getting to work. Parking, tolls, tires, maintenance and depreciation all add up, and so does the time you spend in transit. This calculator puts them in one number.',
      'With the defaults, a 24-mile round trip at 25 mpg and $3.50 a gallon uses $3.36 of fuel. Add $8 parking, $2 tolls and $2.40 of wear and the daily cash cost is $15.76, or $3,624.80 over 230 days. The 40 minutes a day is 153.3 hours a year; valued at $30 an hour that is $4,600, for a total of $8,224.80.',
      'The time value is a way to think about the trade-off, not money leaving your account. Set it to 0 if you only want the cash cost. Everything runs in your browser.',
    ],
    sections: [
      {
        heading: 'Using this for job offers and return-to-office decisions',
        paragraphs: [
          'Compare two commutes by running the numbers for each, or compare a hybrid schedule with a full office week by changing the days per year. A pay rise can disappear quickly once a longer or more frequent commute is priced in.',
        ],
      },
    ],
    faq: [
      { q: 'How do I calculate the daily cost of my commute?', a: 'Add fuel (miles ÷ mpg × price per gallon), parking, tolls and wear (miles × cost per mile). With the defaults that is 3.36 + 8 + 2 + 2.40 = $15.76 a day.' },
      { q: 'What is the yearly cost with the defaults?', a: 'The cash cost is $15.76 × 230 days = $3,624.80. The time is 40 ÷ 60 × 230 = 153.3 hours, worth $4,600 at $30 an hour, so the total is $8,224.80.' },
      { q: 'What should I use for wear and tear per mile?', a: 'Tires, maintenance and depreciation typically add several cents to tens of cents per mile depending on the car. The default of $0.10 is a modest estimate; use your own figure if you know it.' },
      { q: 'Should I count my time as a cost?', a: 'It is optional. It is not cash you pay, but it shows what the commute takes from your day. Set the hourly value to 0 to see the cash cost only.' },
    ],
  },
  related: ['ebike-vs-car-commute', 'commuter-benefit-tax-savings', 'gas-cost', 'salary-to-hourly'],
  examples: [
    // fuel 24 ÷ 25 × 3.5 = 3.36; wear 24 × 0.10 = 2.40; daily 3.36 + 8 + 2 + 2.40 = 15.76; year 15.76 × 230 = 3624.80;
    // hours 40 ÷ 60 × 230 = 153.333; time 153.333 × 30 = 4600; total 8224.80.
    { values: { miles: 24, mpg: 25, fuel: 3.5, parking: 8, tolls: 2, wear: 0.1, minutes: 40, rate: 30, days: 230 }, expect: { yearTotal: 8224.8, dailyCash: 15.76, fuelDay: 3.36, wearDay: 2.4, yearCash: 3624.8, hours: 153.3333333, timeValue: 4600 }, tolerance: 1e-6 },
    // fuel 10 ÷ 20 × 4 = 2; wear 0; daily 2; year 2 × 100 = 200; hours 30 ÷ 60 × 100 = 50; time 0; total 200.
    { values: { miles: 10, mpg: 20, fuel: 4, parking: 0, tolls: 0, wear: 0, minutes: 30, rate: 0, days: 100 }, expect: { yearTotal: 200, dailyCash: 2, yearCash: 200, hours: 50, timeValue: 0 }, tolerance: 1e-9 },
  ],
});
