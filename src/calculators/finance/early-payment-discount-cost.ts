import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'early-payment-discount-cost',
  title: 'Early Payment Discount Calculator: 2/10 Net 30',
  category: 'finance',
  description: 'Find the true annual cost of skipping an early payment discount such as 2/10 net 30, as a simple and compounded rate. Runs in your browser.',
  keywords: ['2/10 net 30 calculator', 'early payment discount calculator', 'cash discount annual rate', 'trade credit cost', 'skip early payment discount'],
  updated: '2026-12-08',
  inputs: [
    { id: 'discount', label: 'Discount', type: 'number', suffix: '%', default: 2, min: 0.01, max: 99, step: 0.1, info: 'The percentage taken off if you pay early. In 2/10 net 30 this is the 2.' },
    { id: 'discountDays', label: 'Discount period', type: 'number', suffix: 'days', default: 10, min: 0, step: 1, info: 'Pay within this many days to get the discount. In 2/10 net 30 this is the 10.' },
    { id: 'netDays', label: 'Full payment due', type: 'number', suffix: 'days', default: 30, min: 1, step: 1, info: 'The day the full invoice is due. In 2/10 net 30 this is the 30.' },
    { id: 'invoice', label: 'Invoice amount', type: 'number', prefix: '$', default: 5000, min: 0, step: 100, info: 'Used only to show the discount in money.' },
  ],
  outputs: [
    { id: 'simple', label: 'Annual cost of skipping (simple)', format: 'number', precision: 2, suffix: '%', primary: true, info: 'Discount ÷ (100 − discount) × 365 ÷ (net days − discount days).' },
    { id: 'compound', label: 'Annual cost (compounded)', format: 'number', precision: 2, suffix: '%', info: 'The same cost if you could repeat the trade every period for a year.' },
    { id: 'periodic', label: 'Cost for the extra days', format: 'number', precision: 3, suffix: '%', info: 'Discount ÷ (100 − discount): what you pay to borrow for the extra days.' },
    { id: 'saved', label: 'Discount in money', format: 'currency', info: 'Invoice × discount %.' },
  ],
  compute: (x) => {
    const d = num(x.discount);
    const dd = num(x.discountDays);
    const nd = num(x.netDays);
    const inv = num(x.invoice) ?? 0;
    if (d === null || dd === null || nd === null) return { simple: null };
    if (d <= 0 || d >= 100) return { simple: null, error: 'Discount must be between 0 and 100 percent.' };
    if (nd <= dd) return { simple: null, error: 'The full payment day must be later than the discount period.' };
    const p = d / (100 - d);
    const gap = nd - dd;
    const simple = p * (365 / gap) * 100;
    const compound = (Math.pow(1 + p, 365 / gap) - 1) * 100;
    const saved = (inv * d) / 100;
    return {
      simple,
      compound,
      periodic: p * 100,
      saved,
      tone: simple > 20 ? 'good' : 'ok',
      badge: `Skipping costs ${simple.toFixed(1)}% a year`,
      chart: {
        type: 'bar',
        title: 'Annual cost of skipping the discount (%)',
        categories: ['Simple', 'Compounded'],
        series: [{ name: '%', values: [simple, compound] }],
        format: { format: 'number', precision: 1, suffix: '%' },
      },
      steps: [
        `Cost for the extra ${gap} days = ${d} ÷ (100 − ${d}) = ${(p * 100).toFixed(3)}%`,
        `Simple annual rate = ${(p * 100).toFixed(3)}% × 365 ÷ ${gap} = ${simple.toFixed(2)}%`,
        `Compounded = (1 + ${p.toFixed(5)})^(365 ÷ ${gap}) − 1 = ${compound.toFixed(2)}%`,
      ],
      note: 'If you can borrow for less than this rate, pay early and take the discount. If you are short of cash, paying late is an expensive loan.',
    };
  },
  content: {
    formula: [
      'Cost for the extra days = discount ÷ (1 − discount)',
      'Simple annual rate = that cost × 365 ÷ (net days − discount days)',
      'Compounded annual rate = (1 + that cost)^(365 ÷ (net days − discount days)) − 1',
    ],
    body: [
      'Terms like 2/10 net 30 mean you get 2 percent off if you pay within 10 days, otherwise the full amount is due in 30. Skipping the discount looks free, but it is really a loan: you keep your money for 20 extra days and pay 2 percent of the discounted price for the privilege.',
      'Because that charge covers only 20 days, the yearly equivalent is large. For 2/10 net 30 it is about 37 percent simple, or about 45 percent if the trade could be repeated all year. Most business credit costs far less, so the discount is usually worth taking.',
      'The calculator assumes the discount is taken off the invoice and that you would otherwise pay on the last allowed day. Late payment fees, rounding of days and your own cost of borrowing are not included.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'On a 5,000 invoice with 2/10 net 30, paying early saves 100 and costs 4,900 by day 10. Skipping it costs 0.02 ÷ 0.98 = 2.0408 percent for 20 extra days. Simple annual rate = 2.0408 × 365 ÷ 20 = 37.24 percent. Compounded = 1.020408^18.25 − 1 = 44.59 percent.',
        ],
      },
    ],
    faq: [
      { q: 'What does 2/10 net 30 mean?', a: 'You can deduct 2 percent if you pay within 10 days. Otherwise the full invoice is due within 30 days.' },
      { q: 'What is the annual cost of skipping a 2/10 net 30 discount?', a: 'About 37.24 percent as a simple rate and 44.59 percent compounded, using 365 days and the 20 extra days of credit.' },
      { q: 'Should I always take the early payment discount?', a: 'Take it when your cost of borrowing, or the return on your cash, is below the annual rate shown. With a 2/10 net 30 discount that is almost always the case.' },
      { q: 'Why is it divided by 98 and not 100?', a: 'By paying early you pay 98 percent of the invoice. The 2 percent you give up is measured against that 98 percent that you would be borrowing.' },
      { q: 'Does this work for 1/15 net 45 or other terms?', a: 'Yes. Enter the discount, the discount days and the net days from your invoice.' },
    ],
    sources: [
      { label: 'Standard corporate finance textbook treatment of trade credit cost: annualised cost = d ÷ (1 − d) × 365 ÷ (net days − discount days)' },
    ],
  },
  related: ['late-fee-true-cost', 'card-surcharge-vs-cash', 'invoice-factoring-cost'],
  examples: [
    // 0.02/0.98 = 2.040816%; x 365/20 = 37.2449%; (1.0204082)^18.25 - 1 = 44.59%
    { values: { discount: 2, discountDays: 10, netDays: 30, invoice: 5000 }, expect: { simple: 37.2449, periodic: 2.0408, saved: 100 }, tolerance: 0.01 },
    // 1/10 net 40: 1/99 = 1.0101%; x 365/30 = 12.2896%
    { values: { discount: 1, discountDays: 10, netDays: 40, invoice: 1000 }, expect: { simple: 12.2896, saved: 10 }, tolerance: 0.01 },
  ],
});
