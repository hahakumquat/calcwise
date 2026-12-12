import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'study-abroad-semester-cost',
  title: 'Study Abroad Cost Calculator',
  category: 'finance',
  description: 'Compare a study abroad semester with staying home: program fee, housing, food, flights and visa versus home tuition, plus how much to save each month.',
  keywords: ['study abroad cost calculator', 'how much does study abroad cost', 'study abroad vs staying home', 'semester abroad budget', 'exchange student cost'],
  updated: '2026-12-12',
  popular: false,
  inputs: [
    { id: 'fee', label: 'Program fee abroad', type: 'number', prefix: '$', default: 14000, min: 0, step: 500, info: 'Tuition or program fee for the term abroad. Subtract any scholarships you already have.' },
    { id: 'tuition', label: 'Tuition at home for that term', type: 'number', prefix: '$', default: 11000, min: 0, step: 500, info: 'What you would pay your own school for the same term.' },
    { id: 'months', label: 'Months abroad', type: 'number', default: 4, min: 1, max: 24, step: 1, info: 'Length of the stay.' },
    { id: 'housing', label: 'Housing per month abroad', type: 'number', prefix: '$', default: 900, min: 0, step: 50, info: 'Rent or host family cost, in your own currency at today\'s exchange rate.' },
    { id: 'food', label: 'Food per month abroad', type: 'number', prefix: '$', default: 400, min: 0, step: 25, info: 'Groceries and eating out.' },
    { id: 'travel', label: 'Local travel per month', type: 'number', prefix: '$', default: 250, min: 0, step: 25, info: 'Transit and trips during the stay.' },
    { id: 'flight', label: 'Flights', type: 'number', prefix: '$', default: 1100, min: 0, step: 50, info: 'Round-trip airfare.' },
    { id: 'visa', label: 'Visa and insurance', type: 'number', prefix: '$', default: 450, min: 0, step: 25, info: 'Visa fees and health or travel insurance for the stay.' },
    { id: 'board', label: 'Home room and board per month', type: 'number', prefix: '$', default: 1100, min: 0, step: 50, info: 'What you would spend per month on housing and food if you stayed.' },
    { id: 'until', label: 'Months until departure', type: 'number', default: 6, min: 1, max: 60, step: 1, info: 'How long you have to save the extra cost.' },
  ],
  outputs: [
    { id: 'extra', label: 'Extra cost versus staying home', format: 'currency', precision: 2, primary: true, info: 'Total abroad minus total at home. Negative means abroad is cheaper.' },
    { id: 'abroad', label: 'Total abroad', format: 'currency', precision: 2, info: 'Program fee, monthly living costs, flights, visa and insurance.' },
    { id: 'home', label: 'Total at home', format: 'currency', precision: 2, info: 'Home tuition plus room and board for the same months.' },
    { id: 'perMonth', label: 'Extra per month of the stay', format: 'currency', precision: 2, info: 'Extra cost divided by months abroad.' },
    { id: 'save', label: 'Save per month before departure', format: 'currency', precision: 2, info: 'Extra cost (if positive) divided by months until departure.' },
  ],
  compute: (v) => {
    const fee = num(v.fee);
    const tuition = num(v.tuition);
    const months = num(v.months);
    const housing = num(v.housing);
    const food = num(v.food);
    const travel = num(v.travel);
    const flight = num(v.flight);
    const visa = num(v.visa);
    const board = num(v.board);
    const until = num(v.until);
    if ([fee, tuition, months, housing, food, travel, flight, visa, board, until].some((x) => x === null)) return { extra: null };
    if (fee! < 0 || tuition! < 0 || housing! < 0 || food! < 0 || travel! < 0 || flight! < 0 || visa! < 0 || board! < 0) return { extra: null };
    if (months! < 1 || until! < 1) return { extra: null };
    const living = months! * (housing! + food! + travel!);
    const abroad = fee! + living + flight! + visa!;
    const homeBoard = months! * board!;
    const home = tuition! + homeBoard;
    const extra = abroad - home;
    const perMonth = extra / months!;
    const save = Math.max(0, extra) / until!;
    return {
      extra,
      abroad,
      home,
      perMonth,
      save,
      tone: extra > 0 ? 'warn' : 'good',
      badge: extra > 0 ? `${money(extra, 0)} more than staying` : `${money(-extra, 0)} less than staying`,
      chart: {
        type: 'bar',
        title: 'Abroad versus home',
        categories: ['Total abroad', 'Total at home', 'Extra cost'],
        series: [{ name: 'Cost', values: [abroad, home, Math.max(0, extra)] }],
        format: { format: 'currency', precision: 0 },
        highlight: 2,
      },
      steps: [
        `Abroad = ${money(fee!, 0)} + ${+months!.toFixed(3)} × ${money(housing! + food! + travel!, 0)} (${money(living, 0)}) + ${money(flight!, 0)} + ${money(visa!, 0)} = ${money(abroad, 2)}`,
        `Home = ${money(tuition!, 0)} + ${+months!.toFixed(3)} × ${money(board!, 0)} (${money(homeBoard, 0)}) = ${money(home, 2)}`,
        `Extra = ${money(abroad, 2)} − ${money(home, 2)} = ${money(extra, 2)}`,
        extra > 0 ? `Save ${money(extra, 2)} ÷ ${+until!.toFixed(3)} months = ${money(save, 2)} a month` : 'Abroad costs no more than staying, so there is nothing extra to save',
      ],
      note: extra > 0
        ? 'Enter amounts in your own currency at today\'s exchange rate. Financial aid rules vary by school, so ask your aid office. This is an estimate.'
        : 'A negative extra cost means the semester abroad is cheaper than staying home on these numbers. Enter amounts in your own currency at today\'s exchange rate. This is an estimate.',
    };
  },
  content: {
    formula: [
      'Total abroad = program fee + months × (housing + food + local travel) + flights + visa and insurance',
      'Total at home = home tuition + months × home room and board',
      'Extra cost = total abroad − total at home (negative means abroad is cheaper)',
      'Save per month = extra cost (if positive) ÷ months until departure',
    ],
    body: [
      'Studying abroad is often priced as a program fee, but the real difference comes from everything around it: housing, food, travel, flights and visa costs, minus what you would have spent at home anyway.',
      'With a $14,000 program fee, 4 months at $1,550 a month for housing, food and local travel ($6,200), $1,100 flights and $450 visa and insurance, the semester abroad costs $21,750. Staying costs $11,000 tuition plus 4 × $1,100 room and board ($4,400), or $15,400. The extra cost is $6,350, which is $1,587.50 per month abroad, or $1,058.33 a month if you save it over the 6 months before you leave.',
      'Use your own currency at today\'s exchange rate. Compare the result with your aid and scholarships before you decide.',
    ],
    faq: [
      { q: 'Does my financial aid transfer abroad?', a: 'It varies by school and program. Ask your financial aid office whether grants, loans and scholarships apply to the program you are considering.' },
      { q: 'What about exchange rates?', a: 'Enter every amount in your own currency at today\'s rate. Rates move, so consider adding a cushion to the monthly costs.' },
      { q: 'How do I include a scholarship?', a: 'Subtract it from the program fee before you enter it. The extra cost and monthly saving will drop by the same amount.' },
      { q: 'What does the default example show?', a: 'Total abroad of $21,750, total at home of $15,400, an extra cost of $6,350, which is $1,587.50 per month abroad and $1,058.33 a month to save over 6 months.' },
      { q: 'Can the extra cost be negative?', a: 'Yes. If a program is cheap and living costs are low, abroad can cost less than staying. The result then shows how much cheaper, and the saving per month is zero.' },
    ],
    sources: [],
  },
  related: ['semester-refund-budget', 'college-net-price', 'foreign-transaction-fee'],
  examples: [
    {
      // abroad 14000 + 4*(900+400+250 = 1550 -> 6200) + 1100 + 450 = 21750; home 11000 + 4*1100 = 15400; extra 6350; per month 1587.5; save 6350/6 = 1058.3333
      values: { fee: 14000, tuition: 11000, months: 4, housing: 900, food: 400, travel: 250, flight: 1100, visa: 450, board: 1100, until: 6 },
      expect: { extra: 6350, abroad: 21750, home: 15400, perMonth: 1587.5, save: 1058.3333333333333 },
      tolerance: 1e-6,
    },
    {
      // abroad 6000+3*(500+300+100 = 900 -> 2700)+800+200 = 9700; home 9000+3*1000 = 12000; extra -2300; per month -766.6667; save 0
      values: { fee: 6000, tuition: 9000, months: 3, housing: 500, food: 300, travel: 100, flight: 800, visa: 200, board: 1000, until: 3 },
      expect: { extra: -2300, abroad: 9700, home: 12000, perMonth: -766.6666666666666, save: 0 },
      tolerance: 1e-6,
    },
  ],
});
