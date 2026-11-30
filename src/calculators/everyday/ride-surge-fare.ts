import { defineCalculator, type ChartSpec, type ComputeResult } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'ride-surge-fare',
  title: 'Ride Surge Fare Calculator',
  category: 'everyday',
  description: 'See what a surge multiplier adds to your ride, tip included, and how much you would save by waiting for it to drop.',
  metaDescription: 'Ride surge fare calculator: see the extra a surge multiplier adds to your fare and tip, and what waiting for a lower multiplier would save per minute.',
  updated: '2026-11-30',
  keywords: ['surge pricing calculator', 'ride share surge fare', 'is surge worth waiting out', 'fare multiplier calculator', 'uber surge cost'],
  inputs: [
    { id: 'normal', label: 'Normal fare', type: 'number', prefix: '$', default: 18, min: 0, step: 0.5, info: 'What the same ride costs with no surge.' },
    { id: 'mult', label: 'Surge multiplier', type: 'number', suffix: 'x', default: 2.4, min: 1, step: 0.1, info: 'The multiplier the app shows now, such as 2.4. Must be 1 or more.' },
    { id: 'tip', label: 'Tip', type: 'number', suffix: '%', default: 20, min: 0, step: 1, info: 'Tip as a percent of the surged fare.' },
    { id: 'later', label: 'Multiplier expected after waiting', type: 'number', suffix: 'x', default: 1.2, min: 1, step: 0.1, optional: true, info: 'Optional. Your guess at the multiplier later. Leave blank to skip the wait comparison.' },
    { id: 'minutes', label: 'Minutes you would wait', type: 'number', suffix: 'min', default: 20, min: 0, step: 1, optional: true, info: 'Optional. Used to work out what each minute of waiting saves.' },
  ],
  outputs: [
    { id: 'total', label: 'Total with surge and tip', format: 'currency', primary: true, info: 'Surged fare plus tip.' },
    { id: 'surged', label: 'Surged fare', format: 'currency', info: 'Normal fare × multiplier.' },
    { id: 'extra', label: 'Surge extra', format: 'currency', info: 'Surged fare − normal fare. The part you pay only because of the multiplier.' },
    { id: 'tipAmt', label: 'Tip', format: 'currency', info: 'Surged fare × tip percent.' },
    { id: 'totalAfter', label: 'Total after waiting', format: 'currency', info: 'Normal fare × later multiplier × (1 + tip percent). Shown only if you enter a later multiplier.' },
    { id: 'saved', label: 'Saved by waiting', format: 'currency', info: 'Total now − total after waiting.' },
    { id: 'perMin', label: 'Saved per minute waited', format: 'currency', info: 'Saved ÷ minutes. Shown only if minutes is above 0.' },
  ],
  compute: (v) => {
    const normal = num(v.normal);
    const mult = num(v.mult);
    const tipPct = num(v.tip);
    const later = num(v.later);
    const minutes = num(v.minutes);
    if (normal === null || mult === null || tipPct === null) return { total: null };
    if (normal < 0 || tipPct < 0) return { total: null, error: 'Fare and tip cannot be negative.' };
    if (mult < 1) return { total: null, error: 'The surge multiplier must be 1 or more.' };
    if (later !== null && later !== 0 && later < 1) return { total: null, error: 'The later multiplier must be 1 or more.' };
    if (minutes !== null && minutes < 0) return { total: null, error: 'Minutes cannot be negative.' };
    const tipRate = tipPct / 100;
    const surged = normal * mult;
    const extra = surged - normal;
    const tipAmt = surged * tipRate;
    const total = surged + tipAmt;
    const hasLater = later !== null && later >= 1;
    const totalAfter = hasLater ? normal * later * (1 + tipRate) : null;
    const saved = totalAfter === null ? null : total - totalAfter;
    const perMin = saved !== null && minutes !== null && minutes > 0 ? saved / minutes : null;
    const out: ComputeResult = {
      total, surged, extra, tipAmt, totalAfter, saved, perMin,
      tone: mult === 1 ? 'good' : mult < 1.5 ? 'ok' : 'bad',
      badge: mult === 1 ? 'No surge' : `${mult}x surge`,
    };
    out.steps = [
      `Surged fare = ${money(normal)} × ${mult} = ${money(surged)}`,
      `Surge extra = ${money(surged)} − ${money(normal)} = ${money(extra)}`,
      `Tip = ${money(surged)} × ${tipPct}% = ${money(tipAmt)}`,
      `Total = ${money(surged)} + ${money(tipAmt)} = ${money(total)}`,
    ];
    if (totalAfter !== null && saved !== null) {
      out.steps.push(`Total after waiting = ${money(normal)} × ${later} × (1 + ${tipPct}%) = ${money(totalAfter)}`);
      out.steps.push(`Saved = ${money(total)} − ${money(totalAfter)} = ${money(saved)}`);
      if (perMin !== null) out.steps.push(`Per minute = ${money(saved)} ÷ ${minutes} min = ${money(perMin)}`);
    }
    const chart: ChartSpec = {
      type: 'bar',
      title: 'Where the money goes',
      categories: totalAfter === null ? ['Normal fare', 'Surge extra', 'Tip', 'Total'] : ['Normal fare', 'Surge extra', 'Tip', 'Total now', 'Total after waiting'],
      series: [{ name: 'Dollars', values: totalAfter === null ? [normal, extra, tipAmt, total] : [normal, extra, tipAmt, total, totalAfter] }],
      format: { format: 'currency' },
    };
    out.chart = chart;
    return out;
  },
  content: {
    formula: [
      'Surged fare = normal fare × surge multiplier',
      'Surge extra = surged fare − normal fare',
      'Tip = surged fare × tip percent',
      'Total = surged fare + tip',
      'Total after waiting = normal fare × later multiplier × (1 + tip percent)',
      'Saved per minute = (total − total after waiting) ÷ minutes waited',
    ],
    body: [
      'Surge pricing multiplies the normal fare for a ride. A 2.4x surge on an $18 ride makes the fare $43.20, which is $25.20 more than usual. A 20% tip is calculated on the surged fare, so it grows with the multiplier: $8.64 here, for a total of $51.84.',
      'If you expect the multiplier to fall, enter it with the minutes you would wait. At 1.2x the same ride is $21.60 plus a $4.32 tip, or $25.92. Waiting saves $25.92, and over 20 minutes that is about $1.30 for every minute you wait.',
      'Surge pricing varies by area and time, and waiting is not guaranteed to lower it. It can stay high or go higher, so treat the later multiplier as a guess, not a promise.',
    ],
    faq: [
      { q: 'How is a surge fare calculated?', a: 'Multiply the normal fare by the surge multiplier. With the defaults, $18 × 2.4 = $43.20. This calculator assumes the whole fare is multiplied; apps may price some parts differently.' },
      { q: 'How much extra does surge cost me?', a: 'Surged fare minus normal fare. With the defaults that is $43.20 − $18 = $25.20. With a 20% tip on the surged fare, the total is $51.84.' },
      { q: 'Is it worth waiting for surge to drop?', a: 'Compare the saving with the time. At 1.2x later, the default ride costs $25.92 instead of $51.84, saving $25.92, or about $1.30 per minute over 20 minutes. If the multiplier does not drop, you save nothing.' },
      { q: 'Does the tip go up with surge?', a: 'Here it does, because the tip is a percent of the surged fare. If you tip a flat amount instead, set the percent to match it.' },
      { q: 'Can the surge multiplier be below 1?', a: 'No. A multiplier of 1 means no surge, so this calculator asks for 1 or more.' },
    ],
    sources: [],
  },
  related: ['gas-cost', 'carpool-cost-share', 'rideshare-vs-own-car'],
  examples: [
    // surged 18 x 2.4 = 43.20; extra 25.20; tip 43.20 x 0.2 = 8.64; total 51.84
    // after 18 x 1.2 x 1.2 = 25.92; saved 51.84 - 25.92 = 25.92; per min 25.92 / 20 = 1.296
    { values: { normal: 18, mult: 2.4, tip: 20, later: 1.2, minutes: 20 }, expect: { surged: 43.2, extra: 25.2, tipAmt: 8.64, total: 51.84, totalAfter: 25.92, saved: 25.92, perMin: 1.296 }, tolerance: 0.001 },
    // no wait inputs: 30 x 1.5 = 45; extra 15; tip 45 x 0.15 = 6.75; total 51.75
    { values: { normal: 30, mult: 1.5, tip: 15, later: '', minutes: '' }, expect: { surged: 45, extra: 15, tipAmt: 6.75, total: 51.75 }, tolerance: 0.001 },
  ],
});
