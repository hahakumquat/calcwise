import { defineCalculator } from '../../lib/types';
import { num, parseDate, formatDate, DAY_MS } from '../../lib/math';
import { isoDate } from '../../lib/helpers/everyday';

const PRESETS: Record<string, { label: string; days: number }> = {
  whole: { label: 'Whole blood', days: 56 },
  power: { label: 'Power red (double red cell)', days: 112 },
  plasma: { label: 'Plasma', days: 28 },
  platelets: { label: 'Platelets', days: 7 },
};

export default defineCalculator({
  slug: 'blood-donation-next-date',
  title: 'Blood Donation Next Eligible Date',
  category: 'health',
  description: 'Find the date you can donate blood again from your last donation and type, how many days remain, and how many donations fit in a year.',
  keywords: ['how long between blood donations', 'when can i donate blood again', 'blood donation interval', 'next blood donation date', 'power red donation wait'],
  updated: '2026-12-01',
  inputs: [
    { id: 'last', label: 'Last donation date', type: 'date', default: '2026-10-20', info: 'The date of your most recent donation of this type.' },
    { id: 'type', label: 'Donation type', type: 'select', default: 'whole', options: Object.entries(PRESETS).map(([value, p]) => ({ value, label: `${p.label} (${p.days} days)` })), info: 'The wait comes from a typical published interval. Check the current figure at redcross.org or with your donation centre.' },
    { id: 'wait', label: 'Wait in days (override)', type: 'number', optional: true, min: 1, step: 1, suffix: 'days', info: 'Leave blank to use the typical interval for the type. Enter your own if your donation centre uses a different one.' },
    { id: 'cap', label: 'Yearly cap for platelets', type: 'number', default: 24, min: 1, step: 1, showWhen: { input: 'type', is: 'platelets' }, info: 'Platelet donations have a limit per year. 24 is a commonly quoted figure; check with your donation centre.' },
    { id: 'ref', label: 'Reference date', type: 'date', default: 'today', info: 'The date to count days from, usually today.' },
  ],
  outputs: [
    { id: 'daysToGo', label: 'Days to go', format: 'integer', primary: true, suffix: 'days', info: 'Next eligible date minus the reference date, or 0 if it has passed.' },
    { id: 'nextDate', label: 'Next eligible date', format: 'text', info: 'Last donation plus the wait.' },
    { id: 'nextIso', label: 'Next eligible (yyyy-mm-dd)', format: 'text', info: 'The same date in year-month-day form.' },
    { id: 'perYear', label: 'Donations per year', format: 'integer', info: 'floor(365 ÷ wait), limited by the yearly cap for platelets.' },
    { id: 'nextThree', label: 'Next three dates', format: 'text', info: 'Last donation plus 1, 2 and 3 times the wait.' },
  ],
  compute: (v) => {
    const last = parseDate(v.last), ref = parseDate(v.ref);
    const t = typeof v.type === 'string' && PRESETS[v.type] ? v.type : 'whole';
    const override = num(v.wait);
    const wait = override !== null ? Math.floor(override) : PRESETS[t].days;
    if (!last || !ref || wait < 1) return { daysToGo: null };
    const nextD = new Date(last.getTime() + wait * DAY_MS);
    const raw = Math.round((nextD.getTime() - ref.getTime()) / DAY_MS);
    const daysToGo = Math.max(0, raw);
    let perYear = Math.floor(365 / wait + 1e-9);
    const cap = num(v.cap);
    const capped = t === 'platelets' && cap !== null && cap >= 1 && perYear > cap;
    if (capped) perYear = Math.floor(cap!);
    const dates = [1, 2, 3].map((k) => new Date(last.getTime() + k * wait * DAY_MS));
    const eligible = raw <= 0;
    return {
      daysToGo,
      nextDate: formatDate(nextD),
      nextIso: isoDate(nextD),
      perYear,
      nextThree: dates.map(isoDate).join(', '),
      tone: eligible ? 'good' : 'ok',
      badge: eligible ? 'Eligible now' : `${daysToGo} days to go`,
      note: capped
        ? `The ${wait} day wait alone would allow ${Math.floor(365 / wait)} a year, so the yearly cap of ${Math.floor(cap!)} applies. Not medical advice: eligibility also depends on hemoglobin, travel and health, so check with your donation centre.`
        : 'Not medical advice. Eligibility also depends on hemoglobin, travel and health, so check with your donation centre and redcross.org for the current intervals.',
      chart: {
        type: 'bar',
        title: 'Days from your reference date to each eligible date',
        categories: dates.map(isoDate),
        series: [{ name: 'Days', values: dates.map((d) => Math.max(0, Math.round((d.getTime() - ref.getTime()) / DAY_MS))) }],
        format: { format: 'integer', suffix: 'days' },
        highlight: 0,
      },
      steps: [
        `Wait = ${wait} days (${override !== null ? 'your override' : PRESETS[t].label})`,
        `Next eligible = ${isoDate(last)} + ${wait} days = ${isoDate(nextD)}`,
        eligible ? 'That date has passed, so you are eligible now' : `Days to go = ${isoDate(nextD)} − ${isoDate(ref)} = ${daysToGo}`,
        `Per year = floor(365 ÷ ${wait}) = ${Math.floor(365 / wait)}${capped ? `, capped at ${perYear}` : ''}`,
      ],
    };
  },
  content: {
    formula: ['Next eligible date = last donation + wait in days', 'Days to go = next eligible date − reference date (0 if passed)', 'Donations per year = floor(365 ÷ wait)'],
    body: [
      'Add the wait for your donation type to the date of your last donation to get the next date you can give. The preset waits are the intervals commonly published by the Red Cross, and you can override them with your own. Check the current figure at redcross.org or with your donation centre, because rules can change.',
      'Example: a whole blood donation on 2026-10-20 with a 56 day wait makes you eligible on Tue 2026-12-15, which is 14 days after 2026-12-01. The next three dates are 2026-12-15, 2027-02-09 and 2027-04-06, and 365 ÷ 56 allows 6 donations a year. A 112 day power red wait gives 2027-02-09 and 3 a year, and a 28 day plasma wait gives 2026-11-17 and 13 a year.',
      'Platelets can be given every 7 days, which would be 52 a year, but there is a yearly cap, so the page shows the lower number. This is a counting tool, not medical advice: hemoglobin, travel, medicines and health all affect whether you can donate. For a similar date pattern see the pill refill date calculator.',
    ],
    faq: [
      { q: 'When can I donate whole blood again?', a: 'With a 56 day wait after 2026-10-20, on 2026-12-15. That is 14 days from 2026-12-01.' },
      { q: 'How many whole blood donations fit in a year?', a: 'floor(365 ÷ 56) is 6 a year at the 56 day wait. Power red at 112 days gives 3, and plasma at 28 days gives 13.' },
      { q: 'Why does platelets show a cap?', a: 'A 7 day wait would allow 52 a year, but there is a yearly limit (24 is a commonly quoted figure), so the calculator shows the lower number. Check the figure with your donation centre.' },
      { q: 'Are these intervals official?', a: 'They are typical published Red Cross intervals used as editable defaults. Check the current figures at redcross.org, and your donation centre decides your eligibility.' },
    ],
    sources: [{ label: 'American Red Cross: donation eligibility (check the current intervals)', url: 'https://www.redcross.org/donate-blood.html' }],
  },
  related: ['pill-refill-date', 'carb-loading', 'homa-ir'],
  examples: [
    // 2026-10-20 + 56 = 2026-12-15 (Dec 15 - Dec 1 = 14); floor(365/56)=6; +112 = 2027-02-09; +168 = 2027-04-06
    { values: { last: '2026-10-20', type: 'whole', wait: null, cap: null, ref: '2026-12-01' }, expect: { daysToGo: 14, nextIso: '2026-12-15', perYear: 6, nextThree: '2026-12-15, 2027-02-09, 2027-04-06' } },
    // power red 112: 2027-02-09; floor(365/112)=3; days to go from Dec 1 = 70
    { values: { last: '2026-10-20', type: 'power', wait: null, cap: null, ref: '2026-12-01' }, expect: { daysToGo: 70, nextIso: '2027-02-09', perYear: 3 } },
    // plasma 28: 2026-11-17 already passed -> 0 days, eligible; floor(365/28)=13
    { values: { last: '2026-10-20', type: 'plasma', wait: null, cap: null, ref: '2026-12-01' }, expect: { daysToGo: 0, nextIso: '2026-11-17', perYear: 13 } },
    // platelets: 365/7 = 52, capped at 24
    { values: { last: '2026-10-20', type: 'platelets', wait: null, cap: 24, ref: '2026-12-01' }, expect: { perYear: 24, nextIso: '2026-10-27' } },
  ],
});
