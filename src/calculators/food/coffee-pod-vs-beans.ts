import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'coffee-pod-vs-beans',
  title: 'Coffee Pods vs Whole Beans Cost Calculator',
  category: 'food',
  description: 'Compare the yearly cost of coffee pods with whole beans from a bag, using your cups per day, pod price, bag price and grams per cup.',
  keywords: ['k-cup vs beans cost', 'coffee pods vs whole beans', 'are coffee pods more expensive', 'cost per cup pod vs ground'],
  updated: '2026-12-04',
  inputs: [
    { id: 'cups', label: 'Cups per day', type: 'number', default: 2, min: 0, step: 1, info: 'Cups you make at home per day.' },
    { id: 'pod', label: 'Price per pod', type: 'number', prefix: '$', default: 0.85, min: 0, step: 0.05, info: 'Pack price ÷ pods in the pack.' },
    { id: 'bag', label: 'Bag price', type: 'number', prefix: '$', default: 14, min: 0, step: 0.5, info: 'Price of a bag of beans.' },
    { id: 'size', label: 'Bag size', type: 'number', default: 340, min: 1, step: 10, suffix: 'g', info: 'Weight of the bag in grams.' },
    { id: 'gpc', label: 'Grams per cup', type: 'number', default: 15, min: 0, step: 1, suffix: 'g', info: 'Beans you use for one cup.' },
  ],
  outputs: [
    { id: 'saving', label: 'Beans save per year', format: 'currency', primary: true, info: '365 × cups × (pod − bean cost per cup).' },
    { id: 'beanCup', label: 'Bean cost per cup', format: 'currency', precision: 4, info: 'Bag ÷ size × grams per cup.' },
    { id: 'podYear', label: 'Pods per year', format: 'currency', info: '365 × cups × pod price.' },
    { id: 'beanYear', label: 'Beans per year', format: 'currency', info: '365 × cups × bean cost per cup.' },
  ],
  compute: (v) => {
    const c = num(v.cups), p = num(v.pod), b = num(v.bag), s = num(v.size), g = num(v.gpc);
    if ([c, p, b, s, g].some((x) => x === null)) return { saving: null };
    if ((c as number) < 0 || (p as number) < 0 || (b as number) < 0 || (s as number) <= 0 || (g as number) < 0) return { saving: null, error: 'Bag size must be above zero and other values cannot be negative.' };
    const C = c as number, P = p as number, B = b as number, S = s as number, G = g as number;
    const beanCup = (B / S) * G;
    const cups = 365 * C;
    const podYear = cups * P, beanYear = cups * beanCup;
    const saving = podYear - beanYear;
    return {
      saving, beanCup, podYear, beanYear,
      tone: saving > 0 ? 'good' : 'warn',
      badge: saving > 0 ? `Beans save $${fmt(saving)} a year` : 'Pods are cheaper at these numbers',
      note: 'This leaves out the cost of the machine or grinder, which differs for each method.',
      chart: { type: 'bar' as const, title: 'Coffee cost per year', categories: ['Pods', 'Beans'], series: [{ name: 'Per year', values: [podYear, beanYear] }], format: { format: 'currency' as const }, highlight: 1 },
      steps: [
        `Bean cost per cup = $${fmt(B)} ÷ ${fmt(S, 0)} g × ${fmt(G, 0)} g = $${fmt(beanCup, 4)}`,
        `Pods = ${fmt(cups, 0)} cups × $${fmt(P)} = $${fmt(podYear)}; beans = ${fmt(cups, 0)} × $${fmt(beanCup, 4)} = $${fmt(beanYear)}`,
        `Saving = $${fmt(podYear)} − $${fmt(beanYear)} = $${fmt(saving)}`,
      ],
    };
  },
  content: {
    formula: ['Bean cost per cup = bag price ÷ bag grams × grams per cup', 'Yearly cost = 365 × cups per day × cost per cup', 'Saving = pod cost − bean cost'],
    body: [
      'Pods are convenient but you pay for the packaging. Whole beans cost less per cup once you work out the grams you use for each one.',
      'This compares only what you spend on coffee. It ignores the price of the pod machine or the grinder, and it ignores milk and sugar, which are the same either way.',
      'Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'Are coffee pods more expensive than beans?', a: 'Usually. With the defaults a pod costs $0.85 and a cup of beans about $0.62.' },
      { q: 'How is the bean cost per cup worked out?', a: '$14 ÷ 340 g × 15 g = $0.6176 a cup.' },
      { q: 'What is the yearly difference?', a: '730 cups: pods $620.50, beans $450.88, so beans save $169.62.' },
      { q: 'Does it include the machine?', a: 'No. Add the machine cost separately if you are choosing one.' },
    ],
  },
  related: ['coffee-cost-per-cup', 'latte-factor', 'coffee-ratio', 'subscription-cost'],
  examples: [
    // bean/cup 14/340*15=0.617647; cups 730; pods 620.5; beans 450.88235; saving 169.61765
    { values: { cups: 2, pod: 0.85, bag: 14, size: 340, gpc: 15 }, expect: { beanCup: 0.617647, podYear: 620.5, beanYear: 450.882353, saving: 169.617647 }, tolerance: 1e-3 },
  ],
});
