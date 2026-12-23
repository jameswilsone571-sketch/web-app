export const FIVE_QUESTIONS = [
  'What’s something small that instantly makes your day better?',
  'How do you like to be looked after when you’re stressed?',
  'What does a really good Sunday look like?',
  'What’s something you’re quietly proud of?',
  'What makes you feel most understood?',
];

export const ROULETTE = [
  'What’s something small that instantly makes your day better?',
  'What’s your perfect Sunday?',
  'What is your biggest green flag?',
  'What’s something you could talk about for hours?',
  'Which song do you skip to when you need confidence?',
  'What did you want to be when you were eight?',
  'What’s a tiny thing you’re weirdly competitive about?',
  'Where do you feel most like yourself?',
  'What’s the best meal you’ve ever had?',
  'What would your friends say is “so you”?',
  'What’s a film you could quote start to finish?',
  'What’s the kindest thing a stranger has done for you?',
  'What’s your comfort order after a long week?',
  'Which fictional world would you move into?',
  'What’s something you’ve changed your mind about?',
  'What does “home” smell like to you?',
];

export const DEEP_TALK: Record<string, string[]> = {
  Relationships: ['What did your best friendship teach you about love?', 'What does being a good partner look like to you?', 'How do you like to repair after a disagreement?', 'What’s a relationship green flag you learned to value late?'],
  'Life goals': ['What does a good life look like in ten years?', 'What would you do if money didn’t matter?', 'What’s one thing you want to have built or made?', 'What are you working towards this year?'],
  Values: ['Which value would you never compromise on?', 'When did you last stand up for something?', 'What does community mean to you?', 'What do you admire most in other people?'],
  Childhood: ['What’s a memory that still makes you smile?', 'What did your younger self need to hear?', 'What was your comfort thing as a kid?', 'Which family habit have you kept?'],
  'Personal growth': ['What are you unlearning right now?', 'What are you proud of surviving?', 'How have you changed since coming out?', 'What’s a fear you’re outgrowing?'],
  Love: ['How do you know you’re falling for someone?', 'What’s the most romantic thing in an ordinary day?', 'What makes you feel cherished?', 'What’s a love story you keep thinking about?'],
  Communication: ['How do you like people to bring up something hard?', 'What’s hard for you to say out loud?', 'Do you process by talking or thinking first?', 'What helps you feel heard?'],
};

export const CHEMISTRY: { q: string; options: [string, string] }[] = [
  { q: 'Sunrise or late night?', options: ['Sunrise', 'Late night'] },
  { q: 'Text or call?', options: ['Text', 'Call'] },
  { q: 'Plan it or wing it?', options: ['Plan it', 'Wing it'] },
  { q: 'Big night out or cosy night in?', options: ['Big night out', 'Cosy night in'] },
  { q: 'Talk it out now, or sleep on it?', options: ['Talk now', 'Sleep on it'] },
];

export const COMPAT_GAME: { q: string; topic: string; options: string[] }[] = [
  { topic: 'Social life', q: 'An ideal week has…', options: ['1–2 plans', '3–4 plans', 'Something most nights'] },
  { topic: 'Texting', q: 'Your texting style is…', options: ['All day, every day', 'A few good check-ins', 'I’d rather call'] },
  { topic: 'Love language', q: 'You show love mostly through…', options: ['Time together', 'Words', 'Doing things', 'Little gifts'] },
  { topic: 'Money', q: 'A free Saturday and £50 goes on…', options: ['An experience', 'Great food', 'Something that lasts', 'Savings'] },
  { topic: 'Conflict', q: 'When something’s wrong, you…', options: ['Talk right away', 'Take space, then talk', 'Write it down first'] },
  { topic: 'Holidays', q: 'Pick a trip', options: ['City break', 'Mountains & lakes', 'Beach', 'A festival'] },
  { topic: 'Pets', q: 'Pets at home?', options: ['Yes, please', 'Someday', 'Not for me'] },
  { topic: 'Values', q: 'Most important in a partner', options: ['Kindness', 'Honesty', 'Ambition', 'Humour'] },
];

export interface QuizQuestion {
  topic: string;
  q: string;
  options: { label: string; axes: Partial<Record<'spark' | 'depth' | 'cosy' | 'social', number>> }[];
}

export const WEEKLY_QUIZ: QuizQuestion[] = [
  { topic: 'Introvert / extrovert', q: 'A party where you know two people. You…', options: [{ label: 'Find the one good conversation', axes: { depth: 2 } }, { label: 'Make six new friends', axes: { social: 2, spark: 1 } }, { label: 'Pet the host’s cat until home time', axes: { cosy: 2 } }] },
  { topic: 'Humour', q: 'What makes you laugh most?', options: [{ label: 'Dry one-liners', axes: { depth: 1 } }, { label: 'Pure silliness', axes: { spark: 2 } }, { label: 'Inside jokes, years old', axes: { cosy: 2 } }] },
  { topic: 'Social battery', q: 'After a busy week you need…', options: [{ label: 'A full weekend of nothing', axes: { cosy: 2 } }, { label: 'One brilliant plan', axes: { depth: 1, spark: 1 } }, { label: 'People. More people.', axes: { social: 2 } }] },
  { topic: 'Texting', q: 'Someone you like texts “hey”. You reply…', options: [{ label: 'Immediately, with a meme', axes: { spark: 1, social: 1 } }, { label: 'Later, properly, with thought', axes: { depth: 2 } }, { label: '“Call me?”', axes: { cosy: 1, depth: 1 } }] },
  { topic: 'Love languages', q: 'The best thing a date could do is…', options: [{ label: 'Give you their whole attention', axes: { depth: 2 } }, { label: 'Surprise you with a plan', axes: { spark: 2 } }, { label: 'Cook for you', axes: { cosy: 2 } }] },
  { topic: 'Lifestyle', q: 'Pick your home', options: [{ label: 'Flat above a busy high street', axes: { social: 2 } }, { label: 'Cottage with a wild garden', axes: { cosy: 2 } }, { label: 'Wherever the next adventure is', axes: { spark: 2 } }, { label: 'Book-filled terrace', axes: { depth: 2 } }] },
  { topic: 'Attachment', q: 'When you care about someone, you need…', options: [{ label: 'Steady reassurance', axes: { cosy: 1, depth: 1 } }, { label: 'Space and trust', axes: { spark: 1 } }, { label: 'Lots of shared plans', axes: { social: 1, spark: 1 } }] },
  { topic: 'Ideal weekend', q: 'Saturday, 11am. You’re…', options: [{ label: 'At a market', axes: { social: 1, cosy: 1 } }, { label: 'On a train somewhere new', axes: { spark: 2 } }, { label: 'Still in bed, talking', axes: { depth: 2, cosy: 1 } }, { label: 'Brunching with the group', axes: { social: 2 } }] },
  { topic: 'Relationship values', q: 'The thing you won’t go without', options: [{ label: 'Honesty', axes: { depth: 2 } }, { label: 'Fun', axes: { spark: 2 } }, { label: 'Safety', axes: { cosy: 2 } }, { label: 'Community', axes: { social: 2 } }] },
];

export const QUIZ_TYPES = {
  depth: { name: 'The Golden Hour Romantic', blurb: 'You love slow moments with real meaning.', strongest: 'Your strongest connection is someone who shares your love of meaningful conversations and spontaneous adventures.' },
  spark: { name: 'The Spontaneous Spark', blurb: 'You turn an ordinary Tuesday into a story.', strongest: 'Your strongest connection is someone who says yes to last-minute trains and still asks how you really are.' },
  cosy: { name: 'The Cosy Anchor', blurb: 'You make people feel safe enough to be themselves.', strongest: 'Your strongest connection is someone who values rituals, honest check-ins and very good soup.' },
  social: { name: 'The Community Heart', blurb: 'You light up a room and remember everyone’s name.', strongest: 'Your strongest connection is someone who loves your people and saves some quiet just for the two of you.' },
} as const;

export const ICEBREAKERS = ['That’s such a good answer.', 'Okay, we need to talk about this.', 'Same. Exactly the same.', 'This made me laugh out loud.'];
