import type { Creator } from '../types';

// Fictional creators for the demo. None are real or officially verified.
export const CREATORS: Creator[] = [
  { id: 'c-amara', memberId: 'amara', name: 'Amara', handle: '@amara.styles', platform: 'Instagram', followers: 142000, category: 'Fashion', image: 'amara1', bio: 'Stylist sharing thrifted tailoring and gender-euphoric outfits.', interests: ['Fashion', 'Food', 'Art'], highlights: ['Outfit of the week', 'Charity shop finds', 'Sunday dinners'] },
  { id: 'c-frankie', memberId: 'frankie', name: 'Frankie', handle: '@frankieonair', platform: 'TikTok', followers: 86400, category: 'Music', image: 'frankie1', bio: 'DJ and radio host playing queer club anthems, old and new.', interests: ['Music', 'Nightlife', 'Fashion'], highlights: ['Friday sets', 'Sapphic anthems', 'Behind the decks'] },
  { id: 'c-elle', memberId: 'elle', name: 'Elle', handle: '@elle.plays', platform: 'TikTok', followers: 31200, category: 'Content creators', image: 'elle1', bio: 'Cosy gaming, book recs and trans joy.', interests: ['Gaming', 'Reading', 'Movies'], highlights: ['Cosy game reviews', 'Sapphic bookshelf', 'Desk setups'] },
  { id: 'c-supper', name: 'Sapphic Supper Club', handle: '@sapphicsupper', platform: 'Instagram', followers: 21800, category: 'Community personalities', image: 'cr_supper', bio: 'Monthly dinners for queer women and enby folk who’d rather talk than shout over music.', interests: ['Food', 'Social activities'], highlights: ['Monthly long table', 'Recipe swaps', 'Host stories'] },
  { id: 'c-lavender', name: 'Lavender Tapes', handle: '@lavendertapes', platform: 'TikTok', followers: 48500, category: 'Music', image: 'cr_lavender', bio: 'Weekly sapphic playlists, gig guides and new-artist spotlights.', interests: ['Music', 'Nightlife'], highlights: ['New release Friday', 'Gig guide', 'Listener playlists'] },
  { id: 'c-thrift', name: 'Rack & Ruin', handle: '@rackandruin', platform: 'TikTok', followers: 19700, category: 'Fashion', image: 'cr_thrift', bio: 'Thrift flips and tailoring tips from two queer makers in Leeds.', interests: ['Fashion', 'Art'], highlights: ['Flip of the week', 'Sizing guides', 'Market stalls'] },
  { id: 'c-soil', name: 'Northern Soil', handle: '@northernsoil', platform: 'Instagram', followers: 12300, category: 'Lifestyle', image: 'cr_soil', bio: 'Allotment diaries, seed swaps and very gentle gardening.', interests: ['Nature', 'Food'], highlights: ['Seed swap days', 'Harvest recipes', 'Volunteer mornings'] },
];

export const creatorById = (id: string) => CREATORS.find((c) => c.id === id);
export const creatorByMember = (memberId: string) => CREATORS.find((c) => c.memberId === memberId);
export const compactFollowers = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 100000 ? 0 : 1)}k` : String(n));
