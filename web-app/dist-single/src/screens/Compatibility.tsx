/** Compatibility area: New People Each Day, two-player questions, weekly quiz. */
import { CalendarClock, Check, ChevronRight, Sparkles, Trophy, Users, X } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { BlurOrb, Burst } from '../components/Brand';
import { ScoreRing } from '../components/cards';
import { Screen, Scroll, TopBar } from '../components/Layout';
import { Avatar, Button, EmptyState, ProgressBar, Tag } from '../components/ui';
import { blurById } from '../data/blur';
import { COMPAT_GAME, WEEKLY_QUIZ } from '../data/games';
import { memberById } from '../data/members';
import { computeCompatibility, dailyPicks, quizLeaderboard, quizType } from '../engine/compatibility';
import { cx, untilMidnight } from '../lib/format';
import { useApp } from '../store/app';
import { useNav } from '../store/nav';

const DAY_PROGRESS = () => {
  const now = new Date();
  return (now.getHours() * 60 + now.getMinutes()) / 1440;
};

export function CompatibilityHub() {
  const { state } = useApp();
  const nav = useNav();
  const picks = dailyPicks(state.blurMe, state.ideal, state.blocked.map((b) => b.id), state.dailyOffset);
  const type = state.quiz.answers.length === WEEKLY_QUIZ.length ? quizType(state.quiz.answers) : null;

  return (
    <div className="space-y-3">
      <button type="button" onClick={() => nav.push({ name: 'daily' })} className="brand-gradient w-full rounded-[30px] p-5 text-left shadow-float">
        <span className="flex items-center justify-between">
          <span className="text-[11px] font-bold tracking-[0.14em] text-white/75 uppercase">New People Each Day</span>
          <span className="flex items-center gap-1 text-[11px] font-semibold text-white/85">
            <CalendarClock className="size-3.5" /> {untilMidnight()}
          </span>
        </span>
        <span className="mt-4 flex -space-x-3">
          {picks.map((p) => (
            <BlurOrb key={p.id} palette={p.palette} className="size-14 rounded-full ring-2 ring-white" />
          ))}
        </span>
        <span className="mt-4 block font-serif text-[27px] leading-tight">{picks.length} people picked for you today</span>
        <span className="mt-2 inline-flex items-center gap-1 text-[13px] font-bold">
          View today’s set <ChevronRight className="size-4" />
        </span>
      </button>

      <button type="button" onClick={() => nav.push({ name: 'quiz' })} className="glass flex w-full items-center gap-4 rounded-3xl p-4 text-left">
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-white text-berry">
          <Sparkles className="size-6" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] font-bold">Weekly quiz</span>
          <span className="block text-[12.5px] text-white/65">{type ? `This week: ${type.name}` : `${WEEKLY_QUIZ.length} questions · about 2 minutes`}</span>
        </span>
        <ChevronRight className="size-5 text-white/50" />
      </button>

      <button type="button" onClick={() => nav.push({ name: 'playTogether' })} className="glass flex w-full items-center gap-4 rounded-3xl p-4 text-left">
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-white/10 text-peach">
          <Users className="size-6" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] font-bold">Play together</span>
          <span className="block text-[12.5px] text-white/65">Answer the same {COMPAT_GAME.length} questions and compare</span>
        </span>
        <ChevronRight className="size-5 text-white/50" />
      </button>
      <p className="px-2 pt-1 text-center text-[11px] leading-relaxed text-white/40">Scores are an illustrative simulation — conversation starters, not verdicts. None of this changes your Discover feed.</p>
    </div>
  );
}

export function DailyScreen() {
  const { state, actions } = useApp();
  const nav = useNav();
  const picks = dailyPicks(state.blurMe, state.ideal, state.blocked.map((b) => b.id), state.dailyOffset);
  return (
    <Screen tone="dark">
      <TopBar tone="dark" title="New People Each Day" />
      <Scroll className="px-4 pt-1 pb-8">
        <div className="glass flex items-center gap-3 rounded-2xl p-3.5">
          <CalendarClock className="size-5 shrink-0 text-peach" />
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-semibold">
              {state.dailyOffset ? `Previewing day +${state.dailyOffset}` : 'Today’s set'} · refreshes in {untilMidnight()}
            </p>
            <div className="mt-1.5">
              <ProgressBar tone="light" value={DAY_PROGRESS()} />
            </div>
          </div>
        </div>
        <div className="mt-4 space-y-3">
          {picks.map((p, i) => {
            const compat = computeCompatibility(state.blurMe, state.ideal, p);
            const shared = state.blurMe.interests.filter((x) => p.interests.includes(x));
            return (
              <motion.article key={`${state.dailyOffset}-${p.id}`} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }} className="glass rounded-[28px] p-4">
                <div className="flex items-center gap-3">
                  <BlurOrb palette={p.palette} className="size-16 shrink-0 rounded-2xl" />
                  <div className="min-w-0 flex-1">
                    <p className="font-serif text-[24px] leading-none">
                      {p.displayName}, {p.age}
                    </p>
                    <p className="mt-1 text-[12px] text-white/60">{p.area}</p>
                  </div>
                  <ScoreRing score={compat.score} size={58} tone="dark" />
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {shared.map((s) => (
                    <Tag key={s} tone="glass">
                      {s}
                    </Tag>
                  ))}
                  {!shared.length && <Tag tone="glass">New interests to explore</Tag>}
                </div>
                <ul className="mt-3 space-y-1">
                  {compat.highlights.map((h) => (
                    <li key={h} className="flex gap-2 text-[12.5px] text-white/75">
                      <Check className="mt-0.5 size-3.5 shrink-0 text-peach" />
                      {h.charAt(0).toUpperCase() + h.slice(1)}
                    </li>
                  ))}
                </ul>
                <Button variant="light" size="sm" full className="mt-3" onClick={() => nav.push({ name: 'blurDetail', id: p.id })}>
                  View {p.displayName}
                </Button>
              </motion.article>
            );
          })}
        </div>
        <div className="mt-4 space-y-2">
          <Button full onClick={() => nav.push({ name: 'quiz' })} icon={<Sparkles className="size-4" />}>
            Take this week’s quiz
          </Button>
          <Button variant="glass" full onClick={actions.nextDay}>
            Preview tomorrow’s set
          </Button>
        </div>
      </Scroll>
    </Screen>
  );
}

export function QuizScreen() {
  const { state, actions } = useApp();
  const nav = useNav();
  const saved = state.quiz.answers.length === WEEKLY_QUIZ.length ? state.quiz.answers : null;
  const [answers, setAnswers] = useState<number[]>([]);
  const i = answers.length;

  const choose = (choice: number) => {
    const next = [...answers, choice];
    if (next.length === WEEKLY_QUIZ.length) {
      actions.saveQuiz(next, quizType(next).name);
      setAnswers([]);
    } else setAnswers(next);
  };

  if (saved) {
    const type = quizType(saved);
    const board = quizLeaderboard(saved, state.blurMe, state.blocked.map((b) => b.id)).slice(0, 4);
    const max = Math.max(1, ...Object.values(type.axes));
    const labels = { depth: 'Depth', spark: 'Spark', cosy: 'Cosiness', social: 'Social' } as const;
    return (
      <Screen tone="dark">
        <TopBar tone="dark" title="Your results" />
        <Scroll className="px-5 pb-8">
          <div className="relative pt-3 text-center">
            <Burst />
            <p className="text-[13px] text-peach">Your personality type this week.</p>
            <motion.h1 initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="mt-2 font-serif text-[38px] leading-[1.05]">
              {type.name}
            </motion.h1>
            <p className="mt-2 text-[14px] text-white/75">{type.blurb}</p>
          </div>
          <div className="mt-5 rounded-3xl bg-white p-4 text-ink">
            <p className="font-serif text-[20px] leading-snug">{type.strongest}</p>
          </div>
          <div className="glass mt-3 space-y-2.5 rounded-3xl p-4">
            {(Object.keys(labels) as (keyof typeof labels)[]).map((k) => (
              <div key={k} className="flex items-center gap-3 text-[12px]">
                <span className="w-16 shrink-0 font-semibold">{labels[k]}</span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/10">
                  <motion.div initial={{ width: 0 }} animate={{ width: `${(type.axes[k] / max) * 100}%` }} transition={{ duration: 0.8 }} className="sunset-gradient h-full rounded-full" />
                </div>
              </div>
            ))}
          </div>
          <h2 className="mt-6 mb-2.5 flex items-center gap-2 text-[13px] font-bold tracking-[0.08em] text-white/55 uppercase">
            <Trophy className="size-4" /> Compatible profiles · sample leaderboard
          </h2>
          <ol className="space-y-2">
            {board.map((b, n) => (
              <li key={b.member.id}>
                <button type="button" onClick={() => nav.push({ name: 'blurDetail', id: b.member.id })} className="glass flex w-full items-center gap-3 rounded-2xl p-3 text-left">
                  <span className="w-5 text-center font-serif text-[22px] text-peach">{n + 1}</span>
                  <BlurOrb palette={b.member.palette} className="size-11 shrink-0 rounded-full" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[14px] font-bold">{b.member.displayName}</span>
                    <span className="block text-[11.5px] text-white/55">
                      {b.same}/{WEEKLY_QUIZ.length} same answers
                    </span>
                  </span>
                  <span className="text-[15px] font-bold">{b.score}%</span>
                </button>
              </li>
            ))}
          </ol>
          <Button
            variant="glass"
            full
            className="mt-4"
            onClick={() => {
              setAnswers([]);
              actions.resetQuiz();
            }}
          >
            Retake quiz
          </Button>
        </Scroll>
      </Screen>
    );
  }

  const q = WEEKLY_QUIZ[i];
  return (
    <Screen tone="dark">
      <TopBar tone="dark" title="Weekly quiz" onBack={() => (i ? setAnswers(answers.slice(0, -1)) : nav.pop())} />
      <div className="px-5">
        <ProgressBar tone="light" value={(i + 1) / WEEKLY_QUIZ.length} />
      </div>
      <Scroll className="px-5 pt-6 pb-8">
        <motion.div key={i} initial={{ opacity: 0, x: 26 }} animate={{ opacity: 1, x: 0 }}>
          <p className="text-[11px] font-bold tracking-[0.14em] text-peach uppercase">
            {i + 1} of {WEEKLY_QUIZ.length} · {q.topic}
          </p>
          <h1 className="mt-2 font-serif text-[32px] leading-[1.1]">{q.q}</h1>
          <div className="mt-6 space-y-2.5">
            {q.options.map((o, n) => (
              <button key={o.label} type="button" onClick={() => choose(n)} className="glass flex w-full items-center justify-between rounded-3xl px-5 py-4 text-left text-[15px] font-semibold transition active:scale-[0.98] active:bg-white active:text-ink">
                {o.label}
                <ChevronRight className="size-4 shrink-0 text-white/40" />
              </button>
            ))}
          </div>
        </motion.div>
      </Scroll>
    </Screen>
  );
}

const seededAnswers = (id: string) => COMPAT_GAME.map((q, i) => (id.charCodeAt(i % id.length) + i) % q.options.length);

export function PlayTogetherScreen() {
  const { state, actions } = useApp();
  const nav = useNav();
  const [partner, setPartner] = useState<string | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);

  const partners = [
    ...Object.keys(state.connections).map((id) => ({ id, blur: true })),
    ...state.matches.map((m) => ({ id: m.memberId, blur: false })),
  ];
  const info = (id: string) => {
    const b = blurById(id);
    const m = memberById(id);
    return { name: b?.displayName ?? m?.name ?? '', theirs: b?.compatGame ?? seededAnswers(id), values: b?.values ?? m?.values ?? [], blur: b, member: m };
  };

  if (!partner) {
    return (
      <Screen tone="dark">
        <TopBar tone="dark" title="Play together" />
        <Scroll className="px-5 pb-8">
          <h1 className="mt-2 font-serif text-[32px] leading-tight">Who’s playing with you?</h1>
          <p className="mt-2 text-[13.5px] text-white/65">You both answer the same questions. See where you match, where you differ and what you share.</p>
          <div className="mt-5 space-y-2.5">
            {partners.map((p) => {
              const i = info(p.id);
              const done = state.compatGame[p.id]?.length === COMPAT_GAME.length;
              return (
                <button key={p.id} type="button" onClick={() => setPartner(p.id)} className="glass flex w-full items-center gap-3 rounded-3xl p-3 text-left">
                  {i.blur && !state.connections[p.id]?.revealed ? <BlurOrb palette={i.blur.palette} className="size-12 shrink-0 rounded-full" /> : <Avatar src={i.member?.photos[0]?.src ?? i.blur?.photos?.[0]?.src} name={i.name} size={48} />}
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold">{i.name}</span>
                    <span className="block text-[12px] text-white/55">{done ? 'See your results' : p.blur ? 'Behind the Blur connection' : 'Your match'}</span>
                  </span>
                  <ChevronRight className="size-5 text-white/50" />
                </button>
              );
            })}
          </div>
          {!partners.length && (
            <EmptyState
              tone="dark"
              icon={<Users className="size-7" />}
              title="No one to play with yet"
              body="Match or connect with someone first."
              action={
                <Button
                  variant="light"
                  onClick={() => {
                    nav.reset('blur');
                    nav.setSegment('blur', 'explore');
                  }}
                >
                  Explore people
                </Button>
              }
            />
          )}
        </Scroll>
      </Screen>
    );
  }

  const i = info(partner);
  const saved = state.compatGame[partner];
  const done = saved?.length === COMPAT_GAME.length;

  if (done) {
    const matching = saved.filter((a, n) => a === i.theirs[n]).length;
    const sharedValues = state.blurMe.values.filter((v) => i.values.includes(v));
    return (
      <Screen tone="dark">
        <TopBar tone="dark" title={`You & ${i.name}`} onBack={() => setPartner(null)} />
        <Scroll className="px-5 pb-8">
          <div className="grid grid-cols-2 gap-3 pt-2 text-center">
            <div className="brand-gradient rounded-3xl p-4">
              <p className="font-serif text-[44px] leading-none">{matching}</p>
              <p className="text-[12px] font-semibold">matching answers</p>
            </div>
            <div className="glass rounded-3xl p-4">
              <p className="font-serif text-[44px] leading-none">{COMPAT_GAME.length - matching}</p>
              <p className="text-[12px] font-semibold text-white/70">different answers</p>
            </div>
          </div>
          <div className="mt-3 rounded-3xl bg-white p-4 text-ink">
            <p className="text-[11px] font-bold tracking-[0.1em] text-berry uppercase">Shared values</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {sharedValues.length ? sharedValues.map((v) => <Tag key={v} tone="peach">{v}</Tag>) : <p className="text-[13px] text-mute">Different values on top — a good thing to talk about.</p>}
            </div>
          </div>
          <div className="mt-4 space-y-2">
            {COMPAT_GAME.map((q, n) => {
              const same = saved[n] === i.theirs[n];
              return (
                <div key={q.q} className="glass rounded-2xl p-3.5">
                  <p className="flex items-center justify-between gap-2 text-[12px] text-white/55">
                    {q.q}
                    <span className={cx('grid size-5 shrink-0 place-items-center rounded-full', same ? 'bg-peach text-plum' : 'bg-white/15')}>{same ? <Check className="size-3" /> : <X className="size-3" />}</span>
                  </p>
                  <p className="mt-1.5 text-[13px]">
                    <span className="font-bold text-peach">You </span>
                    {q.options[saved[n]]}
                  </p>
                  <p className="text-[13px]">
                    <span className="font-bold text-rose">{i.name} </span>
                    {q.options[i.theirs[n]]}
                  </p>
                </div>
              );
            })}
          </div>
          <Button
            variant="glass"
            full
            className="mt-4"
            onClick={() => {
              actions.saveCompatGame(partner, []);
              setAnswers([]);
            }}
          >
            Play again
          </Button>
        </Scroll>
      </Screen>
    );
  }

  const n = answers.length;
  const q = COMPAT_GAME[n];
  return (
    <Screen tone="dark">
      <TopBar tone="dark" title={`You & ${i.name}`} onBack={() => (n ? setAnswers(answers.slice(0, -1)) : setPartner(null))} />
      <div className="px-5">
        <ProgressBar tone="light" value={(n + 1) / COMPAT_GAME.length} />
      </div>
      <Scroll className="px-5 pt-6 pb-8">
        <motion.div key={n} initial={{ opacity: 0, x: 26 }} animate={{ opacity: 1, x: 0 }}>
          <p className="text-[11px] font-bold tracking-[0.14em] text-peach uppercase">
            {q.topic} · {n + 1}/{COMPAT_GAME.length}
          </p>
          <h1 className="mt-2 font-serif text-[30px] leading-[1.12]">{q.q}</h1>
          <div className="mt-6 space-y-2.5">
            {q.options.map((o, k) => (
              <button
                key={o}
                type="button"
                onClick={() => {
                  const next = [...answers, k];
                  if (next.length === COMPAT_GAME.length) {
                    actions.saveCompatGame(partner, next);
                    setAnswers([]);
                  } else setAnswers(next);
                }}
                className="glass w-full rounded-3xl px-5 py-4 text-left text-[15px] font-semibold transition active:scale-[0.98]"
              >
                {o}
              </button>
            ))}
          </div>
        </motion.div>
      </Scroll>
    </Screen>
  );
}
