// Domain model. Kept backend-shaped so real APIs can replace mock data later.

export type Id = string;
export type Tab = 'discover' | 'likes' | 'blur' | 'community' | 'profile';
export type Plan = 'free' | 'plus';

export interface Photo {
  id: string;
  /** asset key (see lib/images) or a data URL for user uploads */
  src: string;
  caption?: string;
}

export interface LoreAnswer {
  promptId: string;
  answer: string;
  /** shown on the profile (max 3) */
  featured?: boolean;
}

export interface OnRepeat {
  favouriteSong: Id;
  favouriteArtist: string;
  obsession: string;
  moodSong: Id;
  playlist: string;
  showOnProfile: boolean;
}

export interface Lifestyle {
  smoking: string;
  drinking: string;
  children: string;
  monogamy: string;
}

export type IdentityField = 'gender' | 'sexuality' | 'presentation' | 'pronouns';

/** Main dating profile — used by Discover only */
export interface DatingProfile {
  name: string;
  dob: string; // ISO yyyy-mm-dd
  city: string;
  area: string;
  job: string;
  bio: string;
  pronouns: string;
  photos: Photo[];
  gender: string[];
  sexuality: string[];
  presentation: string[];
  genderOther: string;
  sexualityOther: string;
  presentationOther: string;
  intentions: string[];
  interests: string[];
  values: string[];
  lifestyle: Lifestyle;
  lore: LoreAnswer[];
  music: OnRepeat;
  show: Record<IdentityField, boolean>;
}

/** Personality-first profile — a separate data structure used by Behind the Blur only */
export interface BlurProfile {
  displayName: string;
  about: string;
  traits: string[];
  communication: string[];
  socialBattery: number; // 0 (quiet) – 100 (always out)
  humour: string[];
  idealWeekend: string;
  weekendTags: string[];
  loveLanguage: string[];
  greenFlags: string[];
  values: string[];
  lifestyle: string[];
  interests: string[];
  intentions: string[];
  presentation: string;
  showPresentation: boolean;
  lore: LoreAnswer[];
  playlist: Id[];
  voice: { recorded: boolean; seconds: number };
}

export interface IdealType {
  personality: string[];
  humour: string[];
  communication: string[];
  energy: string[];
  lifestyle: string[];
  intentions: string[];
  values: string[];
  emotional: string[];
  interests: string[];
  presentation: string[];
}

export interface Member {
  id: Id;
  name: string;
  age: number;
  city: string;
  area: string;
  /** distance used when the viewer is in the same city */
  localMiles: number;
  pronouns: string;
  job: string;
  bio: string;
  photos: Photo[];
  interests: string[];
  intentions: string[];
  gender: string[];
  sexuality: string[];
  presentation: string[];
  hidden?: IdentityField[];
  values: string[];
  lifestyle: Lifestyle;
  lore: LoreAnswer[];
  music: Omit<OnRepeat, 'showOnProfile'>;
  verified: boolean;
  knownUser?: boolean;
  /** what happens in the demo when the viewer likes this person */
  behaviour: 'likesYou' | 'matchOnLike' | 'pending' | 'matched';
  replies: string[];
}

export interface BlurMember {
  id: Id;
  displayName: string;
  age: number;
  area: string;
  city: string;
  palette: [string, string, string];
  /** only released after BOTH people agree to reveal */
  photos?: Photo[];
  about: string;
  traits: string[];
  humour: string[];
  socialBattery: number;
  idealWeekend: string;
  weekendTags: string[];
  loveLanguage: string[];
  communication: string[];
  greenFlags: string[];
  values: string[];
  lifestyle: string[];
  interests: string[];
  intentions: string[];
  presentation?: string;
  prompts: LoreAnswer[];
  voice: { transcript: string; seconds: number };
  truths: { statements: [string, string, string]; lie: number; reveal: string };
  playlist: { trackId: Id; note: string }[];
  fiveAnswers: string[];
  chemistry: number[];
  compatGame: number[];
  quiz: number[];
  deep: string;
  connects: boolean;
  revealChoice: 'yes' | 'notYet';
  replies: string[];
}

export interface CommunityEvent {
  id: Id;
  title: string;
  subtitle: string;
  city: string;
  categories: string[];
  start: string; // ISO local
  venue: string;
  address: string;
  price: string;
  image: string;
  description: string;
  expect: string[];
  access: string;
  going: number;
  host: string;
}

export interface Creator {
  id: Id;
  memberId?: Id;
  name: string;
  handle: string;
  platform: 'TikTok' | 'Instagram';
  followers: number;
  category: string;
  image: string;
  bio: string;
  interests: string[];
  highlights: string[];
}

export interface Track {
  id: Id;
  title: string;
  artist: string;
  genre: string;
  art: { from: string; to: string; accent: string; style: 'sun' | 'waves' | 'orbit' | 'blocks' };
  synth: { bpm: number; chords: number[][]; wave: OscillatorType; beat: boolean };
}

export interface Prompt {
  id: string;
  text: string;
  category: string;
  placeholder: string;
}

export interface Message {
  id: string;
  from: 'me' | 'them' | 'system';
  type: 'text' | 'image' | 'voice' | 'event' | 'song' | 'question';
  text?: string;
  /** image asset key, event id, track id, or voice seconds */
  ref?: string;
  at: number;
}

export interface LikeTarget {
  kind: 'photo' | 'lore' | 'profile';
  /** photo id or prompt id */
  ref?: string;
}

export interface Like {
  memberId: Id;
  target: LikeTarget;
  comment?: string;
  at: number;
}

export interface Connection {
  id: Id;
  since: number;
  answers: string[]; // viewer's answers to the five questions
  myReveal: 'none' | 'ready';
  theirReveal: 'none' | 'ready' | 'notYet';
  revealed: boolean;
}

export interface Filters {
  ageMin: number;
  ageMax: number;
  distance: number;
  intentions: string[];
  interests: string[];
  gender: string[];
  sexuality: string[];
  smoking: string;
  drinking: string;
  monogamy: string;
  verifiedOnly: boolean;
  /** WEB Plus */
  presentation: string[];
  sharedInterestsOnly: boolean;
}

export interface Preferences {
  ageMin: number;
  ageMax: number;
  distance: number;
  intentions: string[];
  values: string[];
  smoking: string;
  drinking: string;
  children: string;
  monogamy: string;
}

export interface Report {
  id: string;
  targetId: Id;
  name: string;
  reason: string;
  details: string;
  at: number;
}

export interface Blocked {
  id: Id;
  name: string;
  kind: 'member' | 'blur' | 'creator';
  at: number;
}

export interface Settings {
  notifications: { likes: boolean; matches: boolean; messages: boolean; blur: boolean; events: boolean; news: boolean };
  privacy: {
    showDistance: boolean;
    showAge: boolean;
    paused: boolean;
    photoVisibility: 'everyone' | 'likedOnly';
    blurParticipation: boolean;
    activeStatus: boolean;
    hideContacts: boolean;
    readReceipts: boolean;
  };
  account: { email: string; phone: string; apple: boolean; google: boolean };
}

export interface AppState {
  version: number;
  auth: 'out' | 'onboarding' | 'in';
  step: number;
  isDemo: boolean;
  me: DatingProfile;
  blurMe: BlurProfile;
  ideal: IdealType;
  prefs: Preferences;
  filters: Filters;
  swipes: Record<Id, 'liked' | 'passed'>;
  sent: Like[];
  received: Like[];
  matches: { memberId: Id; at: number; fresh: boolean }[];
  chats: Record<string, Message[]>;
  unread: Record<string, number>;
  blurIntroSeen: boolean;
  blurSwipes: Record<Id, 'interested' | 'passed'>;
  connections: Record<Id, Connection>;
  quiz: { answers: number[]; type?: string; takenAt?: number };
  dailyOffset: number;
  roulette: { q: string; a: string; at: number }[];
  deep: Record<string, string>;
  chemistry: Record<Id, number[]>;
  compatGame: Record<Id, number[]>;
  myTruths?: { statements: string[]; lie: number };
  rsvps: Record<Id, 'going' | 'interested'>;
  city: string;
  following: Id[];
  creatorApplication?: { handle: string; platform: string; followers: number; at: number };
  instagram: { status: 'none' | 'done'; fileName?: string; at?: number; accounts?: number };
  plan: Plan;
  billing: 'monthly' | 'quarterly' | 'yearly';
  theme: string;
  blocked: Blocked[];
  reports: Report[];
  settings: Settings;
  verified: boolean;
  flags: Record<string, boolean>;
}
