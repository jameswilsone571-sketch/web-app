/**
 * Standard Discover ranking/filtering.
 * Deliberately receives ONLY conventional dating preferences — the personality
 * profile and ideal-type questionnaire are never inputs here.
 */
import { CITIES } from '../data/options';
import { MEMBERS } from '../data/members';
import type { AppState, Filters, Member, Plan } from '../types';

export function milesBetween(a: string, b: string): number | null {
  const from = CITIES.find((c) => c.name === a);
  const to = CITIES.find((c) => c.name === b);
  if (!from || !to) return null;
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(to.lat - from.lat);
  const dLon = rad(to.lon - from.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(from.lat)) * Math.cos(rad(to.lat)) * Math.sin(dLon / 2) ** 2;
  return 3958.8 * 2 * Math.asin(Math.sqrt(h));
}

export function distanceTo(member: Pick<Member, 'city' | 'localMiles'>, viewerCity: string): number {
  if (!viewerCity || member.city === viewerCity) return member.localMiles;
  const d = milesBetween(viewerCity, member.city);
  return d == null ? member.localMiles : Math.round(d);
}

export const distanceLabel = (miles: number) => (miles < 10 ? `${miles.toFixed(1)} miles` : `${Math.round(miles)} miles`);

const overlaps = (a: string[], b: string[]) => a.some((x) => b.includes(x));
const visible = (m: Member, field: 'gender' | 'sexuality' | 'presentation') => (m.hidden?.includes(field) ? [] : m[field]);

export function passesFilters(m: Member, f: Filters, viewerCity: string, viewerInterests: string[], plan: Plan): boolean {
  if (m.age < f.ageMin || (f.ageMax < 40 && m.age > f.ageMax)) return false;
  // the top of the slider (200) means "anywhere"
  if (f.distance < 200 && distanceTo(m, viewerCity) > f.distance) return false;
  if (f.intentions.length && !overlaps(f.intentions, m.intentions)) return false;
  if (f.interests.length && !overlaps(f.interests, m.interests)) return false;
  // Only fields a member has chosen to display are ever used for filtering
  if (f.gender.length && !overlaps(f.gender, visible(m, 'gender'))) return false;
  if (f.sexuality.length && !overlaps(f.sexuality, visible(m, 'sexuality'))) return false;
  if (f.smoking === 'Non-smokers only' && m.lifestyle.smoking !== 'Doesn’t smoke') return false;
  if (f.smoking === 'Social smoking is fine' && m.lifestyle.smoking === 'Smokes') return false;
  if (f.drinking === 'Sober or rarely' && !['Sober', 'Rarely drinks'].includes(m.lifestyle.drinking)) return false;
  if (f.drinking === 'Social drinkers' && m.lifestyle.drinking !== 'Drinks socially') return false;
  if (f.monogamy !== 'Any' && m.lifestyle.monogamy !== f.monogamy && m.lifestyle.monogamy !== 'Open to either') return false;
  if (f.verifiedOnly && !m.verified) return false;
  if (plan === 'plus') {
    if (f.presentation.length) {
      const shown = visible(m, 'presentation');
      const hit = f.presentation.some((p) => (p === 'Other' ? shown.some((s) => !['Masculine', 'Feminine', 'Butch', 'Stud', 'Futch', 'Stem'].includes(s)) : shown.includes(p)));
      if (!hit) return false;
    }
    if (f.sharedInterestsOnly && m.interests.filter((i) => viewerInterests.includes(i)).length < 2) return false;
  }
  return true;
}

export function discoveryDeck(state: AppState): Member[] {
  const matched = new Set(state.matches.map((m) => m.memberId));
  const blocked = new Set(state.blocked.map((b) => b.id));
  return MEMBERS.filter(
    (m) => !state.swipes[m.id] && !matched.has(m.id) && !blocked.has(m.id) && passesFilters(m, state.filters, state.me.city, state.me.interests, state.plan),
  );
}

export function activeFilterCount(f: Filters, plan: Plan): number {
  let n = 0;
  if (f.ageMin > 18 || f.ageMax < 40) n++;
  if (f.distance < 200) n++;
  n += [f.intentions, f.interests, f.gender, f.sexuality].filter((x) => x.length).length;
  if (f.smoking !== 'No preference') n++;
  if (f.drinking !== 'No preference') n++;
  if (f.monogamy !== 'Any') n++;
  if (f.verifiedOnly) n++;
  if (plan === 'plus' && f.presentation.length) n++;
  if (plan === 'plus' && f.sharedInterestsOnly) n++;
  return n;
}
