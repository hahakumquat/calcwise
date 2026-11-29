import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const r1 = (x: number) => Math.round(x * 10) / 10;
const r2 = (x: number) => Math.round(x * 100) / 100;
const CUPS_PER_QUART = 4; // 1 US quart = 4 US cups (exact)
const COMMON_POTS = [4, 6, 8, 10, 12, 16, 20];

export default defineCalculator({
  slug: 'stock-pot-servings',
  title: 'Stock Pot Servings: Soup, Chili & Stew',
  category: 'food',
  description: 'How many servings fit in your stock pot: enter quarts, fill level and bowl size, or find the pot size a crowd needs and the freezer containers for leftovers.',
  keywords: ['stock pot servings', 'how many servings in an 8 quart pot', 'soup for a crowd calculator', 'chili for 20 people pot size', 'quarts to cups servings', 'what size pot for soup'],
  updated: '2026-11-29',
  inputs: [
    { id: 'quarts', label: 'Pot size', type: 'number', default: 8, min: 0.5, step: 0.5, suffix: 'qt', info: 'Capacity of the pot in US quarts, usually printed on the base or the box.' },
    { id: 'fill', label: 'Fill level (editable)', type: 'number', default: 80, min: 10, max: 100, step: 5, suffix: '%', info: 'How full you fill the pot. 80% is a rule of thumb that leaves room to stir and stops it boiling over.' },
    { id: 'serving', label: 'Serving size', type: 'number', default: 1.5, min: 0.25, step: 0.25, suffix: 'cups', info: 'Cups in one bowl. 1.5 cups is a typical main-course bowl, 1 cup a starter.' },
    { id: 'guests', label: 'Guests (optional)', type: 'number', min: 1, step: 1, optional: true, info: 'Fill in to see the pot size needed for this many people, and what is left over after they are served.' },
    { id: 'container', label: 'Freezer container size', type: 'number', default: 2, min: 0.25, step: 0.25, suffix: 'cups', info: 'Cups each freezer container holds, for leftovers.' },
  ],
  outputs: [
    { id: 'servings', label: 'Servings from this pot', format: 'integer', primary: true, info: 'Usable cups divided by serving size, rounded down.' },
    { id: 'usableCups', label: 'Usable cups', format: 'number', precision: 1, suffix: 'cups', info: 'Quarts × 4 × fill level.' },
    { id: 'potNeeded', label: 'Pot needed for your guests', format: 'number', precision: 2, suffix: 'qt', info: 'Guests × serving cups ÷ 4 ÷ fill level. Shown only when you enter guests.' },
    { id: 'freezer', label: 'Freezer containers', format: 'integer', info: 'Leftover cups divided by container size, rounded up. Leftovers are the whole batch if you leave guests blank, or what remains after your guests are served.' },
  ],
  compute: (v) => {
    const quarts = num(v.quarts);
    const fill = num(v.fill);
    const serving = num(v.serving);
    const guests = num(v.guests);
    const container = num(v.container);
    if (quarts === null || fill === null || serving === null || container === null) return { servings: null };
    if (quarts <= 0) return { servings: null, error: 'Enter a pot size above 0 quarts.' };
    if (fill < 10 || fill > 100) return { servings: null, error: 'Fill level must be between 10% and 100%.' };
    if (serving <= 0) return { servings: null, error: 'Enter a serving size above 0 cups.' };
    if (container <= 0) return { servings: null, error: 'Enter a freezer container size above 0 cups.' };
    if (guests !== null && guests < 0) return { servings: null, error: 'Guests cannot be negative.' };

    const f = fill / 100;
    const usable = quarts * CUPS_PER_QUART * f;
    const servings = Math.floor(usable / serving + 1e-9);
    const hasGuests = guests !== null && guests > 0;
    const eaten = hasGuests ? guests! * serving : 0;
    const leftover = Math.max(0, usable - eaten);
    const freezer = Math.ceil(leftover / container - 1e-9);
    const out: Record<string, unknown> = {};
    const steps = [
      `Usable cups = ${quarts} qt × 4 × ${f} = ${r1(usable)} cups`,
      `Servings = ${r1(usable)} ÷ ${serving} = ${r2(usable / serving)}, so ${servings} bowls`,
    ];
    let note = 'Fill level is a rule of thumb. Fill less if the soup will boil hard or has pasta that swells.';
    if (hasGuests) {
      const needCups = guests! * serving;
      const potNeeded = needCups / CUPS_PER_QUART / f;
      out.potNeeded = potNeeded;
      const pick = COMMON_POTS.find((p) => p >= potNeeded - 1e-9);
      steps.push(`Pot needed = ${guests} × ${serving} cups = ${r1(needCups)} cups = ${r2(needCups / CUPS_PER_QUART)} qt ÷ ${f} = ${r2(potNeeded)} qt`);
      note = potNeeded <= quarts + 1e-9
        ? `Your ${quarts} qt pot is big enough for ${guests} guests at ${serving} cups each.`
        : `For ${guests} guests you need about ${r2(potNeeded)} qt${pick ? `, so a ${pick} qt pot` : ', a very large pot or two pots'}. Your ${quarts} qt pot serves ${servings}.`;
    }
    steps.push(`Freezer containers = ${r1(leftover)} cups ÷ ${container} = ${r2(leftover / container)}, rounded up to ${freezer}`);
    return {
      ...out,
      servings,
      usableCups: usable,
      freezer,
      tone: hasGuests && guests! > servings ? 'warn' : 'good',
      badge: hasGuests && guests! > servings ? `Short by ${guests! - servings}` : `${servings} servings`,
      chart: {
        type: 'donut',
        title: 'Pot capacity (quarts)',
        slices: [
          { label: 'Soup', value: quarts * f },
          { label: 'Headroom', value: quarts * (1 - f) },
        ],
        format: { format: 'number', suffix: 'qt' },
        centerLabel: 'Servings',
        centerValue: String(servings),
      },
      steps,
      note,
    };
  },
  content: {
    formula: [
      'Usable cups = quarts × 4 × fill level',
      'Servings = floor(usable cups ÷ serving cups)',
      'Pot needed = guests × serving cups ÷ 4 ÷ fill level',
      'Freezer containers = ceil(leftover cups ÷ container cups)',
    ],
    body: [
      'A pot labelled 8 quarts does not give you 8 quarts of soup. You need room to stir and to stop it boiling over, so most cooks fill to about 80%. This calculator turns the label into usable cups and servings.',
      'Enter your pot size, fill level and bowl size to see how many servings you get. Add a guest count to work out the pot you need, and the freezer containers for what is left over. One US quart is exactly 4 US cups.',
      'The 80% fill level and 1.5 cup bowl are rules of thumb, not standards. Use a lower fill for foods that foam or swell, and a smaller bowl for starters or buffets.',
    ],
    faq: [
      { q: 'How many servings are in an 8 quart pot?', a: 'Filled to 80%, an 8 qt pot holds 25.6 cups. In 1.5 cup bowls that is 17 servings (17.07 rounded down).' },
      { q: 'What size pot do I need for 20 people?', a: '20 guests at 1.5 cups is 30 cups, or 7.5 qt. Divided by the 80% fill level that is 9.38 qt, so choose a 10 or 12 qt pot.' },
      { q: 'How many freezer containers for leftovers?', a: '25.6 cups into 2-cup containers is 12.8, rounded up to 13. Enter guests to count only what is left after they eat.' },
      { q: 'Why fill the pot only 80%?', a: 'It is a rule of thumb. The headroom lets you stir, and stops soups, chili and stews bubbling over the rim as they heat.' },
    ],
  },
  related: ['recipe-scaler', 'meal-prep-containers', 'party-food-quantity'],
  examples: [
    // 8 x 4 x 0.80 = 25.6 cups; 25.6 / 1.5 = 17.07 -> 17; 25.6 / 2 = 12.8 -> 13.
    { values: { quarts: 8, fill: 80, serving: 1.5, container: 2 }, expect: { servings: 17, usableCups: 25.6, freezer: 13 } },
    // 20 x 1.5 = 30 cups = 7.5 qt; 7.5 / 0.80 = 9.375 qt. Leftover = max(0, 25.6 - 30) = 0 -> 0 containers.
    { values: { quarts: 8, fill: 80, serving: 1.5, guests: 20, container: 2 }, expect: { potNeeded: 9.375, servings: 17, freezer: 0 } },
    // 12 qt x 4 x 0.80 = 38.4 cups; guests 20 eat 30 cups; leftover 8.4; 8.4 / 2 = 4.2 -> 5.
    { values: { quarts: 12, fill: 80, serving: 1.5, guests: 20, container: 2 }, expect: { usableCups: 38.4, servings: 25, freezer: 5 } },
  ],
});
