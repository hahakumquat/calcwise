import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';
import { ceilSafe } from '../../lib/helpers/everyday';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'backyard-chicken-feed-cost',
  title: 'Backyard Chicken Feed Cost Calculator',
  category: 'everyday',
  description: 'Estimate how much feed your flock eats and what it costs per month and per year, plus the feed cost per dozen eggs. Enter hens, feed per hen and bag price.',
  keywords: ['how much feed per chicken', 'backyard chicken feed cost', 'chicken feed calculator', 'cost per dozen eggs backyard chickens', 'how many bags of feed per month'],
  updated: '2026-12-01',
  inputs: [
    { id: 'hens', label: 'Hens', type: 'number', default: 6, min: 0, step: 1, info: 'How many hens are in your flock.' },
    { id: 'perHen', label: 'Feed per hen per day', type: 'number', suffix: 'lb', default: 0.25, min: 0, step: 0.01, info: 'Pounds of feed each hen eats daily. 0.25 lb is an example; weigh what your flock actually eats.' },
    { id: 'bagLb', label: 'Bag size', type: 'number', suffix: 'lb', default: 50, min: 0, step: 5, info: 'Pounds of feed per bag, printed on the bag.' },
    { id: 'price', label: 'Price per bag', type: 'number', prefix: '$', default: 22, min: 0, step: 0.5, info: 'What you pay for one bag.' },
    { id: 'eggs', label: 'Eggs per week (optional)', type: 'number', default: 30, min: 0, step: 1, optional: true, info: 'Eggs the flock lays in a typical week. Leave blank to skip the cost per dozen.' },
  ],
  outputs: [
    { id: 'yearly', label: 'Feed cost per year', format: 'currency', primary: true, info: 'Hens × lb per day × 365 ÷ bag size × price.' },
    { id: 'monthly', label: 'Feed cost per month', format: 'currency', info: 'Yearly cost ÷ 12.' },
    { id: 'lbMonth', label: 'Feed per month', format: 'number', precision: 1, suffix: 'lb', info: 'Hens × lb per day × 30.' },
    { id: 'bags', label: 'Bags to buy per month', format: 'integer', info: 'Pounds per month ÷ bag size, rounded up.' },
    { id: 'perDozen', label: 'Feed cost per dozen eggs', format: 'currency', info: 'Yearly cost ÷ (eggs per week × 52 ÷ 12). Shown only when you enter eggs per week.' },
  ],
  compute: (v) => {
    const h = num(v.hens), f = num(v.perHen), b = num(v.bagLb), p = num(v.price), e = num(v.eggs);
    if ([h, f, b, p].some((x) => x === null)) return { yearly: null };
    if (h! < 0 || f! < 0 || b! <= 0 || p! < 0 || (e !== null && e < 0)) return { yearly: null, error: 'Enter hens, feed and price of 0 or more, and a bag size above 0.' };
    const lbMonth = h! * f! * 30;
    const bags = ceilSafe(lbMonth / b!);
    const yearly = (h! * f! * 365 / b!) * p!;
    const monthly = yearly / 12;
    const dozens = e !== null && e > 0 ? (e * 52) / 12 : 0;
    const perDozen = dozens > 0 ? yearly / dozens : null;
    return {
      yearly, monthly, lbMonth, bags, perDozen,
      tone: 'ok',
      badge: `${money(monthly)} a month`,
      note: perDozen !== null
        ? `${fmt(h!)} hens eating ${fmt(f!)} lb a day use ${fmt(+lbMonth.toFixed(1))} lb a month. Feed alone is ${money(yearly)} a year, or ${money(perDozen)} per dozen eggs.`
        : `${fmt(h!)} hens eating ${fmt(f!)} lb a day use ${fmt(+lbMonth.toFixed(1))} lb a month. Feed alone is ${money(yearly)} a year.`,
      chart: {
        type: 'bar',
        title: 'Feed cost',
        categories: ['Per month', 'Per year'],
        series: [{ name: 'Cost', values: [+monthly.toFixed(2), +yearly.toFixed(2)] }],
        format: { format: 'currency' },
      },
      steps: [
        `Feed per month = ${fmt(h!)} × ${fmt(f!)} × 30 = ${fmt(+lbMonth.toFixed(1))} lb, which is ${bags} bag${bags === 1 ? '' : 's'} of ${fmt(b!)} lb`,
        `Per year = ${fmt(h!)} × ${fmt(f!)} × 365 ÷ ${fmt(b!)} × ${money(p!)} = ${money(yearly)}`,
        ...(perDozen !== null ? [`Per dozen = ${money(yearly)} ÷ ${fmt(+dozens.toFixed(1))} dozen = ${money(perDozen)}`] : []),
      ],
    };
  },
  content: {
    formula: [
      'Feed per month (lb) = hens × lb per hen per day × 30',
      'Cost per year = hens × lb per day × 365 ÷ bag size × price per bag',
      'Cost per dozen = cost per year ÷ (eggs per week × 52 ÷ 12)',
    ],
    body: [
      'Multiply the number of hens by what each eats per day. Six hens at a quarter pound each eat 1.5 lb a day, which is 45 lb in a 30-day month and just under one 50 lb bag.',
      'The 0.25 lb per hen figure is an example, not a standard. Intake varies with breed, age, season and how much your hens forage, so weigh your own feed for a month. Feed is only one cost; bedding, grit and coop costs are not included.',
      'Dividing the yearly feed cost by the dozens of eggs laid gives the feed cost per dozen. At 30 eggs a week, that is 130 dozen a year. Enter your own egg count, or leave it blank to skip. For other animals see the pet food and hay calculators.',
    ],
    sections: [],
    faq: [
      { q: 'How much does it cost to feed 6 chickens?', a: 'At 0.25 lb each a day and $22 for a 50 lb bag, feed costs $240.90 a year, or $20.08 a month.' },
      { q: 'How much feed do 6 hens eat in a month?', a: '45 lb, found as 6 × 0.25 × 30. That is 1 bag of 50 lb.' },
      { q: 'What is the feed cost per dozen eggs?', a: 'With 30 eggs a week, the flock lays 130 dozen a year, so $240.90 ÷ 130 = $1.85 per dozen in feed alone.' },
      { q: 'How much does one hen eat per day?', a: 'It varies. The 0.25 lb default is an example. Weigh the feed your flock eats over a few weeks and enter that.' },
    ],
    sources: [],
  },
  related: ['pet-food-duration', 'bird-seed-needed', 'hay-bale-feed-duration', 'slow-cooker-cost'],
  examples: [
    // 6*.25*30 = 45 lb; ceil(45/50) = 1; 6*.25*365 = 547.5 / 50 = 10.95 * 22 = 240.9; /12 = 20.075; dozens = 30*52/12 = 130; 240.9/130 = 1.853077
    { values: { hens: 6, perHen: 0.25, bagLb: 50, price: 22, eggs: 30 }, expect: { lbMonth: 45, bags: 1, yearly: 240.9, monthly: 20.075, perDozen: 1.853077 }, tolerance: 1e-4 },
    // 10*.3*30 = 90 lb; ceil(90/40) = 3; 10*.3*365 = 1095 / 40 = 27.375 * 18 = 492.75; /12 = 41.0625; dozens = 52*52/12 -> eggs 52: 52*52/12 = 225.3333; 492.75/225.3333 = 2.186761
    { values: { hens: 10, perHen: 0.3, bagLb: 40, price: 18, eggs: 52 }, expect: { lbMonth: 90, bags: 3, yearly: 492.75, monthly: 41.0625, perDozen: 2.186761 }, tolerance: 1e-4 },
  ],
});
