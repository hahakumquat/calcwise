import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { CURRENCY, money } from '../../lib/helpers/finance';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'monthly-data-transfer',
  title: 'Monthly Data Transfer Calculator',
  seoTitle: 'Monthly Data Transfer Calculator',
  metaDescription: 'Estimate monthly bandwidth in GB from daily visits, pages per visit and page weight, then see overage cost on your hosting plan allowance.',
  updated: '2026-11-30',
  category: 'developer',
  description: 'Estimate how many GB of data your site transfers a month from visits, pages per visit and page weight, and what overage on your hosting or CDN plan would cost.',
  keywords: ['monthly data transfer calculator', 'bandwidth calculator', 'hosting bandwidth estimate', 'egress cost calculator', 'cdn overage cost'],
  inputs: [
    { id: 'visits', label: 'Visits per day', type: 'number', default: 2000, min: 0, step: 100, info: 'Average visits a day, from your analytics.' },
    { id: 'pages', label: 'Pages per visit', type: 'number', default: 3, min: 0, step: 0.5, info: 'Average pages a visitor loads per visit.' },
    { id: 'weight', label: 'Page weight', type: 'number', suffix: 'MB', default: 2.5, min: 0, step: 0.1, info: 'Total transfer size of one page including images, scripts and fonts, from your browser developer tools. Cached repeat views weigh less.' },
    { id: 'days', label: 'Days', type: 'number', default: 30, min: 1, step: 1, info: 'How many days to total up, usually a month.' },
    { id: 'plan', label: 'Plan allowance', type: 'number', suffix: 'GB', default: 100, min: 0, step: 50, info: 'The monthly transfer included in your hosting or CDN plan. 1 GB is 1,000 MB here.' },
    { id: 'price', label: 'Overage price', type: 'number', prefix: '$', suffix: '/GB', default: 0.09, min: 0, step: 0.01, info: 'The price per GB beyond your allowance. Use your host\'s own price.' },
  ],
  outputs: [
    { id: 'gb', label: 'Data transferred', format: 'number', precision: 2, suffix: 'GB', primary: true, info: 'Visits × pages per visit × page weight × days ÷ 1,000.' },
    { id: 'overageGb', label: 'Over your plan', format: 'number', precision: 2, suffix: 'GB', info: 'Data transferred minus the allowance, never below zero.' },
    { id: 'overageCost', label: 'Overage cost', format: 'currency', info: 'GB over the plan × overage price.' },
    { id: 'usedPct', label: 'Plan used', format: 'number', precision: 1, suffix: '%', info: 'Data transferred ÷ plan allowance. Above 100 means you are over.' },
    { id: 'mbVisit', label: 'Data per visit', format: 'number', precision: 2, suffix: 'MB', info: 'Pages per visit × page weight.' },
    { id: 'fitVisits', label: 'Visits per day that fit the plan', format: 'number', precision: 1, info: 'Plan allowance × 1,000 ÷ (MB per visit × days).' },
  ],
  compute: (v) => {
    const visits = num(v.visits), pages = num(v.pages), weight = num(v.weight), days = num(v.days), plan = num(v.plan), price = num(v.price);
    if ([visits, pages, weight, days, plan, price].some((x) => x === null)) return { gb: null };
    if ([visits, pages, weight, plan, price].some((x) => (x as number) < 0) || (days as number) < 1) return { gb: null, error: 'Enter zero or more for every value, and at least 1 day.' };
    const mbVisit = (pages as number) * (weight as number);
    const gb = ((visits as number) * mbVisit * (days as number)) / 1000;
    const overageGb = Math.max(0, gb - (plan as number));
    const overageCost = overageGb * (price as number);
    const usedPct = (plan as number) > 0 ? (gb / (plan as number)) * 100 : null;
    const fitVisits = mbVisit > 0 ? ((plan as number) * 1000) / (mbVisit * (days as number)) : null;
    const over = overageGb > 0;
    return {
      gb, overageGb, overageCost, usedPct, mbVisit, fitVisits,
      tone: over ? 'warn' : 'good',
      badge: over ? `${fmt(overageGb, 1)} GB over` : 'Within plan',
      note: 'Decimal GB (1 GB = 1,000 MB). Real traffic varies by day, caching and bots, so keep a margin.',
      chart: {
        type: 'bar' as const,
        title: 'Transfer against your plan',
        categories: ['Data transferred', 'Plan allowance'],
        series: [{ name: 'GB', values: [gb, plan as number] }],
        format: { format: 'number' as const, suffix: 'GB' },
      },
      steps: [
        `Per visit = ${fmt(pages as number)} pages × ${fmt(weight as number)} MB = ${fmt(mbVisit)} MB`,
        `Total = ${fmt(visits as number, 0)} visits × ${fmt(mbVisit)} MB × ${fmt(days as number, 0)} days ÷ 1,000 = ${fmt(gb)} GB`,
        `Over the plan = max(0, ${fmt(gb)} - ${fmt(plan as number)}) = ${fmt(overageGb)} GB`,
        `Overage cost = ${fmt(overageGb)} GB × ${money(price as number, 2)} = ${money(overageCost, 2)}`,
      ],
    };
  },
  content: {
    formula: [
      'MB per visit = pages per visit × page weight',
      'GB = visits per day × MB per visit × days ÷ 1,000',
      'Overage GB = max(0, GB - plan allowance); cost = overage GB × price per GB',
    ],
    body: [
      'Hosts and CDNs bill for data sent out to visitors. You can estimate the monthly total from three numbers: how many visits you get, how many pages each visitor loads and how heavy a page is.',
      'This calculator uses decimal units, where 1 GB is 1,000 MB, the way most hosts count. Page weight is the total transfer for one page, including images, scripts and fonts, which you can read from the network tab of your browser developer tools. Returning visitors load less from cache, bots add traffic, and spikes happen, so treat the result as an estimate and leave a margin.',
      'Use your host\'s own overage price. The last line shows how many visits a day your plan can carry before it runs out.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['2,000 visits a day at 3 pages and 2.5 MB each is 7.5 MB a visit. Over 30 days that is 2,000 × 7.5 × 30 ÷ 1,000 = 450 GB. On a 100 GB plan, 350 GB is over, and at $0.09 per GB that costs $31.50, which is 450% of the plan.'],
      },
    ],
    faq: [
      { q: 'How do I estimate monthly bandwidth?', a: 'Multiply visits per day by pages per visit and page weight in MB, then by the days, and divide by 1,000 for GB. For 2,000 visits, 3 pages of 2.5 MB over 30 days, that is 450 GB.' },
      { q: 'What does overage cost?', a: 'Take the GB above your allowance and multiply by your host\'s price. With 350 GB over at $0.09 per GB, the overage is $31.50. On a 500 GB plan the same traffic costs nothing extra.' },
      { q: 'How many visits can my plan handle?', a: 'Plan GB × 1,000 ÷ (MB per visit × days). A 100 GB plan at 7.5 MB a visit over 30 days handles about 444 visits a day.' },
    ],
    sources: [],
  },
  related: ['download-time', 'streaming-data-cap', 'data-storage-converter'],
  examples: [
    // 3 x 2.5 = 7.5 MB/visit; 2000 x 7.5 x 30 / 1000 = 450 GB; over 350; 350 x 0.09 = 31.50; 450%; 100000/(7.5x30) = 444.44
    { values: { visits: 2000, pages: 3, weight: 2.5, days: 30, plan: 100, price: 0.09 }, expect: { mbVisit: 7.5, gb: 450, overageGb: 350, overageCost: 31.5, usedPct: 450, fitVisits: 444.44 }, tolerance: 0.01 },
    // plan 500: 450 < 500, no overage
    { values: { visits: 2000, pages: 3, weight: 2.5, days: 30, plan: 500, price: 0.09 }, expect: { gb: 450, overageGb: 0, overageCost: 0, usedPct: 90 }, tolerance: 0.01 },
  ],
});
