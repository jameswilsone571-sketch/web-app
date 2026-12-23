# WEB — prototype

"More than a match. A real connection." A clickable React prototype of a lesbian dating and queer community app. All people, events, creators and tracks are fictional; all state lives in the browser tab (sessionStorage), no backend.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # typecheck + production build into dist/
npm run build:single  # one self-contained index.html in dist-single/
```

## Demo entry points

- **Log In** on the welcome screen with anything prefilled (`alex@demo.web` / `demo-password`) → opens as Alex, Manchester: 4 likes waiting, 2 matches, one Behind the Blur connection with Moss, Juniper in today's Blur set.
- **Create Account** walks the six onboarding steps (18+ gate, photos, identity, intent, interests, prompts) and gives you an empty profile.
- From 1024px wide, a side panel offers **Welcome screen** and **Reset demo**.

## The two systems

- **Discover** — standard photo-first dating. Swipe/like/comment, filters, likes you, matches, chat. Personality data is never passed to Discover.
- **Behind the Blur** — separate, optional personality-first space. Today's People → "Interested" → 5 questions to unlock chat → games together → photo reveal only when both choose → continue dating or end the connection. Includes ideal type, your personality profile, compatibility breakdown, daily picks, weekly quiz and Play together.

Community holds events by city with RSVP + calendar file, and Known Users (creators) with follow and application. Profile holds LORE, On Repeat, Connect Your Web (Instagram import simulation), Plus, settings, safety, verification and account deletion.

## What is simulated

- Chat replies, partners' Blur answers and guesses, reveal decisions, Play-together answers, sample answers.
- Synthesised track audio and speech-synthesis voice intros; voice notes recorded without a microphone; sample photos sent in chat.
- Google/Apple sign-in, password reset, verification, billing (placeholder prices, no payment), contact/reports, creator applications, RSVPs, Instagram matching (your file is parsed on-device, results are sample data), analytics, leaderboards.
- The 18+ date-of-birth check is a placeholder, not real age assurance. Legal copy and helpline numbers are drafts that need review.

Photo licences: see `CREDITS.md`.
