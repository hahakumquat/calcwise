import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'streaming-ad-tier-savings',
  title: 'Streaming Ad Tier vs Ad-Free Calculator',
  category: 'everyday',
  description: 'Compare a cheaper streaming plan with ads against the ad-free plan: yearly saving, hours of ads you would sit through and the saving per hour of ads.',
  keywords: ['streaming ad tier vs ad free', 'is the ad plan worth it', 'streaming with ads savings', 'ad-free streaming cost'],
  updated: '2026-12-04',
  inputs: [
    { id: 'adfree', label: 'Ad-free plan price per month', type: 'number', prefix: '$', default: 17.99, min: 0, step: 0.01, info: 'The price of the plan with no ads.' },
    { id: 'adtier', label: 'Plan with ads, per month', type: 'number', prefix: '$', default: 7.99, min: 0, step: 0.01, info: 'The cheaper plan.' },
    { id: 'hours', label: 'Hours watched per month', type: 'number', default: 40, min: 0, step: 1, info: 'Time you spend on this service.' },
    { id: 'adminutes', label: 'Ad minutes per hour watched', type: 'number', default: 4, min: 0, max: 60, step: 0.5, info: 'Check what the service says. It varies by show.' },
  ],
  outputs: [
    { id: 'saveYear', label: 'Saving per year with ads', format: 'currency', primary: true, info: '(Ad-free price - ad plan price) × 12.' },
    { id: 'saveMonth', label: 'Saving per month', format: 'currency', info: 'Ad-free price minus ad plan price.' },
    { id: 'adHours', label: 'Hours of ads per year', format: 'number', info: 'Hours watched × ad minutes ÷ 60 × 12.' },
    { id: 'perAdHour', label: 'Paid per hour of ads', format: 'currency', info: 'Yearly saving ÷ hours of ads.' },
  ],
  compute: (v) => {
    const a = num(v.adfree), b = num(v.adtier), h = num(v.hours), m = num(v.adminutes);
    if ([a, b, h, m].some((x) => x === null)) return { saveYear: null };
    const A = a as number, B = b as number, H = h as number, M = m as number;
    if ([A, B, H, M].some((x) => x < 0)) return { saveYear: null, error: 'Values cannot be negative.' };
    const saveMonth = A - B;
    const saveYear = saveMonth * 12;
    const adHours = (H * M / 60) * 12;
    const perAdHour = adHours > 0 ? saveYear / adHours : null;
    return {
      saveYear, saveMonth, adHours, perAdHour,
      tone: saveYear >= 0 ? 'good' : 'ok',
      chart: { type: 'bar' as const, title: 'Cost per year', categories: ['Ad-free', 'With ads'], series: [{ name: 'Per year', values: [A * 12, B * 12] }], format: { format: 'currency' as const }, highlight: 1 },
      badge: `${fmt(adHours, 1)} hours of ads a year`,
      note: 'Whether the ads are worth the saving depends on how much they bother you.',
      steps: [
        `Saving per month = $${fmt(A)} - $${fmt(B)} = $${fmt(saveMonth)}`,
        `Saving per year = $${fmt(saveMonth)} × 12 = $${fmt(saveYear)}`,
        `Ad hours per year = ${fmt(H, 0)} × ${fmt(M, 1)} ÷ 60 × 12 = ${fmt(adHours, 1)}`,
        perAdHour === null ? 'No ads, so there is no per-hour figure.' : `Per hour of ads = $${fmt(saveYear)} ÷ ${fmt(adHours, 1)} = $${fmt(perAdHour)}`,
      ],
    };
  },
  content: {
    formula: ['Saving per year = (ad-free price - ad plan price) × 12', 'Ad hours per year = hours per month × ad minutes per hour ÷ 60 × 12', 'Paid per hour of ads = saving per year ÷ ad hours per year'],
    body: [
      'Most streaming services now sell a cheaper plan with ads. This calculator turns the gap into a yearly number and shows how many hours of ads you would sit through for it.',
      'Prices and ad load are your own inputs, so check your service. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'How much do you save with the ad plan?', a: 'With the defaults, $17.99 - $7.99 is $10 a month, or $120 a year.' },
      { q: 'How many hours of ads is that?', a: '40 hours a month at 4 ad minutes per hour is 160 minutes a month, so 32 hours of ads a year.' },
      { q: 'What is the saving per hour of ads?', a: '$120 ÷ 32 hours is $3.75 for every hour of ads.' },
      { q: 'Does it include ad-free downloads or other plan differences?', a: 'No. It only compares price and ad time.' },
    ],
  },
  related: ['subscription-cost', 'cord-cutting-savings', 'annual-vs-monthly-plan'],
  examples: [
    // 17.99-7.99=10; *12=120; 40*4/60=2.6667h/mo *12=32; 120/32=3.75
    { values: { adfree: 17.99, adtier: 7.99, hours: 40, adminutes: 4 }, expect: { saveMonth: 10, saveYear: 120, adHours: 32, perAdHour: 3.75 }, tolerance: 1e-6 },
  ],
});
