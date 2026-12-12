import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'traffic-ticket-true-cost',
  title: 'Traffic Ticket True Cost Calculator',
  category: 'finance',
  description: 'The fine is not the real price of a ticket. Add court fees, traffic school and the insurance surcharge to see what a ticket really costs you.',
  keywords: ['how much does a speeding ticket really cost', 'ticket insurance increase', 'true cost of a traffic ticket', 'moving violation cost', 'speeding ticket calculator'],
  updated: '2026-12-12',
  inputs: [
    { id: 'fine', label: 'Fine', type: 'number', prefix: '$', default: 150, min: 0, step: 5, info: 'The fine printed on the citation.' },
    { id: 'fees', label: 'Court costs and fees', type: 'number', prefix: '$', default: 60, min: 0, step: 5, info: 'Court costs, processing and other add-ons from the citation or court.' },
    { id: 'school', label: 'Traffic school', type: 'number', prefix: '$', default: 40, min: 0, step: 5, info: 'Course fee if you take traffic school. Use 0 if not.' },
    { id: 'premium', label: 'Annual car insurance premium', type: 'number', prefix: '$', default: 1800, min: 0, step: 50, info: 'What you pay per year for car insurance today.' },
    { id: 'surcharge', label: 'Insurance surcharge', type: 'number', default: 20, min: 0, step: 1, suffix: '%', info: 'The increase on your premium after the ticket. Get this from your insurer; it varies a lot.' },
    { id: 'years', label: 'Years the surcharge lasts', type: 'number', default: 3, min: 0, step: 1, info: 'How long the higher rate stays on your policy, often about 3 years.' },
  ],
  outputs: [
    { id: 'total', label: 'True cost of the ticket', format: 'currency', primary: true, info: 'Fine + fees + traffic school + insurance cost.' },
    { id: 'insurance', label: 'Extra insurance cost', format: 'currency', info: 'Premium × surcharge × years.' },
    { id: 'share', label: 'Insurance share of total', format: 'percent', precision: 1, info: 'Insurance cost ÷ true cost.' },
  ],
  compute: (v) => {
    const vals = [num(v.fine), num(v.fees), num(v.school), num(v.premium), num(v.surcharge), num(v.years)];
    if (vals.some((x) => x === null)) return { total: null, note: 'Enter all values.' };
    const [fine, fees, school, prem, sur, yrs] = vals as number[];
    if (vals.some((x) => (x as number) < 0)) return { total: null, error: 'Values cannot be negative.' };
    const insurance = prem * (sur / 100) * yrs;
    const upfront = fine + fees + school;
    const total = upfront + insurance;
    const share = total > 0 ? insurance / total : 0;
    return {
      total, insurance, share,
      tone: 'warn',
      badge: fine > 0 ? `${fmt(total / fine, 1)}x the fine` : 'More than the fine',
      chart: { type: 'bar' as const, title: 'What the ticket really costs', categories: ['Fine', 'Court fees', 'Traffic school', 'Insurance'], series: [{ name: 'Cost', values: [fine, fees, school, insurance] }], format: { format: 'currency' as const } },
      steps: [
        `Insurance = $${fmt(prem)} × ${fmt(sur, 0)}% × ${fmt(yrs, 0)} years = $${fmt(insurance)}`,
        `Total = $${fmt(fine)} + $${fmt(fees)} + $${fmt(school)} + $${fmt(insurance)} = $${fmt(total)}`,
        `Insurance share = $${fmt(insurance)} ÷ $${fmt(total)} = ${fmt(share * 100, 1)}%`,
      ],
      note: 'Surcharges depend on your insurer and state. Use the percent from your own quote.',
    };
  },
  content: {
    formula: [
      'Insurance cost = annual premium × surcharge % × years',
      'True cost = fine + court fees + traffic school + insurance cost',
      'Insurance share = insurance cost ÷ true cost',
    ],
    body: [
      'The fine on the ticket is often the smallest part of the bill. Court costs, optional traffic school and, above all, a higher insurance premium for several years usually dominate.',
      'The surcharge is an input because it differs by insurer, state and violation. Ask your insurer or check a quote. This calculator has no state fine tables.',
      'Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'How much does a ticket really cost?', a: 'With a $150 fine, $60 fees and $40 traffic school, the up-front cost is $250. Add insurance and the total is $1,330.' },
      { q: 'How is the insurance cost worked out?', a: '$1,800 × 20% × 3 years = $1,080.' },
      { q: 'How big is the insurance share?', a: '$1,080 ÷ $1,330 = 81.2% of the true cost.' },
      { q: 'Is the 20% surcharge typical?', a: 'It is only a placeholder. Use the figure from your own insurer.' },
    ],
  },
  related: ['insurance-bundle-savings', 'cost-per-use', 'latte-factor', 'concert-ticket-all-in-cost'],
  examples: [
    // insurance 1800*.2*3=1080; total 150+60+40+1080=1330; share 1080/1330=0.812030
    { values: { fine: 150, fees: 60, school: 40, premium: 1800, surcharge: 20, years: 3 }, expect: { total: 1330, insurance: 1080, share: 1080 / 1330 }, tolerance: 1e-6 },
    // no insurance effect: 100+0+0+0 = 100, share 0
    { values: { fine: 100, fees: 0, school: 0, premium: 1000, surcharge: 0, years: 3 }, expect: { total: 100, insurance: 0, share: 0 }, tolerance: 1e-9 },
  ],
});
