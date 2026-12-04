import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'esim-vs-roaming-cost',
  title: 'eSIM vs Roaming Day Pass Cost Calculator',
  category: 'finance',
  description: 'Compare a daily roaming pass with a travel eSIM plan for your trip, see what you save, and find how many days it takes before the eSIM wins.',
  keywords: ['esim vs international roaming cost', 'esim vs roaming day pass', 'is a travel esim worth it', 'roaming day pass vs esim', 'esim break even days'],
  updated: '2026-12-04',
  inputs: [
    { id: 'days', label: 'Trip length in days', type: 'number', default: 9, min: 0, step: 1, info: 'Days you will need mobile data abroad.' },
    { id: 'pass', label: 'Roaming day-pass price', type: 'number', prefix: '$', default: 10, min: 0, step: 0.5, info: 'What your carrier charges per day of roaming. Check your own plan.' },
    { id: 'esim', label: 'Travel eSIM plan price', type: 'number', prefix: '$', default: 26, min: 0, step: 1, info: 'The price of the eSIM plan that covers your trip.' },
  ],
  outputs: [
    { id: 'savings', label: 'eSIM saves you', format: 'currency', primary: true, info: 'Roaming total minus eSIM price. Negative means roaming is cheaper.' },
    { id: 'roaming', label: 'Roaming total', format: 'currency', info: 'Trip days × day-pass price.' },
    { id: 'esimTotal', label: 'eSIM total', format: 'currency', info: 'The eSIM plan price you entered.' },
    { id: 'breakEvenDays', label: 'Break-even trip length', format: 'number', precision: 0, suffix: 'days', info: 'eSIM price ÷ day-pass price, rounded up to a whole day. Trips this long or longer favour the eSIM.' },
  ],
  compute: (v) => {
    const d = num(v.days), p = num(v.pass), e = num(v.esim);
    if ([d, p, e].some((x) => x === null)) return { savings: null };
    if ([d, p, e].some((x) => (x as number) < 0)) return { savings: null, error: 'Enter zero or more for days and prices.' };
    const days = d as number, pass = p as number, esim = e as number;
    const roaming = days * pass;
    const savings = roaming - esim;
    const breakEvenDays = pass > 0 ? Math.ceil(esim / pass) : null;
    const esimWins = savings > 0;
    const tie = savings === 0;
    return {
      savings,
      roaming,
      esimTotal: esim,
      breakEvenDays,
      tone: esimWins || tie ? 'good' : 'warn',
      badge: tie ? 'Same cost either way' : esimWins ? `eSIM is $${fmt(savings)} cheaper` : `Roaming is $${fmt(-savings)} cheaper`,
      note: (esimWins || tie
        ? `Roaming costs $${fmt(roaming)} against $${fmt(esim)} for the eSIM.`
        : `Roaming costs $${fmt(roaming)} against $${fmt(esim)} for the eSIM, so the day pass wins on this trip.`)
        + (breakEvenDays !== null ? ` The eSIM pulls ahead from day ${fmt(breakEvenDays, 0)} onward.` : '')
        + ' Plan prices change, so enter the figures you see at checkout.',
      chart: {
        type: 'bar' as const,
        title: 'Cost of mobile data for the trip',
        categories: ['Roaming day pass', 'Travel eSIM'],
        series: [{ name: 'Total cost', values: [roaming, esim] }],
        format: { format: 'currency' as const },
        highlight: esim <= roaming ? 1 : 0,
      },
      steps: [
        `Roaming = ${fmt(days, 0)} days × $${fmt(pass)} = $${fmt(roaming)}`,
        `Savings = $${fmt(roaming)} − $${fmt(esim)} = $${fmt(savings)}`,
        ...(breakEvenDays !== null ? [`Break-even = $${fmt(esim)} ÷ $${fmt(pass)} = ${fmt(esim / pass)}, rounded up to ${fmt(breakEvenDays, 0)} days`] : []),
      ],
    };
  },
  content: {
    formula: [
      'Roaming total = trip days × day-pass price',
      'Savings = roaming total − eSIM price',
      'Break-even days = eSIM price ÷ day-pass price, rounded up',
    ],
    body: [
      'A roaming day pass charges you for each day you use it, while a travel eSIM is usually a single price for the whole trip. So short trips tend to favour the day pass and longer ones tend to favour the eSIM. This calculator adds up both for your trip and shows how many days it takes for the eSIM to come out ahead.',
      'Every price here is something you type in. Look up your carrier\'s day-pass price and the eSIM plan you would buy, then enter them. The calculator makes no assumptions about any carrier or provider.',
      'It compares price only. Data allowances, speeds, whether your phone supports eSIM and whether you keep your home number are worth checking before you decide. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'Is a travel eSIM cheaper than a roaming day pass?', a: 'With 9 days at $10 a day, roaming costs $90.00. A $26 eSIM plan costs $26.00, so the eSIM saves $64.00.' },
      { q: 'How is the roaming total worked out?', a: 'Trip days times the day-pass price: 9 × $10 = $90.00.' },
      { q: 'How many days before the eSIM wins?', a: 'Divide the eSIM price by the day-pass price and round up: $26 ÷ $10 = 2.6, which rounds up to 3 days. From day 3 the roaming total ($30.00) is above the eSIM price.' },
      { q: 'Why is the break-even rounded up?', a: 'Day passes are charged per whole day. At 2 days roaming costs $20.00, still under the eSIM, and at 3 days it costs $30.00, which is over it.' },
      { q: 'Does this include carrier or eSIM provider prices?', a: 'No. You enter both prices yourself, so use the figures you see at checkout, including any fees.' },
    ],
  },
  related: ['airport-parking-vs-rideshare', 'drive-vs-fly-cost', 'trip-cost-split-by-nights', 'break-even', 'annual-vs-monthly-plan'],
  examples: [
    // roaming = 9 × 10 = 90; savings = 90 − 26 = 64; break-even = ceil(26 / 10 = 2.6) = 3
    { values: { days: 9, pass: 10, esim: 26 }, expect: { roaming: 90, esimTotal: 26, savings: 64, breakEvenDays: 3 }, tolerance: 1e-9 },
    // roaming = 2 × 10 = 20; savings = 20 − 26 = −6; break-even still 3
    { values: { days: 2, pass: 10, esim: 26 }, expect: { roaming: 20, savings: -6, breakEvenDays: 3 }, tolerance: 1e-9 },
  ],
});
