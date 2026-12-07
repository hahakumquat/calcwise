import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const money = (n: number) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default defineCalculator({
  slug: 'tea-cost-per-cup',
  title: 'Tea Cost Per Cup Calculator',
  category: 'food',
  description: 'Work out what a cup of home-brewed tea really costs from box price and add-ins, then see the yearly cost and how much you save versus buying tea out.',
  keywords: ['tea cost per cup', 'cost of a tea bag', 'homemade tea vs cafe', 'how much does tea cost per year', 'tea budget calculator'],
  updated: '2026-12-02',
  inputs: [
    { id: 'boxPrice', label: 'Price per box of tea', type: 'number', default: 4.8, min: 0, step: 0.1, prefix: '$', info: 'What you paid for one box or tin.' },
    { id: 'bagsPerBox', label: 'Tea bags per box', type: 'number', default: 40, min: 1, step: 1, info: 'The count printed on the box.' },
    { id: 'bagsPerCup', label: 'Bags used per cup', type: 'number', default: 1, min: 1, step: 1, info: 'Use 2 if you brew strong or use a big mug.' },
    { id: 'extras', label: 'Milk, honey or lemon per cup', type: 'number', default: 0.05, min: 0, step: 0.01, prefix: '$', info: 'A rough cost of add-ins for each cup.' },
    { id: 'cupsPerDay', label: 'Cups per day', type: 'number', default: 2, min: 0, step: 1, info: 'Average cups you drink in a day.' },
    { id: 'shopPrice', label: 'Price of a cup bought out', type: 'number', default: 3.5, min: 0, step: 0.25, prefix: '$', info: 'What a similar cup costs at a cafe, for comparison.' },
  ],
  outputs: [
    { id: 'perCup', label: 'Cost per cup at home', format: 'currency', primary: true, info: 'Box price ÷ bags per box × bags per cup, plus add-ins.' },
    { id: 'perYear', label: 'Home cost per year', format: 'currency', info: 'Cost per cup × cups per day × 365.' },
    { id: 'shopYear', label: 'Same cups bought out', format: 'currency', info: 'Shop price × cups per day × 365.' },
    { id: 'saving', label: 'Saved per year at home', format: 'currency', info: 'Shop cost per year minus home cost per year.' },
  ],
  compute: (v) => {
    const p = num(v.boxPrice), b = num(v.bagsPerBox), c = num(v.bagsPerCup), e = num(v.extras), d = num(v.cupsPerDay), s = num(v.shopPrice);
    if (p === null || b === null || c === null || e === null || d === null || s === null) return { perCup: null, note: 'Fill in every field.' };
    if (p < 0 || e < 0 || d < 0 || s < 0) return { perCup: null, error: 'Values cannot be negative.' };
    if (b < 1 || c < 1) return { perCup: null, error: 'Bags per box and bags per cup must be at least 1.' };
    const perCup = (p / b) * c + e;
    const perYear = perCup * d * 365;
    const shopYear = s * d * 365;
    const saving = shopYear - perYear;
    return {
      perCup, perYear, shopYear, saving,
      tone: saving >= 0 ? 'good' : 'warn',
      badge: saving >= 0 ? `${money(saving)} saved a year` : 'Dearer than buying out',
      note: `At ${money(perCup)} a cup and ${d} cups a day, tea at home costs ${money(perYear)} a year, against ${money(shopYear)} if each cup were bought out.`,
      chart: { type: 'bar', title: 'Cost per year', categories: ['At home', 'Bought out'], series: [{ name: 'Cost per year', values: [+perYear.toFixed(2), +shopYear.toFixed(2)] }], format: { format: 'currency' }, highlight: 0 },
      steps: [
        `Bag cost = ${money(p)} ÷ ${b} × ${c} = ${money((p / b) * c)}`,
        `Cost per cup = ${money((p / b) * c)} + ${money(e)} = ${money(perCup)}`,
        `Per year = ${money(perCup)} × ${d} × 365 = ${money(perYear)}`,
      ],
    };
  },
  content: {
    formula: ['Cost per cup = box price ÷ bags per box × bags per cup + add-ins', 'Cost per year = cost per cup × cups per day × 365', 'Saving = (shop price − cost per cup) × cups per day × 365'],
    body: [
      'A tea bag costs pennies, which makes it easy to forget how the habit adds up. Enter the box price, how many bags you use per cup and what you add, and the calculator gives the true cost per cup and per year.',
      'With a $4.80 box of 40 bags, one bag per cup and 5 cents of milk or honey, a cup costs $0.17. Two cups a day is $124.10 a year. Buying the same cups at $3.50 each would cost $2,555.00, a difference of $2,430.90.',
      'The comparison assumes every cup would otherwise be bought out, so treat the saving as an upper bound. Everything runs in your browser and nothing is stored.',
    ],
    faq: [
      { q: 'How much does a cup of tea cost at home?', a: 'With a $4.80 box of 40 bags, one bag per cup and $0.05 of add-ins, a cup costs $0.17 (4.80 ÷ 40 = 0.12, plus 0.05).' },
      { q: 'What does tea cost per year at two cups a day?', a: 'At $0.17 a cup, two cups a day for 365 days comes to $124.10 a year.' },
      { q: 'How much do I save by not buying tea out?', a: 'If you would otherwise pay $3.50 a cup, two cups a day costs $2,555.00 a year, so brewing at home saves $2,430.90.' },
    ],
    sources: [],
  },
  related: ['coffee-cost-per-cup', 'latte-factor', 'fudge-pieces-per-pan'],
  examples: [
    // 4.8/40 = 0.12 +0.05 = 0.17; *2*365 = 124.10; shop 3.5*730 = 2555; saving 2430.90
    { values: { boxPrice: 4.8, bagsPerBox: 40, bagsPerCup: 1, extras: 0.05, cupsPerDay: 2, shopPrice: 3.5 }, expect: { perCup: 0.17, perYear: 124.1, shopYear: 2555, saving: 2430.9 }, tolerance: 1e-9 },
    // 6/50 = 0.12 *2 = 0.24 + 0.10 = 0.34; *365 = 124.10; shop 4*365 = 1460; saving 1335.90
    { values: { boxPrice: 6, bagsPerBox: 50, bagsPerCup: 2, extras: 0.1, cupsPerDay: 1, shopPrice: 4 }, expect: { perCup: 0.34, perYear: 124.1, shopYear: 1460, saving: 1335.9 }, tolerance: 1e-9 },
  ],
});
