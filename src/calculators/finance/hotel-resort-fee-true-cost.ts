import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'hotel-resort-fee-true-cost',
  title: 'Hotel Resort Fee True Cost Calculator',
  category: 'finance',
  description: 'Add the resort fee and hotel tax to the advertised nightly rate to see the real price per night and for the whole stay.',
  keywords: ['hotel resort fee calculator', 'real hotel price with resort fee', 'hotel total cost with taxes and fees', 'resort fee true cost per night', 'hotel price after fees'],
  updated: '2026-12-05',
  inputs: [
    { id: 'rate', label: 'Advertised nightly rate', type: 'number', prefix: '$', default: 129, min: 0, step: 1, info: 'The headline price per night before fees and tax.' },
    { id: 'fee', label: 'Resort fee per night', type: 'number', prefix: '$', default: 35, min: 0, step: 1, info: 'Mandatory daily fee shown at checkout. Enter 0 if there is none.' },
    { id: 'tax', label: 'Hotel tax rate', type: 'number', suffix: '%', default: 12, min: 0, max: 50, step: 0.5, info: 'Combined hotel occupancy and sales tax. Applied to the rate plus the fee, as many places do. Check your booking.' },
    { id: 'nights', label: 'Nights', type: 'number', default: 3, min: 1, step: 1, info: 'Length of the stay.' },
  ],
  outputs: [
    { id: 'total', label: 'Total for the stay', format: 'currency', primary: true, info: '(Rate + fee) × (1 + tax) × nights.' },
    { id: 'perNight', label: 'Real price per night', format: 'currency', info: '(Rate + fee) × (1 + tax).' },
    { id: 'extra', label: 'Extra over the advertised price', format: 'currency', info: 'Total minus advertised rate × nights.' },
    { id: 'pct', label: 'Markup on the headline rate', format: 'percent', precision: 1, info: 'Extra ÷ (advertised rate × nights). Blank if the rate is 0.' },
  ],
  compute: (v) => {
    const r = num(v.rate), f = num(v.fee), t = num(v.tax), n = num(v.nights);
    if ([r, f, t, n].some((x) => x === null)) return { total: null };
    const R = r as number, F = f as number, T = t as number, N = n as number;
    if (R < 0 || F < 0 || T < 0) return { total: null, error: 'Enter a rate, fee and tax of zero or more.' };
    if (N <= 0) return { total: null, error: 'Nights must be more than 0.' };
    const perNight = (R + F) * (1 + T / 100);
    const total = perNight * N;
    const advertised = R * N;
    const extra = total - advertised;
    const pct = advertised > 0 ? extra / advertised : null;
    return {
      total, perNight, extra, pct,
      badge: `$${fmt(perNight)} a night, not $${fmt(R)}`,
      chart: { type: 'bar' as const, title: 'Advertised vs real, per night', categories: ['Advertised', 'Real'], series: [{ name: 'Per night', values: [+R.toFixed(2), +perNight.toFixed(2)] }], format: { format: 'currency' as const } },
      note: 'Some places tax only the room rate, or add other charges such as parking. Use the totals on your booking page as the final word.',
      steps: [
        `Before tax per night = $${fmt(R)} + $${fmt(F)} = $${fmt(R + F)}`,
        `Real per night = $${fmt(R + F)} × ${fmt(1 + T / 100, 3)} = $${fmt(perNight)}`,
        `Stay total = $${fmt(perNight)} × ${fmt(N, 0)} nights = $${fmt(total)}`,
        `Extra = $${fmt(total)} − $${fmt(advertised)} = $${fmt(extra)}`,
      ],
    };
  },
  content: {
    formula: [
      'Real price per night = (advertised rate + resort fee) × (1 + tax rate)',
      'Total for the stay = real price per night × nights',
      'Extra = total − advertised rate × nights',
      'Markup = extra ÷ (advertised rate × nights)',
    ],
    body: [
      'Hotels often advertise a low nightly rate and add a mandatory resort fee at checkout. This calculator puts the fee and tax on top of the headline price so two hotels can be compared fairly.',
      'Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'How much does a resort fee add to a hotel stay?', a: 'With the defaults, a $129 room with a $35 fee and 12% tax is $183.68 a night, so 3 nights cost $551.04 instead of the advertised $387.00.' },
      { q: 'Is tax charged on the resort fee?', a: 'In many places yes, which is how this calculator treats it. Rules differ by location, so check the breakdown on your booking page.' },
      { q: 'How do I compare a hotel with a fee to one without?', a: 'Run both through this calculator and compare the real price per night, not the headline rate.' },
    ],
  },
  related: ['concert-ticket-all-in-cost', 'rental-car-total-cost', 'airport-parking-vs-rideshare', 'late-fee-true-cost', 'true-cost-of-employee'],
  examples: [
    // perNight 164*1.12=183.68; total 551.04; extra 551.04-387=164.04; pct 164.04/387
    { values: { rate: 129, fee: 35, tax: 12, nights: 3 }, expect: { perNight: 183.68, total: 551.04, extra: 164.04, pct: 164.04 / 387 }, tolerance: 1e-6 },
    // no fee, 10% tax, 2 nights at $100: perNight 110; total 220; extra 20; pct 0.1
    { values: { rate: 100, fee: 0, tax: 10, nights: 2 }, expect: { perNight: 110, total: 220, extra: 20, pct: 0.1 }, tolerance: 1e-6 },
  ],
});
