import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const r2 = (x: number) => Math.round(x * 100) / 100;

export default defineCalculator({
  slug: 'cookie-bake-batches',
  title: 'Cookie Baking Batches and Oven Time',
  category: 'food',
  description: 'How long to bake a batch of cookies: enter cookies wanted, cookies per sheet, bake time and racks to get sheets, rounds, total oven time and dough.',
  keywords: ['how long to bake 5 dozen cookies', 'cookie baking time calculator', 'how many baking sheets for cookies', 'cookie batches calculator', 'baking day planner', 'cookie dough per cookie'],
  updated: '2026-11-29',
  inputs: [
    { id: 'cookies', label: 'Cookies wanted', type: 'number', default: 60, min: 0, step: 1, info: '5 dozen is 60.' },
    { id: 'perSheet', label: 'Cookies per sheet', type: 'number', default: 12, min: 1, step: 1, info: 'How many fit on one baking sheet with room to spread.' },
    { id: 'bakeMin', label: 'Bake time', type: 'number', default: 11, min: 0, step: 1, suffix: 'min', info: 'From your recipe. 11 minutes is typical for drop cookies.' },
    { id: 'racks', label: 'Sheets in the oven at once', type: 'number', default: 2, min: 1, step: 1, info: 'How many sheets your oven bakes at the same time.' },
    { id: 'swapMin', label: 'Swap time between rounds', type: 'number', default: 2, min: 0, step: 1, suffix: 'min', info: 'Minutes to take out one round and load the next.' },
    { id: 'doughTbsp', label: 'Dough per cookie (editable)', type: 'number', default: 1.5, min: 0, step: 0.25, suffix: 'tbsp', info: 'A medium cookie scoop is about 1.5 tablespoons.' },
  ],
  outputs: [
    { id: 'totalMin', label: 'Total time', format: 'number', precision: 0, suffix: 'min', primary: true, info: 'Oven time plus the swaps between rounds.' },
    { id: 'sheets', label: 'Baking sheets', format: 'integer', info: 'Cookies ÷ cookies per sheet, rounded up.' },
    { id: 'rounds', label: 'Rounds in the oven', format: 'integer', info: 'Sheets ÷ sheets at once, rounded up.' },
    { id: 'ovenMin', label: 'Time in the oven', format: 'number', precision: 0, suffix: 'min', info: 'Rounds × bake time.' },
    { id: 'doughTbspTotal', label: 'Dough', format: 'number', precision: 1, suffix: 'tbsp', info: 'Cookies × dough per cookie.' },
    { id: 'doughCups', label: 'Dough in cups', format: 'number', precision: 2, suffix: 'cups', info: '16 tbsp = 1 cup.' },
  ],
  compute: (v) => {
    const cookies = num(v.cookies);
    const perSheet = num(v.perSheet);
    const bake = num(v.bakeMin);
    const racks = num(v.racks);
    const swap = num(v.swapMin);
    const dough = num(v.doughTbsp);
    if (cookies === null || perSheet === null || bake === null || racks === null || swap === null || dough === null) return { totalMin: null };
    if (cookies < 0 || bake < 0 || swap < 0 || dough < 0) return { totalMin: null, error: 'Values cannot be negative.' };
    if (perSheet < 1 || racks < 1) return { totalMin: null, error: 'Cookies per sheet and sheets at once must be at least 1.' };

    const sheets = Math.ceil(cookies / perSheet - 1e-9);
    const rounds = Math.ceil(sheets / racks - 1e-9);
    const ovenMin = rounds * bake;
    const swaps = Math.max(rounds - 1, 0);
    const totalMin = ovenMin + swap * swaps;
    const doughTbspTotal = cookies * dough;
    return {
      totalMin,
      sheets,
      rounds,
      ovenMin,
      doughTbspTotal,
      doughCups: doughTbspTotal / 16,
      tone: 'good',
      badge: `${sheets} sheets, ${rounds} rounds`,
      chart: {
        type: 'bar',
        title: 'Where the time goes (min)',
        categories: ['In the oven', 'Swapping'],
        series: [{ name: 'Minutes', values: [ovenMin, swap * swaps] }],
        format: { format: 'number' },
      },
      steps: [
        `Sheets = ${cookies} ÷ ${perSheet} = ${r2(cookies / perSheet)}, rounded up to ${sheets}`,
        `Rounds = ${sheets} ÷ ${racks} = ${r2(sheets / racks)}, rounded up to ${rounds}`,
        `Oven time = ${rounds} × ${bake} min = ${ovenMin} min`,
        `Total = ${ovenMin} + ${swap} × ${swaps} swaps = ${totalMin} min`,
        `Dough = ${cookies} × ${dough} tbsp = ${r2(doughTbspTotal)} tbsp = ${r2(doughTbspTotal / 16)} cups`,
      ],
      note: 'This is baking time only. Add time for mixing, scooping and cooling. The last round may be a partial sheet.',
    };
  },
  content: {
    formula: [
      'Sheets = ceil(cookies ÷ cookies per sheet)',
      'Rounds = ceil(sheets ÷ sheets at once)',
      'Oven time = rounds × bake time',
      'Total = oven time + swap time × (rounds − 1)',
      'Dough (tbsp) = cookies × dough per cookie; 16 tbsp = 1 cup',
    ],
    body: [
      'Baking day is mostly arithmetic. Enter how many cookies you want and how many fit on a sheet, and the calculator works out how many sheets to fill and how many trips through the oven that takes.',
      'The swap time covers taking out one round and loading the next. It only counts between rounds, so the first round has no swap before it.',
      'To plan how many cookies to make for a swap, use the cookie exchange calculator. To price the oven time, use the oven cost calculator.',
    ],
    faq: [
      { q: 'How long to bake 5 dozen cookies?', a: '60 cookies at 12 per sheet is 5 sheets. With 2 sheets at once that is 3 rounds of 11 minutes, 33 minutes in the oven, plus 2 swaps of 2 minutes, so 37 minutes.' },
      { q: 'How much dough do I need?', a: 'At 1.5 tbsp per cookie, 60 cookies need 90 tbsp, which is 5.63 cups.' },
      { q: 'Why are there only 2 swaps for 3 rounds?', a: 'You swap between rounds, not before the first or after the last, so 3 rounds have 2 swaps.' },
      { q: 'Does this include mixing and cooling?', a: 'No, only oven time and swaps.' },
    ],
  },
  related: ['cookie-exchange', 'oven-cost', 'recipe-scaler', 'gingerbread-dough-batches'],
  examples: [
    // 60/12 = 5 sheets; 5/2 = 2.5 -> 3 rounds; 3 x 11 = 33; + 2 x 2 = 37; dough 90 tbsp = 5.625 cups.
    { values: { cookies: 60, perSheet: 12, bakeMin: 11, racks: 2, swapMin: 2, doughTbsp: 1.5 }, expect: { sheets: 5, rounds: 3, ovenMin: 33, totalMin: 37, doughTbspTotal: 90, doughCups: 5.625 } },
    // 24 cookies = 2 sheets = 1 round; no swaps; total 11.
    { values: { cookies: 24, perSheet: 12, bakeMin: 11, racks: 2, swapMin: 2, doughTbsp: 1.5 }, expect: { sheets: 2, rounds: 1, totalMin: 11 } },
  ],
});
