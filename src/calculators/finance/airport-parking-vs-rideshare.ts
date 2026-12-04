import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'airport-parking-vs-rideshare',
  title: 'Airport Parking vs Rideshare Calculator',
  category: 'finance',
  description: 'Compare what airport parking costs for your trip with taking a rideshare both ways, and see how many days of parking it takes before the ride wins.',
  keywords: ['airport parking vs uber', 'is airport parking worth it', 'airport parking vs rideshare cost', 'uber to airport vs parking', 'airport parking break even days'],
  updated: '2026-12-04',
  inputs: [
    { id: 'days', label: 'Trip length in days', type: 'number', default: 5, min: 0, step: 1, info: 'Days your car would sit in the airport lot.' },
    { id: 'rate', label: 'Parking per day', type: 'number', prefix: '$', default: 14, min: 0, step: 1, info: 'The daily rate for the lot you would use, with fees included.' },
    { id: 'miles', label: 'Round-trip miles to the airport', type: 'number', default: 30, min: 0, step: 1, info: 'Your drive there and back in your own car.' },
    { id: 'cpm', label: 'Driving cost per mile', type: 'number', prefix: '$', default: 0.25, min: 0, step: 0.01, info: 'Fuel and wear per mile. Use your own figure.' },
    { id: 'fare', label: 'Rideshare fare each way', type: 'number', prefix: '$', default: 38, min: 0, step: 1, info: 'The fare shown in the app for one ride to or from the airport.' },
    { id: 'tip', label: 'Tip per ride', type: 'number', prefix: '$', default: 6, min: 0, step: 1, info: 'Tip for each ride.' },
    { id: 'rides', label: 'Number of rides', type: 'number', default: 2, min: 1, step: 1, info: 'Usually 2: one to the airport and one home.' },
  ],
  outputs: [
    { id: 'diff', label: 'Rideshare minus parking', format: 'currency', primary: true, info: 'Rideshare total minus parking total. Positive means parking is cheaper.' },
    { id: 'park', label: 'Parking total', format: 'currency', info: 'Days × daily rate + round-trip miles × cost per mile.' },
    { id: 'ride', label: 'Rideshare total', format: 'currency', info: 'Rides × (fare + tip).' },
    { id: 'breakEvenDays', label: 'Break-even trip length', format: 'number', precision: 2, suffix: 'days', info: '(Rideshare total − driving cost) ÷ daily rate. Longer trips than this favour the rideshare.' },
  ],
  compute: (v) => {
    const d = num(v.days), r = num(v.rate), mi = num(v.miles), c = num(v.cpm), f = num(v.fare), t = num(v.tip), n = num(v.rides);
    if ([d, r, mi, c, f, t, n].some((x) => x === null)) return { diff: null };
    if ([d, r, mi, c, f, t].some((x) => (x as number) < 0) || (n as number) < 1) return { diff: null, error: 'Enter zero or more for days, prices and miles, and at least 1 ride.' };
    const days = d as number, rate = r as number, miles = mi as number, cpm = c as number, fare = f as number, tip = t as number, rides = n as number;
    const driving = miles * cpm;
    const park = days * rate + driving;
    const ride = rides * (fare + tip);
    const diff = ride - park;
    const parkWins = diff >= 0;
    const breakEvenDays = rate > 0 ? Math.max(0, (ride - driving) / rate) : null;
    return {
      diff,
      park,
      ride,
      breakEvenDays,
      tone: parkWins ? 'good' : 'warn',
      badge: parkWins ? `Parking is $${fmt(diff)} cheaper` : `Rideshare is $${fmt(-diff)} cheaper`,
      note: parkWins
        ? `Parking costs $${fmt(park)} against $${fmt(ride)} for the rideshare.${breakEvenDays !== null ? ` Past ${fmt(breakEvenDays)} days of parking, the rideshare comes out ahead.` : ''} Surge pricing can move the fare, so check the app before you decide.`
        : `The rideshare costs $${fmt(ride)} against $${fmt(park)} for parking.${breakEvenDays !== null ? ` Parking only wins on trips shorter than ${fmt(breakEvenDays)} days.` : ''} Surge pricing can move the fare, so check the app before you decide.`,
      chart: {
        type: 'bar' as const,
        title: 'Cost of the trip',
        categories: ['Parking', 'Rideshare'],
        series: [{ name: 'Total cost', values: [park, ride] }],
        format: { format: 'currency' as const },
        highlight: park <= ride ? 0 : 1,
      },
      steps: [
        `Parking = ${fmt(days, 0)} days × $${fmt(rate)} + ${fmt(miles, 0)} miles × $${fmt(cpm)} = $${fmt(park)}`,
        `Rideshare = ${fmt(rides, 0)} × ($${fmt(fare)} + $${fmt(tip)}) = $${fmt(ride)}`,
        `Difference = $${fmt(ride)} − $${fmt(park)} = $${fmt(diff)}`,
      ],
    };
  },
  content: {
    formula: [
      'Parking total = days × daily rate + round-trip miles × cost per mile',
      'Rideshare total = rides × (fare + tip)',
      'Difference = rideshare total − parking total',
      'Break-even days = (rideshare total − driving cost) ÷ daily rate',
    ],
    body: [
      'Parking at the airport charges by the day, while a rideshare charges by the ride. That means short trips tend to favour parking and long ones tend to favour the rideshare. This calculator adds up both for your trip and shows how many days it takes for the answer to flip.',
      'Parking is not just the lot fee. You still drive to the airport and back, so the calculator adds your own driving cost per mile. The rideshare side counts the fare and a tip for every ride, usually one each way.',
      'Fares move with demand and time of day, so use the price in the app for the hour you would travel. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'Is airport parking cheaper than a rideshare?', a: 'With 5 days at $14 a day plus 30 miles at $0.25, parking costs $77.50. Two rides at $38 plus a $6 tip cost $88.00, so parking is $10.50 cheaper.' },
      { q: 'How is the parking total worked out?', a: 'Days times the daily rate, plus round-trip miles times your cost per mile: 5 × $14 = $70.00, plus 30 × $0.25 = $7.50, which is $77.50.' },
      { q: 'How is the rideshare total worked out?', a: 'Rides times fare plus tip: 2 × ($38 + $6) = $88.00.' },
      { q: 'How long a trip before the rideshare wins?', a: 'Take the rideshare total minus your driving cost and divide by the daily rate: ($88.00 − $7.50) ÷ $14 = 5.75 days. Trips longer than that favour the rideshare.' },
      { q: 'Does this include surge pricing or parking discounts?', a: 'No. Enter the fare you see in the app and the daily rate you would actually pay, including any discount or fees.' },
    ],
  },
  related: ['drive-vs-fly-cost', 'rideshare-vs-own-car', 'cost-per-mile', 'gas-cost', 'trip-cost-split-by-nights'],
  examples: [
    // park = 5 × 14 = 70 + 30 × 0.25 = 7.50 -> 77.50; ride = 2 × (38 + 6) = 88; diff = 10.50; break-even = (88 − 7.5) / 14 = 5.75
    { values: { days: 5, rate: 14, miles: 30, cpm: 0.25, fare: 38, tip: 6, rides: 2 }, expect: { park: 77.5, ride: 88, diff: 10.5, breakEvenDays: 5.75 }, tolerance: 1e-9 },
    // park = 10 × 14 = 140 + 7.5 = 147.5; ride = 88; diff = −59.5
    { values: { days: 10, rate: 14, miles: 30, cpm: 0.25, fare: 38, tip: 6, rides: 2 }, expect: { park: 147.5, ride: 88, diff: -59.5 }, tolerance: 1e-9 },
  ],
});
