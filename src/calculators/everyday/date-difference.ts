import { defineCalculator } from '../../lib/types';
import { parseDate, DAY_MS } from '../../lib/math';
import { ymdDiff, countWeekdays, plural } from '../../lib/helpers/everyday';
import { countUsHolidaysOnWeekdays } from '../../lib/helpers/us-holidays';

export default defineCalculator({
  slug: 'date-difference',
  title: 'Date Difference Calculator',
  category: 'everyday',
  description: 'Count the days, weeks, months and business days between two dates.',
  keywords: ['days between dates', 'date duration', 'how many days until', 'business days', 'working days'],
  popular: true,
  inputs: [
    { id: 'start', label: 'Start date', type: 'date', default: 'today', info: 'The first date of the period. Counting starts from the beginning of this day.' },
    { id: 'end', label: 'End date', type: 'date', default: '2026-12-25', info: 'The last date of the period. If it is before the start date, the two are swapped.' },
    {
      id: 'includeEnd',
      label: 'Include the end date',
      type: 'toggle',
      default: false,
      help: 'Turn on to count both the first and last day (e.g. a 3-day event from Friday to Sunday).',
      info: 'Off measures elapsed time (Monday to Wednesday = 2 days). On counts both endpoints (Monday to Wednesday = 3 days).',
    },
    {
      id: 'usHolidays',
      label: 'Exclude US federal holidays',
      type: 'toggle',
      default: false,
      help: 'Business days then skip the 11 US federal holidays (observed dates).',
      info: 'Off counts every Monday to Friday. On also removes US federal holidays that fall on a weekday in the range, using the observed date: a Saturday holiday is observed on Friday, a Sunday holiday on Monday.',
    },
  ],
  outputs: [
    { id: 'days', label: 'Days', format: 'integer', suffix: 'days', primary: true, info: 'The total number of calendar days in the period, including weekends and holidays.' },
    { id: 'weeksDays', label: 'Weeks and days', format: 'text', info: 'The same total split into full weeks plus leftover days.' },
    { id: 'ymd', label: 'Years, months, days', format: 'text', info: 'The period expressed on the calendar: whole years, then whole months, then remaining days.' },
    { id: 'weeks', label: 'Total weeks', precision: 2, suffix: 'weeks', info: 'Total days divided by seven, with decimals.' },
    { id: 'businessDays', label: 'Business days (Mon–Fri)', format: 'integer', help: 'Public holidays are excluded only if the US federal holidays switch is on.', info: 'Days that fall Monday to Friday. With the US federal holidays switch on, observed federal holidays that fall on a weekday are also removed. Other national, state or company holidays are not.' },
    { id: 'hours', label: 'Total hours', format: 'integer', info: 'Total days × 24 hours, ignoring daylight-saving changes.' },
  ],
  compute: (v) => {
    let a = parseDate(v.start);
    let b = parseDate(v.end);
    if (!a || !b) return { days: null };
    let swapped = false;
    if (b.getTime() < a.getTime()) {
      [a, b] = [b, a];
      swapped = true;
    }
    const inc = v.includeEnd === 'on';
    const days = Math.round((b.getTime() - a.getTime()) / DAY_MS) + (inc ? 1 : 0);
    const cal = ymdDiff(a, inc ? new Date(b.getTime() + DAY_MS) : b);
    const weekdays = countWeekdays(a, days);
    const holidays = v.usHolidays === 'on' ? countUsHolidaysOnWeekdays(a, days) : 0;
    const businessDays = weekdays - holidays;
    return {
      days,
      weeksDays: `${plural(Math.floor(days / 7), 'week')}, ${plural(days % 7, 'day')}`,
      ymd: `${plural(cal.years, 'year')}, ${plural(cal.months, 'month')}, ${plural(cal.days, 'day')}`,
      weeks: days / 7,
      businessDays,
      hours: days * 24,
      chart:
        days > 0
          ? {
              type: 'donut',
              title: 'Business days vs weekends and holidays',
              format: { format: 'integer', suffix: 'days' },
              slices: [
                { label: 'Business days', value: businessDays },
                { label: 'Weekend days', value: days - weekdays },
                ...(holidays > 0 ? [{ label: 'US federal holidays', value: holidays }] : []),
              ],
              centerValue: String(days),
              centerLabel: 'days',
            }
          : { type: 'bar', title: 'Days counted', categories: ['Days'], series: [{ name: 'Days', values: [0] }], format: { format: 'integer' } },
      note: swapped ? 'The end date was before the start date, so the dates were swapped.' : undefined,
      steps: [`${days} days ÷ 7 = ${(days / 7).toFixed(2)} weeks`, inc ? 'End date counted (+1 day).' : 'End date not counted.', v.usHolidays === 'on' ? `${weekdays} weekdays − ${holidays} US federal holiday${holidays === 1 ? '' : 's'} = ${businessDays} business days` : `${weekdays} weekdays (holidays not excluded)`],
    };
  },
  content: {
    formula: ['Days = end date − start date (+ 1 if the end date is included)', 'Business days = days that fall Monday to Friday − observed US federal holidays on those days (when the switch is on)'],
    body: [
      'By default the count works like a timer: from the start of the first date to the start of the last, so Monday to Wednesday is 2 days. Switch on “Include the end date” when both days should count — for event lengths, leave requests or medication courses that run through the final day.',
      'The years-months-days breakdown follows the calendar, so the same number of days can read differently depending on which months it spans. Weeks are simply days divided by seven.',
      'Business days count every Monday to Friday in the range. Switch on “Exclude US federal holidays” to also skip the 11 federal holidays on their observed dates: a holiday on a Saturday is observed the Friday before and one on a Sunday the Monday after, so New Year’s Day 2028 (a Saturday) is observed on Friday, December 31, 2027. Other national, state and company holidays are not excluded, so subtract those yourself.',
    ],
    faq: [
      { q: 'How many days are there until Christmas?', a: 'Leave the start date as today and set the end date to December 25. The result updates every day you open the page.' },
      { q: 'Are leap years taken into account?', a: 'Yes. The calculation uses the real calendar, so a range that includes February 29 is one day longer.' },
      { q: 'Does it exclude holidays?', a: 'Only if you switch on “Exclude US federal holidays”. Then the 11 US federal holidays are skipped on their observed dates. For example, July 4, 2027 is a Sunday, so Monday, July 5 is skipped: June 28 to July 9, 2027 (end date included) is 9 business days with holidays excluded and 10 without. Holidays of other countries, states or employers are never excluded.' },
      { q: 'Why is my business-day count one off?', a: 'Check the “include end date” switch. With it off, the end date itself is not counted, even if it is a weekday.' },
    ],
    sources: [
      { label: 'US Office of Personnel Management: Federal holidays', url: 'https://www.opm.gov/policy-data-oversight/pay-leave/federal-holidays/' },
      { label: '5 U.S.C. 6103: Holidays', url: 'https://www.law.cornell.edu/uscode/text/5/6103' },
    ],
  },
  related: ['date-add', 'age', 'time-duration', 'hours-worked', 'year-progress'],
  examples: [
    { values: { start: '2026-03-02', end: '2026-03-16', includeEnd: 'off' }, expect: { days: 14, businessDays: 10, weeksDays: '2 weeks, 0 days', ymd: '0 years, 0 months, 14 days' } },
    { values: { start: '2026-03-02', end: '2026-03-16', includeEnd: 'on' }, expect: { days: 15, businessDays: 11 } },
    { values: { start: '2026-01-01', end: '2026-12-25', includeEnd: 'off' }, expect: { days: 358, businessDays: 256, ymd: '0 years, 11 months, 24 days' } },
    // 2027-06-28 (Mon) to 07-09 (Fri) inclusive: 12 days, 10 weekdays; Jul 4 is a Sunday so Jul 5 is observed: 9.
    { values: { start: '2027-06-28', end: '2027-07-09', includeEnd: 'on', usHolidays: 'on' }, expect: { days: 12, businessDays: 9 } },
    { values: { start: '2027-06-28', end: '2027-07-09', includeEnd: 'on', usHolidays: 'off' }, expect: { days: 12, businessDays: 10 } },
    // Dec 2027: 31 days, 23 weekdays; Dec 25 is a Saturday (observed Fri Dec 24) and Jan 1 2028 is a Saturday (observed Fri Dec 31): 21.
    { values: { start: '2027-12-01', end: '2027-12-31', includeEnd: 'on', usHolidays: 'on' }, expect: { days: 31, businessDays: 21 } },
  ],
});
