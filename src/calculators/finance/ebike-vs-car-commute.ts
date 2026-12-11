import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 0) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'ebike-vs-car-commute',
  title: 'E-Bike vs Car Commute Calculator',
  category: 'finance',
  description: 'Compare a year of commuting by car with an e-bike, see how much you could save and how many months the e-bike takes to pay for itself.',
  keywords: ['ebike vs car commute', 'is an e-bike worth it', 'e-bike commute savings', 'electric bike payback', 'cost of commuting by car vs bike'],
  updated: '2026-12-11',
  inputs: [
    { id: 'miles', label: 'One-way commute', type: 'number', suffix: 'miles', default: 8, min: 0, step: 0.5, info: 'Distance from home to work in one direction.' },
    { id: 'daysPerWeek', label: 'Commute days per week', type: 'number', default: 5, min: 0, max: 7, step: 1, info: 'Days you would really ride. Lower it for rainy, snowy or heavy-load days.' },
    { id: 'weeks', label: 'Commute weeks per year', type: 'number', default: 48, min: 0, max: 52, step: 1, info: 'Weeks you commute, after holidays and time off.' },
    { id: 'carRate', label: 'Car running cost per mile', type: 'number', prefix: '$', default: 0.6, min: 0, step: 0.01, info: 'Your own all-in figure: fuel, tires, maintenance and depreciation. Fixed costs such as insurance only count if you would sell or skip the car.' },
    { id: 'parking', label: 'Parking and tolls per commute day', type: 'number', prefix: '$', default: 5, min: 0, step: 0.5, info: 'Daily parking, tolls and similar charges for driving.' },
    { id: 'bikeRate', label: 'E-bike running cost per mile', type: 'number', prefix: '$', default: 0.04, min: 0, step: 0.01, info: 'Charging, tires and upkeep per mile.' },
    { id: 'price', label: 'E-bike price', type: 'number', prefix: '$', default: 1800, min: 0, step: 50, info: 'What the e-bike and any must-have gear (lock, helmet, lights) cost.' },
  ],
  outputs: [
    { id: 'saving', label: 'Saving per year', format: 'currency', primary: true, info: 'Yearly car cost minus yearly e-bike running cost. Negative means the car is cheaper.' },
    { id: 'car', label: 'Car cost per year', format: 'currency', info: 'Miles per year times the car rate, plus parking and tolls on each commute day.' },
    { id: 'bike', label: 'E-bike cost per year', format: 'currency', info: 'Miles per year times the e-bike rate. The purchase price is not included here.' },
    { id: 'yearMiles', label: 'Commute miles per year', format: 'number', precision: 0, suffix: 'miles', info: 'Two trips a day: 2 × one-way miles × commute days.' },
    { id: 'payback', label: 'Payback time', format: 'number', precision: 1, suffix: 'months', info: 'E-bike price ÷ yearly saving × 12. Blank when the e-bike does not save money.' },
  ],
  compute: (v) => {
    const miles = num(v.miles);
    const dpw = num(v.daysPerWeek);
    const weeks = num(v.weeks);
    const carRate = num(v.carRate);
    const parking = num(v.parking);
    const bikeRate = num(v.bikeRate);
    const price = num(v.price);
    if (miles === null || dpw === null || weeks === null || carRate === null || parking === null || bikeRate === null || price === null) return { saving: null };
    if (miles < 0 || dpw < 0 || weeks < 0 || carRate < 0 || parking < 0 || bikeRate < 0 || price < 0) return { saving: null };
    const days = dpw * weeks;
    const yearMiles = 2 * miles * days;
    const car = yearMiles * carRate + days * parking;
    const bike = yearMiles * bikeRate;
    const saving = car - bike;
    const payback = saving > 0 ? (price / saving) * 12 : null;
    const good = saving > 0;
    return {
      saving,
      car,
      bike,
      yearMiles,
      payback,
      tone: saving > 0 ? ('good' as const) : saving === 0 ? ('ok' as const) : ('bad' as const),
      badge: saving > 0 ? 'E-bike is cheaper' : saving === 0 ? 'Costs the same' : 'Car is cheaper',
      note: good
        ? `Commuting ${fmt(yearMiles)} miles a year costs $${fmt(car, 2)} by car and $${fmt(bike, 2)} by e-bike, a saving of $${fmt(saving, 2)}. A $${fmt(price)} e-bike pays for itself in about ${fmt(payback as number, 1)} months.`
        : `By these numbers the e-bike does not save money: the car costs $${fmt(car, 2)} a year and the e-bike $${fmt(bike, 2)}, so it never pays back.`,
      chart: {
        type: 'bar',
        title: 'Commuting cost per year',
        categories: ['Car', 'E-bike'],
        series: [{ name: 'Per year', values: [car, bike] }],
        format: { format: 'currency' },
        highlight: bike < car ? 1 : 0,
      },
      steps: [
        `Commute days = ${fmt(dpw)} × ${fmt(weeks)} = ${fmt(days)}`,
        `Miles per year = 2 × ${fmt(miles, 1)} × ${fmt(days)} = ${fmt(yearMiles)}`,
        `Car = ${fmt(yearMiles)} × $${fmt(carRate, 2)} + ${fmt(days)} × $${fmt(parking, 2)} = $${fmt(car, 2)}`,
        `E-bike = ${fmt(yearMiles)} × $${fmt(bikeRate, 2)} = $${fmt(bike, 2)}`,
        `Saving = $${fmt(car, 2)} − $${fmt(bike, 2)} = $${fmt(saving, 2)}`,
        payback === null ? 'Payback: never, because there is no saving' : `Payback = $${fmt(price, 2)} ÷ $${fmt(saving, 2)} × 12 = ${fmt(payback, 1)} months`,
      ],
    };
  },
  content: {
    formula: [
      'Commute days = days per week × weeks per year',
      'Miles per year = 2 × one-way miles × commute days',
      'Car cost = miles × car rate + commute days × parking and tolls',
      'E-bike cost = miles × e-bike rate',
      'Payback months = e-bike price ÷ (car cost − e-bike cost) × 12',
    ],
    body: [
      'An e-bike costs a lot up front and almost nothing to run, while a car is the other way round. This calculator turns your commute into a yearly cost for each and shows how many months it takes for the savings to cover the price of the bike.',
      'The biggest input is your car cost per mile. Use your own all-in figure for fuel, tires, maintenance and depreciation. Insurance and registration only belong in it if you would sell the car or drop a second car because of the e-bike.',
      'The tool does not price your time, the weather or how you feel when you arrive. Enter only the days you would honestly ride. Everything runs in your browser, and this is general information, not financial advice.',
    ],
    faq: [
      { q: 'Which car cost per mile should I use?', a: 'Your own all-in figure for fuel, tires, maintenance and depreciation. The default of $0.60 is a round example, not an official rate. Fixed costs such as insurance only count if you would sell or skip the car.' },
      { q: 'Does it allow for bad-weather days?', a: 'Not directly. Lower the commute days per week to the number of days you would really ride, for example 4 instead of 5, and the whole result updates.' },
      { q: 'Is my time included?', a: 'No. Only money is counted. A bike can be faster or slower than driving depending on traffic and route, so compare door-to-door time separately.' },
      { q: 'How is payback worked out?', a: 'The e-bike price divided by the yearly saving, times 12. With the defaults, $1,800 ÷ $3,350.40 × 12 is about 6.4 months. If the saving is zero or negative the result is left blank because it never pays back. This is not financial advice.' },
    ],
  },
  related: ['cost-per-mile', 'real-hourly-wage', 'bike-gear-speed', 'cost-per-use'],
  examples: [
    // days 5×48=240; miles 2×8×240=3,840; car 3,840×0.6=2,304 + 240×5=1,200 → 3,504; bike 3,840×0.04=153.6; saving 3,350.4; payback 1800/3350.4×12=6.44699...
    { values: { miles: 8, daysPerWeek: 5, weeks: 48, carRate: 0.6, parking: 5, bikeRate: 0.04, price: 1800 }, expect: { saving: 3350.4, car: 3504, bike: 153.6, yearMiles: 3840, payback: 6.446991404 }, tolerance: 1e-6 },
    // days 4×25=100; miles 2×5×100=1,000; car 1,000×0.5=500 + 0 = 500; bike 1,000×0.1=100; saving 400; payback 1,200/400×12=36
    { values: { miles: 5, daysPerWeek: 4, weeks: 25, carRate: 0.5, parking: 0, bikeRate: 0.1, price: 1200 }, expect: { saving: 400, car: 500, bike: 100, yearMiles: 1000, payback: 36 }, tolerance: 1e-9 },
  ],
});
