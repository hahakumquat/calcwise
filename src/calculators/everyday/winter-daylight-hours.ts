import { defineCalculator } from '../../lib/types';
import { num, parseDate, DAY_MS } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

/** Hours of daylight (sunrise to sunset, sun's upper edge) at a latitude on a day of the year. */
function daylight(latDeg: number, dayOfYear: number): number {
  // Solar declination, a common cosine approximation.
  const decl = (-23.44 * Math.cos(((2 * Math.PI) / 365) * (dayOfYear + 10)) * Math.PI) / 180;
  const phi = (latDeg * Math.PI) / 180;
  const h0 = (-0.833 * Math.PI) / 180; // standard sunrise/sunset altitude incl. refraction
  const c = (Math.sin(h0) - Math.sin(phi) * Math.sin(decl)) / (Math.cos(phi) * Math.cos(decl));
  const x = Math.max(-1, Math.min(1, c));
  return (2 * (Math.acos(x) * 180) / Math.PI) / 15;
}

const hm = (h: number) => {
  const m = Math.round(h * 60);
  return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min`;
};

export default defineCalculator({
  slug: 'winter-daylight-hours',
  title: 'Daylight Hours Calculator by Date',
  category: 'everyday',
  description: 'How many hours of daylight will you get on any date? Enter latitude and a date for day length, how far below the longest day it is, and the daily change.',
  keywords: ['how many hours of daylight today', 'shortest day of the year daylight hours', 'daylight hours by latitude', 'winter solstice day length', 'when do days get longer'],
  updated: '2026-11-30',
  inputs: [
    { id: 'lat', label: 'Latitude', type: 'number', suffix: '°', default: 40, min: -66, max: 66, step: 0.1, info: 'Degrees north (positive) or south (negative). New York is about 41, London 51.5, Miami 26, Sydney -34. Limited to ±66 to avoid polar day and night.' },
    { id: 'date', label: 'Date', type: 'date', default: '2026-12-21', info: 'Any date. The solstice is around December 21.' },
  ],
  outputs: [
    { id: 'hours', label: 'Daylight on this date', format: 'number', precision: 2, suffix: 'h', primary: true, info: 'Sunrise to sunset, in hours.' },
    { id: 'lessThanLongest', label: 'Less than the longest day', format: 'number', precision: 2, suffix: 'h', info: 'Longest day of the year at this latitude minus today. Zero on the longest day.' },
    { id: 'tomorrowMin', label: 'Change by tomorrow', format: 'number', precision: 2, suffix: 'min', info: 'Minutes gained (positive) or lost (negative) between this date and the next.' },
  ],
  compute: (v) => {
    const lat = num(v.lat);
    const d = parseDate(v.date);
    if (lat === null || d === null) return { hours: null };
    if (lat < -66 || lat > 66) return { hours: null, error: 'Enter a latitude between -66 and 66 degrees.' };
    const doy = Math.round((d.getTime() - Date.UTC(d.getUTCFullYear(), 0, 0)) / DAY_MS);
    const hours = daylight(lat, doy);
    const days = Array.from({ length: 365 }, (_, i) => i + 1);
    const raw = days.map((n) => daylight(lat, n));
    const series = raw.map((x) => +x.toFixed(3));
    const longest = Math.max(...raw, hours);
    const tomorrowMin = (daylight(lat, doy + 1) - hours) * 60;
    return {
      hours,
      lessThanLongest: Math.max(0, longest - hours),
      tomorrowMin,
      tone: 'ok',
      badge: hm(hours) + ' of daylight',
      chart: {
        type: 'line',
        title: 'Daylight hours through the year',
        x: days,
        xLabel: 'Day of year',
        yLabel: 'Hours',
        yFormat: { format: 'number', precision: 1 },
        series: [{ name: 'Daylight', values: series }],
        markers: [{ x: Math.min(365, Math.max(1, doy)), label: 'Your date' }],
      },
      steps: [
        `Day of year = ${doy}`,
        `Solar declination = -23.44° × cos(360° ÷ 365 × (${doy} + 10))`,
        'Day length = (2 ÷ 15) × arccos[(sin(-0.833°) - sin(latitude) × sin(declination)) ÷ (cos(latitude) × cos(declination))]',
        `Result = ${fmt(+hours.toFixed(3))} h (${hm(hours)})`,
      ],
      note: 'This is a standard astronomical approximation and is usually within about 10 minutes of almanac values. Altitude, hills and weather are ignored.',
    };
  },
  content: {
    formula: [
      'Declination δ = -23.44° × cos(360°/365 × (day of year + 10))',
      'Daylight hours = (2/15) × arccos[(sin(-0.833°) - sin φ × sin δ) / (cos φ × cos δ)]',
      'φ is your latitude; -0.833° accounts for the size of the sun and the bending of light in the atmosphere',
    ],
    body: [
      'The shortest day of the year, the winter solstice, falls around December 21 in the northern hemisphere. The further you live from the equator, the bigger the swing between winter and summer day lengths.',
      'Enter your latitude and any date to see how many hours of daylight you get, how far that is below the longest day, and how many minutes you gain or lose by tomorrow. Around the solstice the daily change is tiny, which is why the darkest weeks feel so long.',
      'Everything runs in your browser and nothing is stored. Related winter planning tools include the room lumens calculator and the heating degree days calculator.',
    ],
    sections: [],
    faq: [
      { q: 'How much daylight is there on December 21 at 40 degrees north?', a: 'About 9.32 hours, roughly 9 hours 19 minutes. That is about 5.69 hours less than the 15.01 hours of the longest day.' },
      { q: 'When do the days start getting longer?', a: 'The shortest day is the solstice, around December 21. At 40 degrees north the day changes by only about 0.03 minutes between December 21 and 22, then the gains grow through January.' },
      { q: 'How fast are the days shrinking on December 1?', a: 'At 40 degrees north you have about 9.51 hours of daylight on December 1 and lose about 1.09 minutes by the next day.' },
      { q: 'Why is the answer not exactly what my weather app says?', a: 'This uses a standard approximation with a fixed sunrise definition, so it can differ from almanac tables by several minutes.' },
    ],
    sources: [],
  },
  related: ['room-lumens-needed', 'heating-degree-days', 'days-until-holiday', 'jet-lag-recovery', 'heating-cost'],
  examples: [
    // lat 40, day 355; checked in python: 9.324378 h; longest (day 172) 15.014832; tomorrow +0.029219 min
    { values: { lat: 40, date: '2026-12-21' }, expect: { hours: 9.324378, lessThanLongest: 5.690454, tomorrowMin: 0.029219 }, tolerance: 1e-4 },
    // day 335
    { values: { lat: 40, date: '2026-12-01' }, expect: { hours: 9.514518, tomorrowMin: -1.088458 }, tolerance: 1e-4 },
    // equator on the solstice: 12.121058 h
    { values: { lat: 0, date: '2026-12-21' }, expect: { hours: 12.121058 }, tolerance: 1e-4 },
  ],
});
