import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'one-car-household-savings',
  title: 'One Car vs Two Household Savings Calculator',
  category: 'finance',
  description: 'See what a household saves a year with one car: the second car\'s payment, insurance, fuel and fees, minus what rides and transit would cost.',
  keywords: ['can we get by with one car', 'one car vs two cars cost', 'cost of second car per year', 'save money one car household', 'second car cost'],
  updated: '2026-12-04',
  inputs: [
    { id: 'payment', label: 'Second car payment', type: 'number', prefix: '$', default: 480, min: 0, step: 10, suffix: '/month', info: 'Loan or lease payment. Use 0 if it is paid off.' },
    { id: 'insurance', label: 'Insurance for that car', type: 'number', prefix: '$', default: 165, min: 0, step: 5, suffix: '/month', info: 'The extra premium for having the second car.' },
    { id: 'running', label: 'Fuel and maintenance', type: 'number', prefix: '$', default: 135, min: 0, step: 5, suffix: '/month', info: 'Gas, oil, tires and repairs for that car.' },
    { id: 'fees', label: 'Registration and fees', type: 'number', prefix: '$', default: 600, min: 0, step: 25, suffix: '/year', info: 'Registration, inspection, parking permits and similar yearly costs.' },
    { id: 'rides', label: 'Rides and transit instead', type: 'number', prefix: '$', default: 150, min: 0, step: 10, suffix: '/month', info: 'What you expect to spend on rideshare, transit or rentals to replace the trips.' },
  ],
  outputs: [
    { id: 'saving', label: 'Net saving per year', format: 'currency', primary: true, info: 'Second car cost per year minus replacement rides per year.' },
    { id: 'savingMonth', label: 'Net saving per month', format: 'currency', info: 'Yearly saving ÷ 12.' },
    { id: 'carYear', label: 'Second car cost per year', format: 'currency', info: '12 × (payment + insurance + running) + fees.' },
    { id: 'ridesYear', label: 'Replacement rides per year', format: 'currency', info: '12 × monthly rides and transit.' },
  ],
  compute: (v) => {
    const p = num(v.payment), i = num(v.insurance), r = num(v.running), f = num(v.fees), d = num(v.rides);
    if ([p, i, r, f, d].some((x) => x === null)) return { saving: null };
    if ([p, i, r, f, d].some((x) => (x as number) < 0)) return { saving: null, error: 'Amounts cannot be negative.' };
    const P = p as number, I = i as number, R = r as number, F = f as number, D = d as number;
    const carYear = 12 * (P + I + R) + F;
    const ridesYear = 12 * D;
    const saving = carYear - ridesYear;
    const savingMonth = saving / 12;
    const good = saving > 0;
    return {
      saving, savingMonth, carYear, ridesYear,
      tone: good ? 'good' : 'warn',
      badge: good ? `Saves $${fmt(saving, 0)} a year` : `Costs $${fmt(-saving, 0)} a year more`,
      note: good
        ? `The second car costs $${fmt(carYear)} a year; replacing its trips costs $${fmt(ridesYear)}. This ignores any money you would get from selling the car.`
        : `Replacing the second car's trips would cost more than keeping it at these numbers. This ignores any money you would get from selling the car.`,
      chart: {
        type: 'bar' as const,
        title: 'Cost per year',
        categories: ['Keep second car', 'Rides instead'],
        series: [{ name: 'Per year', values: [carYear, ridesYear] }],
        format: { format: 'currency' as const },
        highlight: 0,
      },
      steps: [
        `Car cost = 12 × ($${fmt(P, 0)} + $${fmt(I, 0)} + $${fmt(R, 0)}) + $${fmt(F, 0)} = $${fmt(carYear)}`,
        `Rides = 12 × $${fmt(D, 0)} = $${fmt(ridesYear)}`,
        `Saving = $${fmt(carYear)} − $${fmt(ridesYear)} = $${fmt(saving)} a year ($${fmt(savingMonth)} a month)`,
      ],
    };
  },
  content: {
    formula: [
      'Second car per year = 12 × (payment + insurance + fuel and maintenance) + yearly fees',
      'Rides per year = 12 × monthly rides and transit',
      'Net saving = second car per year − rides per year',
    ],
    body: [
      'A second car is easy to count by its payment and easy to undercount by everything else. This calculator adds the payment, insurance, fuel, maintenance and yearly fees, then subtracts what you would spend on rides, transit or the odd rental if you went down to one car.',
      'It ignores what you would get from selling the car, depreciation and the convenience you give up. Use your own bills for the most honest answer.',
      'Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'How much does a second car cost per year?', a: 'With the defaults it is 12 × ($480 + $165 + $135) + $600 = $9,960 a year, or $830 a month.' },
      { q: 'What do we save by going to one car?', a: 'Replacing the trips with $150 a month of rides and transit costs $1,800 a year, so the net saving is $9,960 − $1,800 = $8,160 a year, or $680 a month.' },
      { q: 'Does this include selling the car?', a: 'No. Sale proceeds would be a one-off extra on top of the yearly saving.' },
      { q: 'What if I drive a lot?', a: 'Raise the rides figure. If replacement trips cost more than the second car, the result turns negative and keeping it wins.' },
    ],
  },
  related: ['keep-vs-replace-car', 'car-affordability', 'rideshare-vs-own-car', 'commute-cost', 'car-payment-redirect-growth'],
  examples: [
    // carYear = 12*(480+165+135)+600 = 9960; rides 1800; saving 8160; month 680
    { values: { payment: 480, insurance: 165, running: 135, fees: 600, rides: 150 }, expect: { carYear: 9960, ridesYear: 1800, saving: 8160, savingMonth: 680 }, tolerance: 1e-6 },
  ],
});
