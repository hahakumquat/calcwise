import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

const usd = (n: number) => money(n, 2);
const pctText = (f: number) => `${(Math.round(f * 1e6) / 1e4).toString()}%`;

export default defineCalculator({
  slug: 'martingale-doubling-bet',
  title: 'Doubling Bet (Martingale) Ruin Calc',
  seoTitle: 'Doubling Bet (Martingale) Ruin Calc',
  category: 'finance',
  description: 'See how many straight losses your bankroll survives if you double your bet after every loss, what you would lose, and how often that wipe-out streak hits.',
  keywords: ['martingale calculator', 'doubling bet calculator', 'martingale strategy', 'double after loss betting', 'martingale risk of ruin', 'betting progression calculator'],
  updated: '2026-12-10',
  popular: false,
  inputs: [
    { id: 'bankroll', label: 'Bankroll', type: 'number', prefix: '$', default: 1000, min: 0, step: 50, info: 'The total money you are willing to put on the doubling ladder.' },
    { id: 'base', label: 'Base bet', type: 'number', prefix: '$', default: 10, min: 0, step: 1, info: 'Your first bet in each round. After each loss the next bet is doubled.' },
    { id: 'winProb', label: 'Chance of winning each bet', type: 'number', default: 50, min: 0, max: 100, step: 0.01, suffix: '%', info: 'A fair coin flip is 50%. A roulette even-money bet is 48.65% on a single-zero wheel and 47.37% on a double-zero wheel.' },
  ],
  outputs: [
    { id: 'streak', label: 'Straight losses you can survive', format: 'integer', primary: true, info: 'The most losses in a row you can cover before the next doubled bet is more than your bankroll.' },
    { id: 'totalLoss', label: 'Total lost after that streak', format: 'currency', info: 'Base bet x (2^k - 1): the sum of every bet on the ladder.' },
    { id: 'nextBet', label: 'Next bet you could not afford', format: 'currency', info: 'Base bet x 2^k, the bet that would bust the plan.' },
    { id: 'ruinChance', label: 'Chance a round ends in that wipe-out', format: 'percent', precision: 3, info: 'The chance of losing k bets in a row, (1 - win chance)^k, at the start of any round.' },
    { id: 'roundsPerRuin', label: 'Rounds per wipe-out, on average', format: 'number', precision: 1, info: '1 divided by the wipe-out chance.' },
    { id: 'winProfit', label: 'Profit from any winning round', format: 'currency', info: 'A win after any number of losses nets exactly your base bet.' },
  ],
  compute: (v) => {
    const bankroll = num(v.bankroll);
    const base = num(v.base);
    const p = num(v.winProb);
    if (bankroll === null || base === null || p === null) return { streak: null };
    if (base <= 0) return { streak: null, error: 'The base bet must be more than zero.' };
    if (p <= 0 || p >= 100) return { streak: null, error: 'The win chance must be between 0% and 100%.' };
    if (bankroll < base) return { streak: null, error: 'The bankroll must be at least the base bet.' };

    let k = 0;
    while (base * (2 ** (k + 1) - 1) <= bankroll) k++;
    const totalLoss = base * (2 ** k - 1);
    const nextBet = base * 2 ** k;
    const q = 1 - p / 100;
    const ruin = q ** k;
    const rounds = 1 / ruin;

    const shown = Math.min(k + 1, 12);
    const categories = Array.from({ length: shown }, (_, i) => `Bet ${i + 1}`);
    const bets = Array.from({ length: shown }, (_, i) => base * 2 ** i);

    let tone: 'good' | 'ok' | 'bad';
    let badge: string;
    if (ruin < 0.001) { tone = 'good'; badge = 'Wipe-out is rare'; }
    else if (ruin < 0.02) { tone = 'ok'; badge = 'Wipe-out is likely eventually'; }
    else { tone = 'bad'; badge = 'Wipe-out comes fast'; }

    return {
      streak: k,
      totalLoss,
      nextBet,
      ruinChance: ruin,
      roundsPerRuin: rounds,
      winProfit: base,
      tone,
      badge,
      note: `${usd(bankroll)} covers ${k} straight losses on a ${usd(base)} base bet. After ${k} losses you are down ${usd(totalLoss)} and the next bet of ${usd(nextBet)} is out of reach. That streak hits about once every ${Math.round(rounds * 10) / 10} rounds, while every win only pays ${usd(base)}.`,
      steps: [
        `Losses survived: largest k with ${usd(base)} x (2^k - 1) <= ${usd(bankroll)}, so k = ${k}`,
        `Total lost: ${usd(base)} x (2^${k} - 1) = ${usd(totalLoss)}`,
        `Next bet: ${usd(base)} x 2^${k} = ${usd(nextBet)}`,
        `Wipe-out chance per round: ${pctText(q)}^${k} = ${pctText(ruin)}`,
      ],
      chart: [{
        type: 'bar',
        title: k + 1 > shown ? `First ${shown} bets in the doubling ladder` : 'Bet size after each straight loss',
        categories,
        series: [{ name: 'Bet size', values: bets }],
        format: { format: 'currency' },
        highlight: shown - 1,
      }],
    };
  },
  content: {
    formula: [
      'Bet i = base x 2^i (i = 0, 1, 2, ...)',
      'k = largest count where base x (2^k - 1) <= bankroll',
      'Total lost after k losses = base x (2^k - 1)',
      'Wipe-out chance per round = (1 - p)^k; expected rounds = 1 / (1 - p)^k',
    ],
    body: [
      'The Martingale idea is simple: bet, and if you lose, double the bet. When you finally win, you recover every earlier loss and keep one base bet of profit. It feels safe because a long losing streak seems unlikely.',
      'The catch is that the bets grow fast. Ten losses on a $10 base bet means the eleventh bet is $10,240, and you have already lost $10,230. Your bankroll runs out long before the win that was supposed to fix everything.',
      'Worked example: $1,000 bankroll, $10 base bet, 50% win chance. The ladder is 10, 20, 40, 80, 160, 320, so six losses cost $630. The seventh bet would be $640 but you only have $370 left, so you can survive 6 straight losses. The chance of losing 6 in a row is 0.5^6 = 1.5625%, about once every 64 rounds. Each winning round pays only $10.',
      'Casino games have a house edge, so the real win chance is below 50%. A single-zero roulette wheel gives 48.65% on even-money bets, and a double-zero wheel gives 47.37%. Table limits also cap the bet size, which can stop the ladder before your bankroll does.',
    ],
    sections: [
      {
        heading: 'Why the strategy does not beat the odds',
        paragraphs: [
          'Each bet is independent, so earlier losses do not make a win more likely. Doubling does not change the expected value of any single bet. It trades many small wins for a rare, very large loss.',
          'This calculator treats each round as ending on the first win or when the next bet is unaffordable. It ignores table limits, ties and fees. It is a risk illustration, not betting advice.',
        ],
      },
    ],
    faq: [
      { q: 'Does doubling after a loss guarantee a win?', a: 'Only with unlimited money and no table limit. With a $1,000 bankroll and a $10 base bet, you can survive 6 straight losses. A 7th loss in a row, which needs a $640 bet, ends the plan with $630 lost.' },
      { q: 'Why does my profit never grow faster?', a: 'Every winning round nets exactly your base bet, no matter how many losses came first. With a $10 base bet each win is +$10, but a wipe-out costs $630.' },
      { q: 'What is the chance of a wipe-out?', a: 'It is (1 - win chance)^k. At 50% with k = 6, that is 1.5625% per round, or about once every 64 rounds. At 48.65% (single-zero roulette) with $500 and a $5 base bet, k is still 6 and the chance is about 1.83%, once every 54.5 rounds.' },
      { q: 'What is the gambler\'s fallacy?', a: 'Believing a win is "due" after a losing streak. Past losses do not change the next flip or spin, so the odds of the next bet stay the same.' },
      { q: 'What do table limits do?', a: 'Casinos cap the maximum bet, so the ladder can stop before your bankroll does. That makes the wipe-out come sooner than this calculator shows.' },
      { q: 'How does a bigger bankroll help?', a: 'Each extra doubling of your bankroll buys just one more losing streak you can survive. $2,000 on a $25 base bet at 47.37% still survives only 6 losses (a $1,575 loss), with a 2.1252% wipe-out chance per round.' },
    ],
    sources: [
      { label: 'Wikipedia: Martingale (betting system)', url: 'https://en.wikipedia.org/wiki/Martingale_(betting_system)' },
      { label: 'Wikipedia: Roulette odds and house edge', url: 'https://en.wikipedia.org/wiki/Roulette' },
    ],
  },
  related: ['kelly-criterion', 'parlay-payout', 'pot-odds', 'expected-value'],
  examples: [
    // 10 x (2^6 - 1) = 630 <= 1000 < 10 x 127; 0.5^6 = 0.015625; 1/0.015625 = 64
    { values: { bankroll: 1000, base: 10, winProb: 50 }, expect: { streak: 6, totalLoss: 630, nextBet: 640, ruinChance: 0.015625, roundsPerRuin: 64, winProfit: 10 } },
    // 5 x 63 = 315 <= 500 < 635; 0.5135^6 = 0.018333
    { values: { bankroll: 500, base: 5, winProb: 48.65 }, expect: { streak: 6, totalLoss: 315, nextBet: 320, ruinChance: 0.018333 } },
    // 25 x 63 = 1575 <= 2000 < 3175; 0.5263^6 = 0.021252
    { values: { bankroll: 2000, base: 25, winProb: 47.37 }, expect: { streak: 6, totalLoss: 1575, nextBet: 1600, ruinChance: 0.021252 } },
  ],
});
