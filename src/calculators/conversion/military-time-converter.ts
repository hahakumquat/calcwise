import { defineCalculator } from '../../lib/types';
import { str } from '../../lib/helpers/text';

const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty'];
const words = (n: number) => (n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10]}` : ''));
/** Two-digit group as a military reader says it: 05 = "zero five", 45 = "forty-five". */
const pair = (n: number) => (n < 10 ? `zero ${ONES[n]}` : words(n));
const pad = (n: number) => String(n).padStart(2, '0');

/** Spoken 24-hour form, e.g. 1545 = "fifteen forty-five hours", 0900 = "zero nine hundred hours". */
function spoken(h: number, m: number): string {
  if (h === 0 && m === 0) return 'zero hundred hours';
  const hh = pair(h);
  if (m === 0) return `${hh} hundred hours`;
  return `${hh} ${pair(m)} hours`;
}

interface Parsed { h: number; m: number; ampm: boolean }

function parse(raw: string): Parsed | string {
  const s = raw.trim().toLowerCase().replace(/\s*(?:hours?|hrs?|h)\s*$/, '').replace(/^(\d{1,2})\.(\d{2})/, '$1:$2');
  const mm = s.match(/^(\d{1,4})(?::(\d{1,2}))?\s*(?:(a|p)\.?\s*m?\.?)?$/);
  if (!mm) return 'Could not read that time. Try 17:45, 1545, 3:45 PM or 9:05 am.';
  const mer = mm[3];
  let h: number;
  let m: number;
  if (mm[2] !== undefined) {
    if (mm[1].length > 2) return 'Could not read that time. Try 17:45, 1545, 3:45 PM or 9:05 am.';
    h = Number(mm[1]);
    m = Number(mm[2]);
    if (mm[2].length < 2) return 'Write minutes with two digits, like 3:05.';
  } else if (mm[1].length <= 2) {
    h = Number(mm[1]);
    m = 0;
  } else if (mm[1].length === 3 || mm[1].length === 4) {
    h = Number(mm[1].slice(0, -2));
    m = Number(mm[1].slice(-2));
  } else return 'Could not read that time. Try 17:45, 1545, 3:45 PM or 9:05 am.';
  if (m > 59) return 'Minutes must be 00 to 59.';
  if (mer) {
    if (h < 1 || h > 12) return 'With AM or PM the hour must be 1 to 12.';
    return { h: (h % 12) + (mer === 'p' ? 12 : 0), m, ampm: true };
  }
  if (h > 23) return 'In 24-hour time the hour must be 0 to 23 (midnight is 00:00 or 0000).';
  return { h, m, ampm: false };
}

export default defineCalculator({
  slug: 'military-time-converter',
  title: 'Military Time Converter',
  category: 'conversion',
  description: 'Convert between 24-hour military time and 12-hour AM/PM time, with the spoken form. Type 1545, 15:45 or 3:45 PM and see the other format.',
  keywords: ['military time converter', '24 hour to 12 hour', 'military time chart', 'convert military time', '1700 hours', 'am pm to 24 hour'],
  updated: '2026-11-29',
  inputs: [
    { id: 'time', label: 'Time', type: 'text', default: '17:45', placeholder: '1545, 15:45 or 3:45 PM', info: 'A time in 24-hour form (1545 or 15:45) or 12-hour form with AM or PM (3:45 PM). Without AM or PM it is read as 24-hour time.' },
  ],
  outputs: [
    { id: 'converted', label: 'Converted time', format: 'text', primary: true, info: 'The other format: 12-hour time with AM or PM if you typed 24-hour time, or four-digit military time if you typed AM or PM.' },
    { id: 'spoken', label: 'Spoken in military style', format: 'text', info: 'How the 24-hour time is read aloud, for example 1545 is fifteen forty-five hours and 0900 is zero nine hundred hours.' },
    { id: 'h24', label: '24-hour clock', format: 'text', info: 'The time as hours and minutes on the 24-hour clock.' },
    { id: 'h12', label: '12-hour clock', format: 'text', info: 'The time on the 12-hour clock with AM or PM.' },
  ],
  compute: (v) => {
    const raw = str(v.time);
    if (!raw.trim()) return { converted: null };
    const p = parse(raw);
    if (typeof p === 'string') return { converted: null, error: p };
    const { h, m } = p;
    const h12 = `${h % 12 === 0 ? 12 : h % 12}:${pad(m)} ${h < 12 ? 'AM' : 'PM'}`;
    const h24 = `${pad(h)}:${pad(m)}`;
    const converted = p.ampm ? `${pad(h)}${pad(m)}` : h12;
    const frac = h + m / 60;
    return {
      converted,
      spoken: spoken(h, m),
      h24,
      h12,
      tone: 'good',
      badge: p.ampm ? 'AM/PM to 24-hour' : '24-hour to AM/PM',
      note: h === 0 && m === 0 ? 'Midnight is 00:00 (start of the day) and 12:00 AM. 24:00 is sometimes used for the end of a day.' : h === 12 && m === 0 ? 'Noon is 12:00 and 12:00 PM.' : undefined,
      chart: {
        type: 'scale',
        title: 'Where this time falls in the day',
        min: 0,
        max: 24,
        value: frac,
        valueLabel: h24,
        bands: [
          { from: 0, to: 6, label: 'Night', tone: 'neutral' },
          { from: 6, to: 12, label: 'Morning', tone: 'ok' },
          { from: 12, to: 18, label: 'Afternoon', tone: 'good' },
          { from: 18, to: 24, label: 'Evening', tone: 'neutral' },
        ],
        format: { format: 'integer' },
      },
    };
  },
  content: {
    formula: ['PM hours: add 12 (3 PM = 15:00), except 12 PM = 12:00', 'AM hours: same number (9 AM = 09:00), except 12 AM = 00:00', '24-hour to 12-hour: subtract 12 from hours above 12'],
    body: [
      'Military time is the 24-hour clock written as four digits, hours then minutes, with no colon: 0905 is 9:05 AM and 1545 is 3:45 PM. The day runs from 0000 to 2359.',
      'Type a time in either form. With AM or PM the tool gives four-digit military time; without it, the tool reads your time as 24-hour and shows the 12-hour version. A time like 9:05 with no AM or PM is therefore read as 09:05.',
      'It also shows the spoken form. Military usage reads each pair of digits: 0900 is zero nine hundred hours, 1545 is fifteen forty-five hours.',
    ],
    sections: [
      {
        heading: 'Quick reference',
        paragraphs: [
          '17:45 is 5:45 PM. 00:30 is 12:30 AM. 12:15 is 12:15 PM. 1545 is 3:45 PM. 9:05 AM is 0905.',
          'For afternoon and evening times, subtract 12: 1800 is 6 PM, 2100 is 9 PM. For morning times, the number stays the same, with a leading zero below 10.',
        ],
      },
    ],
    faq: [
      { q: 'What is 17:45 in standard time?', a: '5:45 PM. Subtract 12 from 17 to get 5 and add PM.' },
      { q: 'What is 00:30 in standard time?', a: '12:30 AM. Hour 00 is the 12 AM hour just after midnight.' },
      { q: 'Is 12:15 AM or PM?', a: '12:15 on the 24-hour clock is 12:15 PM, just after noon. 12:15 AM is 00:15.' },
      { q: 'What is 9:05 AM in military time?', a: '0905. Morning hours keep their number, with a leading zero below 10.' },
      { q: 'What does 1545 mean?', a: '15:45 on the 24-hour clock, which is 3:45 PM. It is spoken fifteen forty-five hours.' },
    ],
  },
  related: ['time-converter', 'time-duration', 'time-zone-converter'],
  examples: [
    { values: { time: '17:45' }, expect: { converted: '5:45 PM', spoken: 'seventeen forty-five hours', h24: '17:45' } },
    { values: { time: '00:30' }, expect: { converted: '12:30 AM', spoken: 'zero zero thirty hours' } },
    { values: { time: '12:15' }, expect: { converted: '12:15 PM' } },
    // 1545 -> 15:45 -> 15 - 12 = 3 -> 3:45 PM.
    { values: { time: '1545' }, expect: { converted: '3:45 PM', spoken: 'fifteen forty-five hours' } },
    // 9 AM stays 09; 12 AM would be 00.
    { values: { time: '9:05 AM' }, expect: { converted: '0905', spoken: 'zero nine zero five hours', h12: '9:05 AM' } },
    { values: { time: '12:00 AM' }, expect: { converted: '0000', spoken: 'zero hundred hours' } },
    { values: { time: '3:45pm' }, expect: { converted: '1545' } },
    { values: { time: '2561' }, expect: { error: 'Minutes must be 00 to 59.' } },
  ],
});
