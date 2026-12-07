import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import type { ChartSpec } from '../../lib/types';

const r2 = (x: number) => Math.round(x * 100) / 100;
const usd = (x: number) => '$' + x.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default defineCalculator({
  slug: 'hotel-vs-rental-true-cost',
  title: 'Hotel vs Vacation Rental True Cost Calculator',
  category: 'everyday',
  description: 'Compare a hotel and a vacation rental after resort fees, cleaning fees, service fees, tax and parking. See the all-in cost per night and the break-even stay.',
  keywords: ['hotel vs airbnb cost', 'vacation rental true cost', 'resort fee calculator', 'airbnb cleaning fee per night', 'hotel or rental cheaper', 'all-in nightly cost'],
  updated: '2026-11-28',
  inputs: [
    { id: 'nights', label: 'Nights', type: 'number', default: 4, min: 1, step: 1, info: 'How many nights you will stay.' },
    { id: 'hRate', label: 'Hotel nightly rate', type: 'number', default: 150, min: 0, step: 5, prefix: '$', info: 'The room rate before fees and tax, from your quote.' },
    { id: 'hFee', label: 'Hotel resort or destination fee per night', type: 'number', default: 35, min: 0, step: 1, prefix: '$', info: 'Example amount. Enter the mandatory daily fee on your quote, or 0 if there is none.' },
    { id: 'hTax', label: 'Hotel tax', type: 'number', default: 14, min: 0, max: 50, step: 0.5, suffix: '%', info: 'Example rate. Applied to the rate plus the resort fee. Tax rules differ by place, so use your quote.' },
    { id: 'hPark', label: 'Hotel parking per night', type: 'number', default: 25, min: 0, step: 1, prefix: '$', info: 'Example amount. Treated as untaxed here. Enter 0 if parking is free or you have no car.' },
    { id: 'rRate', label: 'Rental nightly rate', type: 'number', default: 120, min: 0, step: 5, prefix: '$', info: 'The nightly price before cleaning, service fee and tax.' },
    { id: 'rClean', label: 'Rental cleaning fee (one time)', type: 'number', default: 90, min: 0, step: 5, prefix: '$', info: 'Charged once per stay, not per night.' },
    { id: 'rService', label: 'Rental service fee', type: 'number', default: 14, min: 0, max: 50, step: 0.5, suffix: '%', info: 'Example rate. Applied to the nightly total plus the cleaning fee. Check your checkout page.' },
    { id: 'rTax', label: 'Rental tax', type: 'number', default: 10, min: 0, max: 50, step: 0.5, suffix: '%', info: 'Example rate. Applied to the amount including the service fee. Tax rules differ by place.' },
    { id: 'rExtra', label: 'Rental extra costs per night', type: 'number', default: 0, min: 0, step: 1, prefix: '$', info: 'Parking, supplies or anything else you pay per night at the rental. Treated as untaxed.' },
  ],
  outputs: [
    { id: 'saving', label: 'Difference for the stay', format: 'currency', primary: true, info: 'The gap between the two all-in totals. The badge says which option is cheaper.' },
    { id: 'hotelNight', label: 'Hotel all-in per night', format: 'currency', info: '(Rate + resort fee) × (1 + tax) + parking.' },
    { id: 'hotelTotal', label: 'Hotel total', format: 'currency', info: 'Hotel all-in per night times nights.' },
    { id: 'rentalNight', label: 'Rental all-in per night', format: 'currency', info: 'Rental total divided by nights.' },
    { id: 'rentalTotal', label: 'Rental total', format: 'currency', info: '(Nightly × nights + cleaning) × (1 + service) × (1 + tax) + extras × nights.' },
    { id: 'breakEven', label: 'Break-even stay', precision: 2, suffix: 'nights', info: 'Nights at which the two totals are equal. Longer than this, the rental is cheaper. Shown only when the rental gets cheaper with a long enough stay.' },
  ],
  compute: (v) => {
    const n = num(v.nights), hRate = num(v.hRate), hFee = num(v.hFee), hTax = num(v.hTax), hPark = num(v.hPark);
    const rRate = num(v.rRate), rClean = num(v.rClean), rService = num(v.rService), rTax = num(v.rTax), rExtra = num(v.rExtra);
    if ([n, hRate, hFee, hTax, hPark, rRate, rClean, rService, rTax, rExtra].some((x) => x === null)) return { saving: null };
    if (n! < 1) return { saving: null, error: 'Enter at least one night.' };
    if ([hRate, hFee, hTax, hPark, rRate, rClean, rService, rTax, rExtra].some((x) => x! < 0)) return { saving: null, error: 'Prices, fees and tax rates cannot be negative.' };

    const hotelNight = (hRate! + hFee!) * (1 + hTax! / 100) + hPark!;
    const hotelTotal = hotelNight * n!;
    const k = (1 + rService! / 100) * (1 + rTax! / 100);
    const rentalTotal = (rRate! * n! + rClean!) * k + rExtra! * n!;
    const rentalNight = rentalTotal / n!;
    const rentalFixed = rClean! * k;
    const rentalVar = rRate! * k + rExtra!;
    const gap = hotelNight - rentalVar;
    const breakEven = gap > 1e-9 && rentalFixed > 0 ? rentalFixed / gap : null;
    const diff = hotelTotal - rentalTotal; // positive: rental cheaper
    const cheaper = Math.abs(diff) < 0.005 ? 'Tie' : diff > 0 ? 'Rental' : 'Hotel';

    const out: Record<string, number | string | ChartSpec | string[]> = {
      saving: Math.abs(diff),
      hotelNight,
      hotelTotal,
      rentalNight,
      rentalTotal,
      tone: cheaper === 'Tie' ? ('ok' as const) : ('good' as const),
      badge: cheaper === 'Tie' ? 'Same all-in cost' : `${cheaper} is ${usd(Math.abs(diff))} cheaper`,
      note: `Hotel ${usd(hotelNight)} a night against rental ${usd(rentalNight)} a night, all-in. Fee and tax rules differ by place, and every rate, fee and percentage is your own quote or an editable example. Nothing is looked up. Rooms and space are not equal, so price is only part of the choice.`,
      chart: {
        type: 'bar',
        title: 'All-in cost per night',
        categories: ['Hotel', 'Rental'],
        series: [{ name: 'Per night', values: [hotelNight, rentalNight] }],
        format: { format: 'currency' },
        highlight: diff > 0 ? 1 : 0,
      },
      steps: [
        `Hotel night = (${usd(hRate!)} + ${usd(hFee!)}) × ${r2(1 + hTax! / 100)} + ${usd(hPark!)} = ${usd(hotelNight)}`,
        `Hotel total = ${usd(hotelNight)} × ${n} = ${usd(hotelTotal)}`,
        `Rental before extras = (${usd(rRate!)} × ${n} + ${usd(rClean!)}) × ${r2(1 + rService! / 100)} × ${r2(1 + rTax! / 100)} = ${usd((rRate! * n! + rClean!) * k)}`,
        `Rental total = that + ${usd(rExtra!)} × ${n} = ${usd(rentalTotal)} (${usd(rentalNight)} a night)`,
        breakEven === null ? 'No break-even: the rental does not get cheaper with a longer stay on these numbers.' : `Break-even = ${usd(rentalFixed)} ÷ (${usd(hotelNight)} − ${usd(rentalVar)}) = ${r2(breakEven)} nights`,
      ],
    };
    if (breakEven !== null) out.breakEven = breakEven;
    return out;
  },
  content: {
    formula: [
      'Hotel night = (rate + resort fee) × (1 + tax) + parking',
      'Rental total = (nightly × nights + cleaning) × (1 + service fee) × (1 + tax) + extras × nights',
      'Break-even nights = rental fixed part ÷ (hotel night − rental cost per night excluding the one-time fee)',
    ],
    body: [
      'A low nightly rate is not the price you pay. Hotels add resort fees, tax and parking; vacation rentals add a cleaning fee, a service fee and tax. This calculator puts both on the same footing: the all-in cost per night and for the whole stay.',
      'The cleaning fee is charged once, so it weighs less the longer you stay. That is why a rental often loses on a one-night trip and wins on a week. The break-even figure shows the stay length where the totals cross.',
      'Every percentage and fee in the form is an editable example, not a rule. Fees, tax bases and what counts as taxable differ by place, so enter the numbers from your own quote or checkout page. No prices are looked up and nothing you type leaves your browser.',
    ],
    faq: [
      { q: 'What is the all-in cost per night of the hotel?', a: 'With the defaults, (150 + 35) × 1.14 + 25 = $235.90 a night, or $943.60 for 4 nights.' },
      { q: 'What does the rental cost on the same defaults?', a: '(120 × 4 + 90) = 570, times 1.14 for the service fee is 649.80, times 1.10 for tax is $714.78 in total, or $178.70 a night. That is $228.82 less than the hotel.' },
      { q: 'How is break-even worked out?', a: 'The rental one-time part is 90 × 1.14 × 1.10 = $112.86. The rental costs $150.48 a night on top of that, and the hotel $235.90, so the gap is $85.42 a night. 112.86 ÷ 85.42 = 1.32 nights: from 2 nights the rental is cheaper.' },
      { q: 'Why is there sometimes no break-even?', a: 'If the rental per-night cost is as high as or higher than the hotel night, a longer stay never makes the rental cheaper, so the field is left out.' },
      { q: 'Are these fee rates standard?', a: 'No. The 14 percent, 10 percent, $35 and $25 figures are examples. Use the amounts on your own quote.' },
    ],
    sources: [],
  },
  related: ['trip-budget', 'house-guest-cost', 'gaming-pc-electricity-cost'],
  examples: [
    // hotel night = 185 x 1.14 + 25 = 235.90; total 943.60. rental = 570 x 1.14 x 1.10 = 714.78; /4 = 178.695
    // diff 228.82; fixed 90 x 1.254 = 112.86; var 120 x 1.254 = 150.48; gap 85.42; 112.86/85.42 = 1.321237
    { values: { nights: 4, hRate: 150, hFee: 35, hTax: 14, hPark: 25, rRate: 120, rClean: 90, rService: 14, rTax: 10, rExtra: 0 }, expect: { saving: 228.82, hotelNight: 235.9, hotelTotal: 943.6, rentalNight: 178.695, rentalTotal: 714.78, breakEven: 112.86 / 85.42 }, tolerance: 1e-6 },
    // no fees, no tax: hotel 100/night x 1 = 100; rental 80 + 40 cleaning = 120 -> hotel $20 cheaper; gap 20, fixed 40 -> 2 nights
    { values: { nights: 1, hRate: 100, hFee: 0, hTax: 0, hPark: 0, rRate: 80, rClean: 40, rService: 0, rTax: 0, rExtra: 0 }, expect: { saving: 20, hotelNight: 100, hotelTotal: 100, rentalNight: 120, rentalTotal: 120, breakEven: 2 }, tolerance: 1e-9 },
  ],
});
