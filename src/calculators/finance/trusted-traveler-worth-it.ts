import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'trusted-traveler-worth-it',
  title: 'TSA PreCheck Worth It Calculator',
  category: 'finance',
  description: 'Is TSA PreCheck or Global Entry worth the fee? Enter the fee, flights a year and your time value to see the net value and break-even flights.',
  keywords: ['is tsa precheck worth it', 'global entry worth it', 'tsa precheck calculator', 'trusted traveler program cost', 'precheck break even'],
  updated: '2026-12-12',
  popular: false,
  inputs: [
    { id: 'fee', label: 'Program fee', type: 'number', prefix: '$', default: 78, min: 0, step: 1, info: 'Enter the current fee from tsa.gov or cbp.gov. Enter 0 if a card perk refunds it.' },
    { id: 'years', label: 'Years the membership lasts', type: 'number', default: 5, min: 1, max: 20, step: 1, info: 'Check the current validity period for your program.' },
    { id: 'flights', label: 'Flights per year', type: 'number', default: 8, min: 0, step: 1, info: 'Each flight is one security screening.' },
    { id: 'minutes', label: 'Minutes saved per screening', type: 'number', default: 15, min: 0, step: 1, info: 'Your own estimate. Lines vary by airport and time of day.' },
    { id: 'hourly', label: 'What an hour of your time is worth', type: 'number', prefix: '$', default: 25, min: 0, step: 1, info: 'A rough dollar value you put on one hour of your time.' },
  ],
  outputs: [
    { id: 'net', label: 'Net value per year', format: 'currency', precision: 2, primary: true, info: 'Value of time saved minus the fee spread over the years.' },
    { id: 'cost', label: 'Cost per year', format: 'currency', precision: 2, info: 'Fee divided by the years the membership lasts.' },
    { id: 'hours', label: 'Hours saved per year', format: 'number', precision: 1, info: 'Flights × minutes saved ÷ 60.' },
    { id: 'value', label: 'Value of time saved per year', format: 'currency', precision: 2, info: 'Hours saved × your hourly value.' },
    { id: 'breakEven', label: 'Break-even flights per year', format: 'number', precision: 1, info: 'Flights a year at which the value of time saved equals the yearly cost.' },
  ],
  compute: (v) => {
    const fee = num(v.fee);
    const years = num(v.years);
    const flights = num(v.flights);
    const minutes = num(v.minutes);
    const hourly = num(v.hourly);
    if (fee === null || years === null || flights === null || minutes === null || hourly === null) return { net: null };
    if (fee < 0 || years < 1 || flights < 0 || minutes < 0 || hourly < 0) return { net: null };
    const cost = fee / years;
    const hours = (flights * minutes) / 60;
    const value = hours * hourly;
    const net = value - cost;
    const perFlight = (minutes / 60) * hourly;
    const breakEven = cost <= 0 ? 0 : perFlight > 0 ? cost / perFlight : null;
    const worth = net >= 0;
    return {
      net,
      cost,
      hours,
      value,
      breakEven,
      tone: worth ? 'good' : 'warn',
      badge: worth ? 'Worth it on these numbers' : 'Not worth it on these numbers',
      chart: {
        type: 'bar',
        title: 'Yearly value versus yearly cost',
        categories: ['Value of time saved', 'Cost per year', 'Net value'],
        series: [{ name: 'Per year', values: [value, cost, net] }],
        format: { format: 'currency', precision: 2 },
        highlight: 2,
      },
      steps: [
        `Cost per year = ${money(fee, 2)} ÷ ${+years.toFixed(3)} = ${money(cost, 2)}`,
        `Hours saved = ${+flights.toFixed(3)} × ${+minutes.toFixed(3)} ÷ 60 = ${+hours.toFixed(2)}`,
        `Value = ${+hours.toFixed(2)} × ${money(hourly, 2)} = ${money(value, 2)}`,
        `Net = ${money(value, 2)} − ${money(cost, 2)} = ${money(net, 2)}`,
      ],
      note: breakEven === null
        ? 'With no time saved or no value on your time, the fee never pays back. Fees and rules change, so check tsa.gov or cbp.gov. This is an estimate, not financial advice.'
        : `You break even at about ${+breakEven.toFixed(1)} flights a year. Time saved is not guaranteed, and some cards refund the fee (enter 0 if yours does). Check the current fee at tsa.gov or cbp.gov. This is an estimate, not financial advice.`,
    };
  },
  content: {
    formula: [
      'Cost per year = program fee ÷ years the membership lasts',
      'Hours saved per year = flights per year × minutes saved ÷ 60',
      'Value of time saved = hours saved × value of an hour',
      'Net value per year = value of time saved − cost per year',
      'Break-even flights = cost per year ÷ (minutes saved ÷ 60 × value of an hour)',
    ],
    body: [
      'A trusted traveler program costs a fee up front but lasts several years, so the fair comparison is the yearly cost against the time you save at each screening. The fee here is an input: enter the current figure from tsa.gov or cbp.gov rather than trusting a default.',
      'With the example numbers, a $78 fee over 5 years is $15.60 a year. Eight flights saving 15 minutes each is 2.0 hours, worth $50.00 at $25 an hour. The net value is $34.40 a year, and you break even at about 2.5 flights a year.',
      'Time saved is your own estimate, since lines vary by airport and hour. If a credit card refunds the fee, enter 0 and the net value equals the time saved. This is general arithmetic, not financial advice.',
    ],
    faq: [
      { q: 'Is the time saved guaranteed?', a: 'No. Security lines vary by airport, day and time. Enter your own realistic estimate of minutes saved per screening.' },
      { q: 'Do credit cards reimburse the fee?', a: 'Some do. Check your card benefits, and if yours refunds the fee, enter 0 as the program fee.' },
      { q: 'Is Global Entry different from PreCheck?', a: 'Global Entry also speeds up customs when you return from abroad, and its fee differs from PreCheck. Enter the fee for the program you are considering, and add extra minutes saved if you fly internationally.' },
      { q: 'What does the example work out to?', a: 'A $78 fee over 5 years is $15.60 a year. Eight flights a year saving 15 minutes at $25 an hour is $50.00 of time, so the net value is $34.40 a year, with break-even at about 2.5 flights.' },
      { q: 'Are the fee and rules current?', a: 'This calculator does not assert any current fee. Fees and eligibility change, so check tsa.gov or cbp.gov before you apply.' },
    ],
    sources: [],
  },
  related: ['airport-parking-vs-rideshare', 'airport-leave-time', 'basic-economy-vs-main-cabin', 'hours-of-work-cost'],
  examples: [
    {
      // python: cost 78/5 = 15.6; hours 8*15/60 = 2; value 2*25 = 50; net 34.4; break-even 15.6/(0.25*25) = 2.496
      values: { fee: 78, years: 5, flights: 8, minutes: 15, hourly: 25 },
      expect: { net: 34.4, cost: 15.6, hours: 2, value: 50, breakEven: 2.496 },
      tolerance: 1e-6,
    },
    {
      // fee refunded: cost 0; hours 4*10/60 = 0.6667; value 0.6667*30 = 20; net 20; break-even 0
      values: { fee: 0, years: 5, flights: 4, minutes: 10, hourly: 30 },
      expect: { net: 20, cost: 0, hours: 2 / 3, value: 20, breakEven: 0 },
      tolerance: 1e-6,
    },
  ],
});
