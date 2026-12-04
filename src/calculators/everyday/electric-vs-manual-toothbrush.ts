import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'electric-vs-manual-toothbrush',
  title: 'Electric vs Manual Toothbrush Cost Calculator',
  category: 'everyday',
  description: 'Compare the real cost of an electric toothbrush and its replacement heads with manual brushes over several years, and see if the electric one pays back.',
  keywords: ['electric vs manual toothbrush cost', 'electric toothbrush replacement heads cost', 'is an electric toothbrush worth it', 'toothbrush cost per year', 'how often to replace toothbrush head'],
  updated: '2026-12-04',
  inputs: [
    { id: 'elecPrice', label: 'Electric toothbrush price', type: 'number', prefix: '$', default: 60, min: 0, step: 5, info: 'The handle and charger, with the first head included.' },
    { id: 'packPrice', label: 'Replacement head pack price', type: 'number', prefix: '$', default: 24, min: 0, step: 1, info: 'What a pack of replacement heads costs.' },
    { id: 'packCount', label: 'Heads per pack', type: 'number', default: 3, min: 1, step: 1, info: 'How many heads come in the pack.' },
    { id: 'manualPrice', label: 'Manual toothbrush price', type: 'number', prefix: '$', default: 3, min: 0, step: 0.5, info: 'The price of one manual brush.' },
    { id: 'months', label: 'Replace every', type: 'number', suffix: 'months', default: 3, min: 1, step: 1, info: 'Dentists commonly suggest a new head or brush about every 3 months. Used for both.' },
    { id: 'years', label: 'Compare over', type: 'number', suffix: 'years', default: 5, min: 1, step: 1, info: 'How long you expect the electric handle to last.' },
  ],
  outputs: [
    { id: 'diff', label: 'Electric costs this much more (less if negative)', format: 'currency', primary: true, info: 'Electric total − manual total over the years you chose.' },
    { id: 'elecTotal', label: 'Electric total', format: 'currency', info: 'Handle price + replacement heads for every year.' },
    { id: 'manualTotal', label: 'Manual total', format: 'currency', info: 'Brush price × brushes needed.' },
    { id: 'elecYear', label: 'Electric heads per year', format: 'currency', info: 'Cost per head × heads a year, handle not included.' },
    { id: 'manualYear', label: 'Manual brushes per year', format: 'currency', info: 'Brush price × brushes a year.' },
    { id: 'payMonths', label: 'Months to pay back the handle', format: 'integer', info: 'Handle price ÷ yearly saving × 12, rounded up. Blank if the electric heads cost at least as much as manual brushes.' },
  ],
  compute: (v) => {
    const e = num(v.elecPrice), pp = num(v.packPrice), pc = num(v.packCount), m = num(v.manualPrice), mo = num(v.months), y = num(v.years);
    if ([e, pp, pc, m, mo, y].some((x) => x === null)) return { diff: null };
    const E = e as number, PP = pp as number, PC = pc as number, M = m as number, MO = mo as number, Y = y as number;
    if (E < 0 || PP < 0 || M < 0) return { diff: null, error: 'Enter prices of zero or more.' };
    if (PC < 1 || MO < 1 || Y < 1) return { diff: null, error: 'Heads per pack, months and years must be at least 1.' };
    const perYear = 12 / MO;
    const headCost = PP / PC;
    const elecYear = headCost * perYear;
    const manualYear = M * perYear;
    const elecTotal = E + elecYear * Y;
    const manualTotal = manualYear * Y;
    const diff = elecTotal - manualTotal;
    const saving = manualYear - elecYear;
    const payMonths = saving > 0 ? Math.ceil((E / saving) * 12 - 1e-9) : null;
    return {
      diff, elecTotal, manualTotal, elecYear, manualYear, payMonths,
      tone: diff <= 0 ? 'good' : 'warn',
      badge: diff <= 0 ? `Electric is $${fmt(-diff)} cheaper` : `Electric costs $${fmt(diff)} more`,
      chart: { type: 'bar' as const, title: `Total cost over ${fmt(Y, 0)} years`, categories: ['Manual', 'Electric'], series: [{ name: 'Total', values: [+manualTotal.toFixed(2), +elecTotal.toFixed(2)] }], format: { format: 'currency' as const } },
      note: 'This is cost only. It says nothing about which brush cleans better; ask your dentist about that.',
      steps: [
        `Brushes or heads a year = 12 ÷ ${fmt(MO, 0)} = ${fmt(perYear)}`,
        `Electric = $${fmt(E)} + ($${fmt(PP)} ÷ ${fmt(PC, 0)}) × ${fmt(perYear)} × ${fmt(Y, 0)} = $${fmt(elecTotal)}`,
        `Manual = $${fmt(M)} × ${fmt(perYear)} × ${fmt(Y, 0)} = $${fmt(manualTotal)}`,
        payMonths === null ? 'Electric heads cost at least as much as manual brushes, so the handle never pays back' : `Payback = $${fmt(E)} ÷ $${fmt(saving)} a year × 12 = ${fmt((E / saving) * 12)}, rounded up to ${payMonths} months`,
      ],
    };
  },
  content: {
    formula: [
      'Electric total = handle price + (head pack price ÷ heads per pack) × (12 ÷ months between changes) × years',
      'Manual total = brush price × (12 ÷ months between changes) × years',
      'Payback months = handle price ÷ (manual cost per year − electric head cost per year) × 12, rounded up',
    ],
    body: [
      'An electric toothbrush costs more up front, and replacement heads often cost more than a plain manual brush. This calculator adds it all up over the years you choose so you can see the gap.',
      'It covers cost only. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'Is an electric toothbrush cheaper than a manual one over 5 years?', a: 'With the default numbers, no. A $60 handle plus 4 heads a year at $8 each comes to $220 over 5 years, against $60 for manual brushes at $3, a difference of $160.' },
      { q: 'How often should I replace the head?', a: 'About every 3 months, or sooner if the bristles are frayed. The calculator uses the same interval for both so the comparison is fair.' },
      { q: 'When does the electric one pay for itself?', a: 'Only if its heads cost less per year than manual brushes. For example, a $30 handle with $3 heads against $5 manual brushes saves $8 a year and pays back in 45 months.' },
      { q: 'Does this say which brush is better for my teeth?', a: 'No. It compares cost only. Ask your dentist which suits you.' },
    ],
  },
  related: ['razor-cost-per-shave', 'contact-lens-cost-per-year', 'subscription-cost'],
  examples: [
    // head 8; 4/yr; elecYear 32; manualYear 12; elec 60+160=220; manual 60; diff 160; no payback
    { values: { elecPrice: 60, packPrice: 24, packCount: 3, manualPrice: 3, months: 3, years: 5 }, expect: { diff: 160, elecTotal: 220, manualTotal: 60, elecYear: 32, manualYear: 12 }, tolerance: 1e-6 },
    // head 3; 4/yr; elecYear 12; manualYear 20; elec 30+60=90; manual 100; diff -10; saving 8 -> 30/8*12=45
    { values: { elecPrice: 30, packPrice: 12, packCount: 4, manualPrice: 5, months: 3, years: 5 }, expect: { diff: -10, elecTotal: 90, manualTotal: 100, payMonths: 45 }, tolerance: 1e-6 },
  ],
});
