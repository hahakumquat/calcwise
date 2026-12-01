import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'lawn-mowing-diy-vs-service',
  title: 'Lawn Mowing: DIY vs Service Calculator',
  category: 'everyday',
  description: 'Compare a lawn service with buying your own mower. See the cost per season, how many mows until the mower pays for itself and your saving over its life.',
  keywords: ['lawn mowing diy vs service', 'is it worth buying a lawn mower', 'lawn service cost per year', 'lawn mower payback', 'mow my own lawn savings'],
  updated: '2026-12-01',
  inputs: [
    { id: 'service', label: 'Lawn service price per mow', type: 'number', prefix: '$', default: 45, min: 0, step: 5, info: 'What the service charges each visit.' },
    { id: 'mows', label: 'Mows a season', type: 'number', default: 24, min: 1, step: 1, info: 'Roughly weekly in a growing season, less in dry spells.' },
    { id: 'mower', label: 'Mower price', type: 'number', prefix: '$', default: 350, min: 0, step: 25, info: 'Include tax and delivery.' },
    { id: 'upkeep', label: 'Fuel, oil and blades a season', type: 'number', prefix: '$', default: 60, min: 0, step: 5, info: 'Your own estimate of running costs for the whole season.' },
    { id: 'years', label: 'Years the mower lasts', type: 'number', default: 8, min: 1, step: 1, info: 'Your own estimate of how long the mower will last.' },
  ],
  outputs: [
    { id: 'lifeSave', label: 'Saving over the mower life', format: 'currency', primary: true, info: '(Service a season − upkeep a season) × years − mower price.' },
    { id: 'serviceSeason', label: 'Service a season', format: 'currency', info: 'Service price × mows.' },
    { id: 'diyFirst', label: 'Own mower, first season', format: 'currency', info: 'Mower price + upkeep.' },
    { id: 'firstSave', label: 'Saving in the first season', format: 'currency', info: 'Service a season − own mower first season.' },
    { id: 'paybackMows', label: 'Mows to pay back the mower', format: 'number', precision: 0, info: 'Mower price ÷ (service price − upkeep per mow), rounded up.' },
  ],
  compute: (v) => {
    const s = num(v.service), m = num(v.mows), p = num(v.mower), u = num(v.upkeep), y = num(v.years);
    if ([s, m, p, u, y].some((x) => x === null)) return { lifeSave: null };
    if (s! < 0 || p! < 0 || u! < 0 || m! < 1 || y! < 1) {
      return { lifeSave: null, error: 'Enter at least 1 mow and 1 year, and prices of 0 or more.' };
    }
    const serviceSeason = s! * m!;
    const diyFirst = p! + u!;
    const firstSave = serviceSeason - diyFirst;
    const netPerMow = s! - u! / m!;
    if (netPerMow <= 0) {
      return { lifeSave: null, error: 'Your running costs per mow are as high as the service price, so the mower never pays back. Check your prices.' };
    }
    const paybackMows = Math.ceil(p! / netPerMow - 1e-9);
    const lifeSave = (serviceSeason - u!) * y! - p!;
    return {
      lifeSave,
      serviceSeason,
      diyFirst,
      firstSave,
      paybackMows,
      tone: lifeSave >= 0 ? 'good' : 'warn',
      badge: lifeSave >= 0 ? `Mower pays back in ${fmt(paybackMows)} mows` : `Service is cheaper over ${fmt(y!)} years`,
      chart: {
        type: 'bar',
        title: `Total cost over ${fmt(y!)} years`,
        categories: ['Lawn service', 'Own mower'],
        series: [{ name: 'Dollars', values: [+(serviceSeason * y!).toFixed(2), +(p! + u! * y!).toFixed(2)] }],
        format: { format: 'currency' },
      },
      steps: [
        `Service a season = $${fmt(s!)} × ${fmt(m!)} = $${fmt(+serviceSeason.toFixed(2))}`,
        `Own mower, first season = $${fmt(p!)} + $${fmt(u!)} = $${fmt(+diyFirst.toFixed(2))}`,
        `Saving in the first season = $${fmt(+serviceSeason.toFixed(2))} − $${fmt(+diyFirst.toFixed(2))} = $${fmt(+firstSave.toFixed(2))}`,
        `Net saving per mow = $${fmt(s!)} − $${fmt(u!)} ÷ ${fmt(m!)} = $${fmt(+netPerMow.toFixed(2))}`,
        `Mows to pay back = $${fmt(p!)} ÷ $${fmt(+netPerMow.toFixed(2))}, rounded up = ${fmt(paybackMows)}`,
        `Saving over ${fmt(y!)} years = ($${fmt(+serviceSeason.toFixed(2))} − $${fmt(u!)}) × ${fmt(y!)} − $${fmt(p!)} = $${fmt(+lifeSave.toFixed(2))}`,
      ],
      note: 'Your own time is not counted, and neither are storage, repairs or resale value. Put a value on an hour of your time if mowing would cost you paid work.',
    };
  },
  content: {
    formula: [
      'Service a season = service price × mows a season',
      'Own mower, first season = mower price + upkeep a season',
      'Net saving per mow = service price − upkeep a season ÷ mows a season',
      'Mows to pay back = mower price ÷ net saving per mow, rounded up',
      'Saving over life = (service a season − upkeep a season) × years − mower price',
    ],
    body: [
      'A lawn service charges by the visit, while a mower is a one-off cost plus running costs. This calculator shows how many mows it takes for the mower to pay for itself and what you save by the end of its life.',
      'The numbers that vary most are the visit price and your running costs, so use your own quotes and receipts. Time is the big cost that is left out: mowing takes real hours, and some people value them more than the saving.',
      'Everything runs in your browser and nothing is stored. If you are comparing other buy-or-pay-someone choices, the snow removal payback and car wash membership calculators use the same idea.',
    ],
    sections: [],
    faq: [
      { q: 'What does the service cost for a season?', a: '$45 × 24 mows is $1,080 a season.' },
      { q: 'What does the first season with my own mower cost?', a: '$350 for the mower plus $60 for fuel, oil and blades is $410.' },
      { q: 'How many mows until the mower pays for itself?', a: 'Upkeep is $60 ÷ 24 = $2.50 a mow, so each mow saves $42.50. $350 ÷ $42.50 is 8.2, which rounds up to 9 mows.' },
      { q: 'How much do I save over 8 years?', a: '($1,080 − $60) × 8 − $350 is $7,810.' },
      { q: 'Does this include my time?', a: 'No. It only counts money, so a lawn service looks better if your time is valuable to you.' },
    ],
    sources: [],
  },
  related: ['snow-removal-payback', 'car-wash-membership-break-even', 'lawn-watering-cost'],
  examples: [
    // 45*24=1080; 1080-410=670; net/mow=45-2.5=42.5, 350/42.5=8.24 -> 9; (1080-60)*8-350=7810
    { values: { service: 45, mows: 24, mower: 350, upkeep: 60, years: 8 }, expect: { serviceSeason: 1080, diyFirst: 410, firstSave: 670, paybackMows: 9, lifeSave: 7810 }, tolerance: 1e-6 },
    // 30*20=600; 500+100=600 -> 0; net/mow=30-5=25, 500/25=20; (600-100)*5-500=2000
    { values: { service: 30, mows: 20, mower: 500, upkeep: 100, years: 5 }, expect: { serviceSeason: 600, diyFirst: 600, firstSave: 0, paybackMows: 20, lifeSave: 2000 }, tolerance: 1e-6 },
  ],
});
