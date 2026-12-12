import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });
const r9 = (n: number) => Math.round(n * 1e9) / 1e9;

export default defineCalculator({
  slug: 'social-security-spousal-benefit',
  title: 'Social Security Spousal Benefit Calculator',
  category: 'finance',
  description: 'Estimate a spouse\'s Social Security benefit: up to 50% of the worker\'s full-retirement-age amount, reduced if claimed early, plus your own benefit.',
  keywords: ['spousal benefit social security calculator', 'social security spousal benefit', '50% of spouse benefit', 'spousal benefit at 62', 'social security spouse claiming early'],
  updated: '2026-12-12',
  popular: false,
  inputs: [
    { id: 'worker', label: "Worker's full-retirement-age benefit", type: 'number', prefix: '$', default: 2000, min: 0, step: 50, info: "Your spouse's primary insurance amount (PIA) per month, from their my Social Security statement." },
    { id: 'own', label: "Your own full-retirement-age benefit", type: 'number', prefix: '$', default: 400, min: 0, step: 50, info: 'Your own PIA per month. Use 0 if you have no work record.' },
    { id: 'fra', label: 'Your full retirement age', type: 'number', suffix: 'years', default: 67, min: 66, max: 67, step: 0.0833, info: '67 if born in 1960 or later. Use 66.5 for 66 and 6 months.' },
    { id: 'claimYears', label: 'Age you claim: years', type: 'number', suffix: 'years', default: 64, min: 62, max: 70, step: 1, info: 'Earliest claim age is 62.' },
    { id: 'claimMonths', label: 'Age you claim: extra months', type: 'number', suffix: 'months', default: 0, min: 0, max: 11, step: 1, info: 'Months on top of the years above.' },
  ],
  outputs: [
    { id: 'total', label: 'Total monthly benefit', format: 'currency', precision: 2, primary: true, info: 'Your own reduced benefit plus the reduced spousal top-up.' },
    { id: 'topup', label: 'Spousal top-up', format: 'currency', precision: 2, info: 'Excess of 50% of the worker benefit over your own, after the early-claim reduction.' },
    { id: 'ownReduced', label: 'Your own benefit after reduction', format: 'currency', precision: 2, info: 'Your own benefit reduced for claiming before full retirement age.' },
    { id: 'reduction', label: 'Reduction on the top-up', format: 'number', precision: 2, suffix: '%', info: 'Spousal reduction: 25/36 of 1% a month for 36 months, then 5/12 of 1%.' },
  ],
  compute: (v) => {
    const worker = num(v.worker);
    const own = num(v.own);
    const fra = num(v.fra);
    const cy = num(v.claimYears);
    const cm = num(v.claimMonths);
    if (worker === null || own === null || fra === null || cy === null || cm === null) return { total: null };
    if (worker < 0 || own < 0 || fra < 60 || fra > 70 || cy < 62 || cy > 70 || cm < 0 || cm > 11) return { total: null };
    const fraMonths = Math.round(fra * 12);
    const claimMonths = Math.round(cy) * 12 + Math.round(cm);
    const m = Math.max(0, fraMonths - claimMonths);
    const spousalRed = (m <= 36 ? (m * 25) / 36 : 25 + ((m - 36) * 5) / 12) / 100;
    const ownRed = (m <= 36 ? (m * 5) / 9 : 20 + ((m - 36) * 5) / 12) / 100;
    const excess = Math.max(0, r9(0.5 * worker - own));
    const topup = excess * (1 - spousalRed);
    const ownReduced = own * (1 - ownRed);
    const total = topup + ownReduced;
    const full = Math.max(own, 0.5 * worker);
    const share = full > 0 ? total / full : 1;
    return {
      total,
      topup,
      ownReduced,
      reduction: spousalRed * 100,
      tone: m === 0 ? 'good' : share >= 0.8 ? 'ok' : 'warn',
      badge: m === 0 ? 'No early-claim reduction' : `${fmt(m, 0)} months early`,
      note: excess > 0
        ? `Half of the worker's ${money(worker)} is ${money(0.5 * worker)}, which is ${money(excess)} more than your own ${money(own)}. Claiming ${fmt(m, 0)} months before full retirement age cuts that top-up by ${fmt(spousalRed * 100, 2)}% to ${money(topup)}, and your own benefit to ${money(ownReduced)}, for ${money(total)} a month. Spousal benefits start only after the worker has filed and do not grow if you wait past full retirement age. This is an estimate, not advice.`
        : `Your own benefit of ${money(own)} is at least half of the worker's ${money(worker)}, so there is no spousal top-up. Claiming ${fmt(m, 0)} months early reduces your own benefit to ${money(ownReduced)}. This is an estimate, not advice.`,
      chart: {
        type: 'bar' as const,
        title: 'Monthly benefit',
        categories: ['Own benefit', 'Spousal top-up', 'Total'],
        series: [{ name: 'Per month', values: [+ownReduced.toFixed(2), +topup.toFixed(2), +total.toFixed(2)] }],
        format: { format: 'currency' as const },
        highlight: 2,
      },
      steps: [
        `Excess = max(0, 50% × ${money(worker)} − ${money(own)}) = ${money(excess)}`,
        `Months early = ${fmt(fraMonths, 0)} − ${fmt(claimMonths, 0)} = ${fmt(m, 0)}`,
        `Top-up = ${money(excess)} × (1 − ${fmt(spousalRed * 100, 2)}%) = ${money(topup)}`,
        `Own = ${money(own)} × (1 − ${fmt(ownRed * 100, 2)}%) = ${money(ownReduced)}`,
      ],
    };
  },
  content: {
    formula: [
      'Excess = max(0, 50% × worker benefit − your own benefit), both at full retirement age',
      'Months early m = full-retirement-age months − claim-age months (not below 0)',
      'Spousal reduction = m × 25/36 of 1% for m ≤ 36, then 25% + (m − 36) × 5/12 of 1%',
      'Own reduction = m × 5/9 of 1% for m ≤ 36, then 20% + (m − 36) × 5/12 of 1%',
      'Total = excess × (1 − spousal reduction) + own benefit × (1 − own reduction)',
    ],
    body: [
      'A spouse can collect up to half of the worker\'s full-retirement-age benefit. If you have your own record, you get your own benefit first, and the spousal benefit tops it up to that 50% figure. Claiming before your full retirement age reduces both parts.',
      'Example: the worker\'s benefit is $2,000 a month and yours is $400. Half is $1,000, so the excess is $600. Claiming at 64 with a full retirement age of 67 is 36 months early: the top-up falls 25% to $450, and your own benefit falls 20% to $320, for $770 a month.',
      'Spousal benefits start only once the worker has filed, and unlike your own benefit they do not earn delayed credits past full retirement age. Divorced-spouse rules, survivor benefits and the earnings test are not modelled. Everything runs in your browser and nothing is saved. Check ssa.gov for your own figures.',
    ],
    faq: [
      { q: 'How much is the spousal benefit?', a: 'Up to 50% of the worker\'s full-retirement-age benefit, minus your own benefit. With a $2,000 worker benefit and $400 of your own, the full excess is $600 a month.' },
      { q: 'How much is it reduced at 62?', a: 'The top-up is cut 25/36 of 1% for each of the first 36 months early and 5/12 of 1% after that. At 62 with a full retirement age of 67 (60 months early) the cut is 35%.' },
      { q: 'Does the worker have to claim first?', a: 'Yes. A spousal benefit generally cannot start until the worker has filed for their own retirement benefit.' },
      { q: 'Does waiting past full retirement age raise it?', a: 'No. Spousal benefits stop growing at full retirement age, unlike your own benefit, which earns delayed credits.' },
      { q: 'What about divorced spouses?', a: 'Separate rules apply and are not modelled here. Check ssa.gov or ask the Social Security Administration.' },
    ],
    sources: [
      { label: 'SSA: Benefits for spouses', url: 'https://www.ssa.gov/benefits/retirement/planner/1943.html' },
      { label: 'SSA: Reduction for early retirement', url: 'https://www.ssa.gov/oact/quickcalc/earlyretire.html' },
    ],
  },
  related: ['social-security-claiming-adjustment', 'social-security-breakeven', 'social-security-taxable'],
  examples: [
    // excess 1000-400 = 600; m = 804-768 = 36; spousal red 25%; topup 450; own 400*(1-0.2) = 320; total 770
    { values: { worker: 2000, own: 400, fra: 67, claimYears: 64, claimMonths: 0 }, expect: { total: 770, topup: 450, ownReduced: 320, reduction: 25 }, tolerance: 0.001 },
    // at FRA: no reduction; 600 + 400 = 1000
    { values: { worker: 2000, own: 400, fra: 67, claimYears: 67, claimMonths: 0 }, expect: { total: 1000, topup: 600, ownReduced: 400, reduction: 0 }, tolerance: 0.001 },
    // age 62, m = 60: spousal 35%, own 30%: 390 + 280 = 670
    { values: { worker: 2000, own: 400, fra: 67, claimYears: 62, claimMonths: 0 }, expect: { total: 670, topup: 390, ownReduced: 280, reduction: 35 }, tolerance: 0.001 },
  ],
});
