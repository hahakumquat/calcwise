import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'window-cleaning-diy-vs-pro',
  title: 'Window Cleaning: DIY vs Pro Cost Calculator',
  category: 'everyday',
  description: 'Compare paying a pro to clean your windows with doing it yourself, including the squeegee and tools you buy once and the tip, and see when they pay back.',
  keywords: ['window cleaning cost per year', 'diy window cleaning vs professional', 'is it cheaper to clean windows myself', 'window cleaning tools payback', 'professional window cleaning cost'],
  updated: '2026-12-05',
  inputs: [
    { id: 'proPrice', label: 'Professional price per cleaning', type: 'number', prefix: '$', default: 250, min: 0, step: 10, info: 'The price of one whole-house window cleaning before the tip.' },
    { id: 'tip', label: 'Tip', type: 'number', suffix: '%', default: 15, min: 0, step: 1, info: 'Tip as a percent of the cleaning price. Use 0 if you do not tip.' },
    { id: 'cleanings', label: 'Cleanings per year', type: 'number', default: 2, min: 1, step: 1, info: 'Most homes get one to four window cleanings a year.' },
    { id: 'machine', label: 'Squeegee, pole and tools bought once', type: 'number', prefix: '$', default: 40, min: 0, step: 10, info: 'Squeegee, extension pole, scrubber and bucket. Use 0 if you already own them.' },
    { id: 'solution', label: 'Supplies per DIY cleaning', type: 'number', prefix: '$', default: 8, min: 0, step: 1, info: 'Cleaning solution, microfiber cloths and anything else used up each time.' },
  ],
  outputs: [
    { id: 'saving', label: 'Yearly saving doing it yourself (before the tools)', format: 'currency', primary: true, info: 'Professional cost a year − DIY supplies a year. The tools are shown separately.' },
    { id: 'proYear', label: 'Professional cost per year', format: 'currency', info: 'Cleaning price × (1 + tip) × cleanings.' },
    { id: 'diyYear', label: 'DIY supplies per year', format: 'currency', info: 'Supplies per cleaning × cleanings.' },
    { id: 'firstYear', label: 'First-year saving including the tools', format: 'currency', info: 'Professional cost a year − (supplies a year + tools).' },
    { id: 'payDetails', label: 'DIY cleanings to pay back the tools', format: 'integer', info: 'Tools ÷ (professional cost per cleaning with tip − supplies per cleaning), rounded up. Blank if DIY does not save money.' },
  ],
  compute: (v) => {
    const p = num(v.proPrice), t = num(v.tip), n = num(v.cleanings), k = num(v.machine), sp = num(v.solution);
    if ([p, t, n, k, sp].some((x) => x === null)) return { saving: null };
    const P = p as number, T = t as number, N = n as number, K = k as number, SP = sp as number;
    if (P < 0 || T < 0 || K < 0 || SP < 0) return { saving: null, error: 'Enter amounts of zero or more.' };
    if (N < 1) return { saving: null, error: 'Cleanings per year must be at least 1.' };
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
      note: 'This is cost only. Your time is not counted. Upper-story windows are often best left to a pro, because ladder falls are a real injury risk.',
      steps: [
        `Cost per cleaning = $${fmt(P)} × (1 + ${fmt(T, 0)}%) = $${fmt(perDetail)}`,
        `Professional a year = $${fmt(perDetail)} × ${fmt(N, 0)} = $${fmt(proYear)}`,
        `DIY supplies a year = $${fmt(SP)} × ${fmt(N, 0)} = $${fmt(diyYear)}`,
        payDetails === null ? 'DIY supplies costs as much as a professional cleaning, so the tools never pays back' : `Tools pay back after $${fmt(K)} ÷ $${fmt(perSaving)} = ${payDetails} DIY cleanings`,
      ],
    };
  },
  content: {
    formula: [
      'Professional per year = cleaning price × (1 + tip %) × cleanings',
      'DIY per year = supplies per cleaning × cleanings',
      'Payback cleanings = tools ÷ (cleaning price with tip − supplies per cleaning), rounded up',
    ],
    body: [
      'Cleaning your own windows costs a squeegee and tools once and then only supplies. This calculator compares that with paying a professional every time.',
      'Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'Is it cheaper to clean my own windows?', a: 'Usually, once the tools is paid for. With the defaults, a $250 cleaning plus 15% tip is $287.50, so 2 cleanings cost $575 a year against $16 in supplies, a saving of $559.' },
      { q: 'How long until the DIY tools pay for themselves?', a: 'With the defaults, $40 of tools ÷ ($287.50 − $8) = 0.14, so the first DIY cleaning covers them (1 cleaning).' },
      { q: 'What is not counted?', a: 'Your time, storage space, and jobs where a professional is the safer choice, such as three-story houses or hard-to-reach panes.' },
    ],
  },
  related: ['cleaning-service-cost-per-year', 'carpet-cleaning-diy-vs-pro', 'gutter-cleaning-diy-vs-pro'],
  examples: [
    // perDetail 287.5; pro 575; diy 16; saving 559; first 519; perSaving 279.5; 40/279.5=0.14 -> 1
    { values: { proPrice: 250, tip: 15, cleanings: 2, machine: 40, solution: 8 }, expect: { saving: 559, proYear: 575, diyYear: 16, firstYear: 519, payDetails: 1 }, tolerance: 1e-6 },
    // perDetail 120; pro 480; diy 40; saving 440; first 240; perSaving 110; 200/110=1.82 -> 2
    { values: { proPrice: 120, tip: 0, cleanings: 4, machine: 200, solution: 10 }, expect: { saving: 440, firstYear: 240, payDetails: 2 }, tolerance: 1e-6 },
  ],
});
