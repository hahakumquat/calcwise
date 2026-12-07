import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'carpet-cleaning-diy-vs-pro',
  title: 'Carpet Cleaning: DIY vs Pro Cost Calculator',
  category: 'everyday',
  description: 'Compare professional carpet cleaning with doing it yourself, including the machine you buy once and the tip, and see when the machine pays back.',
  keywords: ['carpet cleaning cost per year', 'diy carpet cleaning vs professional', 'is it cheaper to buy a carpet cleaner', 'carpet cleaner machine payback', 'professional carpet cleaning cost'],
  updated: '2026-12-05',
  inputs: [
    { id: 'proPrice', label: 'Professional price per cleaning', type: 'number', prefix: '$', default: 200, min: 0, step: 10, info: 'The price of one whole-home carpet cleaning before the tip.' },
    { id: 'tip', label: 'Tip', type: 'number', suffix: '%', default: 15, min: 0, step: 1, info: 'Tip as a percent of the cleaning price. Use 0 if you do not tip.' },
    { id: 'cleanings', label: 'Cleanings per year', type: 'number', default: 2, min: 1, step: 1, info: 'Many homes get one or two professional cleanings a year.' },
    { id: 'machine', label: 'Carpet cleaner bought once', type: 'number', prefix: '$', default: 150, min: 0, step: 10, info: 'The price of a home carpet cleaning machine.' },
    { id: 'solution', label: 'Solution per DIY cleaning', type: 'number', prefix: '$', default: 15, min: 0, step: 1, info: 'Cleaning solution, stain spray and anything else used up each time.' },
  ],
  outputs: [
    { id: 'saving', label: 'Yearly saving doing it yourself (before the machine)', format: 'currency', primary: true, info: 'Professional cost a year − DIY solution a year. The machine is shown separately.' },
    { id: 'proYear', label: 'Professional cost per year', format: 'currency', info: 'Cleaning price × (1 + tip) × cleanings.' },
    { id: 'diyYear', label: 'DIY solution per year', format: 'currency', info: 'Solution per cleaning × cleanings.' },
    { id: 'firstYear', label: 'First-year saving including the machine', format: 'currency', info: 'Professional cost a year − (solution a year + machine).' },
    { id: 'payDetails', label: 'DIY cleanings to pay back the machine', format: 'integer', info: 'Machine ÷ (professional cost per cleaning with tip − solution per cleaning), rounded up. Blank if DIY does not save money.' },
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
      note: 'This is cost only. Your time is not counted, and delicate rugs and heavy pet stains are often best left to a pro.',
      steps: [
        `Cost per cleaning = $${fmt(P)} × (1 + ${fmt(T, 0)}%) = $${fmt(perDetail)}`,
        `Professional a year = $${fmt(perDetail)} × ${fmt(N, 0)} = $${fmt(proYear)}`,
        `DIY solution a year = $${fmt(SP)} × ${fmt(N, 0)} = $${fmt(diyYear)}`,
        payDetails === null ? 'DIY solution costs as much as a professional cleaning, so the machine never pays back' : `Machine pays back after $${fmt(K)} ÷ $${fmt(perSaving)} = ${payDetails} DIY cleanings`,
      ],
    };
  },
  content: {
    formula: [
      'Professional per year = cleaning price × (1 + tip %) × cleanings',
      'DIY per year = solution per cleaning × cleanings',
      'Payback cleanings = machine ÷ (cleaning price with tip − solution per cleaning), rounded up',
    ],
    body: [
      'Cleaning your own carpets costs a machine once and then only solution. This calculator compares that with paying a professional every time.',
      'Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'Is it cheaper to clean my own carpets?', a: 'Usually, once the machine is paid for. With the defaults, a $200 cleaning plus 15% tip is $230.00, so 2 cleanings cost $460 a year against $30 in solution, a saving of $430.' },
      { q: 'How long until the DIY machine pays for itself?', a: 'With the defaults, $150 of machine ÷ ($230.00 − $15) = 0.70, so the first DIY cleaning covers it (1 cleaning).' },
      { q: 'What is not counted?', a: 'Your time, storage space, and jobs where a professional is the safer choice, such as delicate wool rugs or deep pet-odor treatment.' },
    ],
  },
  related: ['cleaning-service-cost-per-year', 'car-detailing-diy-vs-pro', 'lawn-mowing-diy-vs-service', 'interior-painting-diy-vs-pro'],
  examples: [
    // perDetail 230; pro 460; diy 30; saving 430; first 280; perSaving 215; 150/215=0.70 -> 1
    { values: { proPrice: 200, tip: 15, cleanings: 2, machine: 150, solution: 15 }, expect: { saving: 430, proYear: 460, diyYear: 30, firstYear: 280, payDetails: 1 }, tolerance: 1e-6 },
    // perDetail 150; pro 450; diy 90; saving 360; first 60; perSaving 120; 300/120=2.5 -> 3
    { values: { proPrice: 150, tip: 0, cleanings: 3, machine: 300, solution: 30 }, expect: { saving: 360, firstYear: 60, payDetails: 3 }, tolerance: 1e-6 },
  ],
});
