import { defineCalculator } from '../../lib/types';
import { parseDate, formatDate, num, DAY_MS } from '../../lib/math';

export default defineCalculator({
  slug: 'leftovers-eat-by-date',
  title: 'Leftovers Eat-By Date Calculator',
  seoTitle: 'Leftovers Eat-By Date Calculator',
  metaDescription: 'Find the eat-by date and the freeze-by date for your leftovers from the day you cooked them, using the USDA four-day fridge guideline.',
  updated: '2026-12-01',
  category: 'food',
  description: 'Enter the day you cooked and get the eat-by date, the freeze-by date and how many days are left, based on the USDA four-day fridge guideline.',
  keywords: ['how long are leftovers good', 'leftovers eat by date', 'how long do christmas leftovers last', 'thanksgiving leftovers how long', 'leftover turkey fridge days', 'when to freeze leftovers'],
  inputs: [
    { id: 'cooked', label: 'Date cooked', type: 'date', default: 'today', info: 'The day the food was cooked and put in the fridge. That day counts as day 0.' },
    { id: 'today', label: 'Today\'s date', type: 'date', default: 'today', help: 'Leave as today, or pick another day to plan ahead.', info: 'Used to work out how many days are left before the eat-by date.' },
    { id: 'days', label: 'Days safe in the fridge', type: 'number', default: 4, min: 1, max: 7, step: 1, suffix: 'days', info: 'USDA says to use or freeze leftovers within 4 days of cooking, kept at 40°F (4°C) or below; some USDA charts say 3 to 4 days. The default is 4; use 3 to be cautious.' },
    { id: 'lead', label: 'Freeze this many days before eat-by', type: 'number', default: 1, min: 0, max: 6, step: 1, suffix: 'days', info: 'How early you want to freeze what you will not finish. Must be less than the days safe in the fridge. 1 means freeze by the day before the eat-by date.' },
  ],
  outputs: [
    { id: 'eatBy', label: 'Eat by', format: 'text', primary: true, info: 'The date you cooked plus the days safe in the fridge. After this date, USDA guidance is to discard refrigerated leftovers.' },
    { id: 'freezeBy', label: 'Freeze by', format: 'text', info: 'The eat-by date minus your freeze lead days. Freeze anything you will not eat by then.' },
    { id: 'daysLeft', label: 'Days left in the fridge', format: 'integer', info: 'Eat-by date minus today. Zero means today is the last day; negative means the date has passed.' },
    { id: 'eatByIso', label: 'Eat-by date (yyyy-mm-dd)', format: 'text', info: 'The eat-by date in the international yyyy-mm-dd format.' },
  ],
  compute: (v) => {
    const cooked = parseDate(v.cooked);
    const today = parseDate(v.today);
    const days = num(v.days);
    const lead = num(v.lead);
    if (!cooked || !today || days === null || lead === null) return { eatBy: null };
    if (!Number.isInteger(days) || !Number.isInteger(lead) || days < 1 || days > 7 || lead < 0) return { eatBy: null, error: 'Use whole days: 1 to 7 safe days in the fridge, and 0 or more freeze lead days.' };
    if (lead >= days) return { eatBy: null, error: 'The freeze lead must be smaller than the days safe in the fridge, so the freeze-by date falls after you cooked.' };
    const eatBy = new Date(cooked.getTime() + days * DAY_MS);
    const freezeBy = new Date(eatBy.getTime() - lead * DAY_MS);
    const daysLeft = Math.round((eatBy.getTime() - today.getTime()) / DAY_MS);
    const freezeLeft = Math.round((freezeBy.getTime() - today.getTime()) / DAY_MS);
    const iso = eatBy.toISOString().slice(0, 10);
    let tone: 'good' | 'ok' | 'warn' | 'bad';
    let badge: string;
    let note: string;
    if (daysLeft < 0) {
      tone = 'bad';
      badge = 'Past eat-by date';
      note = 'The eat-by date has passed. USDA advice for refrigerated leftovers is: when in doubt, throw it out.';
    } else if (daysLeft === 0) {
      tone = 'warn';
      badge = 'Eat today';
      note = 'Today is the last day in the fridge. Eat it today; reheat to 165°F (74°C).';
    } else if (freezeLeft <= 0) {
      tone = 'ok';
      badge = 'Eat or freeze now';
      note = 'The freeze-by date is today or has passed. Freeze what you will not eat before the eat-by date.';
    } else {
      tone = 'good';
      badge = `${daysLeft} ${daysLeft === 1 ? 'day' : 'days'} left`;
      note = `Freeze anything you will not finish within ${freezeLeft} ${freezeLeft === 1 ? 'day' : 'days'}. Frozen food stays safe indefinitely at 0°F, though quality declines over time.`;
    }
    return {
      eatBy: formatDate(eatBy),
      freezeBy: formatDate(freezeBy),
      daysLeft,
      eatByIso: iso,
      tone,
      badge,
      note,
      chart: {
        type: 'bar',
        title: 'Days after cooking',
        categories: ['Freeze by', 'Eat by'],
        series: [{ name: 'Days after cooking', values: [days - lead, days] }],
        format: { format: 'integer', suffix: 'days' },
        highlight: 1,
      },
      steps: [
        `Eat by = cooked + ${days} days = ${iso}`,
        `Freeze by = eat by - ${lead} ${lead === 1 ? 'day' : 'days'} = ${freezeBy.toISOString().slice(0, 10)}`,
        `Days left = eat by - today = ${daysLeft}`,
      ],
    };
  },
  content: {
    formula: ['Eat by = date cooked + days safe in the fridge', 'Freeze by = eat by - freeze lead days', 'Days left = eat by - today'],
    body: [
      'The USDA Food Safety and Inspection Service says to use or freeze leftovers within 4 days of cooking, kept at 40°F (4°C) or below (some USDA charts give 3 to 4 days). This calculator counts the day you cooked as day 0, adds the days you choose (4 by default), and shows the eat-by date with its weekday. It then works backwards by your freeze lead to give a freeze-by date.',
      'For example, a dinner cooked on Friday, December 25, 2026 with the default 4 days has an eat-by date of Tuesday, December 29, 2026. With a 1 day freeze lead, the freeze-by date is Monday, December 28, 2026. If today is Saturday, December 26, there are 3 days left.',
      'The USDA also says food kept frozen at 0°F (-18°C) stays safe indefinitely, although the quality declines over time. Leftovers should be reheated to 165°F (74°C). This page only does date arithmetic and repeats USDA guidance; it is not medical advice. When in doubt, throw it out.',
    ],
    faq: [
      { q: 'How long are leftovers good in the fridge?', a: 'USDA says to use or freeze leftovers within 4 days of cooking, at 40°F (4°C) or below (some charts say 3 to 4). This calculator defaults to 4 days, so food cooked on December 25 has an eat-by date of December 29.' },
      { q: 'When should I freeze leftovers?', a: 'Before the eat-by date. With the default 1 day lead, the freeze-by date is the day before eat-by: December 28 for food cooked December 25.' },
      { q: 'How long do leftovers last in the freezer?', a: 'USDA says food kept at 0°F stays safe indefinitely, but quality declines over time. This calculator does not compute a freezer date.' },
      { q: 'What temperature should I reheat leftovers to?', a: 'USDA advises reheating leftovers to 165°F (74°C). The calculator does not measure temperature.' },
      { q: 'What if the eat-by date has passed?', a: 'The result is shown as past the eat-by date, with 0 days left on the last day and negative numbers after it. USDA advice is: when in doubt, throw it out.' },
      { q: 'Why does it show an error?', a: 'The freeze lead must be smaller than the days safe in the fridge. With 4 days and a lead of 4 or more, the freeze-by date would fall on or before the day you cooked.' },
    ],
    sources: [
      { label: 'USDA Food Safety and Inspection Service: Leftovers and Food Safety', url: 'https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/leftovers-and-food-safety' },
    ],
  },
  related: ['turkey-size', 'holiday-ham-size', 'meal-prep-containers'],
  examples: [
    // 2026-12-25 is a Friday. +4 days = 2026-12-29 (Tuesday). Freeze by = 12-29 minus 1 = 12-28 (Monday). Today 12-26: 12-29 minus 12-26 = 3 days left.
    { values: { cooked: '2026-12-25', today: '2026-12-26', days: 4, lead: 1 }, expect: { eatBy: 'Tue, December 29, 2026', freezeBy: 'Mon, December 28, 2026', daysLeft: 3, eatByIso: '2026-12-29' } },
    // 3 days: 12-25 + 3 = 12-28 (Monday). Freeze by 12-28 minus 1 = 12-27 (Sunday). Today 12-30: 12-28 minus 12-30 = -2.
    { values: { cooked: '2026-12-25', today: '2026-12-30', days: 3, lead: 1 }, expect: { eatBy: 'Mon, December 28, 2026', freezeBy: 'Sun, December 27, 2026', daysLeft: -2, eatByIso: '2026-12-28' } },
    // Year rollover: 2026-12-30 (Wednesday) + 4 = 2027-01-03 (Sunday). Freeze lead 0 gives the same day. Today 2026-12-30: 4 days left.
    { values: { cooked: '2026-12-30', today: '2026-12-30', days: 4, lead: 0 }, expect: { eatBy: 'Sun, January 3, 2027', freezeBy: 'Sun, January 3, 2027', daysLeft: 4, eatByIso: '2027-01-03' } },
  ],
});
