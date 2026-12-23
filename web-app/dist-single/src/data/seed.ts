import type { AppState, BlurProfile, DatingProfile, Filters, IdealType, Message, Preferences, Settings } from '../types';

export const STATE_VERSION = 3;

const HOUR = 36e5;
const DAY = 24 * HOUR;

export const DEFAULT_FILTERS: Filters = {
  ageMin: 18, ageMax: 40, distance: 200,
  intentions: [], interests: [], gender: [], sexuality: [],
  smoking: 'No preference', drinking: 'No preference', monogamy: 'Any',
  verifiedOnly: false, presentation: [], sharedInterestsOnly: false,
};

const DEFAULT_PREFS: Preferences = {
  ageMin: 21, ageMax: 35, distance: 200,
  intentions: [], values: [],
  smoking: 'No preference', drinking: 'No preference', children: 'No preference', monogamy: 'Open to either',
};

const DEFAULT_SETTINGS: Settings = {
  notifications: { likes: true, matches: true, messages: true, blur: true, events: true, news: false },
  privacy: { showDistance: true, showAge: true, paused: false, photoVisibility: 'everyone', blurParticipation: true, activeStatus: true, hideContacts: false, readReceipts: true },
  account: { email: 'alex@demo.web', phone: '07700 900123', apple: false, google: true },
};

export const DEMO_ME: DatingProfile = {
  name: 'Alex', dob: '2002-04-18', city: 'Manchester', area: 'Ancoats', job: 'Brand designer', pronouns: 'she/her',
  bio: 'Designer, film-camera person, champion of the very long walk. Looking for someone to share headphones with on the tram.',
  photos: [
    { id: 'alex1', src: 'alex1', caption: 'Gallery Sunday' },
    { id: 'alex2', src: 'alex2', caption: 'Shot on film, obviously' },
    { id: 'alex3', src: 'alex3', caption: 'Lake District reset' },
    { id: 'alex4', src: 'alex4', caption: 'Current habitat' },
  ],
  gender: ['Woman'], sexuality: ['Lesbian'], presentation: ['Feminine'],
  genderOther: '', sexualityOther: '', presentationOther: '',
  intentions: ['Serious relationship'],
  interests: ['Music', 'Travel', 'Photography', 'Nature', 'Art'],
  values: ['Honesty', 'Kindness', 'Creativity', 'Community'],
  lifestyle: { smoking: 'Doesn’t smoke', drinking: 'Drinks socially', children: 'Open to children', monogamy: 'Monogamous' },
  lore: [
    { promptId: 'green-flag', answer: 'I’ll walk you to your stop, even when it’s raining. Especially when it’s raining.', featured: true },
    { promptId: 'first-date', answer: 'A flea market, a £3 disposable camera each, and we swap photos a week later.', featured: true },
    { promptId: 'toxic-trait', answer: 'Saying “five more minutes” and then reorganising my whole record shelf.', featured: true },
  ],
  music: { favouriteSong: 't-velvet', favouriteArtist: 'Marlowe', obsession: 'Field recordings from my walks', moodSong: 't-honey', playlist: 'Walking home at golden hour', showOnProfile: true },
  show: { gender: true, sexuality: true, presentation: true, pronouns: true },
};

export const DEMO_BLUR: BlurProfile = {
  displayName: 'Alex',
  about: 'I notice the tiny things: a good door colour, a friend going quiet, the exact moment the light turns golden.',
  traits: ['Curious', 'Thoughtful', 'Playful', 'Creative'],
  communication: ['Thoughtful texter', 'Voice notes', 'Direct but gentle'],
  socialBattery: 52,
  humour: ['Dry', 'Absurd', 'Wholesome'],
  idealWeekend: 'A market, a wandering walk with my camera, then cooking for someone with a playlist on.',
  weekendTags: ['Nature', 'Food', 'Creative', 'Cosy'],
  loveLanguage: ['Quality time', 'Words of affirmation'],
  greenFlags: ['Remembers the small things', 'Asks follow-up questions', 'Says what they mean'],
  values: ['Honesty', 'Kindness', 'Creativity', 'Community'],
  lifestyle: ['Plant person', 'Creative hobbies', 'Early riser'],
  interests: ['Music', 'Travel', 'Photography', 'Nature', 'Art'],
  intentions: ['Serious relationship'],
  presentation: 'Feminine',
  showPresentation: true,
  lore: [
    { promptId: 'understood', answer: 'Someone notices when I go quiet and asks, gently.', featured: true },
    { promptId: 'geek-out', answer: 'Why some cities feel like you can breathe in them.', featured: true },
    { promptId: 'perfect-night', answer: 'Homemade dumplings, a record playing, no phones.', featured: true },
  ],
  playlist: ['t-velvet', 't-paper'],
  voice: { recorded: true, seconds: 10 },
};

export const DEMO_IDEAL: IdealType = {
  personality: ['Thoughtful', 'Playful', 'Curious', 'Gentle'],
  humour: ['Dry', 'Absurd'],
  communication: ['Thoughtful texter', 'Direct but gentle'],
  energy: ['A balanced mix'],
  lifestyle: ['Plant person', 'Early riser', 'Mostly sober'],
  intentions: ['Serious relationship'],
  values: ['Honesty', 'Kindness', 'Community'],
  emotional: ['Talks feelings openly', 'Patient with slow openers'],
  interests: ['Music', 'Nature', 'Food'],
  presentation: [],
};

const EMPTY_IDEAL: IdealType = { personality: [], humour: [], communication: [], energy: [], lifestyle: [], intentions: [], values: [], emotional: [], interests: [], presentation: [] };

const BLANK_ME: DatingProfile = {
  name: '', dob: '', city: '', area: '', job: '', pronouns: '', bio: '', photos: [],
  gender: [], sexuality: [], presentation: [], genderOther: '', sexualityOther: '', presentationOther: '',
  intentions: [], interests: [], values: [],
  lifestyle: { smoking: '', drinking: '', children: '', monogamy: '' },
  lore: [],
  music: { favouriteSong: '', favouriteArtist: '', obsession: '', moodSong: '', playlist: '', showOnProfile: true },
  show: { gender: true, sexuality: true, presentation: true, pronouns: true },
};

const BLANK_BLUR: BlurProfile = {
  displayName: '', about: '', traits: [], communication: [], socialBattery: 50, humour: [], idealWeekend: '', weekendTags: [],
  loveLanguage: [], greenFlags: [], values: [], lifestyle: [], interests: [], intentions: [], presentation: '', showPresentation: false,
  lore: [], playlist: [], voice: { recorded: false, seconds: 0 },
};

function seedChats(now: number): Record<string, Message[]> {
  const m = (id: string, from: Message['from'], text: string, ago: number): Message => ({ id, from, type: 'text', text, at: now - ago });
  return {
    'm:niamh': [
      { id: 'n0', from: 'system', type: 'text', text: 'You matched with Niamh', at: now - 2 * DAY },
      m('n1', 'them', 'Okay, important question. Best film to watch on a rainy Sunday?', 26 * HOUR),
      m('n2', 'me', 'But I’m a Cheerleader. Non-negotiable.', 25 * HOUR),
      m('n3', 'them', 'MARRY ME. (Or at least come to the 90s night at the cinema.)', 2 * HOUR),
    ],
    'm:frankie': [
      { id: 'f0', from: 'system', type: 'text', text: 'You matched with Frankie', at: now - 5 * DAY },
      m('f1', 'them', 'Saw you’re into live music. I’ve got a set on Saturday 👀', 3 * DAY),
      m('f2', 'me', 'Is that an invite?', 3 * DAY - HOUR),
      m('f3', 'them', 'It’s a VIP (very informal plus-one) invite.', 3 * DAY - 2 * HOUR),
      { id: 'f4', from: 'them', type: 'song', ref: 't-after', at: now - 3 * DAY + HOUR * -2.1 },
      m('f5', 'me', 'Okay, this goes hard. I’m in.', 2 * DAY),
    ],
    'b:moss': [
      { id: 'b0', from: 'system', type: 'text', text: 'You and Moss connected behind the blur', at: now - 3 * DAY },
      { id: 'b1', from: 'system', type: 'text', text: 'All five questions answered — chat unlocked', at: now - 2 * DAY },
      m('b2', 'them', 'Your “someone notices when I go quiet” answer got me. Same.', 20 * HOUR),
      m('b3', 'me', 'Right? It’s the noticing.', 19 * HOUR),
      m('b4', 'them', 'Exactly. Important follow-up: tea or coffee on a hike?', 1.5 * HOUR),
    ],
  };
}

export function demoState(): AppState {
  const now = Date.now();
  return {
    version: STATE_VERSION,
    auth: 'in', step: 0, isDemo: true,
    me: structuredClone(DEMO_ME),
    blurMe: structuredClone(DEMO_BLUR),
    ideal: structuredClone(DEMO_IDEAL),
    prefs: { ...DEFAULT_PREFS, intentions: ['Serious relationship'], values: ['Honesty', 'Kindness', 'Community'] },
    filters: structuredClone(DEFAULT_FILTERS),
    swipes: {},
    sent: [],
    received: [
      { memberId: 'sasha', target: { kind: 'photo', ref: 'alex2' }, comment: 'That camera! Film or digital?', at: now - 3 * HOUR },
      { memberId: 'amara', target: { kind: 'lore', ref: 'first-date' }, comment: 'Okay but which market? I need names.', at: now - 9 * HOUR },
      { memberId: 'jo', target: { kind: 'photo', ref: 'alex3' }, at: now - DAY },
    ],
    matches: [
      { memberId: 'niamh', at: now - 2 * DAY, fresh: false },
      { memberId: 'frankie', at: now - 5 * DAY, fresh: false },
    ],
    chats: seedChats(now),
    unread: { 'm:niamh': 1, 'b:moss': 1 },
    blurIntroSeen: false,
    blurSwipes: { moss: 'interested' },
    connections: {
      moss: {
        id: 'moss', since: now - 3 * DAY,
        answers: ['A really good flat white.', 'Space first, snacks second.', 'Market, walk, nap.', 'Going freelance.', 'When someone notices I’ve gone quiet.'],
        myReveal: 'none', theirReveal: 'none', revealed: false,
      },
    },
    quiz: { answers: [] },
    dailyOffset: 0,
    roulette: [],
    deep: {},
    chemistry: {},
    compatGame: {},
    rsvps: {},
    city: 'Manchester',
    following: [],
    instagram: { status: 'none' },
    plan: 'free', billing: 'monthly', theme: 'classic',
    blocked: [],
    reports: [],
    settings: structuredClone(DEFAULT_SETTINGS),
    verified: true,
    flags: {},
  };
}

export function newUserState(): AppState {
  const base = demoState();
  return {
    ...base,
    auth: 'onboarding', step: 0, isDemo: false,
    me: structuredClone(BLANK_ME),
    blurMe: structuredClone(BLANK_BLUR),
    ideal: structuredClone(EMPTY_IDEAL),
    prefs: structuredClone(DEFAULT_PREFS),
    received: [],
    matches: [],
    chats: {},
    unread: {},
    blurSwipes: {},
    connections: {},
    rsvps: {},
    city: '',
    settings: { ...structuredClone(DEFAULT_SETTINGS), account: { email: '', phone: '', apple: false, google: false } },
    verified: false,
  };
}

export function loggedOutState(): AppState {
  return { ...demoState(), auth: 'out' };
}
