import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'cord-cutting-savings',
  title: 'Cord-Cutting Savings Calculator',
  category: 'finance',
  description: 'Compare your cable bill with streaming services and an antenna. See the monthly and yearly saving and how fast the one-time antenna cost pays back.',
  keywords: ['cord cutting savings', 'cable vs streaming cost', 'cancel cable calculator', 'streaming vs cable', 'how much will i save cutting cable'],
  updated: '2026-12-02',
  inputs: [
    { id: 'cable', label: 'Cable or satellite plan', type: 'number', prefix: '$', default: 95, min: 0, step: 1, info: 'Monthly price of the TV plan itself.' },
    { id: 'box', label: 'Box or equipment rental', type: 'number', prefix: '$', default: 15, min: 0, step: 1, info: 'Monthly rental for boxes, DVRs or remotes.' },
    { id: 'fees', label: 'Fees and taxes', type: 'number', prefix: '$', default: 12, min: 0, step: 1, info: 'Broadcast, sports and regional fees plus taxes, per month.' },
    { id: 's1', label: 'Streaming service 1', type: 'number', prefix: '$', default: 15.49, min: 0, step: 0.01, info: 'Monthly price of the first service you would keep.' },
    { id: 's2', label: 'Streaming service 2', type: 'number', prefix: '$', default: 10.99, min: 0, step: 0.01, info: 'Monthly price of the second service. Use 0 if none.' },
    { id: 's3', label: 'Streaming service 3', type: 'number', prefix: '$', default: 7.99, min: 0, step: 0.01, info: 'Monthly price of the third service. Use 0 if none.' },
    { id: 'antenna', label: 'One-time antenna cost', type: 'number', prefix: '$', default: 40, min: 0, step: 1, info: 'Any one-time purchase such as an antenna or streaming stick. Use 0 if none.' },
  ],
  outputs: [
    { id: 'monthly', label: 'Saving per month', format: 'currency', precision: 2, primary: true, info: 'Cable total minus streaming total each month.' },
    { id: 'yearly', label: 'Saving per year', format: 'currency', precision: 2, info: 'Saving per month × 12.' },
    { id: 'cableTotal', label: 'Cable total per month', format: 'currency', precision: 2, info: 'Plan + equipment + fees.' },
    { id: 'streamTotal', label: 'Streaming total per month', format: 'currency', precision: 2, info: 'Sum of the three streaming prices.' },
    { id: 'payback', label: 'Payback on one-time cost', format: 'number', precision: 2, suffix: 'months', info: 'One-time cost ÷ saving per month. Blank if there is no saving.' },
  ],
  compute: (v) => {
    const a = [v.cable, v.box, v.fees, v.s1, v.s2, v.s3, v.antenna].map(num);
    if (a.some((x) => x === null)) return { monthly: null };
    if (a.some((x) => x! < 0)) return { monthly: null, error: 'Enter prices of 0 or more.' };
    const [cable, box, fees, s1, s2, s3, antenna] = a as number[];
    const cableTotal = cable + box + fees;
    const streamTotal = s1 + s2 + s3;
    const monthly = cableTotal - streamTotal;
    const yearly = monthly * 12;
    const payback = monthly > 0 ? antenna / monthly : null;
    return {
      monthly,
      yearly,
      cableTotal,
      streamTotal,
      payback,
      tone: monthly > 0 ? 'good' : monthly < 0 ? 'warn' : undefined,
      badge: monthly > 0 ? 'You save' : monthly < 0 ? 'Costs more' : 'No change',
      chart: {
        type: 'bar',
        title: 'Cost per month',
        categories: ['Cable', 'Streaming'],
        series: [{ name: 'Dollars', values: [+cableTotal.toFixed(2), +streamTotal.toFixed(2)] }],
        format: { format: 'currency' },
      },
      steps: [
        `Cable total = ${money(cable)} + ${money(box)} + ${money(fees)} = ${money(cableTotal)}`,
        `Streaming total = ${money(s1)} + ${money(s2)} + ${money(s3)} = ${money(streamTotal)}`,
        `Saving per month = ${money(cableTotal)} − ${money(streamTotal)} = ${money(monthly)}`,
        `Saving per year = ${money(monthly)} × 12 = ${money(yearly)}`,
        ...(payback !== null ? [`Payback = ${money(antenna)} ÷ ${money(monthly)} = ${+payback.toFixed(2)} months`] : []),
      ],
      note: monthly > 0
        ? 'Prices are the ones you enter. Streaming prices change often, so recheck them before you cancel.'
        : 'With these prices streaming costs as much as or more than cable, so there is no saving.',
    };
  },
  content: {
    formula: [
      'Cable total = plan + equipment rental + fees and taxes',
      'Streaming total = sum of the streaming service prices',
      'Saving per month = cable total − streaming total; per year = × 12',
      'Payback months = one-time cost ÷ saving per month',
    ],
    body: [
      'Cable bills hide their real price in rentals and fees. Add the plan, the box rental and the fees to see what you pay each month, then add up the streaming services you would actually keep.',
      'With a 95 dollar plan, 15 dollars of equipment and 12 dollars of fees, cable is 122 dollars a month. Three streaming services at 15.49, 10.99 and 7.99 dollars come to 34.47 dollars. The saving is 87.53 dollars a month, or 1,050.36 dollars a year, and a 40 dollar antenna pays for itself in about 0.46 months.',
      'All prices are numbers you type in. The tool does not look up current prices, and it ignores internet cost, which you need either way, and any early-termination fees. Everything runs in your browser.',
    ],
    sections: [],
    faq: [
      { q: 'How much does cutting cable save with the default prices?', a: 'Cable is $122.00 a month and streaming is $34.47, so you save $87.53 a month, or $1,050.36 a year.' },
      { q: 'How long does the antenna take to pay back?', a: 'A $40 antenna divided by $87.53 of monthly saving is about 0.46 months, so roughly two weeks.' },
      { q: 'Does this include internet?', a: 'No. You usually need internet either way. If cable is bundled with internet, enter only the TV part of the bill.' },
      { q: 'What if streaming costs more than cable?', a: 'The result turns to a warning and shows a negative saving. No payback is shown because the one-time cost is never recovered.' },
    ],
    sources: [],
  },
  related: ['subscription-cost', 'subscription-rotation', 'bill-negotiation-savings', 'price-hike-impact', 'year-end-savings-sprint'],
  examples: [
    // cable 95+15+12 = 122; streaming 15.49+10.99+7.99 = 34.47; 122-34.47 = 87.53; *12 = 1050.36; 40/87.53 = 0.45701
    { values: { cable: 95, box: 15, fees: 12, s1: 15.49, s2: 10.99, s3: 7.99, antenna: 40 }, expect: { cableTotal: 122, streamTotal: 34.47, monthly: 87.53, yearly: 1050.36, payback: 0.457 }, tolerance: 0.001 },
    // 60+0+0 = 60; 20+10+0 = 30; saves 30; *12 = 360; 90/30 = 3
    { values: { cable: 60, box: 0, fees: 0, s1: 20, s2: 10, s3: 0, antenna: 90 }, expect: { monthly: 30, yearly: 360, payback: 3 }, tolerance: 1e-6 },
  ],
});
