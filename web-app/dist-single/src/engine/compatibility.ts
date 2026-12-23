/**
 * Behind the Blur personality matching — a SEPARATE system from Discover.
 * Illustrative front-end simulation: a transparent weighted score, not a
 * validated or production recommendation algorithm.
 */
import { BLUR_MEMBERS } from '../data/blur';
import { WEEKLY_QUIZ, QUIZ_TYPES } from '../data/games';
import type { BlurMember, BlurProfile, IdealType } from '../types';

export interface Factor {
  key: string;
  label: string;
  value: number; // 0..1
  weight: number;
  note: string;
}

export interface Compatibility {
  score: number;
  factors: Factor[];
  highlights: string[];
  summary: string;
}

export const profileReady = (p: BlurProfile) => p.traits.length >= 2 && p.communication.length >= 1 && p.values.length >= 1;

const inter = (a: string[], b: string[]) => a.filter((x) => b.includes(x));
const ratio = (a: string[], b: string[], cap = 3) => (a.length === 0 || b.length === 0 ? 0.35 : Math.min(1, inter(a, b).length / Math.max(1, Math.min(cap, a.length, b.length))));
const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

/** Intention names phrased so they read naturally inside a sentence. */
const INTENT_PHRASE: Record<string, { open: string; both: string }> = {
  'Serious relationship': { open: 'a serious relationship', both: 'you’re both looking for a serious relationship' },
  'Casual dating': { open: 'casual dating', both: 'you’re both looking for casual dating' },
  Friendship: { open: 'friendship', both: 'you’re both looking for friendship' },
  'Queer connections': { open: 'queer connections', both: 'you’re both looking for queer connections' },
  Exploring: { open: 'exploring', both: 'you’re both happy to explore' },
  Unsure: { open: 'figuring it out', both: 'you’re both still figuring it out' },
};
const phrase = (intent: string) => INTENT_PHRASE[intent] ?? { open: lower(intent), both: `you’re both looking for ${lower(intent)}` };

export function computeCompatibility(me: BlurProfile, ideal: IdealType, them: BlurMember): Compatibility {
  const factors: Factor[] = [];
  const myIntent = me.intentions.length ? me.intentions : ideal.intentions;
  const sharedIntent = inter(myIntent, them.intentions);
  const intent = sharedIntent.length ? 1 : myIntent.some((i) => ['Exploring', 'Unsure'].includes(i)) || them.intentions.includes('Exploring') ? 0.55 : 0.25;
  factors.push({ key: 'intentions', label: 'Relationship intentions', value: intent, weight: 20, note: sharedIntent.length ? `You’re both open to ${phrase(sharedIntent[0]).open}.` : 'Your intentions differ a little — worth a chat.' });

  const sharedValues = inter(me.values, them.values);
  factors.push({ key: 'values', label: 'Core values', value: ratio(me.values, them.values, 4), weight: 18, note: sharedValues.length ? `You both care about ${sharedValues.slice(0, 2).map(lower).join(' and ')}.` : 'Different priorities, which can be interesting.' });

  const commPool = [...new Set([...me.communication, ...ideal.communication])];
  const sharedComm = inter(commPool, them.communication);
  factors.push({ key: 'communication', label: 'Communication', value: ratio(commPool, them.communication, 2), weight: 15, note: sharedComm.length ? 'Your communication styles are similar.' : 'You communicate differently — be explicit early.' });

  const similar = inter(me.traits, them.traits);
  const wanted = inter(ideal.personality, them.traits);
  const humour = inter([...me.humour, ...ideal.humour], them.humour);
  const personality = Math.min(1, similar.length / 2) * 0.35 + Math.min(1, wanted.length / 2) * 0.35 + (humour.length ? 0.3 : 0.08);
  factors.push({ key: 'personality', label: 'Personality mix', value: personality, weight: 14, note: similar.length ? `Shared ${similar.map(lower).slice(0, 2).join(' & ')} side, with enough difference to stay curious.` : 'You’d complement each other rather than mirror.' });

  const battery = 1 - Math.abs(me.socialBattery - them.socialBattery) / 100;
  const lifeShared = inter([...me.lifestyle, ...ideal.lifestyle], them.lifestyle);
  const weekend = inter(me.weekendTags, them.weekendTags);
  const lifestyle = battery * 0.55 + Math.min(1, lifeShared.length / 2) * 0.2 + Math.min(1, weekend.length / 2) * 0.25;
  factors.push({ key: 'lifestyle', label: 'Lifestyle', value: lifestyle, weight: 11, note: battery > 0.85 ? 'Your social batteries are well matched.' : 'One of you is more social than the other.' });

  const sharedInterests = inter(me.interests, them.interests);
  factors.push({ key: 'interests', label: 'Shared interests', value: Math.min(1, sharedInterests.length / 4), weight: 10, note: sharedInterests.length ? `${sharedInterests.length} in common: ${sharedInterests.slice(0, 3).map(lower).join(', ')}.` : 'No overlap yet — new things to show each other.' });

  const idealHits = inter(ideal.values, them.values).length + inter(ideal.interests, them.interests).length + (inter(ideal.energy, [energyOf(them.socialBattery)]).length ? 1 : 0);
  const idealTotal = Math.max(1, ideal.values.length + ideal.interests.length + (ideal.energy.length ? 1 : 0));
  factors.push({ key: 'ideal', label: 'Your ideal type', value: ideal.values.length || ideal.interests.length ? Math.min(1, (idealHits / idealTotal) * 1.25) : 0.6, weight: 8, note: 'Based on your ideal-type answers.' });

  // Presentation only counts if the viewer chose a preference AND the other person shares theirs
  if (ideal.presentation.length && !ideal.presentation.includes('Open to anyone') && them.presentation) {
    factors.push({ key: 'presentation', label: 'Presentation (optional)', value: ideal.presentation.includes(them.presentation) ? 1 : 0.45, weight: 4, note: 'Only used because you chose a preference.' });
  }

  const totalWeight = factors.reduce((s, f) => s + f.weight, 0);
  const raw = factors.reduce((s, f) => s + f.value * f.weight, 0) / totalWeight;
  const score = Math.max(48, Math.min(98, Math.round(46 + raw * 47.5)));

  const highlights: string[] = [];
  if (sharedComm.length) highlights.push('your communication styles are similar');
  if (sharedInterests.length) highlights.push(`you share a love of ${lower(sharedInterests[0])}`);
  const love = inter(me.loveLanguage, them.loveLanguage);
  if (love.length) highlights.push(`you both value ${lower(love[0])}`);
  if (sharedValues.length) highlights.push(`you both care about ${lower(sharedValues[0])}`);
  if (sharedIntent.length) highlights.push(phrase(sharedIntent[0]).both);
  const top = highlights.slice(0, 3);
  const joined = top.length > 1 ? `${top.slice(0, -1).join(', ')}, and ${top[top.length - 1]}` : top[0] ?? 'you’d bring each other something new';
  const summary = joined.charAt(0).toUpperCase() + joined.slice(1) + '.';

  return { score, factors, highlights: top, summary };
}

export function energyOf(battery: number): string {
  if (battery < 40) return 'Mostly quiet';
  if (battery > 68) return 'Out and about';
  return 'A balanced mix';
}

export function batteryLabel(battery: number): string {
  if (battery < 30) return 'Recharges alone';
  if (battery < 50) return 'Small groups, please';
  if (battery < 70) return 'Happily either way';
  return 'Up for anything';
}

/** A curated, daily-rotating set of Behind the Blur profiles. */
export function dailyPicks(me: BlurProfile, ideal: IdealType, blocked: string[], dayOffset: number): BlurMember[] {
  const day = Math.floor(Date.now() / 864e5) + dayOffset;
  const pool = BLUR_MEMBERS.filter((m) => !blocked.includes(m.id));
  if (!pool.length) return [];
  const start = (day * 4) % pool.length;
  const rotated = [...pool.slice(start), ...pool.slice(0, start)].slice(0, 4);
  return rotated.sort((a, b) => computeCompatibility(me, ideal, b).score - computeCompatibility(me, ideal, a).score);
}

export function quizType(answers: number[]) {
  const axes = { spark: 0, depth: 0, cosy: 0, social: 0 };
  answers.forEach((choice, i) => {
    const opt = WEEKLY_QUIZ[i]?.options[choice];
    if (opt) for (const [k, v] of Object.entries(opt.axes)) axes[k as keyof typeof axes] += v ?? 0;
  });
  const key = (Object.entries(axes).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'depth') as keyof typeof QUIZ_TYPES;
  return { key, ...QUIZ_TYPES[key], axes };
}

export function quizLeaderboard(answers: number[], me: BlurProfile, blocked: string[]) {
  return BLUR_MEMBERS.filter((m) => !blocked.includes(m.id))
    .map((m) => {
      const same = answers.reduce((n, a, i) => n + (m.quiz[i] === a ? 1 : 0), 0);
      const shared = inter(me.interests, m.interests).length;
      return { member: m, same, score: Math.min(97, Math.round(58 + (same / WEEKLY_QUIZ.length) * 34 + shared * 2)) };
    })
    .sort((a, b) => b.score - a.score);
}
