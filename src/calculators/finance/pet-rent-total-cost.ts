import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'pet-rent-total-cost',
  title: 'Pet Rent and Pet Fee Total Cost Calculator',
  category: 'finance',
  description: 'Add up pet rent, the non-refundable pet fee and the refundable deposit for your lease. See the total, the monthly cost and the share of your rent.',
  keywords: ['pet rent calculator', 'how much is pet rent', 'pet fee and deposit total', 'pet friendly apartment cost', 'cost of renting with a pet'],
  updated: '2026-12-12',
  inputs: [
    { id: 'rent', label: 'Monthly rent', type: 'number', prefix: '$', default: 1800, min: 1, step: 25, info: 'Your base monthly rent before any pet charges.' },
    { id: 'pets', label: 'Pets', type: 'number', default: 2, min: 1, step: 1, info: 'Number of pets covered by the lease.' },
    { id: 'petRent', label: 'Pet rent per pet per month', type: 'number', prefix: '$', default: 35, min: 0, step: 5, info: 'The recurring monthly charge for each pet.' },
    { id: 'petFee', label: 'Non-refundable pet fee per pet', type: 'number', prefix: '$', default: 250, min: 0, step: 25, info: 'One-time fee per pet that you do not get back.' },
    { id: 'deposit', label: 'Refundable pet deposit per pet', type: 'number', prefix: '$', default: 300, min: 0, step: 25, info: 'Held by the landlord and assumed returned at move-out. Tied up cash, not spent.' },
    { id: 'months', label: 'Lease months', type: 'number', default: 12, min: 1, step: 1, info: 'How many months you will pay pet rent.' },
  ],
  outputs: [
    { id: 'petCost', label: 'Total pet cost over the lease', format: 'currency', primary: true, info: 'Pets × (pet rent × months + pet fee). Excludes the refundable deposit.' },
    { id: 'perMonth', label: 'Pet cost per month', format: 'currency', info: 'Total pet cost ÷ lease months.' },
    { id: 'share', label: 'Share of your rent', format: 'percent', precision: 1, info: 'Pet cost per month ÷ monthly rent.' },
    { id: 'held', label: 'Deposit held', format: 'currency', info: 'Pets × deposit. Assumed returned, so it is not in the total.' },
  ],
  compute: (v) => {
    const vals = [num(v.rent), num(v.pets), num(v.petRent), num(v.petFee), num(v.deposit), num(v.months)];
    if (vals.some((x) => x === null)) return { petCost: null, note: 'Enter all values.' };
    const [rent, n, pr, pf, dep, m] = vals as number[];
    if (rent <= 0 || n < 1 || m < 1 || [pr, pf, dep].some((x) => x < 0)) return { petCost: null, error: 'Rent must be above 0, pets and months at least 1, and charges cannot be negative.' };
    const recurring = n * pr * m;
    const fees = n * pf;
    const petCost = recurring + fees;
    const perMonth = petCost / m;
    const share = perMonth / rent;
    const held = n * dep;
    return {
      petCost, perMonth, share, held,
      tone: share > 0.1 ? 'warn' : 'ok',
      badge: `${fmt(share * 100, 1)}% on top of rent`,
      chart: { type: 'bar' as const, title: 'Pet charges over the lease', categories: ['Pet rent', 'Pet fees', 'Deposit held'], series: [{ name: 'Amount', values: [recurring, fees, held] }], format: { format: 'currency' as const } },
      steps: [
        `Pet rent = ${fmt(n, 0)} × $${fmt(pr)} × ${fmt(m, 0)} = $${fmt(recurring)}`,
        `Pet fees = ${fmt(n, 0)} × $${fmt(pf)} = $${fmt(fees)}`,
        `Total = $${fmt(recurring)} + $${fmt(fees)} = $${fmt(petCost)}`,
        `Per month = $${fmt(petCost)} ÷ ${fmt(m, 0)} = $${fmt(perMonth)}`,
      ],
      note: `The refundable deposit of $${fmt(held)} is held, not spent, so it is left out of the total.`,
    };
  },
  content: {
    formula: [
      'Pet cost = pets × (pet rent × months + pet fee)',
      'Per month = pet cost ÷ months',
      'Share of rent = per month ÷ monthly rent',
      'Deposit held = pets × deposit',
    ],
    body: [
      'Pet-friendly rentals usually charge three ways: monthly pet rent, a one-time non-refundable fee, and a refundable deposit. This calculator adds them up so you can compare listings.',
      'The refundable deposit is shown separately because you should get it back. It still matters for move-in cash, so plan for it.',
      'Charges vary by landlord and city, and some places cap or ban them for assistance animals. Check your lease and local rules. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'How much does pet rent add up to?', a: 'With two pets at $35 a month for 12 months, pet rent is 2 × $35 × 12 = $840.' },
      { q: 'What is the total with fees?', a: 'Add two $250 non-refundable fees ($500) to get $1,340 over the lease.' },
      { q: 'What does that cost per month?', a: '$1,340 ÷ 12 = $111.67 a month, or about 6.2% of $1,800 rent.' },
      { q: 'Is the pet deposit included?', a: 'No. Two $300 deposits means $600 held, assumed returned at move-out.' },
    ],
  },
  related: ['move-in-cost', 'pet-lifetime-cost', 'rent-increase-impact', 'rent-affordability'],
  examples: [
    // 2*(35*12+250)=2*670=1340; 1340/12=111.6667; /1800=0.0620370; deposit 2*300=600
    { values: { rent: 1800, pets: 2, petRent: 35, petFee: 250, deposit: 300, months: 12 }, expect: { petCost: 1340, perMonth: 1340 / 12, share: 1340 / 12 / 1800, held: 600 }, tolerance: 1e-6 },
    // 1*(50*6+0)=300; 50; 50/1000=0.05; 0
    { values: { rent: 1000, pets: 1, petRent: 50, petFee: 0, deposit: 0, months: 6 }, expect: { petCost: 300, perMonth: 50, share: 0.05, held: 0 }, tolerance: 1e-9 },
  ],
});
