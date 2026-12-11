import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'personal-trainer-cost',
  title: 'Personal Trainer Cost Calculator',
  category: 'finance',
  description: 'Work out what a personal trainer costs per month and per year, and compare paying per session with buying a package of sessions.',
  keywords: ['personal trainer cost', 'how much does a personal trainer cost', 'personal trainer price per month', 'trainer package vs single session', 'personal training budget'],
  updated: '2026-12-11',
  inputs: [
    { id: 'perWeek', label: 'Sessions per week', type: 'number', default: 2, min: 0.5, max: 7, step: 0.5, info: 'How many sessions you plan to book in a typical week. Use 0.5 for one every other week.' },
    { id: 'price', label: 'Price per single session', type: 'number', prefix: '$', default: 75, min: 0, step: 5, info: 'What one pay-as-you-go session costs. Include any tip you plan to give.' },
    { id: 'weeks', label: 'Weeks per year you train', type: 'number', default: 48, min: 1, max: 52, step: 1, info: 'Take off weeks for holidays, travel and illness. 48 leaves four weeks off.' },
    { id: 'pkgSize', label: 'Package size', type: 'number', suffix: 'sessions', default: 10, min: 1, step: 1, info: 'How many sessions the package includes.' },
    { id: 'pkgPrice', label: 'Package price', type: 'number', prefix: '$', default: 650, min: 0, step: 10, info: 'The total price of the whole package.' },
  ],
  outputs: [
    { id: 'single', label: 'Cost per year at the single-session price', format: 'currency', primary: true, info: 'Sessions per year × price per single session.' },
    { id: 'singleMonthly', label: 'Cost per month (single sessions)', format: 'currency', info: 'Yearly cost ÷ 12.' },
    { id: 'pkgPer', label: 'Price per session in the package', format: 'currency', info: 'Package price ÷ package size.' },
    { id: 'pkgAnnual', label: 'Cost per year with the package', format: 'currency', info: 'Sessions per year × the per-session package price.' },
    { id: 'saving', label: 'Saving per year with the package', format: 'currency', info: 'Single-session yearly cost minus the package yearly cost. Negative means the package costs more.' },
    { id: 'pkgMonthly', label: 'Cost per month with the package', format: 'currency', info: 'Package yearly cost ÷ 12.' },
  ],
  compute: (v) => {
    const perWeek = num(v.perWeek);
    const price = num(v.price);
    const weeks = num(v.weeks);
    const size = num(v.pkgSize);
    const pkgPrice = num(v.pkgPrice);
    if (perWeek === null || price === null || weeks === null || size === null || pkgPrice === null) return { single: null };
    if (perWeek <= 0 || price < 0 || weeks < 1 || size < 1 || pkgPrice < 0) return { single: null };
    const sessions = perWeek * weeks;
    const single = sessions * price;
    const singleMonthly = single / 12;
    const pkgPer = pkgPrice / size;
    const pkgAnnual = sessions * pkgPer;
    const pkgMonthly = pkgAnnual / 12;
    const saving = single - pkgAnnual;
    const tone: 'good' | 'ok' | 'warn' | 'bad' = saving > 0 ? 'good' : saving === 0 ? 'ok' : 'warn';
    return {
      single,
      singleMonthly,
      pkgPer,
      pkgAnnual,
      saving,
      pkgMonthly,
      tone,
      badge: saving > 0 ? `Package saves ${money(saving, 0)} a year` : saving === 0 ? 'Package costs the same' : `Package costs ${money(-saving, 0)} more`,
      note: `${sessions} sessions a year cost ${money(single)} at ${money(price)} each, or ${money(pkgAnnual)} at ${money(pkgPer)} each in the package. Check whether packages expire before you buy.`,
      chart: {
        type: 'bar',
        title: 'Cost per year',
        categories: ['Single sessions', 'Package'],
        series: [{ name: 'Per year', values: [single, pkgAnnual] }],
        format: { format: 'currency' },
        highlight: pkgAnnual < single ? 1 : 0,
      },
      steps: [
        `Sessions per year = ${perWeek} × ${weeks} = ${sessions}`,
        `Single sessions = ${sessions} × ${money(price)} = ${money(single)} (${money(singleMonthly)} a month)`,
        `Package per session = ${money(pkgPrice)} ÷ ${size} = ${money(pkgPer)}`,
        `Package = ${sessions} × ${money(pkgPer)} = ${money(pkgAnnual)} (${money(pkgMonthly)} a month)`,
        `Saving = ${money(single)} − ${money(pkgAnnual)} = ${money(saving)}`,
      ],
    };
  },
  content: {
    formula: [
      'Sessions per year = sessions per week × weeks you train',
      'Single-session cost = sessions per year × price per session',
      'Package price per session = package price ÷ package size',
      'Saving = single-session cost − package cost',
    ],
    body: [
      'Personal training is usually priced per session, with a discount if you buy a block of sessions up front. This calculator turns the price into a monthly and yearly cost and compares the two ways to pay.',
      'With two sessions a week for 48 weeks you train 96 times. At $75 a session that is $7,200 a year, or $600 a month. A 10-session package at $650 works out at $65 a session, so the same 96 sessions cost $6,240, a saving of $960.',
      'The saving only counts if you use the sessions. Packages often expire, and paying up front is a risk if you stop going, so read the terms. Shorter or group sessions are usually cheaper per hour. The page shows cost only, not whether a trainer is right for your goal.',
    ],
    faq: [
      { q: 'Is a personal trainer worth it?', a: 'That depends on your goal, your experience and how much you value the accountability. This page only shows what it costs.' },
      { q: 'Do packages expire?', a: 'Often yes. Check the terms and the expiry date before buying, because unused sessions can be lost.' },
      { q: 'How much is 2 sessions a week at $75?', a: 'Over 48 weeks that is 96 sessions and $7,200 a year, or $600 a month.' },
      { q: 'How much does the package save?', a: 'A 10-session package at $650 is $65 a session. For 96 sessions that is $6,240 a year, so it saves $960 against single sessions. When the package price per session equals the single price, the saving is $0.' },
      { q: 'Should I include a tip?', a: 'If you tip, add it to the session price so the totals include it.' },
      { q: 'Is there a cheaper option?', a: 'Shorter or group sessions are cheaper per hour. For the gym itself, see the gym cost per visit calculator.' },
    ],
    sources: [],
  },
  related: ['gym-cost-per-visit', 'home-gym-payback', 'class-pack-cost-per-class', 'subscription-cost'],
  examples: [
    // 2 × 48 = 96 sessions; 96 × 75 = 7,200 (600 a month); 650 ÷ 10 = 65; 96 × 65 = 6,240 (520 a month); saving 960.
    { values: { perWeek: 2, price: 75, weeks: 48, pkgSize: 10, pkgPrice: 650 }, expect: { single: 7200, singleMonthly: 600, pkgPer: 65, pkgAnnual: 6240, pkgMonthly: 520, saving: 960 }, tolerance: 1e-9 },
    // 1 × 50 = 50 sessions; 50 × 100 = 5,000; package 500 ÷ 5 = 100 per session; saving 0.
    { values: { perWeek: 1, price: 100, weeks: 50, pkgSize: 5, pkgPrice: 500 }, expect: { single: 5000, pkgPer: 100, pkgAnnual: 5000, saving: 0 }, tolerance: 1e-9 },
  ],
});
