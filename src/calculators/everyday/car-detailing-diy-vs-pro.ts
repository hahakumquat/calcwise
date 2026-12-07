import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'car-detailing-diy-vs-pro',
  title: 'Car Detailing: DIY vs Pro Cost Calculator',
  category: 'everyday',
  description: 'Compare a professional car detail with doing it yourself, including a one-time supply kit and the tip, and see how many details it takes to pay the kit back.',
  keywords: ['car detailing cost per year', 'diy car detailing vs professional', 'is it cheaper to detail my own car', 'car detail kit payback', 'professional car detail cost'],
  updated: '2026-12-05',
  inputs: [
    { id: 'proPrice', label: 'Professional detail price', type: 'number', prefix: '$', default: 200, min: 0, step: 10, info: 'The price of one full detail before the tip.' },
    { id: 'tip', label: 'Tip', type: 'number', suffix: '%', default: 15, min: 0, step: 1, info: 'Tip as a percent of the detail price. Use 0 if you do not tip.' },
    { id: 'details', label: 'Details per year', type: 'number', default: 2, min: 1, step: 1, info: 'Many people do one or two full details a year.' },
    { id: 'kit', label: 'DIY kit bought once', type: 'number', prefix: '$', default: 150, min: 0, step: 10, info: 'Buckets, microfiber towels, polisher, vacuum attachments.' },
    { id: 'supplies', label: 'Supplies per DIY detail', type: 'number', prefix: '$', default: 15, min: 0, step: 1, info: 'Soap, wax, interior cleaner, and anything else you use up each time.' },
  ],
  outputs: [
    { id: 'saving', label: 'Yearly saving doing it yourself (before the kit)', format: 'currency', primary: true, info: 'Professional cost a year − DIY supplies a year. The kit is shown separately.' },
    { id: 'proYear', label: 'Professional cost per year', format: 'currency', info: 'Detail price × (1 + tip) × details.' },
    { id: 'diyYear', label: 'DIY supplies per year', format: 'currency', info: 'Supplies per detail × details.' },
    { id: 'firstYear', label: 'First-year saving including the kit', format: 'currency', info: 'Professional cost a year − (supplies a year + kit).' },
    { id: 'payDetails', label: 'DIY details to pay back the kit', format: 'integer', info: 'Kit ÷ (professional cost per detail with tip − supplies per detail), rounded up. Blank if DIY does not save money.' },
  ],
  compute: (v) => {
    const p = num(v.proPrice), t = num(v.tip), n = num(v.details), k = num(v.kit), sp = num(v.supplies);
    if ([p, t, n, k, sp].some((x) => x === null)) return { saving: null };
    const P = p as number, T = t as number, N = n as number, K = k as number, SP = sp as number;
    if (P < 0 || T < 0 || K < 0 || SP < 0) return { saving: null, error: 'Enter amounts of zero or more.' };
    if (N < 1) return { saving: null, error: 'Details per year must be at least 1.' };
    const perDetail = P * (1 + T / 100);
    const proYear = perDetail * N;
    const diyYear = SP * N;
    const saving = proYear - diyYear;
    const firstYear = saving - K;
    const perSaving = perDetail - SP;
    const payDetails = perSaving > 0 ? Math.ceil(K / perSaving - 1e-9) : null;
    return {
      saving, proYear, diyYear, firstYear, payDetails,
      tone: saving > 0 ? 'good' : 'warn',
      badge: saving > 0 ? `DIY saves $${fmt(saving)} a year` : 'DIY does not save money',
      chart: { type: 'bar' as const, title: 'Cost in year one', categories: ['Professional', 'DIY'], series: [{ name: 'Cost', values: [+proYear.toFixed(2), +(diyYear + K).toFixed(2)] }], format: { format: 'currency' as const } },
      note: 'This is cost only. Your time is not counted, and paint correction, ceramic coating and heavy stain removal are often best left to a pro.',
      steps: [
        `Cost per detail = $${fmt(P)} × (1 + ${fmt(T, 0)}%) = $${fmt(perDetail)}`,
        `Professional a year = $${fmt(perDetail)} × ${fmt(N, 0)} = $${fmt(proYear)}`,
        `DIY supplies a year = $${fmt(SP)} × ${fmt(N, 0)} = $${fmt(diyYear)}`,
        payDetails === null ? 'DIY supplies cost as much as a professional detail, so the kit never pays back' : `Kit pays back after $${fmt(K)} ÷ $${fmt(perSaving)} = ${payDetails} DIY details`,
      ],
    };
  },
  content: {
    formula: [
      'Professional per year = detail price × (1 + tip %) × details',
      'DIY per year = supplies per detail × details',
      'Payback details = kit ÷ (detail price with tip − supplies per detail), rounded up',
    ],
    body: [
      'Detailing your own car costs a supply kit once and then only soap, wax and cleaner. This calculator compares that with paying a professional every time.',
      'Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'Is it cheaper to detail my own car?', a: 'Usually, once the kit is paid for. With the defaults, a $200 detail plus 15% tip is $230.00, so 2 details cost $460 a year against $30 in supplies, a saving of $430.' },
      { q: 'How long until the DIY kit pays for itself?', a: 'With the defaults, $150 of kit ÷ ($230.00 − $15) = 0.70, so the first DIY detail covers it (1 detail).' },
      { q: 'What is not counted?', a: 'Your time, mistakes such as swirl marks, and jobs where a professional is the safer choice, such as paint correction or ceramic coating.' },
    ],
  },
  related: ['car-wash-membership-break-even', 'oil-change-cost-per-mile', 'pet-grooming-diy-vs-salon', 'haircut-diy-vs-barber'],
  examples: [
    // perDetail 230; pro 460; diy 30; saving 430; first 280; perSaving 215; 150/215=0.70 -> 1
    { values: { proPrice: 200, tip: 15, details: 2, kit: 150, supplies: 15 }, expect: { saving: 430, proYear: 460, diyYear: 30, firstYear: 280, payDetails: 1 }, tolerance: 1e-6 },
    // perDetail 150; pro 450; diy 90; saving 360; first 60; perSaving 120; 300/120=2.5 -> 3
    { values: { proPrice: 150, tip: 0, details: 3, kit: 300, supplies: 30 }, expect: { saving: 360, firstYear: 60, payDetails: 3 }, tolerance: 1e-6 },
  ],
});
