import { defineCalculator } from '../../lib/types';
import { num, parseDate, DAY_MS } from '../../lib/math';
import { daysBetween } from '../../lib/helpers/health';
import { money } from '../../lib/helpers/finance';
import { plural } from '../../lib/helpers/everyday';

/** Count Mon to Fri days d with from <= d < to (no holiday adjustment). */
function weekdaysBetween(from: Date, to: Date): number {
  let n = 0;
  for (let t = from.getTime(); t < to.getTime(); t += DAY_MS) {
    const dow = new Date(t).getUTCDay();
    if (dow !== 0 && dow !== 6) n++;
  }
  return n;
}

export default defineCalculator({
  slug: 'tax-deadline-countdown',
  title: 'Tax Deadline Countdown Calculator',
  category: 'finance',
  description: 'Count the days, weekdays and pay periods until your tax deadline, and see how much to set aside per day, week and paycheck to cover what you owe.',
  keywords: ['tax deadline countdown', 'how many days until tax day', 'days until taxes are due', 'tax day countdown', 'save for tax bill per paycheck', 'tax season countdown'],
  updated: '2026-12-11',
  inputs: [
    { id: 'from', label: 'Count from', type: 'date', default: '2027-01-05', info: 'The day you start counting. Set it to today for a live countdown.' },
    { id: 'deadline', label: 'Filing deadline', type: 'date', default: '2027-04-15', info: 'Confirm the current year’s date with your tax authority. It moves when the 15th falls on a weekend or holiday, and it differs by country.' },
    { id: 'amount', label: 'Amount still to set aside or owe', type: 'number', prefix: '$', default: 2400, min: 0, step: 50, info: 'The tax bill you expect to pay, or the amount you still want to have ready by the deadline. Enter 0 if you owe nothing.' },
    {
      id: 'freq', label: 'How often you are paid', type: 'select', default: '14',
      options: [
        { value: '7', label: 'Weekly (every 7 days)' },
        { value: '14', label: 'Every two weeks (14 days)' },
        { value: '15', label: 'Twice a month (counted as 15 days)' },
        { value: '30', label: 'Monthly (counted as 30 days)' },
      ],
      info: 'Pay periods left is the days left divided by this number, rounded down. Twice a month is treated as every 15 days and monthly as every 30.',
    },
  ],
  outputs: [
    { id: 'days', label: 'Days left', format: 'integer', suffix: 'days', primary: true, info: 'Whole calendar days from the start date to the deadline, weekends included.' },
    { id: 'weeks', label: 'Weeks left', format: 'number', precision: 1, suffix: 'weeks', info: 'Days left ÷ 7.' },
    { id: 'weekdays', label: 'Weekdays left', format: 'integer', info: 'Monday to Friday days from the start date up to, but not including, the deadline. Public holidays are not removed.' },
    { id: 'periods', label: 'Pay periods left', format: 'integer', info: 'Days left ÷ pay frequency, rounded down.' },
    { id: 'perDay', label: 'Set aside per day', format: 'currency', info: 'Amount ÷ days left.' },
    { id: 'perWeek', label: 'Set aside per week', format: 'currency', info: 'Amount ÷ (days left ÷ 7).' },
    { id: 'perPeriod', label: 'Set aside per pay period', format: 'currency', info: 'Amount ÷ pay periods left. If there are no full pay periods left, this is the whole amount.' },
  ],
  compute: (v) => {
    const from = parseDate(v.from);
    const to = parseDate(v.deadline);
    const amount = num(v.amount);
    const freq = Number(v.freq) || 14;
    if (!from || !to || amount === null || amount < 0) return { days: null };
    const days = daysBetween(from, to);
    if (days <= 0) return { days: null, error: 'The deadline must be after the start date.' };
    const weeks = days / 7;
    const weekdays = weekdaysBetween(from, to);
    const periods = Math.floor(days / freq);
    const perDay = amount / days;
    const perWeek = amount / weeks;
    const perPeriod = periods === 0 ? amount : amount / periods;
    const tone: 'good' | 'ok' | 'warn' | 'bad' = days > 60 ? 'good' : days > 30 ? 'ok' : days > 14 ? 'warn' : 'bad';
    return {
      days,
      weeks,
      weekdays,
      periods,
      perDay,
      perWeek,
      perPeriod,
      tone,
      badge: `${plural(days, 'day')} to the deadline`,
      note: `${plural(days, 'day')} left, with ${plural(periods, 'full pay period')}. To have ${money(amount)} ready, set aside about ${money(perPeriod)} each pay period. Confirm the deadline with your tax authority, and this is not tax advice.`,
      chart: {
        type: 'bar',
        title: `Set aside to reach ${money(amount, 0)}`,
        categories: ['Per day', 'Per week', 'Per pay period'],
        series: [{ name: 'Amount', values: [perDay, perWeek, perPeriod] }],
        format: { format: 'currency' },
        highlight: 2,
      },
      steps: [
        `Days left = ${v.deadline} − ${v.from} = ${days}`,
        `Weeks left = ${days} ÷ 7 = ${weeks.toFixed(2)}`,
        `Weekdays left (Mon to Fri) = ${weekdays}`,
        `Pay periods = floor(${days} ÷ ${freq}) = ${periods}`,
        `Per day = ${money(amount)} ÷ ${days} = ${money(perDay)}`,
        `Per week = ${money(amount)} ÷ ${weeks.toFixed(2)} = ${money(perWeek)}`,
        `Per pay period = ${money(amount)} ÷ ${periods || 1} = ${money(perPeriod)}`,
      ],
    };
  },
  content: {
    formula: [
      'Days left = deadline − start date (calendar days)',
      'Pay periods = floor(days left ÷ days between paychecks)',
      'Per pay period = amount ÷ pay periods',
      'Per day = amount ÷ days left',
    ],
    body: [
      'Tax season sneaks up. This calculator counts the days from a start date to your filing deadline, then turns the amount you owe or want to have ready into a saving target per day, per week and per paycheck.',
      'The start date and the deadline are both editable. The default deadline of 15 April is only an example: the real date depends on your country and the year, and it can shift when the 15th lands on a weekend or holiday. Always confirm it with your tax authority.',
      'Days left counts every calendar day. The weekdays row removes Saturdays and Sundays but does not remove public holidays. Pay periods left rounds down, so a paycheck that lands after the deadline is not counted.',
      'This is a planning tool, not tax advice. It does not work out what you owe. If you expect a refund instead, use the refund tools linked below.',
    ],
    faq: [
      { q: 'What if I miss the date?', a: 'Many tax authorities let you file an extension, but an extension to file is usually not an extension to pay. Penalties and interest can start from the original due date, so check the rules where you live.' },
      { q: 'Does this include weekends?', a: 'Days left counts every calendar day. The weekdays row removes Saturdays and Sundays, and does not remove public holidays. From 2027-01-05 to 2027-04-15 that is 100 days and 72 weekdays.' },
      { q: 'Which date should I enter?', a: 'Your own country’s filing or payment deadline for the right tax year. This page does not know it, so check with your tax authority.' },
      { q: 'What if I owe nothing?', a: 'Enter 0 and every saving target shows $0. If you expect money back, use the tax refund tools instead.' },
      { q: 'How is the amount per paycheck worked out?', a: 'With the defaults, 100 days and a 14-day pay cycle give 7 full pay periods, so $2,400 ÷ 7 = $342.86 per paycheck. That is $24.00 a day.' },
      { q: 'Is this tax advice?', a: 'No. It only does date and division arithmetic on the numbers you enter.' },
    ],
    sources: [],
  },
  related: ['underpayment-penalty-estimate', 'tax-refund-splitter', 'sinking-fund', 'days-until-holiday'],
  examples: [
    // 2027-01-05 (Tue) to 2027-04-15: 26 + 28 + 31 + 15 = 100 days; 100/7 = 14.2857 weeks;
    // 14 full weeks = 70 weekdays + Tue, Wed = 72; floor(100/14) = 7; 2400/100 = 24; 2400/(100/7) = 168; 2400/7 = 342.857.
    { values: { from: '2027-01-05', deadline: '2027-04-15', amount: 2400, freq: '14' }, expect: { days: 100, weeks: 14.285714, weekdays: 72, periods: 7, perDay: 24, perWeek: 168, perPeriod: 342.857143 }, tolerance: 1e-6 },
    // Weekly: floor(100/7) = 14 periods; 1000/14 = 71.43; 1000/100 = 10.
    { values: { from: '2027-01-05', deadline: '2027-04-15', amount: 1000, freq: '7' }, expect: { periods: 14, perPeriod: 71.428571, perDay: 10 }, tolerance: 1e-6 },
    // Same day: error.
    { values: { from: '2027-04-15', deadline: '2027-04-15', amount: 2400, freq: '14' }, expect: { error: 'The deadline must be after the start date.' } },
  ],
});
