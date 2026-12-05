import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'interior-painting-diy-vs-pro',
  title: 'Interior Painting: DIY vs Pro Cost Calculator',
  category: 'everyday',
  description: 'Compare hiring a painter for your rooms with painting them yourself, including the brushes, rollers and tools you buy once and an optional tip.',
  keywords: ['diy painting vs hiring a painter', 'cost to paint a room yourself', 'is it cheaper to paint yourself', 'professional room painting cost', 'painting supplies payback'],
  updated: '2026-12-05',
  inputs: [
    { id: 'proPrice', label: 'Professional price per room', type: 'number', prefix: '$', default: 450, min: 0, step: 10, info: 'The quote from a painter for one room, labor and paint, before any tip.' },
    { id: 'tip', label: 'Tip', type: 'number', suffix: '%', default: 0, min: 0, step: 1, info: 'Tip as a percent of the room price. Most people do not tip painters, so the default is 0.' },
    { id: 'washings', label: 'Rooms to paint', type: 'number', default: 3, min: 1, step: 1, info: 'How many rooms of similar size you want painted.' },
    { id: 'machine', label: 'Brushes, rollers and tools bought once', type: 'number', prefix: '$', default: 60, min: 0, step: 10, info: 'Rollers, brushes, tape, drop cloths and a tray. Use 0 if you already own them.' },
    { id: 'solution', label: 'Paint and supplies per DIY room', type: 'number', prefix: '$', default: 70, min: 0, step: 1, info: 'Paint, primer and tape for one room.' },
  ],
  outputs: [
    { id: 'saving', label: 'Saving doing it yourself (before the tools)', format: 'currency', primary: true, info: 'Professional cost − DIY paint and supplies. The tools are shown separately.' },
    { id: 'proYear', label: 'Professional cost for all rooms', format: 'currency', info: 'Room price × (1 + tip) × rooms.' },
    { id: 'diyYear', label: 'DIY paint and supplies for all rooms', format: 'currency', info: 'Supplies per room × rooms.' },
    { id: 'firstYear', label: 'Saving including the tools', format: 'currency', info: 'Professional cost − (supplies + tools).' },
    { id: 'payDetails', label: 'DIY rooms to pay back the tools', format: 'integer', info: 'Tools ÷ (professional cost per room with tip − supplies per room), rounded up. Blank if DIY does not save money.' },
  ],
  compute: (v) => {
    const p = num(v.proPrice), t = num(v.tip), n = num(v.washings), k = num(v.machine), sp = num(v.solution);
    if ([p, t, n, k, sp].some((x) => x === null)) return { saving: null };
    const P = p as number, T = t as number, N = n as number, K = k as number, SP = sp as number;
    if (P < 0 || T < 0 || K < 0 || SP < 0) return { saving: null, error: 'Enter amounts of zero or more.' };
    if (N < 1) return { saving: null, error: 'Rooms must be at least 1.' };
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
      chart: { type: 'bar' as const, title: 'Total cost', categories: ['Professional', 'DIY'], series: [{ name: 'Cost', values: [+proYear.toFixed(2), +(diyYear + K).toFixed(2)] }], format: { format: 'currency' as const } },
      note: 'This is cost only. Your time is not counted, and painting yourself takes a weekend per room or two. Pros are faster and cut cleaner lines on ceilings, stairwells and trim.',
      steps: [
        `Cost per room = $${fmt(P)} × (1 + ${fmt(T, 0)}%) = $${fmt(perDetail)}`,
        `Professional total = $${fmt(perDetail)} × ${fmt(N, 0)} = $${fmt(proYear)}`,
        `DIY supplies total = $${fmt(SP)} × ${fmt(N, 0)} = $${fmt(diyYear)}`,
        payDetails === null ? 'DIY supplies cost as much as a professional room, so the tools never pay back' : `Tools pay back after $${fmt(K)} ÷ $${fmt(perSaving)} = ${payDetails} DIY rooms`,
      ],
    };
  },
  content: {
    formula: [
      'Professional total = room price × (1 + tip %) × rooms',
      'DIY total = supplies per room × rooms',
      'Payback rooms = tools ÷ (room price with tip − supplies per room), rounded up',
    ],
    body: [
      'Painting yourself costs a few tools once and then only paint and tape. This calculator compares that with paying a professional for every room.',
      'Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'Is it cheaper to paint a room yourself than hire a painter?', a: 'Usually, by a wide margin. With the defaults, a painter charges $450 a room with no tip, so 3 rooms cost $1,350 against $210 in paint and supplies, a saving of $1,140.' },
      { q: 'How soon do the DIY tools pay for themselves?', a: 'With the defaults, $60 of tools ÷ ($450 − $70) = 0.16, so the first DIY room covers them (1 room).' },
      { q: 'What is not counted?', a: 'Your time, cleanup, and jobs where a professional is the better choice, such as high ceilings, stairwells or lead paint in older homes.' },
    ],
  },
  related: ['paint', 'pressure-washing-diy-vs-pro', 'window-cleaning-diy-vs-pro'],
  examples: [
    // perRoom 450; pro 1350; diy 210; saving 1140; first 1080; perSaving 380; 60/380=0.16 -> 1
    { values: { proPrice: 450, tip: 0, washings: 3, machine: 60, solution: 70 }, expect: { saving: 1140, proYear: 1350, diyYear: 210, firstYear: 1080, payDetails: 1 }, tolerance: 1e-6 },
    // perRoom 330; pro 660; diy 100; saving 560; first 160; perSaving 280; 400/280=1.43 -> 2
    { values: { proPrice: 300, tip: 10, washings: 2, machine: 400, solution: 50 }, expect: { saving: 560, firstYear: 160, payDetails: 2 }, tolerance: 1e-6 },
  ],
});
