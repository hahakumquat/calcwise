import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'hand-warmers-payback',
  title: 'Reusable vs Disposable Hand Warmers',
  category: 'everyday',
  description: 'Compare disposable and rechargeable hand warmers: cost per cold day, your saving over a winter and how many cold days until the rechargeable pair pays back.',
  keywords: ['reusable vs disposable hand warmers', 'rechargeable hand warmer payback', 'hand warmer cost per day', 'are rechargeable hand warmers worth it', 'disposable hand warmer cost'],
  updated: '2026-12-01',
  inputs: [
    { id: 'packPrice', label: 'Disposable pack price', type: 'number', prefix: '$', default: 12, min: 0, step: 1, info: 'What one pack of disposable warmers costs.' },
    { id: 'packCount', label: 'Warmers per pack', type: 'number', default: 10, min: 1, step: 1, info: 'How many warmers come in the pack.' },
    { id: 'used', label: 'Disposables used a cold day', type: 'number', default: 2, min: 0.5, step: 0.5, info: 'Usually one per hand, so 2 for a pair.' },
    { id: 'days', label: 'Cold days a winter', type: 'number', default: 60, min: 1, step: 1, info: 'Days you would use warmers in a season.' },
    { id: 'price', label: 'Rechargeable warmer price', type: 'number', prefix: '$', default: 30, min: 0, step: 1, info: 'What you pay for the rechargeable warmer or pair.' },
    { id: 'charge', label: 'Charge cost per warmer per day', type: 'number', prefix: '$', default: 0.05, min: 0, step: 0.01, info: 'Your own estimate of the electricity to recharge one warmer for a day of use.' },
    { id: 'rUsed', label: 'Rechargeables used a day', type: 'number', default: 2, min: 0.5, step: 0.5, info: 'How many rechargeable warmers you carry on a cold day.' },
  ],
  outputs: [
    { id: 'saveYear1', label: 'Saving in year one', format: 'currency', primary: true, info: 'Disposable cost for the season − (rechargeable price + charging).' },
    { id: 'dispDay', label: 'Disposable cost a day', format: 'currency', info: 'Pack price ÷ warmers per pack × used a day.' },
    { id: 'rechDay', label: 'Rechargeable charge cost a day', format: 'currency', info: 'Charge cost × rechargeables used a day.' },
    { id: 'seasonDisp', label: 'Disposables a season', format: 'currency', info: 'Cost a day × cold days.' },
    { id: 'seasonRech', label: 'Rechargeable, first season', format: 'currency', info: 'Price + charge cost a day × cold days.' },
    { id: 'payDays', label: 'Cold days to pay back', format: 'integer', info: 'Price ÷ (disposable cost a day − charge cost a day), rounded up.' },
  ],
  compute: (v) => {
    const pp = num(v.packPrice), pc = num(v.packCount), u = num(v.used), d = num(v.days), pr = num(v.price), ch = num(v.charge), ru = num(v.rUsed);
    if ([pp, pc, u, d, pr, ch, ru].some((x) => x === null)) return { saveYear1: null };
    if (pp! < 0 || pc! <= 0 || u! <= 0 || d! <= 0 || pr! < 0 || ch! < 0 || ru! <= 0) {
      return { saveYear1: null, error: 'Enter warmers per pack, warmers used and cold days above 0, and prices of 0 or more.' };
    }
    const dispDay = (pp! / pc!) * u!;
    const rechDay = ch! * ru!;
    if (rechDay >= dispDay) {
      return { saveYear1: null, error: 'Charging costs as much a day as the disposables here, so the rechargeable never pays back. Check the charge cost.' };
    }
    const seasonDisp = dispDay * d!;
    const seasonRech = pr! + rechDay * d!;
    const saveYear1 = seasonDisp - seasonRech;
    const payDays = Math.ceil(pr! / (dispDay - rechDay));
    return {
      saveYear1,
      dispDay,
      rechDay,
      seasonDisp,
      seasonRech,
      payDays,
      tone: saveYear1 >= 0 ? 'good' : 'warn',
      badge: payDays <= d! ? `Pays back in ${fmt(payDays)} cold days` : `Needs ${fmt(payDays)} cold days to pay back`,
      chart: {
        type: 'bar',
        title: 'Cost in the first winter',
        categories: ['Disposable', 'Rechargeable'],
        series: [{ name: 'Dollars', values: [+seasonDisp.toFixed(2), +seasonRech.toFixed(2)] }],
        format: { format: 'currency' },
      },
      steps: [
        `Disposable a day = $${fmt(pp!)} ÷ ${fmt(pc!)} × ${fmt(u!)} = $${fmt(+dispDay.toFixed(2))}`,
        `Rechargeable a day = $${fmt(ch!)} × ${fmt(ru!)} = $${fmt(+rechDay.toFixed(2))}`,
        `Disposables a season = $${fmt(+dispDay.toFixed(2))} × ${fmt(d!)} = $${fmt(+seasonDisp.toFixed(2))}`,
        `Rechargeable first season = $${fmt(pr!)} + $${fmt(+rechDay.toFixed(2))} × ${fmt(d!)} = $${fmt(+seasonRech.toFixed(2))}`,
        `Saving = $${fmt(+seasonDisp.toFixed(2))} − $${fmt(+seasonRech.toFixed(2))} = $${fmt(+saveYear1.toFixed(2))}`,
        `Payback = $${fmt(pr!)} ÷ ($${fmt(+dispDay.toFixed(2))} − $${fmt(+rechDay.toFixed(2))}) = ${fmt(payDays)} cold days (rounded up)`,
      ],
      note: 'Charge cost is your own estimate and is tiny per day. Battery wear and the chance of losing a warmer are not included.',
    };
  },
  content: {
    formula: [
      'Disposable cost a day = pack price ÷ warmers per pack × disposables used a day',
      'Rechargeable cost a day = charge cost per warmer × rechargeables used a day',
      'Disposables a season = cost a day × cold days',
      'Rechargeable first season = price + cost a day × cold days',
      'Saving in year one = disposables a season − rechargeable first season',
      'Payback days = price ÷ (disposable cost a day − rechargeable cost a day), rounded up',
    ],
    body: [
      'Disposable warmers are cheap each but add up over a winter. A rechargeable warmer costs more up front and almost nothing to run, so the question is how many cold days it takes to catch up.',
      'The charge cost is a rough guess, and it hardly moves the answer. What matters more is how many cold days you actually use warmers. If you only need them a handful of times a year, disposables can still be the cheaper choice.',
      'Everything runs in your browser and nothing is stored. For a full day on the slopes, see the ski day cost calculator.',
    ],
    sections: [],
    faq: [
      { q: 'What does one disposable warmer cost?', a: '$12 ÷ 10 warmers is $1.20 each, so $2.40 on a day when you use 2.' },
      { q: 'What do disposables cost over a winter?', a: '$2.40 × 60 cold days is $144.00.' },
      { q: 'What does the rechargeable cost to run?', a: '$0.05 × 2 warmers is $0.10 a day, so $36.00 in the first winter including the $30 price.' },
      { q: 'How much do I save in year one?', a: '$144.00 − $36.00 is $108.00.' },
      { q: 'How many cold days until it pays back?', a: '$30 ÷ ($2.40 − $0.10) is 13.04, so 14 cold days.' },
    ],
    sources: [],
  },
  related: ['ski-day-cost', 'personal-heater-cost', 'electric-blanket-cost', 'rechargeable-batteries-payback'],
  examples: [
    // 12/10*2=2.4; .05*2=.1; 2.4*60=144; 30+.1*60=36; 108; 30/2.3=13.04 -> 14
    { values: { packPrice: 12, packCount: 10, used: 2, days: 60, price: 30, charge: 0.05, rUsed: 2 }, expect: { dispDay: 2.4, rechDay: 0.1, seasonDisp: 144, seasonRech: 36, saveYear1: 108, payDays: 14 }, tolerance: 1e-6 },
    // 20/10*1=2; .1*1=.1; 2*30=60; 24+3=27; 33; 24/1.9=12.63 -> 13
    { values: { packPrice: 20, packCount: 10, used: 1, days: 30, price: 24, charge: 0.1, rUsed: 1 }, expect: { dispDay: 2, rechDay: 0.1, seasonDisp: 60, seasonRech: 27, saveYear1: 33, payDays: 13 }, tolerance: 1e-6 },
  ],
});
