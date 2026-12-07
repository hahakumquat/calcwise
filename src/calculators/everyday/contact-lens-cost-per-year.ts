import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'contact-lens-cost-per-year',
  title: 'Daily vs Monthly Contacts Cost',
  category: 'everyday',
  description: 'Compare a year of daily and monthly contact lenses, counting whole boxes and lens solution, to see which costs less and what each day of wear costs.',
  keywords: ['daily vs monthly contact lenses', 'contact lens cost per year', 'daily contacts cost', 'monthly contacts cost', 'contact lens solution cost'],
  updated: '2026-12-01',
  inputs: [
    { id: 'days', label: 'Days worn a year', type: 'number', suffix: 'days', default: 300, min: 1, max: 366, step: 5, info: 'Days you put lenses in. Two eyes are assumed.' },
    { id: 'dailyPrice', label: 'Daily box price', type: 'number', prefix: '$', default: 40, min: 0, step: 1, info: 'Price of one box of daily lenses.' },
    { id: 'dailyCount', label: 'Lenses per daily box', type: 'number', default: 90, min: 1, step: 1, info: 'Total lenses in the box, both eyes together.' },
    { id: 'monthlyPrice', label: 'Monthly box price', type: 'number', prefix: '$', default: 30, min: 0, step: 1, info: 'Price of one box of monthly lenses.' },
    { id: 'monthlyCount', label: 'Lenses per monthly box', type: 'number', default: 6, min: 1, step: 1, info: 'Total lenses in the box, both eyes together.' },
    { id: 'bottle', label: 'Solution bottle price', type: 'number', prefix: '$', default: 10, min: 0, step: 1, info: 'Monthly lenses need solution.' },
    { id: 'bottleMonths', label: 'Months per bottle', type: 'number', suffix: 'months', default: 2, min: 1, step: 1, info: 'How long one bottle lasts you.' },
  ],
  outputs: [
    { id: 'difference', label: 'Daily costs more by', format: 'currency', primary: true, info: 'Daily yearly cost − monthly yearly cost. Negative means daily is cheaper.' },
    { id: 'dailyCost', label: 'Daily lenses a year', format: 'currency', info: 'Whole boxes × box price.' },
    { id: 'monthlyCost', label: 'Monthly lenses a year, with solution', format: 'currency', info: 'Boxes × box price + bottles × bottle price.' },
    { id: 'dailyPerDay', label: 'Daily, per day worn', format: 'currency', precision: 2, info: 'Yearly cost ÷ days worn.' },
    { id: 'monthlyPerDay', label: 'Monthly, per day worn', format: 'currency', precision: 2, info: 'Yearly cost ÷ days worn.' },
  ],
  compute: (v) => {
    const d = num(v.days), dp = num(v.dailyPrice), dc = num(v.dailyCount), mp = num(v.monthlyPrice), mc = num(v.monthlyCount), b = num(v.bottle), bm = num(v.bottleMonths);
    if ([d, dp, dc, mp, mc, b, bm].some((x) => x === null)) return { difference: null };
    if (d! <= 0 || dc! <= 0 || mc! <= 0 || bm! <= 0 || dp! < 0 || mp! < 0 || b! < 0) {
      return { difference: null, error: 'Enter days worn, lenses per box and months per bottle above 0, and prices of 0 or more.' };
    }
    const dailyLenses = Math.round(d!) * 2;
    const dailyBoxes = Math.ceil(dailyLenses / dc!);
    const dailyCost = dailyBoxes * dp!;
    const monthlyBoxes = Math.ceil(24 / mc!);
    const bottles = Math.ceil(12 / bm!);
    const monthlyCost = monthlyBoxes * mp! + bottles * b!;
    const difference = dailyCost - monthlyCost;
    const dailyPerDay = dailyCost / d!;
    const monthlyPerDay = monthlyCost / d!;
    return {
      difference,
      dailyCost,
      monthlyCost,
      dailyPerDay,
      monthlyPerDay,
      tone: difference > 0 ? 'warn' : 'good',
      badge: difference > 0 ? `Monthly is $${fmt(+difference.toFixed(2))} cheaper a year` : difference < 0 ? `Daily is $${fmt(+(-difference).toFixed(2))} cheaper a year` : 'Same cost either way',
      chart: {
        type: 'bar',
        title: 'Cost of a year of lenses',
        categories: ['Daily lenses', 'Monthly + solution'],
        series: [{ name: 'Dollars', values: [+dailyCost.toFixed(2), +monthlyCost.toFixed(2)] }],
        format: { format: 'currency' },
      },
      steps: [
        `Daily lenses needed = ${fmt(Math.round(d!))} days × 2 eyes = ${fmt(dailyLenses)}`,
        `Daily boxes = ${fmt(dailyLenses)} ÷ ${fmt(dc!)}, rounded up = ${fmt(dailyBoxes)}, so ${fmt(dailyBoxes)} × $${fmt(dp!)} = $${fmt(+dailyCost.toFixed(2))}`,
        `Monthly boxes = 24 ÷ ${fmt(mc!)}, rounded up = ${fmt(monthlyBoxes)}, so ${fmt(monthlyBoxes)} × $${fmt(mp!)} = $${fmt(+(monthlyBoxes * mp!).toFixed(2))}`,
        `Solution = 12 ÷ ${fmt(bm!)}, rounded up = ${fmt(bottles)} bottles × $${fmt(b!)} = $${fmt(+(bottles * b!).toFixed(2))}`,
        `Difference = $${fmt(+dailyCost.toFixed(2))} − $${fmt(+monthlyCost.toFixed(2))} = $${fmt(+difference.toFixed(2))}`,
      ],
      note: 'Assumes two eyes and whole boxes only. Follow your eye doctor\'s prescription and advice on which lens type and wearing schedule suits you; this only compares prices.',
    };
  },
  content: {
    formula: [
      'Daily boxes = round up (days worn × 2 ÷ lenses per box); daily cost = boxes × box price',
      'Monthly boxes = round up (24 ÷ lenses per box); bottles = round up (12 ÷ months per bottle)',
      'Monthly cost = monthly boxes × box price + bottles × bottle price',
      'Difference = daily cost − monthly cost',
    ],
    body: [
      'Daily lenses have no solution cost, but you buy a lot of them. Monthly lenses are cheaper per lens but need a bottle of solution every so often. Because lenses are sold in boxes, this calculator rounds up to whole boxes, which is what you actually pay.',
      'It assumes two eyes and 24 monthly lenses a year. Which type is right for you is a question for your eye doctor, so follow your eye doctor\'s prescription and advice. Insurance, FSA and HSA funds may change what you pay.',
      'Everything runs in your browser and nothing is stored. See also the FSA spend-down calculator.',
    ],
    sections: [],
    faq: [
      { q: 'How many daily lenses do I need for 300 days?', a: '300 days × 2 eyes is 600 lenses. At 90 per box that is 6.67, so 7 boxes.' },
      { q: 'What do 7 boxes of daily lenses cost?', a: '7 boxes × $40 is $280 a year.' },
      { q: 'What do monthly lenses cost a year?', a: '24 lenses at 6 a box is 4 boxes, $120. Solution is 6 bottles at $10, $60. Total $180.' },
      { q: 'Which is cheaper with the defaults?', a: 'Monthly, by $100 a year: $280 for daily against $180 for monthly.' },
      { q: 'What does each day of wear cost?', a: 'Daily lenses cost about $0.93 a day worn and monthly lenses about $0.60 a day.' },
    ],
    sources: [],
  },
  related: ['fsa-spend-down', 'subscription-cost', 'unit-price', 'music-listening-year'],
  examples: [
    // 300*2=600; ceil(600/90)=7; 7*40=280; ceil(24/6)=4; 4*30=120; ceil(12/2)=6; 6*10=60; 180; 280-180=100; 280/300; 180/300
    { values: { days: 300, dailyPrice: 40, dailyCount: 90, monthlyPrice: 30, monthlyCount: 6, bottle: 10, bottleMonths: 2 }, expect: { dailyCost: 280, monthlyCost: 180, difference: 100, dailyPerDay: 0.9333333333333333, monthlyPerDay: 0.6 }, tolerance: 1e-6 },
    // 200*2=400; ceil(400/60)=7; 7*35=245; ceil(24/6)=4; 4*25=100; ceil(12/3)=4; 4*8=32; 132; 245-132=113; 245/200=1.225; 132/200=0.66
    { values: { days: 200, dailyPrice: 35, dailyCount: 60, monthlyPrice: 25, monthlyCount: 6, bottle: 8, bottleMonths: 3 }, expect: { dailyCost: 245, monthlyCost: 132, difference: 113, dailyPerDay: 1.225, monthlyPerDay: 0.66 }, tolerance: 1e-6 },
  ],
});
