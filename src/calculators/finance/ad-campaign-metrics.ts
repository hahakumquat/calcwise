import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'ad-campaign-metrics',
  title: 'Ad Campaign Metrics Calculator (CPM, CPC, ROAS)',
  category: 'finance',
  description: 'Turn ad spend, impressions, clicks, conversions and revenue into CPM, CTR, CPC, conversion rate, cost per acquisition and ROAS.',
  metaDescription: 'Calculate CPM, CTR, CPC, conversion rate, CPA and ROAS from your ad spend, impressions, clicks and sales. Free ad campaign metrics calculator.',
  updated: '2026-12-11',
  keywords: ['roas calculator', 'cpm calculator', 'cpc calculator', 'ctr calculator', 'cost per acquisition calculator', 'ad campaign metrics', 'return on ad spend'],
  inputs: [
    { id: 'spend', label: 'Ad spend', type: 'number', prefix: '$', default: 1000, min: 0, step: 10, info: 'Total amount spent on the campaign.' },
    { id: 'impressions', label: 'Impressions', type: 'number', default: 250000, min: 0, step: 1000, info: 'How many times the ad was shown.' },
    { id: 'clicks', label: 'Clicks', type: 'number', default: 3500, min: 0, step: 10, info: 'How many times people clicked the ad.' },
    { id: 'conversions', label: 'Conversions', type: 'number', default: 140, min: 0, step: 1, info: 'Purchases, sign-ups or whatever action you count as a win.' },
    { id: 'revenue', label: 'Revenue from the campaign', type: 'number', prefix: '$', default: 4200, min: 0, step: 10, info: 'Sales attributed to the ads.' },
    { id: 'margin', label: 'Gross margin on sales', type: 'number', suffix: '%', default: 40, min: 1, max: 100, step: 1, info: 'Share of revenue left after the cost of the goods or service. It sets your break-even ROAS: 1 ÷ margin.' },
  ],
  outputs: [
    { id: 'roas', label: 'ROAS (return on ad spend)', format: 'number', precision: 2, suffix: ': 1', primary: true, info: 'Revenue ÷ ad spend. A 4.2 means $4.20 of revenue for each $1 spent.' },
    { id: 'breakEvenRoas', label: 'Break-even ROAS', format: 'number', precision: 2, suffix: ': 1', info: '1 ÷ gross margin. Below this ROAS, the ads cost more than the profit they bring in.' },
    { id: 'profit', label: 'Profit after ad spend', format: 'currency', info: 'Revenue × gross margin − ad spend.' },
    { id: 'cpm', label: 'CPM (cost per 1,000 impressions)', format: 'currency', info: 'Ad spend ÷ impressions × 1,000.' },
    { id: 'ctr', label: 'CTR (click-through rate)', format: 'percent', precision: 2, info: 'Clicks ÷ impressions.' },
    { id: 'cpc', label: 'CPC (cost per click)', format: 'currency', info: 'Ad spend ÷ clicks.' },
    { id: 'cvr', label: 'Conversion rate', format: 'percent', precision: 2, info: 'Conversions ÷ clicks.' },
    { id: 'cpa', label: 'CPA (cost per acquisition)', format: 'currency', info: 'Ad spend ÷ conversions.' },
  ],
  compute: (v) => {
    const spend = num(v.spend), imp = num(v.impressions), clk = num(v.clicks), conv = num(v.conversions), rev = num(v.revenue), mg = num(v.margin);
    if (spend === null || imp === null || clk === null || conv === null || rev === null || mg === null) return { roas: null };
    if (spend <= 0 || imp < 0 || clk < 0 || conv < 0 || rev < 0 || mg <= 0 || mg > 100) return { roas: null, error: 'Spend and margin must be above zero, and the other numbers cannot be negative.' };
    if (clk > imp && imp > 0) return { roas: null, error: 'Clicks cannot be more than impressions.' };
    if (conv > clk && clk > 0) return { roas: null, error: 'Conversions cannot be more than clicks.' };
    const roas = rev / spend;
    const be = 100 / mg;
    const profit = (rev * mg) / 100 - spend;
    const tone = roas >= be ? 'good' : roas >= be * 0.8 ? 'warn' : 'bad';
    return {
      roas,
      breakEvenRoas: be,
      profit,
      cpm: imp > 0 ? (spend / imp) * 1000 : null,
      ctr: imp > 0 ? clk / imp : null,
      cpc: clk > 0 ? spend / clk : null,
      cvr: clk > 0 ? conv / clk : null,
      cpa: conv > 0 ? spend / conv : null,
      tone,
      badge: tone === 'good' ? 'Profitable' : tone === 'warn' ? 'Near break-even' : 'Losing money',
      note: `Each $1 of ads brought back ${money(roas)} of revenue; you need ${money(be)} to break even at a ${mg}% margin.`,
      chart: {
        type: 'bar',
        title: 'ROAS vs break-even ROAS',
        categories: ['Your ROAS', 'Break-even ROAS'],
        series: [{ name: 'Revenue per $1 of ads', values: [Number(roas.toFixed(2)), Number(be.toFixed(2))] }],
        format: { format: 'number', precision: 2 },
        highlight: 0,
      },
      steps: [
        `ROAS = ${money(rev)} ÷ ${money(spend)} = ${roas.toFixed(2)}`,
        `Break-even ROAS = 1 ÷ ${mg}% = ${be.toFixed(2)}`,
        `Profit = ${money(rev)} × ${mg}% − ${money(spend)} = ${money(profit)}`,
        ...(imp > 0 ? [`CPM = ${money(spend)} ÷ ${imp.toLocaleString('en-US')} × 1,000 = ${money((spend / imp) * 1000)}`] : []),
        ...(clk > 0 ? [`CPC = ${money(spend)} ÷ ${clk.toLocaleString('en-US')} = ${money(spend / clk)}`] : []),
      ],
    };
  },
  content: {
    formula: ['CPM = spend ÷ impressions × 1,000', 'CTR = clicks ÷ impressions', 'CPC = spend ÷ clicks', 'Conversion rate = conversions ÷ clicks', 'CPA = spend ÷ conversions', 'ROAS = revenue ÷ spend; break-even ROAS = 1 ÷ gross margin'],
    body: [
      'Every ad platform reports a handful of numbers, and each answers a different question. CPM tells you what reach costs, CTR tells you whether the ad is interesting enough to click, CPC tells you what a visit costs, conversion rate tells you whether the page turns visits into customers, and CPA and ROAS tell you whether the whole chain makes money.',
      'ROAS alone can mislead because it measures revenue, not profit. A 3:1 ROAS is a loss if your gross margin is 30%, because the break-even ROAS is 1 ÷ 0.30 = 3.33. This calculator asks for your margin so it can show the break-even ROAS and the profit left after ad spend.',
      'Worked example with the defaults: $1,000 spent, 250,000 impressions, 3,500 clicks, 140 conversions and $4,200 of revenue. CPM is $4.00, CTR is 1.40%, CPC is $0.29, conversion rate is 4.00%, CPA is $7.14 and ROAS is 4.20. At a 40% margin the break-even ROAS is 2.50, and profit is $4,200 × 0.40 − $1,000 = $680.',
      'Numbers depend on how your platform counts and attributes conversions, so use the same attribution window when you compare campaigns. Everything is calculated in your browser.',
    ],
    faq: [
      { q: 'What is a good ROAS?', a: 'It depends on your margin. The break-even ROAS is 1 ÷ gross margin, so a 40% margin needs 2.5 and a 20% margin needs 5. Anything above that earns a profit before other costs.' },
      { q: 'How is CPM calculated?', a: 'CPM is spend divided by impressions, times 1,000. $1,000 over 250,000 impressions is $4.00 per thousand impressions.' },
      { q: 'What is the difference between CTR and conversion rate?', a: 'CTR is clicks as a share of impressions: 3,500 ÷ 250,000 = 1.40%. Conversion rate is conversions as a share of clicks: 140 ÷ 3,500 = 4.00%.' },
      { q: 'How do I work out cost per acquisition?', a: 'Divide spend by conversions. $1,000 ÷ 140 = $7.14 per conversion. Compare it with the profit you make on each sale.' },
      { q: 'Why is my profit negative when ROAS looks high?', a: 'Because revenue is not profit. With $2,000 of revenue on $1,000 of spend, ROAS is 2.0, but at a 40% margin you keep $800 and lose $200 after ad spend.' },
    ],
    sources: [
      { label: 'Wikipedia: Return on advertising spend', url: 'https://en.wikipedia.org/wiki/Return_on_advertising_spend' },
      { label: 'Wikipedia: Cost per mille', url: 'https://en.wikipedia.org/wiki/Cost_per_mille' },
      { label: 'Wikipedia: Click-through rate', url: 'https://en.wikipedia.org/wiki/Click-through_rate' },
    ],
  },
  related: ['profit-margin', 'break-even', 'roi', 'customer-lifetime-value'],
  examples: [
    // CPM 1000/250000*1000 = 4; CTR 3500/250000 = 0.014; CPC 1000/3500 = 0.285714; CVR 140/3500 = 0.04; CPA 1000/140 = 7.142857; ROAS 4200/1000 = 4.2; BE 1/0.4 = 2.5; profit 4200*0.4 - 1000 = 680
    { values: { spend: 1000, impressions: 250000, clicks: 3500, conversions: 140, revenue: 4200, margin: 40 }, expect: { roas: 4.2, breakEvenRoas: 2.5, profit: 680, cpm: 4, ctr: 0.014, cpc: 0.285714, cvr: 0.04, cpa: 7.142857 }, tolerance: 1e-4 },
    // ROAS 2.0; BE 2.5; profit 2000*0.4 - 1000 = -200
    { values: { spend: 1000, impressions: 250000, clicks: 3500, conversions: 140, revenue: 2000, margin: 40 }, expect: { roas: 2, profit: -200 }, tolerance: 1e-4 },
  ],
});
