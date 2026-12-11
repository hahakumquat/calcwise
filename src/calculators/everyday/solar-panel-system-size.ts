import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 0) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'solar-panel-system-size',
  title: 'Solar Panel System Size Calculator',
  category: 'everyday',
  description: 'Work out how many kW of solar and how many panels you need to cover your electricity use, from monthly kWh, peak sun hours and system losses.',
  metaDescription: 'How many solar panels do you need? Enter your monthly kWh, peak sun hours, losses and panel wattage to size a home solar system. Free solar sizing calculator.',
  updated: '2026-12-11',
  keywords: ['how many solar panels do i need', 'solar system size calculator', 'solar panel calculator kwh', 'peak sun hours', 'size solar system for home', 'solar panels needed for electric bill'],
  inputs: [
    { id: 'kwh', label: 'Monthly electricity use', type: 'number', suffix: 'kWh', default: 900, min: 0, step: 10, info: 'Average kilowatt-hours per month. Your utility bill shows it; the US average home uses roughly 850 to 900 kWh.' },
    { id: 'sun', label: 'Peak sun hours per day', type: 'number', suffix: 'h', default: 4.5, min: 0.5, max: 8, step: 0.1, info: 'Average daily full-sun equivalent hours at your location. Much of the US sits between 4 and 6; the NREL PVWatts tool gives a figure for your address.' },
    { id: 'loss', label: 'System losses', type: 'number', suffix: '%', default: 14, min: 0, max: 50, step: 1, info: 'Inverter, wiring, heat, dirt and shading losses. NREL PVWatts defaults to 14%.' },
    { id: 'offset', label: 'Share of use to cover', type: 'number', suffix: '%', default: 100, min: 1, max: 200, step: 5, info: '100% offsets all of your use over a year. Choose less to cover only part of it.' },
    { id: 'panel', label: 'Panel size', type: 'number', suffix: 'W', default: 400, min: 50, step: 10, info: 'Rated watts of one panel. Modern residential panels are commonly 350 to 450 W.' },
  ],
  outputs: [
    { id: 'panels', label: 'Panels needed', format: 'integer', primary: true, info: 'System size divided by panel wattage, rounded up to a whole panel.' },
    { id: 'kw', label: 'System size needed', format: 'number', precision: 2, suffix: 'kW', info: 'Annual kWh to cover ÷ (365 × peak sun hours × (1 − losses)).' },
    { id: 'actualKw', label: 'Installed size with whole panels', format: 'number', precision: 2, suffix: 'kW', info: 'Panels times panel watts. A little above the size needed because panels come in whole units.' },
    { id: 'annual', label: 'Expected yearly output', format: 'number', precision: 0, suffix: 'kWh', info: 'What the installed panels should produce in a year at your sun hours and losses.' },
    { id: 'perDay', label: 'Output per day', format: 'number', precision: 1, suffix: 'kWh', info: 'Expected yearly output divided by 365.' },
  ],
  compute: (v) => {
    const kwh = num(v.kwh), sun = num(v.sun), loss = num(v.loss), off = num(v.offset), pw = num(v.panel);
    if (kwh === null || sun === null || loss === null || off === null || pw === null) return { panels: null };
    if (kwh < 0 || sun <= 0 || loss < 0 || loss >= 100 || off <= 0 || pw <= 0) return { panels: null, error: 'Sun hours, offset and panel size must be above zero, and losses below 100%.' };
    const perKw = 365 * sun * (1 - loss / 100); // kWh per kW of panels per year
    const target = kwh * 12 * (off / 100);
    const kw = target / perKw;
    const panels = Math.max(1, Math.ceil((kw * 1000) / pw - 1e-9));
    const actualKw = (panels * pw) / 1000;
    const annual = actualKw * perKw;
    return {
      panels, kw, actualKw, annual, perDay: annual / 365,
      tone: 'ok',
      badge: `${panels} panels, ${fmt(actualKw, 1)} kW`,
      note: 'A starting estimate. Roof shape, shading, orientation and local rules decide what an installer can fit.',
      chart: {
        type: 'bar',
        title: 'Yearly kWh: to cover vs expected output',
        categories: ['To cover', 'Expected output'],
        series: [{ name: 'kWh per year', values: [Math.round(target), Math.round(annual)] }],
        format: { format: 'number' },
      },
      steps: [
        `kWh per kW per year = 365 × ${sun} h × (1 − ${loss}%) = ${fmt(perKw, 1)}`,
        `Annual kWh to cover = ${fmt(kwh)} × 12 × ${off}% = ${fmt(target)}`,
        `System size = ${fmt(target)} ÷ ${fmt(perKw, 1)} = ${kw.toFixed(2)} kW`,
        `Panels = ${(kw * 1000).toFixed(0)} W ÷ ${pw} W = ${((kw * 1000) / pw).toFixed(2)}, rounded up to ${panels}`,
      ],
    };
  },
  content: {
    formula: ['kWh per kW per year = 365 × peak sun hours × (1 − losses)', 'System size (kW) = annual kWh to cover ÷ kWh per kW per year', 'Panels = system size × 1,000 ÷ panel watts, rounded up'],
    body: [
      'A solar array is sized by working backwards from how much electricity you want it to produce. Take your yearly use, divide by the energy each kilowatt of panels yields in a year at your location, and you have the system size in kW. Dividing by the wattage of one panel gives the panel count.',
      'Peak sun hours are the equivalent number of hours per day at full-sun strength (1,000 watts per square metre). They are not the same as daylight hours. Losses cover inverter efficiency, wiring, heat, dust and minor shading; NREL PVWatts uses 14% by default.',
      'Worked example with the defaults: 900 kWh a month is 10,800 kWh a year. Each kW of panels makes 365 × 4.5 × 0.86 = 1,412.55 kWh a year, so you need 10,800 ÷ 1,412.55 = 7.65 kW. With 400 W panels that is 19.1, so 20 panels, or 8.0 kW, expected to produce about 11,300 kWh a year.',
      'Real systems depend on roof tilt, direction and shade, so treat this as a first estimate before collecting installer quotes. To see how long a system takes to repay itself, use the solar payback calculator, and to see what your power costs, use the electricity cost calculator.',
    ],
    faq: [
      { q: 'How many solar panels do I need for 900 kWh a month?', a: 'With 4.5 peak sun hours, 14% losses and 400 W panels you need 20 panels. The system is 7.65 kW before rounding and 8.0 kW with 20 whole panels, producing about 11,300 kWh a year.' },
      { q: 'What are peak sun hours?', a: 'Peak sun hours are the daily hours of sunlight at full strength, 1,000 W per square metre, that add up to the same energy as your real day. A place with 5 peak sun hours receives 5 kWh per square metre per day.' },
      { q: 'What if I only want to cover part of my bill?', a: 'Lower the share to cover. At 80% of 600 kWh a month, with 5 sun hours, 20% losses and 350 W panels, you need 3.95 kW, which is 12 panels (4.2 kW), producing about 6,132 kWh a year.' },
      { q: 'Why 14% system losses?', a: 'It is the default used by NREL PVWatts. It bundles inverter efficiency, wiring, soiling, mismatch and temperature effects. Heavy shade or an old inverter can mean higher losses.' },
      { q: 'Does this include batteries or net metering rules?', a: 'No. It only sizes the panels for yearly energy. Battery storage and what your utility pays for exported power change the economics, not this sizing.' },
    ],
    sources: [
      { label: 'NREL PVWatts Calculator: system losses and derate assumptions', url: 'https://pvwatts.nrel.gov/' },
      { label: 'U.S. Department of Energy: Homeowner’s guide to going solar', url: 'https://www.energy.gov/eere/solar/homeowners-guide-going-solar' },
    ],
  },
  related: ['solar-payback', 'electricity-cost', 'energy-upgrade-payback', 'standby-power-cost'],
  examples: [
    // perKw = 365*4.5*0.86 = 1412.55; target 10800; kw = 7.64575; panels ceil(19.11)=20; actual 8 kW; annual 8*1412.55 = 11300.4; perDay 30.9600
    { values: { kwh: 900, sun: 4.5, loss: 14, offset: 100, panel: 400 }, expect: { kw: 7.645747, panels: 20, actualKw: 8, annual: 11300.4, perDay: 30.96 }, tolerance: 1e-4 },
    // perKw = 365*5*0.8 = 1460; target 600*12*0.8 = 5760; kw = 3.94521; panels ceil(11.27)=12; actual 4.2; annual 6132
    { values: { kwh: 600, sun: 5, loss: 20, offset: 80, panel: 350 }, expect: { kw: 3.945205, panels: 12, actualKw: 4.2, annual: 6132 }, tolerance: 1e-4 },
  ],
});
