import type { CommunityEvent } from '../types';

// Illustrative demo events — not confirmed real events.
export const EVENTS: CommunityEvent[] = [
  {
    id: 'ev-nye', title: 'Sapphic New Year’s Eve Disco', subtitle: 'Mirrorball countdown', city: 'London', categories: ['Lesbian club nights'], start: '2026-12-31T21:00', venue: 'Mirrorball Hall', address: 'Vauxhall, London SE11', price: '£18', image: 'ev_nye', going: 214, host: 'WEB Community',
    description: 'Ring in 2027 under a very large disco ball. Three rooms, a queer DJ line-up and a midnight confetti moment.',
    expect: ['Doors 9pm, countdown at midnight', 'Quiet room with water and seating', 'Sapphic DJ line-up all night'], access: 'Step-free entrance and accessible toilet.',
  },
  {
    id: 'ev-leeds', title: 'Queer & Lesbian Social Evening', subtitle: 'Come solo, leave with friends', city: 'Leeds', categories: ['LGBTQ+ socials', 'Community meetups'], start: '2027-01-07T18:30', venue: 'The Lantern Room', address: 'Call Lane, Leeds LS1', price: 'Free', image: 'ev_leeds', going: 46, host: 'Leeds Sapphic Socials',
    description: 'A relaxed first-Thursday social with hosted tables, conversation cards and no pressure to be “on”.',
    expect: ['Welcome host at the door', 'Conversation cards on every table', 'Alcohol-free menu available'], access: 'Ground floor, step-free.',
  },
  {
    id: 'ev-lucy', title: 'Lucy Diamond Night', subtitle: 'A D.E.B.S.-inspired themed night', city: 'Manchester', categories: ['Themed nights', 'Lesbian club nights'], start: '2027-01-09T21:00', venue: 'The Vault', address: 'Northern Quarter, Manchester M4', price: '£8', image: 'ev_lucy', going: 128, host: 'WEB Community',
    description: 'Plaid skirts, spy gadgets and villain lipstick on a proper 2000s dance floor. For everyone who ever rooted for the mastermind.',
    expect: ['Spy-school dress code (optional, encouraged)', '2000s pop and club classics', 'Secret-mission icebreaker cards'], access: 'Lift access; tell us if you need it.',
  },
  {
    id: 'ev-roast', title: 'Sunday Roast Sapphics', subtitle: 'Long table, big gravy', city: 'London', categories: ['LGBTQ+ socials'], start: '2027-01-10T13:00', venue: 'The Copper Fox', address: 'Walthamstow, London E17', price: '£16', image: 'ev_roast', going: 32, host: 'Sapphic Supper Club',
    description: 'A long table, seasonal roasts (veggie and vegan too) and seat swaps between courses so you meet more people.',
    expect: ['Reserved long table', 'Vegan and gluten-free options', 'Optional seat swap at dessert'], access: 'Step-free entrance and accessible toilet.',
  },
  {
    id: 'ev-planet', title: 'The Planet: an L Word-inspired social', subtitle: 'Coffee, cocktails, chaos (the fun kind)', city: 'London', categories: ['Themed nights', 'LGBTQ+ socials'], start: '2027-01-15T19:00', venue: 'Café Orbit', address: 'Dalston, London E8', price: '£6', image: 'ev_planet', going: 87, host: 'WEB Community',
    description: 'Our very own Planet for one night: low booths, great coffee, mocktails and a consensual “who knows who” wall.',
    expect: ['Table hosts for solo arrivals', 'Mocktail menu', 'Photo corner (opt-in only)'], access: 'Step-free; quiet corner available.',
  },
  {
    id: 'ev-bham', title: 'Sapphic Book & Brew', subtitle: 'January pick: queer romance', city: 'Birmingham', categories: ['Community meetups'], start: '2027-01-17T11:00', venue: 'Page & Kettle', address: 'Digbeth, Birmingham B5', price: 'Free', image: 'ev_birmingham', going: 19, host: 'Brum Book Dykes',
    description: 'Coffee, cake and a low-stakes chat about this month’s book. Not finished it? Come anyway.',
    expect: ['Small group of around 20', 'Book-swap shelf', 'Buy a drink to support the café'], access: 'Ground floor, step-free.',
  },
  {
    id: 'ev-bristol', title: 'Soft Launch: Sapphic Gig Night', subtitle: 'Three queer-fronted bands', city: 'Bristol', categories: ['Music events'], start: '2027-01-23T19:30', venue: 'Harbour Sound Room', address: 'Harbourside, Bristol BS1', price: '£10', image: 'ev_bristol', going: 74, host: 'Lavender Tapes',
    description: 'Discover your next favourite band (or crush) with three queer-fronted acts and a DJ till late.',
    expect: ['Doors 7:30pm', 'Ear plugs at the bar', 'Merch from local queer artists'], access: 'Accessible viewing area.',
  },
  {
    id: 'ev-climb', title: 'Queer Climbing Social', subtitle: 'Beginners very welcome', city: 'Manchester', categories: ['Community meetups', 'LGBTQ+ socials'], start: '2027-01-24T13:00', venue: 'Boulder Lab', address: 'Ancoats, Manchester M4', price: '£11', image: 'ev_climb', going: 23, host: 'Northern Queer Climbers',
    description: 'Two hours of bouldering with friendly coaching, then coffee next door. Shoe hire included.',
    expect: ['Shoe hire included', 'Coached warm-up', 'Coffee after'], access: 'Café and spectator area are step-free.',
  },
  {
    id: 'ev-brighton', title: 'Winter Pride Warm-up', subtitle: 'Seafront walk and social', city: 'Brighton', categories: ['Pride events', 'LGBTQ+ socials'], start: '2027-01-30T14:00', venue: 'Seafront Arches', address: 'Kemptown, Brighton BN2', price: '£5', image: 'ev_brighton', going: 96, host: 'Brighton Sapphic Collective',
    description: 'Wrap up warm for a seafront walk, hot chocolate and banner-making ahead of Pride season.',
    expect: ['Hot drinks included', 'Banner-making table', 'Ends with fish and chips'], access: 'Flat, step-free route.',
  },
  {
    id: 'ev-liverpool', title: 'Slow Dating by Candlelight', subtitle: 'Eight gentle mini-dates', city: 'Liverpool', categories: ['Dating socials'], start: '2027-02-12T19:00', venue: 'Amber & Oak', address: 'Baltic Triangle, Liverpool L1', price: '£12', image: 'ev_liverpool', going: 38, host: 'WEB Community',
    description: 'No buzzers, no rushing. Eight ten-minute conversations with prompts from LORE, then a mingle.',
    expect: ['Hosted by a WEB community lead', 'LORE prompt cards', 'Match through WEB afterwards'], access: 'Step-free; seated throughout.',
  },
];

export const eventById = (id: string) => EVENTS.find((e) => e.id === id);
