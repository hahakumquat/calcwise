import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

const fmt = (n: number, d = 0) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

const FRIDGE_HOURS = 4; // USDA FSIS: a closed fridge keeps food safe about 4 hours
const FREEZER_HOURS: Record<string, number> = { full: 48, half: 24 }; // USDA FSIS, door closed

export default defineCalculator({
  slug: 'freezer-power-outage-food',
  title: 'Power Outage Food Safety Calculator',
  category: 'everyday',
  description: 'How long is food safe in a fridge and freezer during a power outage? Enter outage hours and freezer fullness to see time left and food value at risk.',
  keywords: ['how long food lasts in freezer without power', 'power outage fridge food safety', 'freezer power outage how long', 'when to throw out food after power outage', 'refrigerator 4 hours power outage'],
  updated: '2026-12-01',
  inputs: [
    { id: 'hours', label: 'Hours without power', type: 'number', suffix: 'h', default: 6, min: 0, step: 1, info: 'How long the power has been out, or how long you expect it to be.' },
    {
      id: 'fullness', label: 'How full is the freezer?', type: 'select', default: 'full', segmented: true,
      options: [{ value: 'full', label: 'Full' }, { value: 'half', label: 'Half full' }],
      info: 'A full freezer holds its cold longer. Both assume the door stays closed.',
    },
    { id: 'fridgeValue', label: 'Value of fridge food', type: 'number', prefix: '$', default: 200, min: 0, step: 10, info: 'Rough replacement cost of milk, meat, leftovers and other perishables.' },
    { id: 'freezerValue', label: 'Value of freezer food', type: 'number', prefix: '$', default: 300, min: 0, step: 10, info: 'Rough replacement cost of everything in the freezer.' },
  ],
  outputs: [
    { id: 'freezerLeft', label: 'Freezer time left', format: 'number', precision: 0, suffix: 'h', primary: true, info: 'Freezer guideline (48 h full, 24 h half full) minus hours without power, never below 0.' },
    { id: 'fridgeLeft', label: 'Fridge time left', format: 'number', precision: 0, suffix: 'h', info: '4 hours minus hours without power, never below 0.' },
    { id: 'atRisk', label: 'Food value past the guideline', format: 'currency', info: 'Fridge value if past 4 hours, plus freezer value if past the freezer guideline.' },
  ],
  compute: (v) => {
    const h = num(v.hours), fv = num(v.fridgeValue), zv = num(v.freezerValue);
    const limit = FREEZER_HOURS[String(v.fullness)];
    if ([h, fv, zv].some((x) => x === null) || limit === undefined) return { freezerLeft: null };
    if (h! < 0 || fv! < 0 || zv! < 0) return { freezerLeft: null, error: 'Enter hours and values of 0 or more.' };
    const freezerLeft = Math.max(0, limit - h!);
    const fridgeLeft = Math.max(0, FRIDGE_HOURS - h!);
    const fridgeOut = h! > FRIDGE_HOURS, freezerOut = h! > limit;
    const atRisk = (fridgeOut ? fv! : 0) + (freezerOut ? zv! : 0);
    return {
      freezerLeft, fridgeLeft, atRisk,
      tone: freezerOut ? 'bad' : fridgeOut ? 'warn' : 'good',
      badge: freezerOut ? 'Past the guideline for both' : fridgeOut ? 'Fridge food is past 4 hours' : 'Within the guideline',
      note: `After ${fmt(h!, 1)} hours: fridge ${fridgeOut ? 'is past the 4 hour guideline, so perishables should be thrown out' : `has ${fmt(fridgeLeft, 1)} h left`}; freezer ${freezerOut ? 'is past its guideline' : `has ${fmt(freezerLeft, 1)} h left`}. Keep doors shut. If in doubt, throw it out. Frozen food that still has ice crystals or is at 40°F or below can be refrozen.`,
      chart: {
        type: 'bar' as const,
        title: 'Hours of safe time (guideline) against hours out',
        categories: ['Fridge', 'Freezer'],
        series: [
          { name: 'Guideline hours', values: [FRIDGE_HOURS, limit] },
          { name: 'Hours without power', values: [h!, h!] },
        ],
        format: { format: 'number', precision: 0 },
      },
      steps: [
        `Fridge: ${FRIDGE_HOURS} − ${fmt(h!, 1)} = ${fmt(FRIDGE_HOURS - h!, 1)}, shown as ${fmt(fridgeLeft, 1)} h`,
        `Freezer (${v.fullness === 'full' ? 'full' : 'half full'}): ${limit} − ${fmt(h!, 1)} = ${fmt(limit - h!, 1)}, shown as ${fmt(freezerLeft, 1)} h`,
        `Value past the guideline: ${fridgeOut ? money(fv!) : '$0.00'} fridge + ${freezerOut ? money(zv!) : '$0.00'} freezer = ${money(atRisk)}`,
      ],
    };
  },
  content: {
    formula: [
      'Fridge time left = 4 − hours without power (not below 0)',
      'Freezer time left = 48 (full) or 24 (half full) − hours without power (not below 0)',
      'Value past the guideline = fridge value if over 4 hours + freezer value if over the freezer limit',
    ],
    body: [
      'The US Department of Agriculture says a closed refrigerator keeps food safe for about 4 hours without power. A full freezer holds its temperature for about 48 hours, and a half-full one for about 24, if the door stays shut.',
      'These are guidelines for the time food stays cold enough, not guarantees. A warm kitchen, a door opened often or an old appliance shortens them. Perishables such as meat, dairy and cooked leftovers should be thrown out if the fridge has been above 40°F for more than 2 hours.',
      'Putting a thermometer in the fridge and freezer is the most reliable check once power returns. This calculator only counts hours; it does not replace a temperature reading.',
    ],
    faq: [
      { q: 'How long does food last in a fridge without power?', a: 'About 4 hours if the door stays closed. At 6 hours the calculator shows 0 hours left and counts the fridge food value as at risk.' },
      { q: 'How long does a freezer keep food?', a: 'About 48 hours if full and 24 hours if half full, door closed. After 6 hours a full freezer has 48 − 6 = 42 hours left.' },
      { q: 'What is food value at risk?', a: 'With 6 hours out, a $200 fridge is past 4 hours, so $200 counts. A full freezer is still within 48 hours, so its $300 does not, giving $200.' },
      { q: 'Can I refreeze thawed food?', a: 'USDA says food that still contains ice crystals or is at 40°F or below can be safely refrozen, though quality may drop.' },
    ],
    sources: [
      { label: 'USDA FSIS: Keep food safe during an emergency', url: 'https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/keep-food-safe-during-emergency' },
    ],
  },
  related: ['generator-size', 'leftovers-eat-by-date', 'refrigerator-running-cost'],
  examples: [
    // 6 h, full: freezer 48-6 = 42; fridge max(0, 4-6) = 0; fridge past 4 h -> 200; freezer within 48 -> 0
    { values: { hours: 6, fullness: 'full', fridgeValue: 200, freezerValue: 300 }, expect: { freezerLeft: 42, fridgeLeft: 0, atRisk: 200 }, tolerance: 1e-9 },
    // 30 h, half: freezer max(0, 24-30) = 0; fridge 0; both past -> 100 + 250 = 350
    { values: { hours: 30, fullness: 'half', fridgeValue: 100, freezerValue: 250 }, expect: { freezerLeft: 0, fridgeLeft: 0, atRisk: 350 }, tolerance: 1e-9 },
    // 2 h, half: freezer 22; fridge 2; nothing at risk
    { values: { hours: 2, fullness: 'half', fridgeValue: 100, freezerValue: 250 }, expect: { freezerLeft: 22, fridgeLeft: 2, atRisk: 0 }, tolerance: 1e-9 },
  ],
});
