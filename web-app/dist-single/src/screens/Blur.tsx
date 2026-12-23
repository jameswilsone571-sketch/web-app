/** Behind the Blur — the separate, optional personality-first space. */
import { Check, ChevronRight, EyeOff, Heart, HeartHandshake, Info, MoreHorizontal, Play, SlidersHorizontal, UserRound, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState, type ReactNode } from 'react';
import { BlurOrb } from '../components/Brand';
import { CompatibilityCard, FactorBars, PromptCard, ScoreRing, TrackRow } from '../components/cards';
import { Screen, Scroll, TopBar } from '../components/Layout';
import { Sheet } from '../components/Sheet';
import { Button, EmptyState, IconButton, KindBadge, Segmented, Tag } from '../components/ui';
import { blurById } from '../data/blur';
import { batteryLabel, computeCompatibility, dailyPicks, profileReady } from '../engine/compatibility';
import { cx, untilMidnight } from '../lib/format';
import { img } from '../lib/images';
import { useApp } from '../store/app';
import { useNav } from '../store/nav';
import type { BlurMember, Connection, Message } from '../types';
import { CompatibilityHub } from './Compatibility';
import { SafetyMenu } from './MemberProfile';

export const STAGES = ['Discover', 'Connect', 'Play', 'Talk', 'Reveal', 'Continue'];

export function stageOf(c: Connection | undefined, thread: Message[] | undefined): number {
  if (!c) return 0;
  if (c.answers.length < 5) return 2;
  if (c.revealed) return 5;
  if (!thread?.some((m) => m.from === 'me')) return 3;
  return 4;
}

export function StageTrack({ current }: { current: number }) {
  return (
    <ol className="flex items-start justify-between" aria-label={`Stage: ${STAGES[current]}`}>
      {STAGES.map((s, i) => (
        <li key={s} className="relative flex flex-1 flex-col items-center gap-1.5">
          {i > 0 && <span className={cx('absolute top-[9px] right-1/2 h-px w-full', i <= current ? 'bg-peach/80' : 'bg-white/20')} />}
          <span className={cx('relative grid size-[19px] place-items-center rounded-full text-[9px] font-bold', i < current ? 'bg-peach text-plum' : i === current ? 'bg-white text-plum ring-4 ring-white/15' : 'bg-plum text-white/50 ring-1 ring-white/20')}>
            {i < current ? <Check className="size-3" strokeWidth={3.5} /> : i + 1}
          </span>
          <span className={cx('text-[9.5px] font-semibold', i === current ? 'text-white' : 'text-white/50')}>{s}</span>
        </li>
      ))}
    </ol>
  );
}

export function BlurIntro({ onStart }: { onStart: () => void }) {
  return (
    <div className="flex h-full min-h-0 flex-col text-white">
      <Scroll className="px-7 text-center">
        <div className="relative mx-auto mt-6 flex h-44 w-full items-center justify-center">
          <BlurOrb palette={['#ff9b56', '#d62900', '#ffcc99']} className="floaty absolute left-8 size-24 rounded-full" />
          <BlurOrb palette={['#d461a6', '#a50062', '#ff9b56']} className="floaty z-10 size-36 rounded-full ring-2 ring-white/25" />
          <BlurOrb palette={['#35092a', '#d461a6', '#ffcc99']} className="floaty absolute right-8 size-20 rounded-full" />
        </div>
        <p className="mt-4 text-[11px] font-bold tracking-[0.28em] text-peach uppercase">Behind the Blur</p>
        <h1 className="mt-3 font-serif text-[40px] leading-[1.03]">Discover the person before the picture.</h1>
        <p className="mt-3 font-serif text-[19px] text-peach/90 italic">Sometimes chemistry starts with a conversation.</p>
        <p className="mt-3 text-[14px] leading-relaxed text-white/70">Discover someone through their personality, values and the little things that make them who they are.</p>
        <div className="glass mt-5 rounded-3xl p-4">
          <StageTrack current={0} />
          <p className="mt-3 text-[12px] leading-relaxed text-white/65">Photos stay hidden until you both choose to reveal. This space is optional and separate from Discover.</p>
        </div>
      </Scroll>
      <div className="shrink-0 px-6 pt-3 pb-5">
        <Button variant="light" size="lg" full onClick={onStart}>
          Start Exploring
        </Button>
      </div>
    </div>
  );
}

const Row = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex gap-3 text-[12.5px]">
    <dt className="w-[92px] shrink-0 text-white/50">{label}</dt>
    <dd className="min-w-0 font-medium text-white/90">{children}</dd>
  </div>
);

export function SocialBattery({ value }: { value: number }) {
  return (
    <div>
      <div className="flex justify-between text-[12px]">
        <span className="text-white/55">Social battery</span>
        <span className="font-semibold">{batteryLabel(value)}</span>
      </div>
      <div className="mt-1 flex gap-1" aria-label={`Social battery ${value} percent`}>
        {Array.from({ length: 10 }, (_, i) => (
          <span key={i} className={cx('h-2 flex-1 rounded-[3px]', i < Math.round(value / 10) ? 'sunset-gradient' : 'bg-white/10')} />
        ))}
      </div>
    </div>
  );
}

function BlurCard({ member }: { member: BlurMember }) {
  const { state, actions } = useApp();
  const nav = useNav();
  const compat = computeCompatibility(state.blurMe, state.ideal, member);
  const ready = profileReady(state.blurMe);
  const shared = state.blurMe.interests.filter((i) => member.interests.includes(i));
  const interested = state.blurSwipes[member.id] === 'interested';
  const prompt = member.prompts[0];
  const open = () => nav.push({ name: 'blurDetail', id: member.id });

  return (
    <motion.article layout initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -80 }} className="glass rounded-[30px] p-4">
      <button type="button" onClick={open} className="flex w-full items-center gap-3.5 text-left" aria-label={`Details for ${member.displayName}`}>
        <BlurOrb palette={member.palette} className="size-[84px] shrink-0 rounded-[26px]" />
        <span className="min-w-0 flex-1">
          <span className="block font-serif text-[30px] leading-none">
            {member.displayName}, {member.age}
          </span>
          <span className="mt-1 block text-[12.5px] text-white/65">{member.area}</span>
          <span className="mt-1.5 flex flex-wrap gap-1">
            {member.humour.map((h) => (
              <span key={h} className="rounded-full bg-peach/15 px-2 py-0.5 text-[10.5px] font-semibold text-peach">
                {h} humour
              </span>
            ))}
          </span>
        </span>
        {ready ? <ScoreRing score={compat.score} size={56} tone="dark" /> : null}
      </button>

      <div className="mt-3.5 flex flex-wrap gap-1.5">
        {member.traits.map((t) => (
          <Tag key={t} tone="glass">
            {t}
          </Tag>
        ))}
      </div>
      <div className="mt-3.5">
        <SocialBattery value={member.socialBattery} />
      </div>
      <dl className="mt-3.5 space-y-2">
        <Row label="Weekend">{member.idealWeekend}</Row>
        <Row label="Love language">{member.loveLanguage.join(', ')}</Row>
        <Row label="Communicates">{member.communication.join(' · ')}</Row>
        <Row label="Green flags">{member.greenFlags.join(' · ')}</Row>
        <Row label="You share">{shared.length ? shared.join(', ') : 'New things to show each other'}</Row>
      </dl>
      {prompt && (
        <div className="mt-3.5">
          <PromptCard lore={prompt} tone="dark" />
        </div>
      )}
      <div className="mt-3.5 flex gap-2">
        <button type="button" aria-label={`Pass on ${member.displayName}`} onClick={() => actions.blurSwipe(member.id, 'passed')} className="glass grid size-12 shrink-0 place-items-center rounded-full">
          <X className="size-5" />
        </button>
        <Button variant="glass" full onClick={open}>
          Details
        </Button>
        <Button variant="light" full disabled={interested} icon={<Heart className={cx('size-4', interested && 'fill-current')} />} onClick={() => actions.blurSwipe(member.id, 'interested')}>
          {interested ? 'Sent' : 'Interested'}
        </Button>
      </div>
    </motion.article>
  );
}

function Explore() {
  const { state, actions } = useApp();
  const nav = useNav();
  const picks = dailyPicks(state.blurMe, state.ideal, state.blocked.map((b) => b.id), state.dailyOffset);
  const visible = picks.filter((m) => state.blurSwipes[m.id] !== 'passed' && !state.connections[m.id]);
  const ready = profileReady(state.blurMe);

  if (!state.settings.privacy.blurParticipation)
    return (
      <EmptyState
        tone="dark"
        icon={<EyeOff className="size-7" />}
        title="You’re not taking part"
        body="Behind the Blur is switched off in your privacy settings, so your personality card is hidden."
        action={
          <Button variant="light" onClick={() => actions.updateSettings('privacy', { blurParticipation: true })}>
            Turn it on
          </Button>
        }
      />
    );

  return (
    <div className="space-y-4">
      {!ready && (
        <button type="button" onClick={() => nav.push({ name: 'personality' })} className="brand-gradient w-full rounded-3xl p-4 text-left">
          <span className="block text-[15px] font-bold">Build your Personality-First profile</span>
          <span className="mt-0.5 block text-[12.5px] text-white/85">A few minutes. It’s what people see here instead of photos.</span>
        </button>
      )}
      <div className="grid grid-cols-2 gap-2">
        <button type="button" onClick={() => nav.push({ name: 'ideal' })} className="glass flex items-center gap-2.5 rounded-2xl p-3 text-left">
          <SlidersHorizontal className="size-5 shrink-0 text-peach" />
          <span className="text-[12.5px] leading-tight font-semibold">My ideal type</span>
        </button>
        <button type="button" onClick={() => nav.push({ name: 'personality' })} className="glass flex items-center gap-2.5 rounded-2xl p-3 text-left">
          <UserRound className="size-5 shrink-0 text-peach" />
          <span className="text-[12.5px] leading-tight font-semibold">My personality profile</span>
        </button>
      </div>
      <div className="flex items-baseline justify-between">
        <h2 className="text-[13px] font-bold tracking-[0.08em] text-white/55 uppercase">Today’s people</h2>
        <span className="text-[11.5px] text-white/50">Refreshes in {untilMidnight()}</span>
      </div>
      <AnimatePresence initial={false}>
        {visible.map((m) => (
          <BlurCard key={m.id} member={m} />
        ))}
      </AnimatePresence>
      {!visible.length && (
        <EmptyState
          tone="dark"
          icon={<HeartHandshake className="size-7" />}
          title="That’s today’s set"
          body="A small, curated group each day — so you can actually get to know people."
          action={
            <Button variant="light" onClick={actions.nextDay}>
              Preview tomorrow’s set
            </Button>
          }
        />
      )}
      <p className="pb-2 text-center text-[11px] leading-relaxed text-white/40">Compatibility scores are an illustrative simulation, not a scientific measure.</p>
    </div>
  );
}

function Connections() {
  const { state } = useApp();
  const nav = useNav();
  const list = Object.values(state.connections).sort((a, b) => b.since - a.since);
  if (!list.length)
    return (
      <EmptyState
        tone="dark"
        icon={<HeartHandshake className="size-7" />}
        title="No connections yet"
        body="When you’re both curious, you’ll find each other here."
        action={
          <Button variant="light" onClick={() => nav.setSegment('blur', 'explore')}>
            Explore today’s people
          </Button>
        }
      />
    );
  return (
    <ul className="space-y-3">
      {list.map((c) => {
        const m = blurById(c.id);
        if (!m) return null;
        const thread = state.chats[`b:${c.id}`];
        const stage = stageOf(c, thread);
        const unread = state.unread[`b:${c.id}`];
        const next =
          stage === 2 ? `${5 - c.answers.length} questions to unlock chat` : stage === 3 ? 'Chat unlocked — say hello' : stage === 4 ? (c.myReveal === 'ready' ? 'Reveal pending' : 'Keep talking, reveal when ready') : 'Revealed — continue dating';
        return (
          <li key={c.id}>
            <button type="button" onClick={() => nav.push({ name: 'connection', id: c.id })} className="glass w-full rounded-3xl p-4 text-left">
              <span className="flex items-center gap-3">
                <RevealAvatar member={m} revealed={c.revealed} className="size-14" />
                <span className="min-w-0 flex-1">
                  <span className="block text-[16px] font-bold">{m.displayName}</span>
                  <span className="block truncate text-[12.5px] text-white/65">{next}</span>
                </span>
                {unread ? <span className="grid h-5 min-w-5 place-items-center rounded-full bg-ember px-1 text-[10px] font-bold">{unread}</span> : <ChevronRight className="size-5 text-white/50" />}
              </span>
              <span className="mt-4 block">
                <StageTrack current={stage} />
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export function RevealAvatar({ member, revealed, className }: { member: BlurMember; revealed: boolean; className: string }) {
  const photo = revealed ? member.photos?.[0] : undefined;
  return photo ? <img src={img(photo.src)} alt={member.displayName} className={cx('shrink-0 rounded-full object-cover', className)} /> : <BlurOrb palette={member.palette} className={cx('shrink-0 rounded-full', className)} />;
}

export function BlurTab() {
  const { state, actions } = useApp();
  const nav = useNav();
  const segment = nav.segments.blur;
  const [intro, setIntro] = useState(false);
  const connections = Object.keys(state.connections).length;

  if (!state.blurIntroSeen || intro)
    return (
      <div className="blur-bg safe-top h-full">
        <BlurIntro
          onStart={() => {
            actions.seeBlurIntro();
            setIntro(false);
          }}
        />
      </div>
    );

  return (
    <div className="blur-bg flex h-full min-h-0 flex-col text-white">
      <header className="safe-top shrink-0 px-4 pt-3 pb-3">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div>
            <h1 className="font-serif text-[30px] leading-none">Behind the Blur</h1>
            <div className="mt-1.5">
              <KindBadge kind="personality" />
            </div>
          </div>
          <IconButton label="How Behind the Blur works" className="glass text-white" onClick={() => setIntro(true)}>
            <Info className="size-5" />
          </IconButton>
        </div>
        <Segmented
          tone="dark"
          value={segment}
          onChange={(v) => nav.setSegment('blur', v)}
          options={[
            { id: 'explore', label: 'Explore' },
            { id: 'connections', label: 'Connections', count: connections },
            { id: 'compatibility', label: 'Compatibility' },
          ]}
        />
      </header>
      <div className="app-scroll min-h-0 flex-1 px-4 pb-5">
        {segment === 'explore' && <Explore />}
        {segment === 'connections' && <Connections />}
        {segment === 'compatibility' && <CompatibilityHub />}
      </div>
    </div>
  );
}

export function BlurDetailScreen({ id }: { id: string }) {
  const { state, actions } = useApp();
  const nav = useNav();
  const [menu, setMenu] = useState(false);
  const [how, setHow] = useState(false);
  const member = blurById(id);
  if (!member) return null;
  const compat = computeCompatibility(state.blurMe, state.ideal, member);
  const ready = profileReady(state.blurMe);
  const connection = state.connections[id];
  const interested = state.blurSwipes[id] === 'interested';

  return (
    <Screen tone="dark">
      <TopBar
        tone="dark"
        title={member.displayName}
        right={
          <IconButton label="More options" className="glass text-white" onClick={() => setMenu(true)}>
            <MoreHorizontal className="size-5" />
          </IconButton>
        }
      />
      <Scroll className="px-4 pb-6">
        <div className="flex flex-col items-center pt-2 text-center">
          <RevealAvatar member={member} revealed={!!connection?.revealed} className="size-36 ring-2 ring-white/20" />
          <h1 className="mt-4 font-serif text-[36px] leading-none">
            {member.displayName}, {member.age}
          </h1>
          <p className="mt-1.5 text-[13px] text-white/60">{member.area}</p>
          <p className="mt-3 max-w-[320px] text-[14.5px] leading-relaxed text-white/85">{member.about}</p>
        </div>

        <div className="mt-5 space-y-3">
          {ready ? (
            <CompatibilityCard score={compat.score} title={`${compat.score}% personality compatibility`} body={compat.summary} onClick={() => setHow(true)} />
          ) : (
            <Button variant="glass" full onClick={() => nav.push({ name: 'personality' })}>
              Add your profile to see compatibility
            </Button>
          )}
          {ready && (
            <button type="button" className="w-full text-center text-[12.5px] font-semibold text-peach" onClick={() => setHow(true)}>
              See the breakdown
            </button>
          )}

          <div className="glass rounded-3xl p-4">
            <div className="flex flex-wrap gap-1.5">
              {member.traits.map((t) => (
                <Tag key={t} tone="glass">
                  {t}
                </Tag>
              ))}
            </div>
            <div className="mt-4">
              <SocialBattery value={member.socialBattery} />
            </div>
            <dl className="mt-4 space-y-2.5">
              <Row label="Humour">{member.humour.join(', ')}</Row>
              <Row label="Weekend">{member.idealWeekend}</Row>
              <Row label="Love language">{member.loveLanguage.join(', ')}</Row>
              <Row label="Communicates">{member.communication.join(' · ')}</Row>
              <Row label="Values">{member.values.join(', ')}</Row>
              <Row label="Lifestyle">{member.lifestyle.join(', ')}</Row>
              <Row label="Interests">{member.interests.join(', ')}</Row>
              <Row label="Looking for">{member.intentions.join(', ')}</Row>
              {member.presentation && <Row label="Presentation">{member.presentation}</Row>}
            </dl>
          </div>

          <div className="glass rounded-3xl p-4">
            <p className="text-[11px] font-bold tracking-[0.1em] text-peach uppercase">Green flags</p>
            <ul className="mt-2 space-y-1.5">
              {member.greenFlags.map((g) => (
                <li key={g} className="flex items-center gap-2 text-[13.5px]">
                  <Check className="size-4 text-peach" /> {g}
                </li>
              ))}
            </ul>
          </div>

          {member.prompts.map((p) => (
            <PromptCard key={p.promptId} lore={p} tone="dark" />
          ))}

          <div className="glass rounded-3xl p-4">
            <p className="mb-2 flex items-center gap-2 text-[11px] font-bold tracking-[0.1em] text-peach uppercase">
              <Play className="size-3.5" /> Personality playlist
            </p>
            <div className="space-y-2">
              {member.playlist.map((p) => (
                <TrackRow key={p.trackId} trackId={p.trackId} label={p.note} tone="dark" />
              ))}
            </div>
          </div>
        </div>
      </Scroll>
      <div className="safe-bottom shrink-0 border-t border-white/10 px-5 py-3">
        {connection ? (
          <Button variant="light" full size="lg" onClick={() => nav.replace({ name: 'connection', id })}>
            Open your connection
          </Button>
        ) : (
          <div className="flex gap-2">
            <Button
              variant="glass"
              size="lg"
              onClick={() => {
                actions.blurSwipe(id, 'passed');
                nav.pop();
              }}
              icon={<X className="size-5" />}
            >
              Pass
            </Button>
            <Button variant="light" size="lg" full disabled={interested} icon={<Heart className="size-5" />} onClick={() => actions.blurSwipe(id, 'interested')}>
              {interested ? 'Interest sent' : 'I’m interested'}
            </Button>
          </div>
        )}
      </div>

      <Sheet open={how} onClose={() => setHow(false)} title={`${compat.score}% with ${member.displayName}`} tone="dark">
        <p className="mb-4 text-[13px] leading-relaxed text-white/70">{compat.summary}</p>
        <FactorBars factors={compat.factors} tone="dark" />
        <p className="glass mt-4 rounded-2xl p-3 text-[11.5px] leading-relaxed text-white/60">
          A simple weighted simulation for this prototype: intentions, values, communication, personality, lifestyle, interests, your ideal type and — only if you both chose to share it — presentation. It is not a scientific or production algorithm, and never affects Discover.
        </p>
      </Sheet>
      <SafetyMenu open={menu} onClose={() => setMenu(false)} id={id} name={member.displayName} kind="blur" />
    </Screen>
  );
}
