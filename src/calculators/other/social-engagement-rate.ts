import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const f0 = (n: number) => Math.round(n).toLocaleString('en-US');
const pct = (n: number) => (n * 100).toLocaleString('en-US', { maximumFractionDigits: 2 }) + '%';

export default defineCalculator({
  slug: 'social-engagement-rate',
  title: 'Social Media Engagement Rate Calculator',
  category: 'other',
  description: 'Work out your social media engagement rate from followers, likes, comments, shares and saves, and see which interaction drives it.',
  keywords: ['engagement rate calculator', 'instagram engagement rate', 'social media engagement rate', 'tiktok engagement rate', 'engagement rate by followers'],
  updated: '2026-12-02',
  inputs: [
    { id: 'followers', label: 'Followers', type: 'number', default: 12500, min: 1, max: 10000000000, step: 100, info: 'Your follower count when the post or period was measured.' },
    { id: 'likes', label: 'Likes', type: 'number', default: 480, min: 0, step: 1, info: 'Total likes on the post, or across the posts you are measuring.' },
    { id: 'comments', label: 'Comments', type: 'number', default: 36, min: 0, step: 1, info: 'Total comments.' },
    { id: 'shares', label: 'Shares', type: 'number', default: 22, min: 0, step: 1, info: 'Total shares or reposts.' },
    { id: 'saves', label: 'Saves', type: 'number', default: 90, min: 0, step: 1, info: 'Total saves or bookmarks.' },
  ],
  outputs: [
    { id: 'rate', label: 'Engagement rate', format: 'percent', precision: 2, primary: true, info: 'Total interactions divided by followers.' },
    { id: 'interactions', label: 'Total interactions', format: 'integer', info: 'Likes + comments + shares + saves.' },
  ],
  compute: (v) => {
    const fol = num(v.followers), l = num(v.likes), c = num(v.comments), s = num(v.shares), sv = num(v.saves);
    if ([fol, l, c, s, sv].some((x) => x === null)) return { rate: null, note: 'Fill in every field.' };
    const [f, likes, com, sh, sa] = [fol, l, c, s, sv] as number[];
    if (f <= 0) return { rate: null, error: 'Followers must be above 0.' };
    if (likes < 0 || com < 0 || sh < 0 || sa < 0) return { rate: null, error: 'Interaction counts cannot be negative.' };
    const interactions = likes + com + sh + sa;
    const rate = interactions / f;
    return {
      rate, interactions,
      tone: 'ok',
      badge: 'Compare to your own history',
      note: `${f0(interactions)} interactions across ${f0(f)} followers is a ${pct(rate)} engagement rate. There is no universal good number, so compare it with your own past posts.`,
      chart: {
        type: 'bar', title: 'Interactions by type', categories: ['Likes', 'Comments', 'Shares', 'Saves'],
        series: [{ name: 'Interactions', values: [likes, com, sh, sa] }], format: { format: 'integer' },
      },
      steps: [
        `Interactions = ${f0(likes)} + ${f0(com)} + ${f0(sh)} + ${f0(sa)} = ${f0(interactions)}`,
        `Rate = ${f0(interactions)} ÷ ${f0(f)} × 100 = ${pct(rate)}`,
      ],
    };
  },
  content: {
    formula: ['Interactions = likes + comments + shares + saves', 'Engagement rate = interactions ÷ followers × 100'],
    body: [
      'Engagement rate shows how much of your audience actually reacts to your content. Enter your follower count and the interactions on a post, or totals across a set of posts, to get the percentage.',
      'With 12,500 followers and 480 likes, 36 comments, 22 shares and 90 saves, that is 628 interactions. 628 ÷ 12,500 is 5.024%, shown as 5.02%.',
      'This version divides by followers, which is the most common method. Some people divide by reach or views instead, which gives a different number, so keep the same method each time. We make no claims about what counts as a good rate; track your own over time. Nothing you enter leaves your browser.',
    ],
    faq: [
      { q: 'How do you calculate engagement rate?', a: 'Add likes, comments, shares and saves, divide by followers and multiply by 100. For the defaults, 628 ÷ 12,500 × 100 = 5.02%.' },
      { q: 'What is a good engagement rate?', a: 'There is no single answer because it varies by platform, niche and audience size. Compare against your own past posts instead.' },
      { q: 'Should I divide by followers or reach?', a: 'This calculator uses followers. Dividing by reach or views is also common and gives a different figure, so pick one method and stay consistent.' },
    ],
    sources: [],
  },
  related: ['watch-hours-goal-pace', 'clicks-per-second'],
  examples: [
    // 480+36+22+90 = 628; 628/12500 = 0.05024
    { values: { followers: 12500, likes: 480, comments: 36, shares: 22, saves: 90 }, expect: { interactions: 628, rate: 0.05024 }, tolerance: 1e-9 },
    // 50+5+3+2 = 60; 60/1000 = 0.06
    { values: { followers: 1000, likes: 50, comments: 5, shares: 3, saves: 2 }, expect: { interactions: 60, rate: 0.06 }, tolerance: 1e-9 },
  ],
});
