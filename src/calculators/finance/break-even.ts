import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { CURRENCY } from '../../lib/helpers/finance';
import { money, pct } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'break-even',
  title: 'Break-Even Calculator',
  category: 'finance',
  description: 'Find how many units you need to sell to cover fixed costs — or reach a profit target — and the matching revenue.',
  keywords: ['break even point', 'break-even analysis', 'contribution margin', 'units to sell', 'fixed costs', 'variable costs'],
  inputs: [
    { id: 'fixed', label: 'Fixed costs', type: 'number', prefix: '$', default: 50000, min: 0, help: 'Rent, salaries, insurance — costs that don\'t change with sales.', info: 'Costs that stay the same however much you sell in the period: rent, salaries, insurance, software.' },
    { id: 'price', label: 'Price per unit', type: 'number', prefix: '$', default: 25, min: 0, info: 'What you charge customers for one unit.' },
    { id: 'variable', label: 'Variable cost per unit', type: 'number', prefix: '$', default: 10, min: 0, help: 'Materials, packaging, shipping, payment fees per sale.', info: 'Costs that come with each unit sold: materials, packaging, shipping, payment fees.' },
    { id: 'target', label: 'Target profit', type: 'number', prefix: '$', min: 0, optional: true, placeholder: '0', info: 'Profit you want to make in the period. Leave blank for the plain break-even point.' },
    { id: 'expectedUnits', label: 'Expected units sold', type: 'number', min: 0, optional: true, placeholder: '5000', info: 'How many units you expect to sell in the period. Leave blank to skip the profit and margin of safety results.' },
  ],
  outputs: [
    { id: 'units', label: 'Units to sell', format: 'integer', primary: true, info: 'Whole units you must sell to cover fixed costs (and reach your target profit, if entered).' },
    { id: 'revenue', label: 'Sales revenue needed', format: 'currency', info: 'Sales revenue at the break-even point.' },
    { id: 'contribution', label: 'Contribution margin per unit', format: 'currency', info: 'What each unit sale leaves over after its variable cost, to pay fixed costs.' },
    { id: 'contributionRatio', label: 'Contribution margin ratio', format: 'percent', precision: 2, info: 'Contribution margin as a share of the price — the part of each sales dollar that covers fixed costs.' },
    { id: 'exactUnits', label: 'Exact break-even units', format: 'number', precision: 2, info: 'The unrounded break-even quantity, before rounding up to whole units.' },
    { id: 'profitAtExpected', label: 'Profit at expected sales', format: 'currency', info: 'Expected units × contribution margin, minus fixed costs. Negative means a loss.' },
    { id: 'marginOfSafety', label: 'Margin of safety', format: 'percent', precision: 2, info: 'How far sales can fall before you hit break-even, as a share of expected sales. Negative means expected sales are below break-even.' },
    { id: 'operatingLeverage', label: 'Operating leverage', format: 'number', precision: 2, info: 'Contribution margin divided by profit: the percentage change in profit for each 1% change in sales. Shown only when profit is above zero.' },
  ],
  compute: (v) => {
    const fixed = num(v.fixed);
    const price = num(v.price);
    const variable = num(v.variable);
    const target = num(v.target) ?? 0;
    if (fixed === null || price === null || variable === null || fixed < 0 || price <= 0 || variable < 0 || target < 0) return { units: null };
    const contribution = price - variable;
    if (contribution <= 0) return { units: null, error: 'The price must be higher than the variable cost per unit, or you lose money on every sale.' };
    const exactUnits = (fixed + target) / contribution;
    const units = Math.ceil(exactUnits - 1e-9);
    const maxU = Math.max(1, exactUnits * 2);
    const ux = Array.from({ length: 21 }, (_, i) => +((maxU * i) / 20).toFixed(2));
    const exp = num(v.expectedUnits);
    const hasExp = exp !== null && exp > 0;
    const profitAtExpected = hasExp ? exp * contribution - fixed : null;
    const marginOfSafety = hasExp ? (exp - (fixed / contribution)) / exp : null;
    return {
      profitAtExpected,
      marginOfSafety,
      operatingLeverage: hasExp && profitAtExpected! > 0 ? (exp * contribution) / profitAtExpected! : null,
      units,
      revenue: exactUnits * price,
      contribution,
      contributionRatio: contribution / price,
      exactUnits,
      chart: { type: 'line', title: 'Revenue vs total cost', x: ux, xLabel: 'Units sold', yFormat: CURRENCY, series: [{ name: 'Revenue', values: ux.map((u) => u * price) }, { name: 'Total cost', values: ux.map((u) => fixed + u * variable) }], markers: [{ x: +exactUnits.toFixed(2), label: target ? 'Target' : 'Break-even' }] },
      steps: [
        `Contribution margin = ${money(price)} − ${money(variable)} = ${money(contribution)} per unit`,
        `Units = (${money(fixed)} fixed${target ? ` + ${money(target)} target` : ''}) ÷ ${money(contribution)} = ${+exactUnits.toFixed(4)} → ${units}`,
        `Revenue = ${+exactUnits.toFixed(4)} × ${money(price)} = ${money(exactUnits * price)}`,
      ],
      note: marginOfSafety !== null && marginOfSafety < 0 ? `Expected sales are ${pct(-marginOfSafety)} below break-even, so you would make a loss.` : `Each sale contributes ${money(contribution)} (${pct(contribution / price)} of the price) toward fixed costs${target ? ' and profit' : ''}.`,
    };
  },
  content: {
    formula: ['Break-even units = fixed costs ÷ (price − variable cost per unit)', 'With a profit target: units = (fixed costs + target) ÷ (price − variable cost)', 'Break-even revenue = units × price'],
    body: [
      'The break-even point is the sales volume where total revenue exactly covers total costs, so profit is zero. Every unit sold beyond it adds profit; every unit short of it adds to a loss.',
      'The key number is the contribution margin: the price minus the variable cost of one unit. That is how much each sale contributes toward paying fixed costs. Divide fixed costs by it and you have the number of units to break even. Add a profit target to fixed costs to find the sales needed to earn that profit.',
      'Worked example with the default inputs: $50,000 of fixed costs, a $25 price and $10 of variable cost per unit. Each sale contributes $15 (60% of the price), so break-even is $50,000 ÷ $15 = 3,333.33 units, which rounds up to 3,334 whole units. At $25 each that is $83,333.33 of sales. If you expect to sell 5,000 units, profit is $25,000 and the margin of safety is 33.33%.',
      'The analysis assumes a constant price and constant variable cost per unit. In practice, discounts, volume pricing and step changes in fixed costs (such as hiring another employee) change the picture, so rerun it for each scenario.',
      'Next step: once you know your break-even volume, check that the price leaves a healthy margin with the profit margin calculator, work out the price from your cost with the markup calculator, or judge a bigger purchase with the ROI calculator.',
    ],
    faq: [
      { q: 'How can I lower my break-even point?', a: 'Raise the price, cut variable costs per unit, or reduce fixed costs. Raising the price usually has the biggest effect because it increases the contribution margin of every sale.' },
      { q: 'What is the contribution margin ratio used for?', a: 'It is the share of each sales dollar that covers fixed costs. Dividing fixed costs by the ratio gives break-even revenue directly — handy when you sell many products at different prices.' },
      { q: 'How many units do I need to make a $10,000 profit?', a: 'Add the target to fixed costs before dividing. With $50,000 fixed costs and a $15 contribution, $10,000 of profit takes ($50,000 + $10,000) ÷ $15 = 4,000 units, or $100,000 of sales. That is 666.67 units more than the plain break-even of 3,333.33.' },
      { q: 'What happens if I raise the price to $30?', a: 'The contribution rises from $15 to $20 per unit (66.67% of the price), so break-even falls from 3,333.33 units to 2,500 units and the revenue needed from $83,333.33 to $75,000. Remember that a higher price can also reduce how many units you sell.' },
      { q: 'What if I expect to sell fewer units than break-even?', a: 'You make a loss. With the default costs and 3,000 expected units, profit is 3,000 × $15 − $50,000 = −$5,000 and the margin of safety is −11.11%. Operating leverage is not shown, because it only applies when profit is above zero.' },
      { q: 'What is margin of safety?', a: 'It is how far sales can fall below your expectation before you stop making a profit: (expected units − break-even units) ÷ expected units. With $50,000 fixed costs, a $15 contribution and 5,000 expected units, break-even is 3,333.33 units, so the margin of safety is 33.33% and profit is $25,000. A negative value means expected sales are already below break-even.' },
    ],
  },
  related: ['profit-margin', 'markup', 'roi', 'trade-cost-break-even'],
  examples: [
    { values: { fixed: 50000, price: 25, variable: 10, target: null }, expect: { units: 3334, exactUnits: 3333.3333333, revenue: 83333.333333 } },
    { values: { fixed: 1000, price: 20, variable: 10, target: 500 }, expect: { units: 150, revenue: 3000 } },
    // 5000 x 15 - 50000 = 25000; (5000 - 3333.33) / 5000 = 0.33333; 75000 / 25000 = 3
    { values: { fixed: 50000, price: 25, variable: 10, target: null, expectedUnits: 5000 }, expect: { profitAtExpected: 25000, marginOfSafety: 0.3333333333, operatingLeverage: 3 } },
    // 3000 x 15 - 50000 = -5000; (3000 - 3333.33) / 3000 = -0.111111; no operating leverage when profit <= 0
    { values: { fixed: 50000, price: 25, variable: 10, target: null, expectedUnits: 3000 }, expect: { profitAtExpected: -5000, marginOfSafety: -0.1111111111 } },
    // contribution 20; 50000 / 20 = 2500 units; revenue 2500 x 30 = 75000; ratio 20 / 30 = 0.666667
    { values: { fixed: 50000, price: 30, variable: 10, target: null }, expect: { units: 2500, revenue: 75000, contributionRatio: 0.6666666667 } },
    // 4000 x 15 - 50000 = 10000; (4000 - 3333.33) / 4000 = 0.166667; 60000 / 10000 = 6
    { values: { fixed: 50000, price: 25, variable: 10, target: null, expectedUnits: 4000 }, expect: { profitAtExpected: 10000, marginOfSafety: 0.1666666667, operatingLeverage: 6 } },
  ],
});
