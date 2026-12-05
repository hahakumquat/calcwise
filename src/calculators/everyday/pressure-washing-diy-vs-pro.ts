import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'pressure-washing-diy-vs-pro',
  title: 'Pressure Washing: DIY vs Pro Cost Calculator',
  category: 'everyday',
  description: 'Compare paying a pro to pressure wash your driveway, deck or siding with doing it yourself, including the washer you buy once and the tip.',
  keywords: ['pressure washing cost per year', 'diy pressure washing vs professional', 'is it cheaper to buy a pressure washer', 'pressure washer payback', 'professional pressure washing cost'],
  updated: '2026-12-05',
  inputs: [
    { id: 'proPrice', label: 'Professional price per washing', type: 'number', prefix: '$', default: 300, min: 0, step: 10, info: 'The price of one pressure washing job (driveway, deck, siding) before the tip.' },
    { id: 'tip', label: 'Tip', type: 'number', suffix: '%', default: 15, min: 0, step: 1, info: 'Tip as a percent of the washing price. Use 0 if you do not tip.' },
    { id: 'washings', label: 'Washings per year', type: 'number', default: 2, min: 1, step: 1, info: 'Most homes get one or two pressure washings a year.' },
    { id: 'machine', label: 'Pressure washer and gear bought once', type: 'number', prefix: '$', default: 200, min: 0, step: 10, info: 'Electric pressure washer, hose and nozzles. Use 0 if you already own one.' },
    { id: 'solution', label: 'Supplies per DIY washing', type: 'number', prefix: '$', default: 15, min: 0, step: 1, info: 'Detergent, sealer and the water and power used each time.' },
  ],
  outputs: [
    { id: 'saving', label: 'Yearly saving doing it yourself (before the tools)', format: 'currency', primary: true, info: 'Professional cost a year − DIY supplies a year. The tools are shown separately.' },
    { id: 'proYear', label: 'Professional cost per year', format: 'currency', info: 'Washing price × (1 + tip) × washings.' },
    { id: 'diyYear', label: 'DIY supplies per year', format: 'currency', info: 'Supplies per washing × washings.' },
    { id: 'firstYear', label: 'First-year saving including the tools', format: 'currency', info: 'Professional cost a year − (supplies a year + tools).' },
    { id: 'payDetails', label: 'DIY washings to pay back the tools', format: 'integer', info: 'Tools ÷ (professional cost per washing with tip − supplies per washing), rounded up. Blank if DIY does not save money.' },
  ],
  compute: (v) => {
    const p = num(v.proPrice), t = num(v.tip), n = num(v.washings), k = num(v.machine), sp = num(v.solution);
    if ([p, t, n, k, sp].some((x) => x === null)) return { saving: null };
    const P = p as number, T = t as number, N = n as number, K = k as number, SP = sp as number;
    if (P < 0 || T < 0 || K < 0 || SP < 0) return { saving: null, error: 'Enter amounts of zero or more.' };
    if (N < 1) return { saving: null, error: 'Washings per year must be at least 1.' };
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
      note: 'This is cost only. Your time is not counted. Hiring a pro is often safer for siding above one story, and a washer at high pressure can gouge wood or force water behind siding.',
      steps: [
        `Cost per washing = $${fmt(P)} × (1 + ${fmt(T, 0)}%) = $${fmt(perDetail)}`,
        `Professional a year = $${fmt(perDetail)} × ${fmt(N, 0)} = $${fmt(proYear)}`,
        `DIY supplies a year = $${fmt(SP)} × ${fmt(N, 0)} = $${fmt(diyYear)}`,
        payDetails === null ? 'DIY supplies costs as much as a professional washing, so the washer never pays back' : `Tools pay back after $${fmt(K)} ÷ $${fmt(perSaving)} = ${payDetails} DIY washings`,
      ],
    };
  },
  content: {
    formula: [
      'Professional per year = washing price × (1 + tip %) × washings',
      'DIY per year = supplies per washing × washings',
      'Payback washings = tools ÷ (washing price with tip − supplies per washing), rounded up',
    ],
    body: [
      'Pressure washing yourself costs a machine once and then only detergent and water. This calculator compares that with paying a professional every time.',
      'Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'Is it cheaper to buy a pressure washer than hire a pro?', a: 'Usually, once the washer is paid for. With the defaults, a $300 washing plus 15% tip is $345, so 2 washings cost $690 a year against $30 in supplies, a saving of $660.' },
      { q: 'How long until the DIY washer pays for itself?', a: 'With the defaults, $200 of equipment ÷ ($345 − $15) = 0.61, so the first DIY washing covers them (1 washing).' },
      { q: 'What is not counted?', a: 'Your time, storage space, and jobs where a professional is the safer choice, such as tall siding or delicate surfaces.' },
    ],
  },
  related: ['window-cleaning-diy-vs-pro', 'gutter-cleaning-diy-vs-pro', 'carpet-cleaning-diy-vs-pro'],
  examples: [
    // perDetail 345; pro 690; diy 30; saving 660; first 460; perSaving 330; 200/330=0.61 -> 1
    { values: { proPrice: 300, tip: 15, washings: 2, machine: 200, solution: 15 }, expect: { saving: 660, proYear: 690, diyYear: 30, firstYear: 460, payDetails: 1 }, tolerance: 1e-6 },
    // perDetail 120; pro 480; diy 40; saving 440; first 240; perSaving 110; 200/110=1.82 -> 2
    { values: { proPrice: 120, tip: 0, washings: 4, machine: 200, solution: 10 }, expect: { saving: 440, firstYear: 240, payDetails: 2 }, tolerance: 1e-6 },
  ],
});
