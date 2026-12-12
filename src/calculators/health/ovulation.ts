import { defineCalculator, type ScaleChart } from '../../lib/types';
import { formatDate, num, parseDate } from '../../lib/math';
import { addDays, fmtShortDate } from '../../lib/helpers/health';

const LUTEAL = 14; // typical days from ovulation to next period (default)

export default defineCalculator({
  slug: 'ovulation',
  title: 'Ovulation Calculator',
  category: 'health',
  description: 'Predict your ovulation day, fertile window and next period from your last period and cycle length.',
  keywords: ['fertile window', 'ovulation date', 'most fertile days', 'ovulation calendar', 'when do I ovulate', 'trying to conceive'],
  popular: true,
  inputs: [
    { id: 'lmp', label: 'First day of last period', type: 'date', default: 'today', info: 'The first day of full bleeding of your most recent period — day 1 of your cycle.' },
    { id: 'cycle', label: 'Average cycle length', type: 'number', suffix: 'days', default: 28, min: 21, max: 45, step: 1, info: 'Days from the first day of one period to the first day of the next. Average over the last few months; 28 is typical.' },
    { id: 'luteal', label: 'Luteal phase length', type: 'number', suffix: 'days', default: 14, min: 10, max: 16, step: 1, optional: true, info: 'Days from ovulation to your next period. 14 is the usual assumption; change it only if you know yours from temperature or ovulation-test tracking. Leave blank for 14.' },
  ],
  outputs: [
    { id: 'ovulation', label: 'Estimated ovulation day', primary: true, format: 'text', info: 'The most likely day an egg is released: about 14 days before your next period is due (or your own luteal phase length, if you change it).' },
    { id: 'fertile', label: 'Fertile window', format: 'text', info: 'The five days before ovulation, the day itself and one day after — when sex is most likely to lead to pregnancy.' },
    { id: 'nextPeriod', label: 'Next period expected', format: 'text', info: 'Your last period date plus your average cycle length.' },
    { id: 'dueIfConceived', label: 'Due date if you conceive this cycle', format: 'text', info: 'An estimated due date, 266 days after the predicted ovulation day.' },
    { id: 'upcoming', label: 'Next 6 cycles (fertile window → ovulation)', format: 'code', info: 'Predicted fertile windows and ovulation days for the following six cycles, assuming your cycle length stays the same.' },
  ],
  compute: (v) => {
    const lmp = parseDate(v.lmp);
    const c = num(v.cycle);
    if (!lmp || c === null) return { ovulation: null };
    if (c < 21 || c > 45) return { ovulation: null, error: 'Cycle length should be between 21 and 45 days.' };
    const cycle = Math.round(c);
    const lRaw = num(v.luteal);
    if (lRaw !== null && (lRaw < 10 || lRaw > 16)) return { ovulation: null, error: 'Luteal phase length should be between 10 and 16 days. If yours is outside that range, talk to a clinician.' };
    const luteal = lRaw === null ? LUTEAL : Math.round(lRaw);
    const ovDay = cycle - luteal; // days after LMP
    const cycleInfo = (k: number) => {
      const start = addDays(lmp, k * cycle);
      const ov = addDays(start, ovDay);
      return { start, ov, from: addDays(ov, -5), to: addDays(ov, 1) };
    };
    const now = cycleInfo(0);
    const upcoming = [1, 2, 3, 4, 5, 6].map((k) => {
      const ci = cycleInfo(k);
      return `Cycle ${k}: ${fmtShortDate(ci.from)} – ${fmtShortDate(ci.to)} → ovulation ${fmtShortDate(ci.ov)}, ${ci.ov.getUTCFullYear()}`;
    });
    // Cycle-day scale (day 1 = first day of period).
    const ovCd = ovDay + 1;
    const fFrom = ovCd - 5;
    const fTo = ovCd + 2; // band end (exclusive): through ovulation + 1 day
    const bands: ScaleChart['bands'] = [{ from: 1, to: Math.min(6, fFrom), label: 'Period', tone: 'neutral' }];
    if (fFrom > 6) bands.push({ from: 6, to: fFrom, label: 'Follicular', tone: 'neutral' });
    bands.push({ from: fFrom, to: fTo, label: 'Fertile', tone: 'good' }, { from: fTo, to: cycle + 1, label: 'Luteal', tone: 'neutral' });
    return {
      ovulation: formatDate(now.ov),
      fertile: `${fmtShortDate(now.from)} – ${fmtShortDate(now.to)}, ${now.to.getUTCFullYear()}`,
      nextPeriod: formatDate(addDays(lmp, cycle)),
      dueIfConceived: formatDate(addDays(now.ov, 266)),
      upcoming: upcoming.join('\n'),
      chart: { type: 'scale', title: 'Your cycle (day 1 = first day of period)', min: 1, max: cycle + 1, value: ovCd, valueLabel: `Ovulation ≈ day ${ovCd}`, bands },
      steps: [`Ovulation ≈ last period + (${cycle} − ${luteal}) = ${ovDay} days after your period started`, 'Fertile window = 5 days before ovulation through 1 day after'],
      note: 'Calendar predictions are estimates and are not reliable as contraception. Ovulation tests or temperature tracking give a clearer signal.',
    };
  },
  content: {
    formula: ['Ovulation ≈ last period + (cycle length − luteal phase) days, with a luteal phase of 14 days unless you change it', 'Fertile window = ovulation − 5 days … ovulation + 1 day', 'Next period = last period + cycle length'],
    body: [
      'Ovulation is the release of an egg from the ovary. The second half of the cycle — from ovulation to the next period, called the luteal phase — is fairly constant at about 14 days for most people, while the first half varies. So the default calendar estimate of ovulation is your cycle length minus 14 days, counted from the first day of your last period. If you know your own luteal phase is shorter or longer (for example from temperature charting), enter it and the calculator subtracts that instead. A luteal phase outside 10 to 16 days is worth discussing with a clinician.',
      'Sperm can survive in the reproductive tract for up to five days, while the egg lives for only about a day. That makes the fertile window roughly six days long: the five days before ovulation and the day of ovulation itself (plus a day of margin here). The two or three days just before ovulation carry the highest chance of conception.',
      'Cycles vary from month to month, and illness, stress or travel can shift ovulation. If your cycles are irregular, ovulation predictor kits (which detect the LH surge), basal body temperature charts or cervical-mucus tracking are more reliable than any calendar. This calculator is for information only, is not medical advice and should not be used for birth control.',
    ],
    faq: [
      { q: 'Can I use my own luteal phase length?', a: 'Yes. Enter it in the luteal phase field (10 to 16 days; blank means 14). Ovulation is your cycle length minus the luteal phase. For a 30-day cycle starting 1 December 2026, a 14-day luteal phase gives ovulation on 17 December, while a 12-day luteal phase gives 19 December, a fertile window of 14 to 20 December and the next period on 31 December. A luteal phase outside 10 to 16 days should be discussed with a clinician; this page is not medical advice.' },
      { q: 'What if my cycle length varies?', a: 'Use your average, but treat the dates as approximate. For a wider safety margin when trying to conceive, run the calculator with your shortest and longest cycles and combine the windows.' },
      { q: 'Can I get pregnant outside the fertile window?', a: 'It is unlikely but possible, because ovulation can come earlier or later than predicted. Calendar methods alone are not dependable contraception.' },
      { q: 'When do I ovulate with a short 21-day cycle?', a: 'The calculator subtracts the 14-day luteal phase, so ovulation is about day 8 of the cycle (7 days after your period starts). If your period began on 1 January, ovulation is about 8 January and the fertile window runs 3 January to 9 January. With a short cycle the window can overlap the end of your period.' },
      { q: 'When do I ovulate with a long 35-day cycle?', a: 'Ovulation is about 21 days after your period starts (cycle length 35 minus 14), which is day 22. If your period began on 1 January, ovulation is about 22 January, the fertile window is 17 January to 23 January and the next period is due 5 February.' },
      { q: 'What is the longest cycle the calculator accepts, and what does it predict?', a: 'It accepts cycles from 21 to 45 days. For a 45-day cycle starting 1 January, ovulation is 31 days later, about 1 February, with a fertile window of 27 January to 2 February and the next period due 15 February. Cycles that long are often irregular, so an ovulation test is a better guide than the calendar.' },
    ],
  },
  related: ['due-date', 'bmi', 'water-intake'],
  examples: [
    {
      values: { lmp: '2026-01-01', cycle: 28 },
      expect: { ovulation: 'Thu, January 15, 2026', fertile: 'Jan 10 – Jan 16, 2026', nextPeriod: 'Thu, January 29, 2026', dueIfConceived: 'Thu, October 8, 2026' },
    },
    { values: { lmp: '2026-01-01', cycle: 21 }, expect: { ovulation: 'Thu, January 8, 2026', fertile: 'Jan 3 – Jan 9, 2026', nextPeriod: 'Thu, January 22, 2026', dueIfConceived: 'Thu, October 1, 2026' } },
    { values: { lmp: '2026-01-01', cycle: 35 }, expect: { ovulation: 'Thu, January 22, 2026', fertile: 'Jan 17 – Jan 23, 2026', nextPeriod: 'Thu, February 5, 2026' } },
    { values: { lmp: '2026-01-01', cycle: 45 }, expect: { ovulation: 'Sun, February 1, 2026', fertile: 'Jan 27 – Feb 2, 2026', nextPeriod: 'Sun, February 15, 2026' } },
    // 2026-12-01 + (30 - 12) = Dec 19 (Sat); window Dec 14 - Dec 20; next period Dec 1 + 30 = Dec 31 (Thu); due = Dec 19 + 266 = 2027-09-11 (Sat)
    { values: { lmp: '2026-12-01', cycle: 30, luteal: 12 }, expect: { ovulation: 'Sat, December 19, 2026', fertile: 'Dec 14 – Dec 20, 2026', nextPeriod: 'Thu, December 31, 2026', dueIfConceived: 'Sat, September 11, 2027' } },
    { values: { lmp: '2026-12-01', cycle: 30 }, expect: { ovulation: 'Thu, December 17, 2026', fertile: 'Dec 12 – Dec 18, 2026', nextPeriod: 'Thu, December 31, 2026', dueIfConceived: 'Thu, September 9, 2027' } },
    { values: { lmp: '2026-03-01', cycle: 32 }, expect: { ovulation: 'Thu, March 19, 2026', nextPeriod: 'Thu, April 2, 2026' } },
  ],
});
