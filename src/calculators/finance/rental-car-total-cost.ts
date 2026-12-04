import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'rental-car-total-cost',
  title: 'Rental Car Total Cost Calculator',
  category: 'finance',
  description: 'Add the daily rate, taxes and fees, insurance and fuel to see what a rental car really costs for your trip, and what each day works out to.',
  keywords: ['rental car total cost', 'how much does a rental car really cost', 'rental car fees calculator', 'rental car cost with insurance and gas', 'rental car cost per day'],
  updated: '2026-12-04',
  inputs: [
    { id: 'days', label: 'Rental days', type: 'number', default: 3, min: 0, step: 1, info: 'Number of rental days you will be charged for.' },
    { id: 'rate', label: 'Daily rate', type: 'number', prefix: '$', default: 42, min: 0, step: 0.5, info: 'The base daily price shown in the booking, before taxes and fees.' },
    { id: 'feePct', label: 'Taxes and fees', type: 'number', suffix: '%', default: 22, min: 0, step: 0.5, info: 'Taxes and fees as a percent of the base rental. This varies by location and renter, so check the quote.' },
    { id: 'insurance', label: 'Insurance per day', type: 'number', prefix: '$', default: 14.5, min: 0, step: 0.5, info: 'Any daily coverage you add. Use 0 if your own policy or card covers you.' },
    { id: 'miles', label: 'Miles driven', type: 'number', default: 180, min: 0, step: 1, info: 'Total miles you expect to drive during the rental.' },
    { id: 'mpg', label: 'Fuel economy', type: 'number', suffix: 'mpg', default: 28, min: 1, step: 1, info: 'Miles per gallon of the car you will rent.' },
    { id: 'gas', label: 'Gas price per gallon', type: 'number', prefix: '$', default: 3.4, min: 0, step: 0.01, info: 'The price you expect to pay when you refuel.' },
  ],
  outputs: [
    { id: 'total', label: 'Total rental cost', format: 'currency', primary: true, info: 'Base rental + taxes and fees + insurance + fuel.' },
    { id: 'base', label: 'Base rental', format: 'currency', info: 'Days × daily rate.' },
    { id: 'fees', label: 'Taxes and fees', format: 'currency', info: 'Base rental × fee percent.' },
    { id: 'insTotal', label: 'Insurance', format: 'currency', info: 'Days × insurance per day.' },
    { id: 'fuel', label: 'Fuel', format: 'currency', info: 'Miles ÷ mpg × gas price.' },
    { id: 'perDay', label: 'Real cost per day', format: 'currency', info: 'Total cost ÷ rental days.' },
  ],
  compute: (v) => {
    const d = num(v.days), r = num(v.rate), p = num(v.feePct), i = num(v.insurance), mi = num(v.miles), mp = num(v.mpg), g = num(v.gas);
    if ([d, r, p, i, mi, mp, g].some((x) => x === null)) return { total: null };
    if ([d, r, p, i, mi, g].some((x) => (x as number) < 0) || (mp as number) <= 0) return { total: null, error: 'Enter zero or more for days, prices and miles, and an mpg above 0.' };
    const days = d as number, rate = r as number, pct = p as number, ins = i as number, miles = mi as number, mpg = mp as number, gas = g as number;
    const base = days * rate;
    const fees = base * (pct / 100);
    const insTotal = days * ins;
    const fuel = (miles / mpg) * gas;
    const total = base + fees + insTotal + fuel;
    const perDay = days > 0 ? total / days : null;
    const extras = total - base;
    return {
      total,
      base,
      fees,
      insTotal,
      fuel,
      perDay,
      tone: 'ok' as const,
      badge: perDay !== null ? `About $${fmt(perDay)} a day all in` : `$${fmt(total)} all in`,
      note: `The $${fmt(base)} base rental grows to $${fmt(total)} once fees, insurance and fuel are added, which is $${fmt(extras)} on top of the headline price. Fees and insurance vary by renter and location, so use the numbers from your own quote.`,
      chart: {
        type: 'bar' as const,
        title: 'Where the money goes',
        categories: ['Base rental', 'Taxes and fees', 'Insurance', 'Fuel'],
        series: [{ name: 'Cost', values: [base, fees, insTotal, fuel] }],
        format: { format: 'currency' as const },
        highlight: 0,
      },
      steps: [
        `Base = ${fmt(days, 0)} days × $${fmt(rate)} = $${fmt(base)}`,
        `Taxes and fees = $${fmt(base)} × ${fmt(pct, 1)}% = $${fmt(fees)}`,
        `Insurance = ${fmt(days, 0)} days × $${fmt(ins)} = $${fmt(insTotal)}`,
        `Fuel = ${fmt(miles, 0)} miles ÷ ${fmt(mpg, 0)} mpg × $${fmt(gas)} = $${fmt(fuel)}`,
        `Total = $${fmt(base)} + $${fmt(fees)} + $${fmt(insTotal)} + $${fmt(fuel)} = $${fmt(total)}`,
      ],
    };
  },
  content: {
    formula: [
      'Base rental = days × daily rate',
      'Taxes and fees = base rental × fee percent',
      'Insurance = days × insurance per day',
      'Fuel = miles ÷ mpg × gas price per gallon',
      'Total = base + taxes and fees + insurance + fuel',
    ],
    body: [
      'The daily rate in a rental car ad is only the start. Taxes, airport and facility fees, optional insurance and the fuel you burn all add to the final bill. This calculator adds each piece so you can compare the real cost, not just the headline price.',
      'Taxes and fees depend on the location and the renter, and so does insurance. Some people are already covered by their own policy or a credit card and add nothing, while others buy daily coverage. Enter the percent and daily amount from your own quote, or 0 if you decline.',
      "Fuel is estimated from the miles you expect to drive, the car's miles per gallon and the gas price. Everything runs in your browser and nothing is saved.",
    ],
    faq: [
      { q: 'How much does a rental car really cost?', a: 'For 3 days at $42 a day, 22% taxes and fees, $14.50 a day insurance and 180 miles at 28 mpg and $3.40 a gallon, the total is $219.08. That is about $73.03 a day against a $42 headline rate.' },
      { q: 'How are taxes and fees worked out?', a: 'As a percent of the base rental. The base is 3 × $42 = $126.00, and 22% of that is $27.72.' },
      { q: 'How is insurance counted?', a: 'Days times the daily amount: 3 × $14.50 = $43.50. Insurance varies by renter, so enter 0 if your own policy or card covers you.' },
      { q: 'How is the fuel cost worked out?', a: 'Miles divided by mpg gives gallons, then multiply by the gas price: 180 ÷ 28 = 6.43 gallons, times $3.40 is $21.86.' },
      { q: 'Are my fees the same as the example?', a: 'Not necessarily. Taxes, fees and insurance differ by location and renter, so use the percent and amounts from your own booking.' },
    ],
  },
  related: ['airport-parking-vs-rideshare', 'drive-vs-fly-cost', 'gas-cost', 'cost-per-mile', 'rideshare-vs-own-car'],
  examples: [
    // base = 3 × 42 = 126; fees = 126 × 0.22 = 27.72; insurance = 3 × 14.5 = 43.5; fuel = 180 / 28 × 3.4 = 21.857142...; total = 219.077142...; per day = 73.025714...
    { values: { days: 3, rate: 42, feePct: 22, insurance: 14.5, miles: 180, mpg: 28, gas: 3.4 }, expect: { base: 126, fees: 27.72, insTotal: 43.5, fuel: 21.857142857, total: 219.077142857, perDay: 73.025714286 }, tolerance: 1e-6 },
    // base = 1 × 50 = 50; fees = 0; insurance = 0; fuel = 100 / 25 × 4 = 16; total = 66
    { values: { days: 1, rate: 50, feePct: 0, insurance: 0, miles: 100, mpg: 25, gas: 4 }, expect: { base: 50, fees: 0, insTotal: 0, fuel: 16, total: 66, perDay: 66 }, tolerance: 1e-9 },
  ],
});
