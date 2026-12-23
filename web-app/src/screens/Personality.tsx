/** Personality-First profile (separate data from the dating profile) and ideal type. */
import { ChevronRight, Eye, EyeOff, PenLine, Plus } from 'lucide-react';
import { motion } from 'motion/react';
import { useState, type ReactNode } from 'react';
import { BlurOrb } from '../components/Brand';
import { PromptCard, ScoreRing, TrackRow } from '../components/cards';
import { Footer, Screen, Scroll, TopBar } from '../components/Layout';
import { Button, Chip, ChipGroup, ProgressBar, SuccessTick, Tag, TextArea, TextInput, ToggleRow } from '../components/ui';
import { BLUR_MEMBERS } from '../data/blur';
import { TRACKS } from '../data/music';
import { COMMUNICATION, EMOTIONAL, ENERGY, GREEN_FLAGS, HUMOUR, INTENTIONS, INTERESTS, LIFESTYLE, LOVE_LANGUAGES, PRESENTATIONS, TRAITS, VALUES, WEEKEND_TAGS } from '../data/options';
import { batteryLabel, computeCompatibility, profileReady } from '../engine/compatibility';
import { ageFrom } from '../lib/format';
import { useApp } from '../store/app';
import { useNav } from '../store/nav';
import type { IdealType } from '../types';
import { SocialBattery } from './Blur';

const Q = ({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) => (
  <section>
    <h3 className="text-[15px] font-bold">{title}</h3>
    {hint && <p className="mb-2.5 text-[12px] text-mute">{hint}</p>}
    <div className={hint ? '' : 'mt-2.5'}>{children}</div>
  </section>
);

const STEP_TITLES = ['About you', 'How you connect', 'Little things', 'What matters', 'Your ideal partner', 'LORE & music'];
const PRESENTATION_OPTIONS = PRESENTATIONS.filter((p) => p !== 'Prefer not to say');

export function PersonalityScreen({ step = 0 }: { step?: number }) {
  const { state, actions } = useApp();
  const nav = useNav();
  const [i, setI] = useState(step);
  const b = state.blurMe;
  const set = actions.updateBlurMe;
  const last = i === STEP_TITLES.length - 1;
  const idealCount = Object.values(state.ideal).reduce((n, v) => n + v.length, 0);

  const pages: ReactNode[] = [
    <div key="0" className="space-y-6">
      <Q title="Name shown behind the blur">
        <TextInput aria-label="Display name" placeholder={state.me.name || 'First name or nickname'} value={b.displayName} maxLength={24} onChange={(e) => set({ displayName: e.target.value })} />
      </Q>
      <Q title="In your words">
        <TextArea aria-label="About you" placeholder="What would someone learn about you in the first five minutes?" value={b.about} maxLength={220} onChange={(e) => set({ about: e.target.value })} />
      </Q>
      <Q title="Personality" hint="Pick up to 5">
        <ChipGroup options={TRAITS} max={5} value={b.traits} onChange={(traits) => set({ traits })} />
      </Q>
      <Q title="Your humour" hint="Pick up to 3">
        <ChipGroup options={HUMOUR} max={3} value={b.humour} onChange={(humour) => set({ humour })} />
      </Q>
    </div>,
    <div key="1" className="space-y-6">
      <Q title="Communication style" hint="Pick up to 3">
        <ChipGroup options={COMMUNICATION} max={3} value={b.communication} onChange={(communication) => set({ communication })} />
      </Q>
      <Q title="Social battery">
        <div className="rounded-3xl border border-line bg-white p-4">
          <p className="text-center font-serif text-[26px]">{batteryLabel(b.socialBattery)}</p>
          <div className="relative mt-2">
            <span className="absolute inset-x-0 top-1/2 h-2 -translate-y-1/2 rounded-full bg-gradient-to-r from-blush via-peach to-tangerine" />
            <input type="range" className="range relative" min={0} max={100} value={b.socialBattery} aria-label="Social battery" onChange={(e) => set({ socialBattery: Number(e.target.value) })} />
          </div>
          <div className="flex justify-between text-[11px] font-semibold text-mute">
            <span>Quiet nights</span>
            <span>Always out</span>
          </div>
        </div>
      </Q>
    </div>,
    <div key="2" className="space-y-6">
      <Q title="Ideal weekend">
        <TextArea aria-label="Ideal weekend" placeholder="Saturday morning to Sunday night…" value={b.idealWeekend} maxLength={180} onChange={(e) => set({ idealWeekend: e.target.value })} />
        <div className="mt-2.5">
          <ChipGroup options={WEEKEND_TAGS} max={4} value={b.weekendTags} onChange={(weekendTags) => set({ weekendTags })} />
        </div>
      </Q>
      <Q title="Love language" hint="Up to 2">
        <ChipGroup options={LOVE_LANGUAGES} max={2} value={b.loveLanguage} onChange={(loveLanguage) => set({ loveLanguage })} />
      </Q>
      <Q title="Your green flags" hint="Up to 3">
        <ChipGroup options={GREEN_FLAGS} max={3} value={b.greenFlags} onChange={(greenFlags) => set({ greenFlags })} />
      </Q>
    </div>,
    <div key="3" className="space-y-6">
      <Q title="Values" hint="Up to 4">
        <ChipGroup options={VALUES} max={4} value={b.values} onChange={(values) => set({ values })} />
      </Q>
      <Q title="Lifestyle" hint="Up to 4">
        <ChipGroup options={LIFESTYLE} max={4} value={b.lifestyle} onChange={(lifestyle) => set({ lifestyle })} />
      </Q>
      <Q title="Interests">
        <ChipGroup options={INTERESTS} value={b.interests} onChange={(interests) => set({ interests })} />
      </Q>
      <Q title="Looking for">
        <ChipGroup options={INTENTIONS} max={2} value={b.intentions} onChange={(intentions) => set({ intentions })} />
      </Q>
      <Q title="Presentation" hint="Entirely optional">
        <ChipGroup single options={PRESENTATION_OPTIONS} value={b.presentation ? [b.presentation] : []} onChange={(v) => set({ presentation: v[0] ?? '' })} />
        <ToggleRow label="Show it on my card" hint="Only shown, or used in scoring, if this is on." checked={b.showPresentation} onChange={(showPresentation) => set({ showPresentation })} />
      </Q>
    </div>,
    <div key="4" className="space-y-4">
      <p className="text-[14px] leading-relaxed text-ink-2">A separate questionnaire about the kind of person you connect with. It only affects Behind the Blur scores — never your Discover feed.</p>
      <button type="button" onClick={() => nav.push({ name: 'ideal' })} className="brand-gradient flex w-full items-center justify-between rounded-3xl p-5 text-left text-white">
        <span>
          <span className="block font-serif text-[24px]">My ideal type</span>
          <span className="block text-[13px] text-white/80">{idealCount ? `${idealCount} answers · tap to edit` : '10 quick questions'}</span>
        </span>
        <ChevronRight className="size-5" />
      </button>
      <div className="flex flex-wrap gap-1.5">
        {[...state.ideal.personality, ...state.ideal.values, ...state.ideal.communication].map((x) => (
          <Tag key={x}>{x}</Tag>
        ))}
      </div>
    </div>,
    <div key="5" className="space-y-6">
      <Q title="LORE behind the blur" hint="Separate from the LORE on your dating profile">
        <div className="space-y-2.5">
          {b.lore.map((l) => (
            <PromptCard key={l.promptId} lore={l} />
          ))}
        </div>
        <Button variant="outline" full className="mt-2.5" icon={<PenLine className="size-4" />} onClick={() => nav.push({ name: 'lore', target: 'blur' })}>
          {b.lore.length ? 'Edit LORE' : 'Add LORE'}
        </Button>
      </Q>
      <Q title="Personality playlist" hint="Up to 3 songs that sound like you">
        <div className="flex flex-wrap gap-2">
          {TRACKS.map((t) => (
            <Chip key={t.id} selected={b.playlist.includes(t.id)} disabled={!b.playlist.includes(t.id) && b.playlist.length >= 3} onClick={() => set({ playlist: b.playlist.includes(t.id) ? b.playlist.filter((x) => x !== t.id) : [...b.playlist, t.id] })}>
              {t.title}
            </Chip>
          ))}
        </div>
      </Q>
    </div>,
  ];

  return (
    <Screen>
      <TopBar title="Personality-First" subtitle={STEP_TITLES[i]} onBack={() => (i > 0 ? setI(i - 1) : nav.pop())} right={<button type="button" className="text-[13px] font-bold text-berry" onClick={() => nav.push({ name: 'personalityPreview' })}>Preview</button>} />
      <div className="px-5">
        <ProgressBar value={(i + 1) / STEP_TITLES.length} />
        <div className="no-scrollbar -mx-5 mt-2 flex gap-1.5 overflow-x-auto px-5">
          {STEP_TITLES.map((t, n) => (
            <button key={t} type="button" onClick={() => setI(n)} className={n === i ? 'shrink-0 rounded-full bg-blush px-3 py-1 text-[11px] font-bold text-berry' : 'shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold text-mute'}>
              {t}
            </button>
          ))}
        </div>
      </div>
      <Scroll className="px-5 pt-4 pb-8">
        <motion.div key={i} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
          {pages[i]}
        </motion.div>
      </Scroll>
      <Footer>
        <Button size="lg" full onClick={() => (last ? nav.replace({ name: 'personalityPreview' }) : setI(i + 1))}>
          {last ? 'Preview my card' : 'Save & continue'}
        </Button>
      </Footer>
    </Screen>
  );
}

export function PersonalityPreviewScreen() {
  const { state } = useApp();
  const nav = useNav();
  const b = state.blurMe;
  const name = b.displayName || state.me.name || 'You';
  const ready = profileReady(b);
  const list = (label: string, values: string[]) =>
    values.length ? (
      <div className="flex gap-3 text-[13px]">
        <dt className="w-24 shrink-0 text-white/50">{label}</dt>
        <dd className="font-medium">{values.join(' · ')}</dd>
      </div>
    ) : null;

  return (
    <Screen tone="dark">
      <TopBar tone="dark" title="Preview" subtitle="How you appear behind the blur" />
      <Scroll className="px-4 pb-6">
        {!ready && <p className="glass mb-3 rounded-2xl p-3 text-[12.5px] text-white/75">Add at least two traits, a communication style and a value to unlock compatibility scores.</p>}
        <div className="glass rounded-[30px] p-4">
          <div className="flex items-center gap-3.5">
            <BlurOrb palette={['#ff9b56', '#d62900', '#ffcc99']} className="size-[84px] shrink-0 rounded-[26px]" />
            <div>
              <p className="font-serif text-[30px] leading-none">
                {name}
                {state.me.dob && `, ${ageFrom(state.me.dob)}`}
              </p>
              <p className="mt-1 text-[12.5px] text-white/65">{[state.me.area, state.me.city].filter(Boolean).join(', ') || 'Your area'}</p>
              <p className="mt-1.5 flex items-center gap-1 text-[11px] font-semibold text-peach">
                <EyeOff className="size-3" /> Photos hidden
              </p>
            </div>
          </div>
          {b.about && <p className="mt-3.5 text-[14px] leading-relaxed text-white/85">{b.about}</p>}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {b.traits.map((t) => (
              <Tag key={t} tone="glass">
                {t}
              </Tag>
            ))}
          </div>
          <div className="mt-4">
            <SocialBattery value={b.socialBattery} />
          </div>
          <dl className="mt-4 space-y-2">
            {list('Humour', b.humour)}
            {b.idealWeekend && list('Weekend', [b.idealWeekend])}
            {list('Love language', b.loveLanguage)}
            {list('Communicates', b.communication)}
            {list('Green flags', b.greenFlags)}
            {list('Values', b.values)}
            {list('Lifestyle', b.lifestyle)}
            {list('Interests', b.interests)}
            {list('Looking for', b.intentions)}
            {b.showPresentation && b.presentation && list('Presentation', [b.presentation])}
          </dl>
        </div>
        {b.lore.length > 0 && (
          <div className="mt-3 space-y-3">
            {b.lore.map((l) => (
              <PromptCard key={l.promptId} lore={l} tone="dark" />
            ))}
          </div>
        )}
        {b.playlist.length > 0 && (
          <div className="mt-3 space-y-2">
            {b.playlist.map((t) => (
              <TrackRow key={t} trackId={t} tone="dark" />
            ))}
          </div>
        )}
        <p className="mt-4 flex items-center justify-center gap-1.5 text-[11.5px] text-white/45">
          <Eye className="size-3.5" /> Your dating profile and photos are not shown here.
        </p>
      </Scroll>
      <div className="safe-bottom flex shrink-0 gap-2 border-t border-white/10 px-5 py-3">
        <Button variant="glass" full onClick={() => nav.replace({ name: 'personality' })}>
          Edit
        </Button>
        <Button
          variant="light"
          full
          onClick={() => {
            nav.reset('blur');
            nav.setSegment('blur', 'explore');
          }}
        >
          Done
        </Button>
      </div>
    </Screen>
  );
}

/* ——— Ideal type questionnaire ——— */

const IDEAL: { key: keyof IdealType; title: string; hint: string; options: string[] }[] = [
  { key: 'personality', title: 'What kind of personality draws you in?', hint: 'Pick as many as you like', options: TRAITS },
  { key: 'humour', title: 'Which humour gets you?', hint: 'Pick a few', options: HUMOUR },
  { key: 'communication', title: 'How should they communicate?', hint: 'The styles that work for you', options: COMMUNICATION },
  { key: 'energy', title: 'Their social energy', hint: 'Choose all that work', options: ENERGY },
  { key: 'lifestyle', title: 'Lifestyle that fits yours', hint: 'Day-to-day things', options: LIFESTYLE },
  { key: 'intentions', title: 'What should they be looking for?', hint: 'Relationship intentions', options: INTENTIONS },
  { key: 'values', title: 'Values you need', hint: 'The non-negotiables', options: VALUES },
  { key: 'emotional', title: 'Emotional compatibility', hint: 'What helps you feel safe', options: EMOTIONAL },
  { key: 'interests', title: 'Interests you’d love to share', hint: 'Optional', options: INTERESTS },
  { key: 'presentation', title: 'Any presentation preference?', hint: 'Optional — only compared with people who choose to share theirs', options: ['Open to anyone', ...PRESENTATION_OPTIONS.filter((p) => p !== 'Self-described')] },
];

export function IdealScreen() {
  const { state, actions } = useApp();
  const nav = useNav();
  const [i, setI] = useState(0);
  const [custom, setCustom] = useState('');
  const done = i >= IDEAL.length;

  if (done) {
    const results = BLUR_MEMBERS.filter((m) => !state.blocked.some((b) => b.id === m.id))
      .map((m) => ({ m, c: computeCompatibility(state.blurMe, state.ideal, m) }))
      .sort((a, b) => b.c.score - a.c.score);
    return (
      <Screen>
        <TopBar title="Your ideal type" onBack={() => setI(IDEAL.length - 1)} />
        <Scroll className="px-5 pb-8">
          <div className="flex flex-col items-center pt-2 text-center">
            <SuccessTick size={60} />
            <h1 className="mt-3 font-serif text-[30px] leading-tight">Saved. Here’s the simulation.</h1>
            <p className="mt-1.5 text-[13px] text-mute">How today’s personalities compare with your answers. Illustrative only.</p>
          </div>
          <ul className="mt-5 space-y-2.5">
            {results.map(({ m, c }) => (
              <li key={m.id}>
                <button type="button" onClick={() => nav.push({ name: 'blurDetail', id: m.id })} className="flex w-full items-center gap-3 rounded-3xl border border-line bg-white p-3 text-left shadow-card">
                  <BlurOrb palette={m.palette} className="size-12 shrink-0 rounded-full" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold">{m.displayName}</span>
                    <span className="block truncate text-[12px] text-mute">{c.summary}</span>
                  </span>
                  <ScoreRing score={c.score} size={48} />
                </button>
              </li>
            ))}
          </ul>
        </Scroll>
        <Footer>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => setI(0)}>
              Edit answers
            </Button>
            <Button full onClick={nav.pop}>
              Done
            </Button>
          </div>
        </Footer>
      </Screen>
    );
  }

  const q = IDEAL[i];
  const value = state.ideal[q.key];
  const extras = value.filter((v) => !q.options.includes(v));
  const change = (next: string[]) => {
    let v = next;
    if (q.key === 'presentation' && next.includes('Open to anyone') && !value.includes('Open to anyone')) v = ['Open to anyone'];
    else if (q.key === 'presentation' && next.length > 1) v = next.filter((x) => x !== 'Open to anyone');
    actions.updateIdeal({ [q.key]: v });
  };
  const addCustom = () => {
    const t = custom.trim();
    if (t && !value.includes(t)) actions.updateIdeal({ [q.key]: [...value, t] });
    setCustom('');
  };

  return (
    <Screen>
      <TopBar title="My ideal type" subtitle={`${i + 1} of ${IDEAL.length}`} onBack={() => (i ? setI(i - 1) : nav.pop())} />
      <div className="px-5">
        <ProgressBar value={(i + 1) / IDEAL.length} />
      </div>
      <Scroll className="px-5 pt-5 pb-8">
        <motion.div key={q.key} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
          <h1 className="font-serif text-[32px] leading-[1.1]">{q.title}</h1>
          <p className="mt-1.5 mb-5 text-[13px] text-mute">{q.hint}</p>
          <ChipGroup options={[...q.options, ...extras]} value={value} onChange={change} />
          <form
            className="mt-5 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              addCustom();
            }}
          >
            <TextInput aria-label="Add your own answer" placeholder="Add your own…" value={custom} maxLength={30} onChange={(e) => setCustom(e.target.value)} />
            <Button type="submit" variant="outline" disabled={!custom.trim()} icon={<Plus className="size-4" />}>
              Add
            </Button>
          </form>
        </motion.div>
      </Scroll>
      <Footer>
        <Button size="lg" full onClick={() => setI(i + 1)}>
          {i === IDEAL.length - 1 ? 'See the simulation' : value.length ? 'Next' : 'Skip'}
        </Button>
      </Footer>
    </Screen>
  );
}
