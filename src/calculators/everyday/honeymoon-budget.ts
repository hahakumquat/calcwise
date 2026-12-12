import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const money = (x: number) => `$${(Math.round(x * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default defineCalculator({
  slug: 'honeymoon-budget',
  title: 'Honeymoon Budget Calculator',
  category: 'everyday',
  description: 'Plan your honeymoon budget: add flights, lodging, food, activities and transport, then see the total with a buffer and what to save each month.',
  keywords: ['honeymoon budget calculator', 'how much does a honeymoon cost', 'honeymoon fund', 'honeymoon savings per month', 'honeymoon cost estimate'],
  updated: '2026-12-12',
  inputs: [
    { id: 'nights', label: 'Nights', type: 'number', default: 10, min: 1, step: 1, info: 'How many nights you will be away.' },
    { id: 'flight', label: 'Flight cost per person', type: 'number', default: 900, min: 0, step: 50, prefix: '$', info: 'Return flight for one traveller.' },
    { id: 'travellers', label: 'Travellers', type: 'number', default: 2, min: 1, step: 1, info: 'Number of people flying.' },
    { id: 'lodging', label: 'Lodging per night', type: 'number', default: 220, min: 0, step: 10, prefix: '$', info: 'Hotel or rental for the whole party, per night.' },
    { id: 'daily', label: 'Food and activities per day (whole party)', type: 'number', default: 150, min: 0, step: 10, prefix: '$', info: 'Meals, tours and fun for the whole party, per day. Counted once per night.' },
    { id: 'transport', label: 'Local transport total', type: 'number', default: 300, min: 0, step: 25, prefix: '$', info: 'Trains, taxis, rental car. Add travel insurance or visas here if you want them counted.' },
    { id: 'buffer', label: 'Buffer', type: 'number', default: 10, min: 0, step: 1, suffix: '%', info: 'Extra for exchange rates and surprises. 5 to 15% is a rule of thumb.' },
    { id: 'months', label: 'Months until the trip', type: 'number', default: 8, min: 1, step: 1, info: 'How long you have to save. At least 1.' },
  ],
  outputs: [
    { id: 'total', label: 'Total budget with buffer', format: 'currency', precision: 2, primary: true, info: 'Subtotal × (1 + buffer ÷ 100).' },
    { id: 'subtotal', label: 'Subtotal before buffer', format: 'currency', precision: 2, info: 'Flights + lodging + food and activities + transport.' },
    { id: 'perNight', label: 'Cost per night', format: 'currency', precision: 2, info: 'Total ÷ nights.' },
    { id: 'perMonth', label: 'Savings needed per month', format: 'currency', precision: 2, info: 'Total ÷ months until the trip.' },
  ],
  compute: (v) => {
    const nights = num(v.nights);
    const flight = num(v.flight);
    const trav = num(v.travellers);
    const lodging = num(v.lodging);
    const daily = num(v.daily);
    const transport = num(v.transport);
    const buffer = num(v.buffer);
    const months = num(v.months);
    if ([nights, flight, trav, lodging, daily, transport, buffer, months].some((x) => x === null)) return { total: null };
    const [n, f, t, l, d, tr, b, m] = [nights!, flight!, trav!, lodging!, daily!, transport!, buffer!, months!];
    if ([f, l, d, tr, b].some((x) => x < 0)) return { total: null, error: 'Values cannot be negative.' };
    if (n < 1 || t < 1 || m < 1) return { total: null, error: 'Nights, travellers and months must be at least 1.' };

    const flights = f * t;
    const stay = l * n;
    const fun = d * n;
    const subtotal = flights + stay + fun + tr;
    const total = subtotal * (1 + b / 100);
    const perNight = total / n;
    const perMonth = total / m;
    return {
      total,
      subtotal,
      perNight,
      perMonth,
      tone: 'ok',
      badge: `${money(perMonth)} a month`,
      note: `Save ${money(perMonth)} a month for ${m} months to cover ${money(total)}. This is an estimate from your own numbers, not a quote.`,
      chart: {
        type: 'bar',
        title: 'Where the honeymoon money goes',
        categories: ['Flights', 'Lodging', 'Food and activities', 'Transport', 'Buffer'],
        series: [{ name: 'Cost', values: [flights, stay, fun, tr, total - subtotal].map((x) => +x.toFixed(2)) }],
        format: { format: 'currency', precision: 0 },
        highlight: 1,
      },
      steps: [
        `Flights = ${money(f)} × ${t} = ${money(flights)}; lodging = ${money(l)} × ${n} = ${money(stay)}`,
        `Food and activities = ${money(d)} × ${n} = ${money(fun)}; transport = ${money(tr)}`,
        `Subtotal = ${money(subtotal)}; total = ${money(subtotal)} × (1 + ${b}%) = ${money(total)}`,
        `Per night = ${money(perNight)}; per month = ${money(total)} ÷ ${m} = ${money(perMonth)}`,
      ],
    };
  },
  content: {
    formula: [
      'Subtotal = flight × travellers + lodging × nights + daily spend × nights + local transport',
      'Total = subtotal × (1 + buffer ÷ 100)',
      'Per night = total ÷ nights',
      'Per month = total ÷ months until the trip',
    ],
    body: [
      'A honeymoon is easier to afford when it becomes a monthly number. Enter flights, lodging, daily food and activities, and local transport, add a buffer, and see the total and what to set aside each month.',
      'Example: two flights at $900 are $1,800. Ten nights at $220 are $2,200, and $150 a day for food and activities is $1,500. With $300 of transport the subtotal is $5,800. A 10% buffer makes the total $6,380, or $638 a night. Over 8 months that is $797.50 a month.',
      'Everything is your own estimate. For the wedding itself see the wedding budget calculator. This is an estimate, not financial advice, and everything runs in your browser.',
    ],
    faq: [
      { q: 'Who should pay for the honeymoon?', a: 'Couples split it in different ways: one partner, both, a gift fund or family. The calculator only totals the cost. It is not advice on how to divide it.' },
      { q: 'How much buffer should I add?', a: 'Many people add 5 to 15% for exchange rates and surprises. That is a rule of thumb, so change the field. At 10% the example adds $580 to the $5,800 subtotal.' },
      { q: 'Are travel insurance and visas included?', a: 'No. Add them to the local transport field, or raise the buffer, if you want them counted.' },
      { q: 'How is the monthly saving worked out?', a: 'Total divided by the months until the trip. In the example, $6,380 over 8 months is $797.50 a month. It ignores any interest you earn.' },
    ],
    sources: [],
  },
  related: ['trip-budget', 'wedding-budget', 'travel-insurance-break-even', 'foreign-transaction-fee'],
  examples: [
    // flights 900x2 = 1800; lodging 220x10 = 2200; daily 150x10 = 1500; transport 300 -> 5800; x1.1 = 6380; /10 = 638; /8 = 797.5
    { values: { nights: 10, flight: 900, travellers: 2, lodging: 220, daily: 150, transport: 300, buffer: 10, months: 8 }, expect: { subtotal: 5800, total: 6380, perNight: 638, perMonth: 797.5 }, tolerance: 0.001 },
    // zero buffer, 5 nights, 1 traveller: 500 + 1000 + 500 + 100 = 2100; /5 = 420; /3 = 700
    { values: { nights: 5, flight: 500, travellers: 1, lodging: 200, daily: 100, transport: 100, buffer: 0, months: 3 }, expect: { subtotal: 2100, total: 2100, perNight: 420, perMonth: 700 }, tolerance: 0.001 },
  ],
});
