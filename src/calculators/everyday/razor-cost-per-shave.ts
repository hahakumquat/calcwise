import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'razor-cost-per-shave',
  title: 'Razor Cost Per Shave Calculator',
  category: 'everyday',
  description: 'Safety razor vs cartridges: work out cost per shave, yearly cost and how many shaves until a safety razor pays for itself, using your own prices and habits.',
  keywords: ['razor cost per shave', 'safety razor vs cartridge', 'is a safety razor cheaper', 'cartridge razor cost per year', 'safety razor payback'],
  updated: '2026-12-01',
  inputs: [
    { id: 'packPrice', label: 'Cartridge pack price', type: 'number', prefix: '$', default: 20, min: 0, step: 1, info: 'What a pack of cartridges costs.' },
    { id: 'packCount', label: 'Cartridges per pack', type: 'number', default: 4, min: 1, step: 1, info: 'How many cartridges come in the pack.' },
    { id: 'cartShaves', label: 'Shaves per cartridge', type: 'number', default: 5, min: 1, step: 1, info: 'Your own estimate of how many shaves one cartridge lasts.' },
    { id: 'perWeek', label: 'Shaves a week', type: 'number', default: 4, min: 1, step: 1, info: 'How often you shave.' },
    { id: 'razor', label: 'Safety razor price', type: 'number', prefix: '$', default: 30, min: 0, step: 5, info: 'What the safety razor costs.' },
    { id: 'bladePrice', label: 'Blade pack price', type: 'number', prefix: '$', default: 10, min: 0, step: 1, info: 'What a pack of safety razor blades costs.' },
    { id: 'bladeCount', label: 'Blades per pack', type: 'number', default: 50, min: 1, step: 1, info: 'How many blades come in the pack.' },
    { id: 'bladeShaves', label: 'Shaves per blade', type: 'number', default: 3, min: 1, step: 1, info: 'Your own estimate of how many shaves one blade lasts.' },
  ],
  outputs: [
    { id: 'payShaves', label: 'Shaves to pay back', format: 'integer', primary: true, info: 'Razor price ÷ (cartridge cost per shave − blade cost per shave), rounded up.' },
    { id: 'cartShave', label: 'Cartridge cost per shave', format: 'currency', precision: 2, info: 'Pack price ÷ cartridges ÷ shaves each.' },
    { id: 'bladeShave', label: 'Safety blade cost per shave', format: 'currency', precision: 2, info: 'Blade pack price ÷ blades ÷ shaves each.' },
    { id: 'cartYear', label: 'Cartridge cost a year', format: 'currency', info: 'Cost per shave × shaves a year.' },
    { id: 'saving', label: 'First-year saving', format: 'currency', info: 'Cartridge cost a year − (razor + blades a year).' },
    { id: 'payWeeks', label: 'Weeks to pay back', format: 'number', precision: 1, suffix: 'weeks', info: 'Shaves to pay back ÷ shaves a week.' },
  ],
  compute: (v) => {
    const pp = num(v.packPrice), pc = num(v.packCount), cs = num(v.cartShaves), w = num(v.perWeek);
    const r = num(v.razor), bp = num(v.bladePrice), bc = num(v.bladeCount), bs = num(v.bladeShaves);
    if ([pp, pc, cs, w, r, bp, bc, bs].some((x) => x === null)) return { payShaves: null };
    if (pc! <= 0 || cs! <= 0 || w! <= 0 || bc! <= 0 || bs! <= 0 || pp! < 0 || r! < 0 || bp! < 0) return { payShaves: null, error: 'Enter counts and shaves above 0, and prices of 0 or more.' };
    const cartShave = pp! / pc! / cs!;
    const bladeShave = bp! / bc! / bs!;
    if (bladeShave >= cartShave) return { payShaves: null, error: `Never pays back: blades cost $${fmt(+bladeShave.toFixed(2))} a shave, no less than cartridges at $${fmt(+cartShave.toFixed(2))}.` };
    const year = w! * 52;
    const cartYear = cartShave * year;
    const bladeYear = bladeShave * year;
    const safetyFirst = r! + bladeYear;
    const saving = cartYear - safetyFirst;
    const payShaves = Math.ceil(r! / (cartShave - bladeShave));
    const payWeeks = payShaves / w!;
    return {
      payShaves,
      cartShave,
      bladeShave,
      cartYear,
      saving,
      payWeeks,
      tone: saving >= 0 ? 'good' : 'warn',
      badge: saving >= 0 ? `Saves $${fmt(+saving.toFixed(2))} in year one` : `Costs $${fmt(+(-saving).toFixed(2))} more in year one`,
      chart: {
        type: 'bar',
        title: 'First-year cost',
        categories: ['Cartridges', 'Safety razor + blades'],
        series: [{ name: 'Dollars', values: [+cartYear.toFixed(2), +safetyFirst.toFixed(2)] }],
        format: { format: 'currency' },
      },
      steps: [
        `Cartridge per shave = $${fmt(pp!)} ÷ ${fmt(pc!)} ÷ ${fmt(cs!)} = $${fmt(+cartShave.toFixed(4))}`,
        `Blade per shave = $${fmt(bp!)} ÷ ${fmt(bc!)} ÷ ${fmt(bs!)} = $${fmt(+bladeShave.toFixed(4))}`,
        `Shaves a year = ${fmt(w!)} × 52 = ${fmt(year)}`,
        `Safety first year = $${fmt(r!)} + $${fmt(+bladeYear.toFixed(2))} = $${fmt(+safetyFirst.toFixed(2))}`,
        `Shaves to pay back = $${fmt(r!)} ÷ ($${fmt(+cartShave.toFixed(4))} − $${fmt(+bladeShave.toFixed(4))}) = ${fmt(+(r! / (cartShave - bladeShave)).toFixed(2))}, rounded up to ${payShaves}`,
      ],
      note: 'Shaves per cartridge and per blade are your own estimates and vary a lot with beard and technique. Shaving cream, aftershave and styptic pencils are not included.',
    };
  },
  content: {
    formula: [
      'Cartridge cost per shave = pack price ÷ cartridges ÷ shaves per cartridge',
      'Blade cost per shave = blade pack price ÷ blades ÷ shaves per blade',
      'First-year safety cost = razor price + blade cost per shave × shaves a year',
      'Shaves to pay back = razor price ÷ (cartridge cost per shave − blade cost per shave), rounded up',
    ],
    body: [
      'A safety razor costs more up front, but its blades are far cheaper per shave than cartridges. This calculator turns your own prices and habits into a cost per shave for each, then shows when the razor pays for itself.',
      'Every number is yours to change, because how long a blade or cartridge lasts depends on your beard and technique.',
      'Everything runs in your browser and nothing is stored. See also the unit price and subscription cost calculators.',
    ],
    sections: [],
    faq: [
      { q: 'What does a cartridge shave cost with the default numbers?', a: 'A $20 pack of 4 cartridges at 5 shaves each is $1.00 a shave.' },
      { q: 'And a safety razor shave?', a: 'A $10 pack of 50 blades at 3 shaves each is about $0.07 a shave.' },
      { q: 'How much do I save in the first year?', a: 'At 4 shaves a week that is 208 shaves. Cartridges cost $208.00. The safety razor costs $30 plus $13.87 in blades, which is $43.87, so you save $164.13.' },
      { q: 'How long until a $30 safety razor pays for itself?', a: 'It takes 33 shaves, which is 8.25 weeks at 4 shaves a week.' },
    ],
    sources: [],
  },
  related: ['unit-price', 'subscription-cost', 'bill-negotiation-savings'],
  examples: [
    // cart 20/4/5 = 1; blade 10/50/3 = 0.066667; year 208; cartYear 208; bladeYear 13.8667; safety 43.8667; saving 164.1333; ceil(30/0.93333) = ceil(32.14) = 33; 33/4 = 8.25
    { values: { packPrice: 20, packCount: 4, cartShaves: 5, perWeek: 4, razor: 30, bladePrice: 10, bladeCount: 50, bladeShaves: 3 }, expect: { cartShave: 1, payShaves: 33, cartYear: 208, payWeeks: 8.25 }, tolerance: 1e-6 },
    { values: { packPrice: 20, packCount: 4, cartShaves: 5, perWeek: 4, razor: 30, bladePrice: 10, bladeCount: 50, bladeShaves: 3 }, expect: { bladeShave: 1 / 15, saving: 164.13333333333333 }, tolerance: 1e-6 },
    // cart 12/6/2 = 1; blade 6/30/2 = 0.1; year 104; cartYear 104; bladeYear 10.4; safety 10+10.4 = 20.4; saving 83.6; ceil(10/0.9) = ceil(11.11) = 12; 12/2 = 6
    { values: { packPrice: 12, packCount: 6, cartShaves: 2, perWeek: 2, razor: 10, bladePrice: 6, bladeCount: 30, bladeShaves: 2 }, expect: { cartShave: 1, bladeShave: 0.1, payShaves: 12, payWeeks: 6, saving: 83.6 }, tolerance: 1e-6 },
  ],
});
