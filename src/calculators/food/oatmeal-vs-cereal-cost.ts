import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'oatmeal-vs-cereal-cost',
  title: 'Oatmeal vs Cereal Cost Calculator',
  category: 'food',
  description: 'Compare the cost of oatmeal and boxed cereal per breakfast and per year, including toppings and milk, to see which one saves you money.',
  keywords: ['oatmeal vs cereal cost', 'cost of oatmeal per serving', 'cheap breakfast ideas', 'cereal cost per bowl', 'breakfast cost per year'],
  updated: '2026-12-01',
  inputs: [
    { id: 'oatP', label: 'Oats container price', type: 'number', prefix: '$', default: 5, min: 0, step: 0.25, info: 'What you pay for the container.' },
    { id: 'oatS', label: 'Servings per container', type: 'number', default: 30, min: 1, step: 1, info: 'Servings on the label.' },
    { id: 'top', label: 'Toppings per oat serving', type: 'number', prefix: '$', default: 0.4, min: 0, step: 0.05, info: 'Fruit, nuts, sugar or milk you add to a bowl of oats.' },
    { id: 'cerP', label: 'Cereal box price', type: 'number', prefix: '$', default: 4.5, min: 0, step: 0.25, info: 'What you pay for the box.' },
    { id: 'cerS', label: 'Servings per box', type: 'number', default: 12, min: 1, step: 1, info: 'Servings on the box.' },
    { id: 'milk', label: 'Milk per cereal serving', type: 'number', prefix: '$', default: 0.3, min: 0, step: 0.05, info: 'Cost of the milk in one bowl of cereal.' },
    { id: 'wk', label: 'Breakfasts a week', type: 'number', default: 5, min: 0, step: 1, info: 'How many mornings a week you eat it.' },
  ],
  outputs: [
    { id: 'year', label: 'Saved a year with oats', format: 'currency', primary: true, info: 'Cost difference × breakfasts a week × 52. Negative means oats cost more.' },
    { id: 'oats', label: 'Oats per breakfast', format: 'currency', precision: 3, info: 'Price ÷ servings + toppings.' },
    { id: 'cereal', label: 'Cereal per breakfast', format: 'currency', precision: 3, info: 'Box ÷ servings + milk.' },
    { id: 'diff', label: 'Difference per breakfast', format: 'currency', precision: 3, info: 'Cereal minus oats.' },
  ],
  compute: (v) => {
    const op = num(v.oatP), os = num(v.oatS), tp = num(v.top), cp = num(v.cerP), cs = num(v.cerS), mk = num(v.milk), wk = num(v.wk);
    if ([op, os, tp, cp, cs, mk, wk].some((x) => x === null)) return { year: null };
    if (os! < 1 || cs! < 1 || op! < 0 || tp! < 0 || cp! < 0 || mk! < 0 || wk! < 0) {
      return { year: null, error: 'Enter servings of at least 1 and prices of 0 or more.' };
    }
    const oats = op! / os! + tp!;
    const cereal = cp! / cs! + mk!;
    const diff = cereal - oats;
    const year = diff * wk! * 52;
    const cheaper = diff > 0 ? 'Oats' : diff < 0 ? 'Cereal' : 'Neither';
    return {
      year,
      oats,
      cereal,
      diff,
      tone: diff >= 0 ? 'good' : 'ok',
      badge: diff === 0 ? 'Same cost' : `${cheaper} saves $${fmt(Math.abs(+year.toFixed(2)))} a year`,
      chart: {
        type: 'bar',
        title: 'Cost per breakfast',
        categories: ['Oatmeal', 'Cereal'],
        series: [{ name: 'Per breakfast', values: [+oats.toFixed(3), +cereal.toFixed(3)] }],
        format: { format: 'currency' },
        highlight: diff >= 0 ? 0 : 1,
      },
      steps: [
        `Oats = $${fmt(op!)} ÷ ${fmt(os!)} + $${fmt(tp!)} = $${fmt(+oats.toFixed(4))}`,
        `Cereal = $${fmt(cp!)} ÷ ${fmt(cs!)} + $${fmt(mk!)} = $${fmt(+cereal.toFixed(4))}`,
        `Difference = $${fmt(+cereal.toFixed(4))} − $${fmt(+oats.toFixed(4))} = $${fmt(+diff.toFixed(4))}`,
        `Per year = $${fmt(+diff.toFixed(4))} × ${fmt(wk!)} × 52 = $${fmt(+year.toFixed(2))}`,
      ],
      note: diff < 0 ? 'A negative number means oats cost more than cereal with these prices.' : 'Prices are your own inputs. This compares cost only.',
    };
  },
  content: {
    formula: [
      'Oats per breakfast = container price ÷ servings + toppings',
      'Cereal per breakfast = box price ÷ servings + milk',
      'Difference = cereal − oats',
      'Saved a year = difference × breakfasts a week × 52',
    ],
    body: [
      'Breakfast is a small cost that repeats hundreds of times a year. Add your own prices for oats, toppings, cereal and milk to see which is cheaper per bowl and per year.',
      'Toppings and milk are included on purpose, because they often decide the winner. A negative result means oats cost more with your prices.',
      'This compares cost only. Everything runs in your browser and nothing is stored.',
    ],
    sections: [],
    faq: [
      { q: 'What does a bowl of oatmeal cost?', a: '$5 ÷ 30 servings is $0.1667, plus $0.40 of toppings, so about $0.567.' },
      { q: 'What does a bowl of cereal cost?', a: '$4.50 ÷ 12 servings is $0.375, plus $0.30 of milk, so $0.675.' },
      { q: 'What is the difference per breakfast?', a: '$0.675 − $0.567 is about $0.108.' },
      { q: 'How much is that over a year?', a: 'About $0.1083 × 5 breakfasts × 52 weeks is $28.17.' },
    ],
    sources: [],
  },
  related: ['coffee-cost-per-cup', 'grocery-cost-per-meal', 'homemade-bread-cost'],
  examples: [
    // 5/30+.4=.566667; 4.5/12+.3=.675; diff .108333; *260=28.1667
    { values: { oatP: 5, oatS: 30, top: 0.4, cerP: 4.5, cerS: 12, milk: 0.3, wk: 5 }, expect: { oats: 0.5666667, cereal: 0.675, diff: 0.1083333, year: 28.16667 }, tolerance: 1e-4 },
    // 6/20+.5=.8; 3/10+.2=.5; diff -.3; *7*52=-109.2
    { values: { oatP: 6, oatS: 20, top: 0.5, cerP: 3, cerS: 10, milk: 0.2, wk: 7 }, expect: { oats: 0.8, cereal: 0.5, diff: -0.3, year: -109.2 }, tolerance: 1e-6 },
  ],
});
