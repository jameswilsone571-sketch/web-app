export const GENDERS = ['Woman', 'Trans woman', 'Non-binary', 'Genderfluid', 'Agender', 'Another identity', 'Prefer not to say'];
export const SEXUALITIES = ['Lesbian', 'Bisexual', 'Pansexual', 'Queer', 'Demisexual', 'Asexual', 'Another identity', 'Prefer not to say'];
export const PRESENTATIONS = ['Feminine', 'Masculine', 'Butch', 'Stud', 'Futch', 'Stem', 'No particular style', 'Self-described', 'Prefer not to say'];
export const PLUS_PRESENTATIONS = ['Masculine', 'Feminine', 'Butch', 'Stud', 'Futch', 'Stem', 'Other'];
export const PRONOUNS = ['she/her', 'they/them', 'she/they', 'any pronouns', 'ask me'];
export const INTENTIONS = ['Serious relationship', 'Casual dating', 'Friendship', 'Queer connections', 'Exploring', 'Unsure'];
export const INTERESTS = ['Music', 'Travel', 'Fitness', 'Art', 'Food', 'Reading', 'Gaming', 'Movies', 'Fashion', 'Nightlife', 'Photography', 'Nature', 'Social activities'];
export const VALUES = ['Honesty', 'Loyalty', 'Kindness', 'Communication', 'Independence', 'Family', 'Ambition', 'Creativity', 'Community', 'Adventure', 'Stability', 'Humour'];

export const SMOKING = ['Doesn’t smoke', 'Smokes socially', 'Smokes'];
export const DRINKING = ['Sober', 'Rarely drinks', 'Drinks socially'];
export const CHILDREN = ['Wants children', 'Doesn’t want children', 'Open to children', 'Has children', 'Not sure yet'];
export const MONOGAMY = ['Monogamous', 'Non-monogamous', 'Open to either', 'Figuring it out'];

export const SMOKING_PREF = ['No preference', 'Non-smokers only', 'Social smoking is fine'];
export const DRINKING_PREF = ['No preference', 'Sober or rarely', 'Social drinkers'];
export const CHILDREN_PREF = ['No preference', 'Wants children', 'Doesn’t want children', 'Open to children'];
export const MONOGAMY_PREF = ['Monogamous', 'Non-monogamous', 'Open to either'];

export const TRAITS = ['Curious', 'Thoughtful', 'Playful', 'Creative', 'Warm', 'Grounded', 'Adventurous', 'Calm', 'Energetic', 'Optimistic', 'Gentle', 'Loyal', 'Independent', 'Romantic', 'Ambitious', 'Observant'];
export const COMMUNICATION = ['Thoughtful texter', 'Fast texter', 'Voice notes', 'Phone caller', 'Direct but gentle', 'Very direct', 'Needs processing time', 'Very expressive', 'Better in person'];
export const HUMOUR = ['Dry', 'Silly', 'Absurd', 'Sarcastic', 'Wholesome', 'Dark', 'Goofy', 'Witty', 'Deadpan'];
export const LOVE_LANGUAGES = ['Quality time', 'Words of affirmation', 'Acts of service', 'Physical touch', 'Thoughtful gifts'];
export const GREEN_FLAGS = ['Remembers the small things', 'Asks follow-up questions', 'Owns their mistakes', 'Kind to waiters', 'Has long friendships', 'Celebrates other people', 'Plans things', 'Says what they mean', 'Makes space for quiet', 'Laughs easily'];
export const LIFESTYLE = ['Early riser', 'Night owl', 'Active', 'Homebody', 'Mostly sober', 'Social drinker', 'Plant person', 'Pet person', 'Creative hobbies', 'Shift worker', 'Vegetarian', 'Loves a plan'];
export const WEEKEND_TAGS = ['Nature', 'Food', 'Cosy', 'Culture', 'Nightlife', 'Creative', 'Active', 'Friends', 'Travel', 'Rest'];
export const ENERGY = ['Mostly quiet', 'A balanced mix', 'Out and about', 'Depends on the week'];
export const EMOTIONAL = ['Talks feelings openly', 'Patient with slow openers', 'Reassuring', 'Gives space', 'Calm in conflict', 'Affectionate'];

export interface City {
  name: string;
  lat: number;
  lon: number;
}
export const CITIES: City[] = [
  { name: 'London', lat: 51.507, lon: -0.128 },
  { name: 'Manchester', lat: 53.48, lon: -2.244 },
  { name: 'Leeds', lat: 53.8, lon: -1.549 },
  { name: 'Birmingham', lat: 52.486, lon: -1.89 },
  { name: 'Brighton', lat: 50.822, lon: -0.137 },
  { name: 'Bristol', lat: 51.455, lon: -2.588 },
  { name: 'Liverpool', lat: 53.408, lon: -2.992 },
  { name: 'Sheffield', lat: 53.381, lon: -1.47 },
  { name: 'Newcastle', lat: 54.978, lon: -1.618 },
  { name: 'Nottingham', lat: 52.955, lon: -1.149 },
  { name: 'Glasgow', lat: 55.864, lon: -4.252 },
  { name: 'Edinburgh', lat: 55.953, lon: -3.188 },
  { name: 'Cardiff', lat: 51.481, lon: -3.179 },
  { name: 'Belfast', lat: 54.597, lon: -5.93 },
];
export const MAIN_EVENT_CITIES = ['London', 'Leeds', 'Manchester', 'Birmingham', 'Brighton', 'Bristol', 'Liverpool'];
export const EVENT_CATEGORIES = ['Lesbian club nights', 'LGBTQ+ socials', 'Community meetups', 'Music events', 'Pride events', 'Dating socials', 'Themed nights'];
export const CREATOR_CATEGORIES = ['Music', 'Fashion', 'Lifestyle', 'Content creators', 'Community personalities'];
export const PROBLEM_REASONS = [
  'A bug or something not working',
  'Someone else’s behaviour on WEB',
  'A safety or privacy concern',
  'Content that shouldn’t be here',
  'Billing or subscription',
  'Something else',
];

export const REPORT_REASONS = [
  'Inappropriate or explicit content',
  'Harassment or bullying',
  'Fake profile or not who they say',
  'I think they might be under 18',
  'Homophobia, transphobia or hate',
  'Spam or scam',
  'Something else',
];
