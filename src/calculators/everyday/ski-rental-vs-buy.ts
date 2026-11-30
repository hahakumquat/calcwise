import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import type { ComputeResult } from '../../lib/types';
import { money } from '../../lib/helpers/finance';

const fmt = (n: number, d = 1) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'ski-rental-vs-buy',
  title: 'Ski Rental vs Buying Gear Calculator',
  category: 'everyday',
  description: 'Compare renting ski or snowboard gear with buying your own. See both totals, what you save, and how many days on snow it takes for buying to win.',
  keywords: ['ski rental vs buy', 'should i buy ski gear or rent', 'ski gear break even days', 'snowboard rent or buy', 'is buying skis worth it'],
  updated: '2026-11-30',
  inputs: [
    { id: 'rental', label: 'Rental per day', type: 'number', prefix: '$', default: 55, min: 0, step: 5, info: 'What the shop charges for one day of skis or a board, boots and poles.' },
    { id: 'days', label: 'Days per season', type: 'number', default: 8, min: 0, max: 200, step: 1, suffix: 'days', info: 'How many days on snow you expect each season.' },
    { id: 'price', label: 'Gear price', type: 'number', prefix: '$', default: 600, min: 0, step: 25, info: 'What you would pay up front for your own gear.' },
    { id: 'seasons', label: 'Seasons you will use it', type: 'number', default: 4, min: 1, max: 30, step: 1, suffix: 'seasons', info: 'How many seasons you expect to keep using the gear.' },
    { id: 'upkeep', label: 'Upkeep per season', type: 'number', prefix: '$', default: 40, min: 0, step: 5, info: 'Tuning, waxing and edge sharpening each season.' },
  ],
  outputs: [
    { id: 'savings', label: 'Buying saves you', format: 'currency', primary: true, info: 'Rent total minus buy total. Negative means renting is cheaper.' },
    { id: 'rentTotal', label: 'Rent total', format: 'currency', info: 'Rental per day × days per season × seasons.' },
    { id: 'buyTotal', label: 'Buy total', format: 'currency', info: 'Gear price + upkeep × seasons.' },
    { id: 'breakEven', label: 'Break-even days', format: 'number', precision: 1, suffix: 'days', info: '(Gear price + upkeep × seasons) ÷ rental per day. Total days on snow after which buying costs less.' },
  ],
  compute: (v) => {
    const r = num(v.rental), d = num(v.days), p = num(v.price), s = num(v.seasons), u = num(v.upkeep);
    if ([r, d, p, s, u].some((x) => x === null)) return { savings: null };
    if (r! < 0 || d! < 0 || p! < 0 || s! < 1 || u! < 0) return { savings: null };
    const rentTotal = r! * d! * s!;
    const buyTotal = p! + u! * s!;
    const savings = rentTotal - buyTotal;
    const out: ComputeResult = {
      savings,
      rentTotal,
      buyTotal,
      chart: {
        type: 'bar' as const,
        title: 'Total cost over all seasons',
        categories: ['Rent', 'Buy'],
        series: [{ name: 'Cost', values: [rentTotal, buyTotal] }],
        format: { format: 'currency' as const },
        highlight: savings > 0 ? 1 : 0,
      },
    };
    const steps = [
      `Rent = ${money(r!)} × ${fmt(d!, 0)} days × ${fmt(s!, 0)} seasons = ${money(rentTotal)}`,
      `Buy = ${money(p!)} + ${money(u!)} × ${fmt(s!, 0)} seasons = ${money(buyTotal)}`,
    ];
    if (r! > 0) {
      const be = buyTotal / r!;
      out.breakEven = be;
      steps.push(`Break-even = ${money(buyTotal)} ÷ ${money(r!)} = ${fmt(be)} days`);
    } else {
      out.breakEven = null;
    }
    steps.push(`Difference = ${money(rentTotal)} − ${money(buyTotal)} = ${money(savings)}`);
    out.steps = steps;
    if (savings > 0) {
      out.tone = 'good';
      out.badge = `Buying saves ${money(savings)}`;
      out.note = `Renting for ${fmt(d! * s!, 0)} days costs ${money(rentTotal)}. Owning costs ${money(buyTotal)} including upkeep. Buying wins once you pass about ${fmt(buyTotal / r!)} days on snow in total.`;
    } else if (savings < 0) {
      out.tone = 'bad';
      out.badge = `Renting saves ${money(-savings)}`;
      out.note = `At ${fmt(d! * s!, 0)} days in total, renting costs ${money(rentTotal)} against ${money(buyTotal)} to own, so renting is cheaper. Buying only wins past ${r! > 0 ? fmt(buyTotal / r!) : 'any'} days.`;
    } else {
      out.tone = 'ok';
      out.badge = 'Renting and buying cost the same';
      out.note = `Both options come to ${money(rentTotal)}.`;
    }
    return out;
  },
  content: {
    formula: [
      'Rent total = rental per day × days per season × seasons',
      'Buy total = gear price + upkeep per season × seasons',
      'Break-even days = buy total ÷ rental per day',
    ],
    body: [
      'Renting costs nothing up front but you pay again every day. Buying costs more at the start, then each day on snow is almost free apart from tuning. This calculator adds up both over the number of seasons you expect to ski or ride, so you can see which one costs less.',
      'Example: renting at $55 a day for 8 days a season over 4 seasons is $55 × 8 × 4 = $1,760. Buying gear for $600 plus $40 a season of upkeep is $600 + $40 × 4 = $760. Buying saves $1,000, and it breaks even after $760 ÷ $55 = 13.8 days, so about the second season.',
      'The numbers do not include resale value, travel with bulky gear, airline fees, or the fact that rental gear is often tuned and newer. If you are still learning or only ski once a year, renting can be the better choice. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'Is it cheaper to rent or buy ski gear?', a: 'With the default numbers, renting costs $1,760 over 4 seasons and buying costs $760, so buying saves $1,000. It depends on how many days you ski.' },
      { q: 'How many days until buying pays off?', a: 'Divide the buy total by the daily rental. With $760 total cost and $55 a day, that is about 13.8 days on snow.' },
      { q: 'Does this include resale value?', a: 'No. If you can sell the gear later, buying is a little cheaper than shown.' },
    ],
  },
  related: ['ski-day-cost', 'season-pass-break-even', 'ski-vertical'],
  examples: [
    // rent 55*8*4 = 1760; buy 600+40*4 = 760; savings 1000; 760/55 = 13.818...
    { values: { rental: 55, days: 8, price: 600, seasons: 4, upkeep: 40 }, expect: { rentTotal: 1760, buyTotal: 760, savings: 1000, breakEven: 760 / 55 }, tolerance: 1e-9 },
    // rent 50*2*3 = 300; buy 500+20*3 = 560; savings -260; 560/50 = 11.2
    { values: { rental: 50, days: 2, price: 500, seasons: 3, upkeep: 20 }, expect: { rentTotal: 300, buyTotal: 560, savings: -260, breakEven: 11.2 }, tolerance: 1e-9 },
  ],
});
