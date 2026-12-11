import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 0) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'short-term-vs-long-term-rental',
  title: 'Short-Term vs Long-Term Rental Calculator',
  category: 'finance',
  description: 'Compare what a property earns each month as a short-term rental against a long-term tenant, and find the occupancy where the two break even.',
  keywords: ['short term vs long term rental', 'airbnb vs long term tenant', 'airbnb vs long term rental calculator', 'vacation rental break even occupancy', 'house hacking rental comparison'],
  updated: '2026-12-11',
  inputs: [
    { id: 'rate', label: 'Nightly rate', type: 'number', prefix: '$', default: 160, min: 0, step: 5, info: 'Average price per booked night.' },
    { id: 'occupancy', label: 'Occupancy', type: 'number', suffix: '%', default: 60, min: 0, max: 100, step: 1, info: 'Share of nights in the year that are booked.' },
    { id: 'stay', label: 'Average stay', type: 'number', suffix: 'nights', default: 3, min: 1, step: 0.5, info: 'Average nights per booking. It sets how many cleanings you pay for.' },
    { id: 'cleaning', label: 'Cleaning cost per stay', type: 'number', prefix: '$', default: 70, min: 0, step: 5, info: 'What you pay for a turnover clean and laundry after each stay.' },
    { id: 'fee', label: 'Platform fee', type: 'number', suffix: '%', default: 3, min: 0, max: 50, step: 0.5, info: 'Share of booking income taken by the booking platform.' },
    { id: 'extras', label: 'Short-term monthly extras', type: 'number', prefix: '$', default: 350, min: 0, step: 10, info: 'Extra monthly costs that only apply to short-term: utilities, supplies, internet, furnishing upkeep.' },
    { id: 'rent', label: 'Long-term monthly rent', type: 'number', prefix: '$', default: 2400, min: 0, step: 50, info: 'Rent a long-term tenant would pay each month.' },
    { id: 'vacancy', label: 'Long-term vacancy', type: 'number', suffix: 'months a year', default: 0.5, min: 0, max: 12, step: 0.25, info: 'Months per year the property would sit empty between long-term tenants.' },
  ],
  outputs: [
    { id: 'diff', label: 'Short-term minus long-term, per month', format: 'currency', primary: true, info: 'Short-term net minus long-term net each month. Negative means the long-term tenant earns more.' },
    { id: 'strNet', label: 'Short-term net per month', format: 'currency', info: 'Booking income, minus platform fee, cleaning and monthly extras.' },
    { id: 'ltrNet', label: 'Long-term net per month', format: 'currency', info: 'Rent × (12 − vacancy months) ÷ 12.' },
    { id: 'breakEven', label: 'Break-even occupancy', format: 'percent', precision: 1, info: 'Occupancy at which the short-term net equals the long-term net. Above 100% means short-term cannot catch up at this rate.' },
    { id: 'nights', label: 'Nights booked per month', format: 'number', precision: 1, suffix: 'nights', info: '365 × occupancy ÷ 12.' },
  ],
  compute: (v) => {
    const rate = num(v.rate);
    const occ = num(v.occupancy);
    const stay = num(v.stay);
    const cleaning = num(v.cleaning);
    const fee = num(v.fee);
    const extras = num(v.extras);
    const rent = num(v.rent);
    const vacancy = num(v.vacancy);
    if (rate === null || occ === null || stay === null || cleaning === null || fee === null || extras === null || rent === null || vacancy === null) return { diff: null };
    if (rate < 0 || occ < 0 || occ > 100 || stay < 1 || cleaning < 0 || fee < 0 || fee >= 100 || extras < 0 || rent < 0 || vacancy < 0 || vacancy > 12) return { diff: null };
    const nights = (365 * (occ / 100)) / 12;
    const gross = nights * rate;
    const feeAmt = gross * (fee / 100);
    const cleanAmt = (nights / stay) * cleaning;
    const strNet = gross - feeAmt - cleanAmt - extras;
    const ltrNet = (rent * (12 - vacancy)) / 12;
    const diff = strNet - ltrNet;
    const perNight = rate * (1 - fee / 100) - cleaning / stay;
    const beNights = perNight > 0 ? (ltrNet + extras) / perNight : null;
    const breakEven = beNights === null ? null : (beNights * 12) / 365;
    const tie = Math.abs(diff) < 0.005;
    const shortWins = diff > 0;
    return {
      diff,
      strNet,
      ltrNet,
      breakEven,
      nights,
      tone: tie ? ('ok' as const) : shortWins ? ('good' as const) : ('warn' as const),
      badge: tie ? 'About equal' : shortWins ? 'Short-term earns more' : 'Long-term earns more',
      note: tie
        ? `Both options net about $${fmt(ltrNet, 2)} a month.`
        : `${shortWins ? 'Short-term' : 'Long-term'} comes out $${fmt(Math.abs(diff), 2)} a month ahead: $${fmt(strNet, 2)} short-term against $${fmt(ltrNet, 2)} long-term.${
            breakEven === null
              ? ' At this nightly rate and cleaning cost, each booked night earns nothing after costs, so short-term cannot break even.'
              : breakEven > 1
                ? ' Even full occupancy would not match the long-term income.'
                : ` The two break even at ${fmt(breakEven * 100, 1)}% occupancy (${fmt(beNights as number, 1)} nights a month).`
          } Taxes, licences and your time are not included.`,
      chart: {
        type: 'bar',
        title: 'Net income per month',
        categories: ['Short-term', 'Long-term'],
        series: [{ name: 'Per month', values: [strNet, ltrNet] }],
        format: { format: 'currency' },
        highlight: shortWins ? 0 : 1,
      },
      steps: [
        `Nights booked = 365 × ${fmt(occ, 1)}% ÷ 12 = ${fmt(nights, 2)}`,
        `Booking income = ${fmt(nights, 2)} × $${fmt(rate, 2)} = $${fmt(gross, 2)}`,
        `Platform fee = $${fmt(gross, 2)} × ${fmt(fee, 1)}% = $${fmt(feeAmt, 2)}`,
        `Cleaning = ${fmt(nights, 2)} ÷ ${fmt(stay, 1)} × $${fmt(cleaning, 2)} = $${fmt(cleanAmt, 2)}`,
        `Short-term net = $${fmt(gross, 2)} − $${fmt(feeAmt, 2)} − $${fmt(cleanAmt, 2)} − $${fmt(extras, 2)} = $${fmt(strNet, 2)}`,
        `Long-term net = $${fmt(rent, 2)} × (12 − ${fmt(vacancy, 2)}) ÷ 12 = $${fmt(ltrNet, 2)}`,
      ],
    };
  },
  content: {
    formula: [
      'Nights booked per month = 365 × occupancy ÷ 12',
      'Short-term net = nights × rate − platform fee − (nights ÷ stay) × cleaning − monthly extras',
      'Long-term net = rent × (12 − vacancy months) ÷ 12',
      'Break-even nights = (long-term net + extras) ÷ (rate × (1 − fee) − cleaning ÷ stay)',
    ],
    body: [
      'A short-term rental can earn a higher nightly price, but it comes with cleaning after every stay, platform fees, extra utilities and empty nights. A long-term tenant pays less but steadily. This calculator puts both on a monthly basis so you can see which one nets more and how busy the short-term rental has to be to win.',
      'Break-even occupancy is the key number. If you expect to be booked more often than that, short-term comes out ahead on these inputs. If it is above 100%, short-term cannot catch up at your nightly rate.',
      'The mortgage, property tax and insurance are the same either way, so they are left out. Local lodging taxes, permits and licences are not included either, and they vary by city, so check yours. Your own time managing guests is not priced. This is general information, not financial advice.',
    ],
    faq: [
      { q: 'Are taxes and licences included?', a: 'No. Local lodging taxes, permits and income tax vary a lot by place. Check your city’s rules and add any monthly cost to the short-term extras box.' },
      { q: 'Does the mortgage matter?', a: 'Not for the comparison. You pay the same mortgage, property tax and insurance whichever way you rent the place, so they cancel out and are ignored.' },
      { q: 'Is my time included?', a: 'No. Messaging guests, coordinating cleaners and handling problems takes time that is not priced here. If you value it, subtract it from the short-term result.' },
      { q: 'How is break-even occupancy worked out?', a: 'The long-term net plus the short-term extras, divided by what each booked night earns after the platform fee and cleaning. With the defaults that is about 20.1 nights a month, or 66.1% occupancy. It is not financial advice.' },
    ],
  },
  related: ['rental-property-calculator', 'hotel-vs-rental-true-cost', 'break-even', 'cost-per-use', 'sublet-rent-recovery'],
  examples: [
    // nights 365×0.6÷12=18.25; gross 18.25×160=2,920; fee 87.6; cleaning 18.25÷3×70=425.8333; STR 2,920−87.6−425.8333−350=2,056.5667; LTR 2,400×11.5÷12=2,300; diff −243.4333;
    // per night 160×0.97−70÷3=155.2−23.3333=131.8667; break-even nights (2,300+350)÷131.8667=20.09606; occupancy 20.09606×12÷365=0.660692
    { values: { rate: 160, occupancy: 60, stay: 3, cleaning: 70, fee: 3, extras: 350, rent: 2400, vacancy: 0.5 }, expect: { nights: 18.25, strNet: 2056.566666667, ltrNet: 2300, diff: -243.433333333, breakEven: 0.660692273 }, tolerance: 1e-6 },
    // nights 365×0.5÷12=15.2083; gross 1,520.8333; fee 152.0833; cleaning 15.2083÷2×40=304.1667; STR 1,520.8333−152.0833−304.1667−200=864.5833; LTR 1,500; diff −635.4167;
    // per night 100×0.9−20=70; break-even nights (1,500+200)÷70=24.2857; occupancy 24.2857×12÷365=0.798434
    { values: { rate: 100, occupancy: 50, stay: 2, cleaning: 40, fee: 10, extras: 200, rent: 1500, vacancy: 0 }, expect: { nights: 15.208333333, strNet: 864.583333333, ltrNet: 1500, diff: -635.416666667, breakEven: 0.798434442 }, tolerance: 1e-6 },
  ],
});
