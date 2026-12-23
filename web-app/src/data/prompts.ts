import type { Prompt } from '../types';

export const PROMPT_CATEGORIES = ['Basics', 'Romance', 'Hot takes', 'Crushes', 'Deep cuts'];

export const PROMPTS: Prompt[] = [
  { id: 'green-flag', category: 'Basics', text: 'Your biggest green flag?', placeholder: 'I text when I get home safe…' },
  { id: 'obsession', category: 'Basics', text: 'Current obsession?', placeholder: 'Sourdough. It’s getting serious.' },
  { id: 'song', category: 'Basics', text: 'One song that describes you?', placeholder: 'Title, artist and why' },
  { id: 'geek-out', category: 'Basics', text: 'Something you could talk about for hours?', placeholder: 'Octopuses. Please ask.' },
  { id: 'first-date', category: 'Romance', text: 'Your ideal first date?', placeholder: 'A market, a walk, one shared pastry…' },
  { id: 'perfect-night', category: 'Romance', text: 'A perfect night looks like?', placeholder: 'Low lights, good food, no rush' },
  { id: 'win-me-over', category: 'Romance', text: 'The quickest way to win me over?', placeholder: 'Remember my coffee order' },
  { id: 'love-gesture', category: 'Romance', text: 'Small gesture that means a lot to me?', placeholder: 'Saving me the window seat' },
  { id: 'ick', category: 'Hot takes', text: 'Your biggest ick?', placeholder: 'Be honest, but kind' },
  { id: 'toxic-trait', category: 'Hot takes', text: 'Your toxic trait?', placeholder: '“One more song” means eleven' },
  { id: 'unpopular', category: 'Hot takes', text: 'My unpopular opinion is?', placeholder: 'Rainy holidays are the best holidays' },
  { id: 'fictional-crush', category: 'Crushes', text: 'Your fictional crush?', placeholder: 'No judgement here' },
  { id: 'celebrity-crush', category: 'Crushes', text: 'Your celebrity crush?', placeholder: 'Go on then' },
  { id: 'never-guess', category: 'Deep cuts', text: 'Something people would never guess about you.', placeholder: 'I was a competitive Irish dancer' },
  { id: 'boundary', category: 'Deep cuts', text: 'A boundary you love having?', placeholder: 'Phones away at dinner' },
  { id: 'understood', category: 'Deep cuts', text: 'I feel most understood when…', placeholder: 'Someone notices I’ve gone quiet' },
];

export const promptById = (id: string): Prompt =>
  PROMPTS.find((p) => p.id === id) ?? { id, category: 'Basics', text: 'LORE', placeholder: '' };
