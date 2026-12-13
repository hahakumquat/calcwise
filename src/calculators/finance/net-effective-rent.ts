import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money, pct, CURRENCY } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'net-effective-rent',
  title: 'Net Effective Rent Calculator',
  category: 'finance',
  description: 'Turn free months and move-in credits into the true average monthly rent, and compare a concession deal with another listing with no concession.',
  keywords: ['net effective rent calculator', 'free month rent concession', 'effective rent', 'one month free rent', 'rent concession value', 'compare apartment deals'],
  updated: '2026-12-13',
  popular: false,
  inputs: [
    { id: 'rent', label: 'Monthly rent', type: 'number', prefix: '$', default: 2400, min: 0, step: 25, info: 'The listed rent per month, before any concession.' },
    { id: 'months', label: 'Lease length (months)', type: 'number', default: 12, min: 1, max: 60, step: 1, info: 'How many months the lease runs.' },
    { id: 'free', label: 'Free months', type: 'number', default: 1, min: 0, max: 60, step: 0.5, info: 'Months of rent waived. Half months are fine, such as 0.5.' },
    { id: 'credit', label: 'One-time credit', type: 'number', prefix: '$', default: 0, min: 0, step: 50, optional: true, help: 'Optional. A move-in gift card or rent credit.', info: 'A one-time dollar credit that reduces what you pay over the lease.' },
    { id: 'other', label: 'Other listing rent', type: 'number', prefix: '$', default: 2250, min: 0, step: 25, optional: true, help: 'Optional. A comparison rent with no concession.', info: 'The monthly rent of another place with no free months or credits.' },
  ],
  outputs: [
    { id: 'net', label: 'Net effective rent per month', format: 'currency', primary: true, info: 'Total rent paid over the lease, minus any credit, divided by all months.' },
    { id: 'saveMonth', label: 'Saved per month', format: 'currency', info: 'Listed rent minus net effective rent.' },
    { id: 'saveTotal', label: 'Saved over the lease', format: 'currency', info: 'Monthly saving times lease months.' },
    { id: 'discount', label: 'Effective discount', format: 'percent', precision: 2, info: 'The saving as a share of the listed rent.' },
    { id: 'vsMonth', label: 'Cheaper than other listing, per month', format: 'currency', help: 'Negative means the other listing is cheaper.', info: 'Other listing rent minus your net effective rent.' },
    { id: 'vsTotal', label: 'Cheaper than other listing, over the lease', format: 'currency', info: 'The monthly difference times lease months.' },
  ],
  compute: (v) => {
    const rent = num(v.rent);
    const months = num(v.months);
    const free = num(v.free) ?? 0;
    const credit = num(v.credit) ?? 0;
    const other = num(v.other);
    if (rent === null || months === null) return { net: null };
    if (rent <= 0 || months < 1 || free < 0 || credit < 0) return { net: null, error: 'Enter a rent above zero, a lease of at least 1 month, and values of 0 or more.' };
    if (free >= months) return { net: null, error: 'Free months must be fewer than the lease length.' };

    const paid = rent * (months - free) - credit;
    const net = paid / months;
    const saveMonth = rent - net;
    const saveTotal = rent * months - net * months;
    const discount = saveMonth / rent;
    const hasOther = other !== null && other > 0;
    const vsMonth = hasOther ? other! - net : null;
    const vsTotal = hasOther ? vsMonth! * months : null;

    const tone = hasOther ? (vsMonth! > 0 ? 'good' : vsMonth! < 0 ? 'warn' : 'ok') : 'ok';
    const badge = `${(discount * 100).toFixed(1)}% off`;
    const cmp = hasOther
      ? vsMonth! === 0
        ? ` It costs the same as the other listing.`
        : ` Against ${money(other!)} elsewhere, it is ${money(Math.abs(vsMonth!))} a month ${vsMonth! > 0 ? 'cheaper' : 'dearer'}, or ${money(Math.abs(vsTotal!))} over the lease.`
      : '';

    return {
      net,
      saveMonth,
      saveTotal,
      discount,
      vsMonth,
      vsTotal,
      tone,
      badge,
      chart: [{
        type: 'bar',
        title: 'Rent per month',
        categories: hasOther ? ['Listed rent', 'Net effective', 'Other listing'] : ['Listed rent', 'Net effective'],
        series: [{ name: 'Rent', values: hasOther ? [rent, net, other!] : [rent, net] }],
        format: CURRENCY,
        highlight: 1,
      }],
      steps: [
        `Rent paid = ${money(rent)} × (${months} − ${free}) months${credit > 0 ? ` − ${money(credit)} credit` : ''} = ${money(paid)}`,
        `Net effective rent = ${money(paid)} ÷ ${months} months = ${money(net)}`,
        `Saved = ${money(rent)} × ${months} − ${money(net)} × ${months} = ${money(saveTotal)}`,
        `Discount = ${money(saveMonth)} ÷ ${money(rent)} = ${(discount * 100).toFixed(2)}%`,
      ],
      note: `The net effective rent is ${money(net)} a month, which saves ${money(saveMonth)} a month (${pct(discount, 2)}) and ${money(saveTotal)} over ${months} months. You still pay the full ${money(rent)} in the months that are not free.${cmp}`,
    };
  },
  content: {
    formula: [
      'Net effective rent = (rent × (lease months − free months) − credit) ÷ lease months',
      'Saved over the lease = rent × lease months − net effective rent × lease months',
      'Effective discount = (rent − net effective rent) ÷ rent',
      'Versus another listing = other rent − net effective rent',
    ],
    body: [
      'A listing that offers one month free is not really a lower rent. You pay the full rent in most months, then nothing in one. Net effective rent spreads the saving across the whole lease so you can compare it with a place that simply charges less.',
      'Enter the rent, the lease length, the free months, and any one-time credit. The page shows the average monthly cost, what you save, and the discount as a share of the listed rent. Add another listing\'s rent to see which is cheaper over the lease.',
      'This is a comparison of rent only. Fees, parking, utilities and pet rent are not included unless you add them to the rent figure. The rent can also rise at renewal, so look at the second year too.',
    ],
    faq: [
      { q: 'What is net effective rent?', a: 'It is the average rent you pay per month once free months and credits are spread over the lease. With $2,400 rent, a 12-month lease and 1 free month, you pay $26,400 in total, which is $2,200 a month.' },
      { q: 'Do I pay less each month with a free month?', a: 'No. You still pay the full rent in the months that are not free. The net effective figure is an average, not your monthly bill.' },
      { q: 'How much is one month free worth as a discount?', a: 'On a 12-month lease it is 1 ÷ 12, or 8.33% of the listed rent. A 15-month lease with the same free month gives a smaller discount, about 6.67%.' },
      { q: 'Is the cheaper net rent always the better deal?', a: 'Not always. The rent can jump at renewal, so compare the next year as well. Fees and parking are also left out unless you add them to the rent.' },
      { q: 'How do I compare it with another apartment?', a: 'Enter the other rent. In the example, $2,250 elsewhere against a $2,200 net effective rent is $50 a month cheaper here, or $600 over the lease.' },
    ],
    sources: [
      { label: 'Consumer Financial Protection Bureau: renting a home', url: 'https://www.consumerfinance.gov/consumer-tools/' },
      { label: 'HUD: Renting and tenant rights', url: 'https://www.hud.gov/topics/rental_assistance/tenantrights' },
    ],
  },
  related: ['rent-increase-impact', 'utilities-included-rent-compare', 'rent-affordability', 'move-in-cost'],
  examples: [
    {
      // paid 2400 × 11 = 26,400; net 26,400 / 12 = 2,200; save 200/month, 2,400 total; 200/2400 = 0.083333.
      // vs 2250: 50 a month, 600 over 12 months.
      values: { rent: 2400, months: 12, free: 1, credit: 0, other: 2250 },
      expect: { net: 2200, saveMonth: 200, saveTotal: 2400, discount: 0.083333, vsMonth: 50, vsTotal: 600 },
    },
    {
      // paid 1500 × 10 − 600 = 14,400; net 14,400 / 12 = 1,200; save 300/month, 3,600 total; 300/1500 = 0.2.
      // vs 1100: 1100 − 1200 = −100 a month, −1,200 over the lease.
      values: { rent: 1500, months: 12, free: 2, credit: 600, other: 1100 },
      expect: { net: 1200, saveMonth: 300, saveTotal: 3600, discount: 0.2, vsMonth: -100, vsTotal: -1200 },
    },
  ],
});
