/** Mini-games unlocked inside a Behind the Blur connection. */
import { ArrowLeft, ArrowRight, Blend, Check, Dices, Eye, Heart, ListMusic, LockOpen, Mic, Play, Plus, Send, Square, Trash2, Waves, X, Zap } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { BlurOrb, Burst } from '../components/Brand';
import { TrackRow } from '../components/cards';
import { INTEREST_ICONS } from '../components/forms';
import { Screen, Scroll, TopBar } from '../components/Layout';
import { Confirm } from '../components/Sheet';
import { Button, Chip, Segmented, TextArea, TextInput } from '../components/ui';
import { blurById } from '../data/blur';
import { CHEMISTRY, DEEP_TALK, ROULETTE } from '../data/games';
import { TRACKS, trackById } from '../data/music';
import { speak } from '../lib/audio';
import { cx, duration } from '../lib/format';
import { img } from '../lib/images';
import { useApp } from '../store/app';
import { useNav, type GameId } from '../store/nav';
import type { AppState, BlurMember } from '../types';

export const GAMES: { id: GameId; title: string; icon: typeof Mic }[] = [
  { id: 'voice', title: 'Voice Reveal', icon: Mic },
  { id: 'roulette', title: 'Question Roulette', icon: Dices },
  { id: 'truths', title: 'Two Truths & A Lie', icon: Eye },
  { id: 'deep', title: 'Deep Talk', icon: Waves },
  { id: 'shared', title: 'Shared Interests', icon: Blend },
  { id: 'chemistry', title: 'Chemistry Check', icon: Zap },
  { id: 'photo', title: 'Photo Reveal', icon: LockOpen },
  { id: 'playlist', title: 'Personality Playlist', icon: ListMusic },
];

export function gameStatus(state: AppState, id: string, game: GameId): string {
  const member = blurById(id);
  const c = state.connections[id];
  if (!member || !c) return '';
  const f = state.flags;
  switch (game) {
    case 'voice':
      return f[`voice:${id}:sent`] ? 'Shared yours' : f[`voice:${id}:heard`] ? 'Listened' : 'New voice intro';
    case 'roulette':
      return state.roulette.length ? `${state.roulette.length} answered` : 'Spin for a question';
    case 'truths':
      return f[`truths:${id}:win`] ? 'You spotted the lie' : f[`truths:${id}:lose`] ? 'Fooled you!' : 'Guess their lie';
    case 'deep':
      return Object.keys(state.deep).length ? `${Object.keys(state.deep).length} shared` : '7 topics';
    case 'shared':
      return `${state.blurMe.interests.filter((i) => member.interests.includes(i)).length} in common`;
    case 'chemistry':
      return state.chemistry[id]?.length === CHEMISTRY.length ? 'Results ready' : '5 quick picks';
    case 'photo':
      return c.revealed ? 'Revealed' : c.myReveal === 'ready' ? 'Waiting' : 'Both must agree';
    case 'playlist':
      return `${member.playlist.length + state.blurMe.playlist.length} songs`;
  }
}

type GameProps = { member: BlurMember; id: string };

/* ——— Voice Reveal ——— */

function Wave({ active, progress }: { active: boolean; progress: number }) {
  return (
    <div className="flex h-12 items-center justify-center gap-[3px]" aria-hidden>
      {Array.from({ length: 34 }, (_, i) => (
        <motion.span
          key={i}
          className={cx('w-1 rounded-full', i / 34 < progress ? 'bg-peach' : 'bg-white/25')}
          animate={{ height: active ? [8, 14 + ((i * 17) % 30), 8] : 8 + ((i * 13) % 22) }}
          transition={active ? { repeat: Infinity, duration: 0.6 + (i % 5) * 0.08 } : { duration: 0.2 }}
        />
      ))}
    </div>
  );
}

const MAX_REC = 15;

function VoiceGame({ member, id }: GameProps) {
  const { state, actions } = useApp();
  const [their, setTheir] = useState<number | null>(null);
  const [theirT, setTheirT] = useState(0);
  const cancel = useRef<(() => void) | null>(null);
  const [status, setStatus] = useState<'idle' | 'recording' | 'ready'>('idle');
  const [seconds, setSeconds] = useState(0);
  const [url, setUrl] = useState<string | null>(null);
  const [simulated, setSimulated] = useState(false);
  const [playingMine, setPlayingMine] = useState<number | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const sent = state.flags[`voice:${id}:sent`];

  useEffect(
    () => () => {
      cancel.current?.();
      if (recorder.current?.state === 'recording') recorder.current.stop();
    },
    [],
  );

  useEffect(() => {
    if (their === null) return;
    const t = window.setInterval(() => setTheirT((Date.now() - their) / 1000), 100);
    return () => window.clearInterval(t);
  }, [their]);

  useEffect(() => {
    if (status !== 'recording') return;
    const t = window.setInterval(() => setSeconds((s) => s + 0.25), 250);
    return () => window.clearInterval(t);
  }, [status]);

  useEffect(() => {
    if (status === 'recording' && seconds >= MAX_REC) stop();
  }, [seconds, status]);

  useEffect(() => {
    if (playingMine === null) return;
    const t = window.setTimeout(() => setPlayingMine(null), seconds * 1000);
    return () => window.clearTimeout(t);
  }, [playingMine, seconds]);

  const playTheirs = () => {
    if (their !== null) {
      cancel.current?.();
      setTheir(null);
      return;
    }
    setTheir(Date.now());
    setTheirT(0);
    actions.setFlag(`voice:${id}:heard`);
    cancel.current = speak(member.voice.transcript, () => setTheir(null));
  };

  const start = async () => {
    setSeconds(0);
    setUrl(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      mr.ondataavailable = (e) => chunks.push(e.data);
      mr.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        setUrl(URL.createObjectURL(new Blob(chunks, { type: mr.mimeType })));
      };
      mr.start();
      recorder.current = mr;
      setSimulated(false);
    } catch {
      recorder.current = null;
      setSimulated(true);
    }
    setStatus('recording');
  };

  function stop() {
    if (recorder.current?.state === 'recording') recorder.current.stop();
    setStatus('ready');
    setSeconds((s) => Math.max(1, Math.round(s)));
  }

  const playMine = () => {
    setPlayingMine(Date.now());
    if (url) void new Audio(url).play().catch(() => {});
  };

  return (
    <div className="space-y-4">
      <div className="glass rounded-[28px] p-5 text-center">
        <BlurOrb palette={member.palette} className="mx-auto size-20 rounded-full" />
        <p className="mt-3 text-[13px] font-semibold">{member.displayName}’s voice intro</p>
        <Wave active={their !== null} progress={their === null ? 0 : theirT / member.voice.seconds} />
        <div className="mt-1 flex items-center justify-center gap-3">
          <button type="button" onClick={playTheirs} aria-label={their !== null ? 'Stop voice intro' : 'Play voice intro'} className="grid size-14 place-items-center rounded-full bg-white text-plum shadow-float">
            {their !== null ? <Square className="size-5 fill-current" /> : <Play className="size-6 fill-current" />}
          </button>
        </div>
        <p className="mt-2 text-[12px] text-white/55">
          {their !== null ? `Playing · ${duration(Math.min(theirT, member.voice.seconds))}` : state.flags[`voice:${id}:heard`] ? 'Listened' : 'Not played yet'} · {duration(member.voice.seconds)}
        </p>
        <p className="mt-2 text-[12px] leading-relaxed text-white/45">Demo audio uses your device’s text-to-speech voice.</p>
      </div>

      <div className="rounded-[28px] bg-white p-5 text-center text-ink">
        <p className="text-[11px] font-bold tracking-[0.1em] text-berry uppercase">Your voice intro</p>
        <p className="mt-1 font-serif text-[21px]">“What made you laugh this week?”</p>
        <p className="mt-2 text-[13px] font-semibold" aria-live="polite">
          {status === 'idle' ? (sent ? 'Shared ✓' : 'Not recorded yet') : status === 'recording' ? `Recording… ${duration(seconds)} / ${duration(MAX_REC)}` : `Ready to share · ${duration(seconds)}`}
        </p>
        <div className="mt-3 flex items-center justify-center gap-4">
          {status === 'ready' && (
            <button type="button" aria-label="Delete recording" onClick={() => setStatus('idle')} className="grid size-12 place-items-center rounded-full bg-blush text-ember">
              <Trash2 className="size-5" />
            </button>
          )}
          <div className="relative">
            {status === 'recording' && <span className="pulse-ring absolute inset-0 rounded-full bg-ember/50" />}
            <button
              type="button"
              aria-label={status === 'recording' ? 'Stop recording' : status === 'ready' ? 'Play your recording' : 'Start recording'}
              onClick={status === 'recording' ? stop : status === 'ready' ? playMine : () => void start()}
              className="brand-gradient relative grid size-16 place-items-center rounded-full text-white shadow-float"
            >
              {status === 'recording' ? <Square className="size-5 fill-current" /> : status === 'ready' ? <Play className={cx('size-6 fill-current', !!playingMine && 'animate-pulse')} /> : <Mic className="size-7" />}
            </button>
          </div>
          {status === 'ready' && (
            <button
              type="button"
              aria-label={`Send to ${member.displayName}`}
              onClick={() => {
                actions.sendMessage(`b:${id}`, { type: 'voice', ref: String(Math.round(seconds)) });
                actions.setFlag(`voice:${id}:sent`);
                setStatus('idle');
              }}
              className="grid size-12 place-items-center rounded-full bg-ink text-white"
            >
              <Send className="size-5" />
            </button>
          )}
        </div>
        <p className="mt-3 text-[11.5px] leading-relaxed text-mute">{simulated ? 'No microphone access here, so this recording is simulated.' : 'Recordings stay on this device in the prototype.'}</p>
      </div>
    </div>
  );
}

/* ——— Question Roulette ——— */

function RouletteGame({ member, id }: GameProps) {
  const { actions, toast } = useApp();
  const [question, setQuestion] = useState<string | null>(null);
  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [answer, setAnswer] = useState('');
  const [sent, setSent] = useState(false);
  const timer = useRef<number>(0);
  useEffect(() => () => window.clearInterval(timer.current), []);

  const spin = () => {
    setSpinning(true);
    setSent(false);
    setAnswer('');
    setRotation((r) => r + 1080 + Math.floor(Math.random() * 360));
    let ticks = 0;
    timer.current = window.setInterval(() => {
      ticks++;
      setQuestion(ROULETTE[Math.floor(Math.random() * ROULETTE.length)]);
      if (ticks > 14) {
        window.clearInterval(timer.current);
        setSpinning(false);
      }
    }, 110);
  };

  return (
    <div className="space-y-5 text-center">
      <div className="relative mx-auto size-48">
        <motion.div animate={{ rotate: rotation }} transition={{ duration: 1.7, ease: [0.15, 0.6, 0.2, 1] }} className="size-full rounded-full shadow-float" style={{ background: 'conic-gradient(#d62900 0 60deg,#ff9b56 60deg 120deg,#ffcc99 120deg 180deg,#ffffff 180deg 240deg,#d461a6 240deg 300deg,#a50062 300deg 360deg)' }} />
        <button type="button" onClick={spin} disabled={spinning} className="absolute inset-[28%] rounded-full bg-night text-[15px] font-bold tracking-wide">
          {spinning ? '…' : 'SPIN'}
        </button>
        <span className="absolute -top-2 left-1/2 -translate-x-1/2 border-x-[10px] border-t-[18px] border-x-transparent border-t-white drop-shadow" />
      </div>
      <div className="min-h-[92px] rounded-[28px] bg-white p-5 text-ink">
        <p className="font-serif text-[24px] leading-snug" aria-live="polite">
          {question ?? 'Spin to get a question you both answer.'}
        </p>
      </div>
      {question && !spinning && !sent && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-3 text-left text-ink">
          <TextArea aria-label="Your answer" placeholder="Your answer…" value={answer} onChange={(e) => setAnswer(e.target.value)} />
          <Button
            variant="light"
            full
            disabled={!answer.trim()}
            icon={<Send className="size-4" />}
            onClick={() => {
              actions.addRoulette(question, answer.trim());
              actions.sendMessage(`b:${id}`, { type: 'question', ref: 'Question Roulette', text: question }, false);
              actions.sendMessage(`b:${id}`, { type: 'text', text: answer.trim() });
              setSent(true);
              toast(`Sent to your chat with ${member.displayName}`, 'success');
            }}
          >
            Answer & share
          </Button>
        </motion.div>
      )}
      {sent && <p className="glass rounded-2xl p-3 text-[13px] text-white/80">Sent. {member.displayName} will reply in your chat — spin again any time.</p>}
    </div>
  );
}

/* ——— Two Truths & A Lie ——— */

function TruthsGame({ member, id }: GameProps) {
  const { state, actions } = useApp();
  const [tab, setTab] = useState<'guess' | 'mine'>('guess');
  const [pick, setPick] = useState<number | null>(null);
  const [locked, setLocked] = useState(false);
  const [mine, setMine] = useState<string[]>(state.myTruths?.statements ?? ['', '', '']);
  const [lie, setLie] = useState(state.myTruths?.lie ?? 2);
  const [theirGuess, setTheirGuess] = useState<number | null>(null);
  const [waiting, setWaiting] = useState(false);
  const correct = pick === member.truths.lie;
  useEffect(() => {
    if (!waiting) return;
    const t = window.setTimeout(() => {
      setTheirGuess(member.chemistry[1] === 1 ? lie : (lie + 1) % 3);
      setWaiting(false);
    }, 1800);
    return () => window.clearTimeout(t);
  }, [waiting, lie, member]);

  return (
    <div className="space-y-4">
      <Segmented tone="dark" value={tab} onChange={setTab} options={[{ id: 'guess', label: `Guess ${member.displayName}’s` }, { id: 'mine', label: 'Your turn' }]} />
      {tab === 'guess' ? (
        <div className="space-y-3">
          <p className="text-center text-[14px] text-white/75">Tap the one you think is the lie.</p>
          {member.truths.statements.map((s, i) => (
            <motion.button
              key={s}
              type="button"
              disabled={locked}
              onClick={() => setPick(i)}
              animate={locked && pick === i && !correct ? { x: [0, -10, 10, -7, 7, 0] } : {}}
              className={cx(
                'flex w-full items-center gap-3 rounded-[24px] p-4 text-left transition',
                locked && i === member.truths.lie ? 'brand-gradient' : pick === i && !locked ? 'bg-white text-ink ring-2 ring-peach' : 'glass',
              )}
            >
              <span className={cx('grid size-8 shrink-0 place-items-center rounded-full text-[13px] font-bold', pick === i && !locked ? 'bg-berry text-white' : 'bg-white/15')}>{i + 1}</span>
              <span className="flex-1 font-serif text-[20px] leading-snug">{s}</span>
              {locked && <span className="text-[11px] font-bold uppercase">{i === member.truths.lie ? 'Lie' : 'True'}</span>}
            </motion.button>
          ))}
          {!locked ? (
            <Button
              variant="light"
              full
              disabled={pick === null}
              onClick={() => {
                setLocked(true);
                actions.setFlag(`truths:${id}:${correct ? 'win' : 'lose'}`);
              }}
            >
              Lock in guess
            </Button>
          ) : (
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="relative rounded-[28px] bg-white p-5 text-center text-ink">
              {correct && <Burst />}
              <p className="font-serif text-[30px]">{correct ? 'You got it!' : 'Fooled you!'}</p>
              <p className="mt-1 text-[13.5px] text-mute">{member.truths.reveal}</p>
              <Button
                size="sm"
                variant="soft"
                className="mt-3"
                onClick={() => {
                  setLocked(false);
                  setPick(null);
                }}
              >
                Play again
              </Button>
            </motion.div>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-center text-[14px] text-white/75">Write two truths and one lie. Mark the lie.</p>
          {mine.map((s, i) => (
            <div key={i} className="flex items-center gap-2 text-ink">
              <TextInput aria-label={`Statement ${i + 1}`} placeholder={['I’ve met a llama at a wedding.', 'I can whistle with two fingers.', 'I’ve never had a parking ticket.'][i]} value={s} maxLength={90} onChange={(e) => setMine(mine.map((x, n) => (n === i ? e.target.value : x)))} />
              <button type="button" aria-pressed={lie === i} onClick={() => setLie(i)} className={cx('h-12 shrink-0 rounded-2xl px-3 text-[12px] font-bold', lie === i ? 'brand-gradient text-white' : 'glass text-white/70')}>
                Lie
              </button>
            </div>
          ))}
          <button
            type="button"
            className="text-[12.5px] font-bold text-peach"
            onClick={() => setMine(['I once got locked in a museum café.', 'I can name every Spice Girl’s solo single.', 'I’ve cycled from Manchester to York.'])}
          >
            Use sample statements
          </button>
          <Button
            variant="light"
            full
            disabled={mine.some((s) => !s.trim()) || waiting}
            onClick={() => {
              actions.saveTruths(mine, lie);
              setTheirGuess(null);
              setWaiting(true);
            }}
          >
            {waiting ? `${member.displayName} is guessing…` : `Send to ${member.displayName}`}
          </Button>
          {theirGuess !== null && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-[24px] p-4 text-center">
              <p className="font-serif text-[24px]">{theirGuess === lie ? `${member.displayName} caught you!` : `You fooled ${member.displayName}!`}</p>
              <p className="mt-1 text-[13px] text-white/65">
                They guessed #{theirGuess + 1}. The lie was #{lie + 1}.
              </p>
            </motion.div>
          )}
        </div>
      )}
    </div>
  );
}

/* ——— Deep Talk ——— */

function DeepGame({ member, id }: GameProps) {
  const { state, actions, toast } = useApp();
  const [topic, setTopic] = useState('Relationships');
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const list = DEEP_TALK[topic];
  const q = list[index % list.length];
  const saved = state.deep[q];
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {Object.keys(DEEP_TALK).map((t) => (
          <Chip
            key={t}
            tone="dark"
            selected={t === topic}
            onClick={() => {
              setTopic(t);
              setIndex(0);
              setAnswer('');
            }}
          >
            {t}
          </Chip>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={q} initial={{ opacity: 0, rotate: 3, y: 16 }} animate={{ opacity: 1, rotate: 0, y: 0 }} exit={{ opacity: 0, rotate: -3, y: -10 }} className="brand-gradient flex min-h-[180px] flex-col justify-between rounded-[30px] p-6 shadow-float">
          <p className="text-[11px] font-bold tracking-[0.14em] text-white/70 uppercase">
            {topic} · {(index % list.length) + 1}/{list.length}
          </p>
          <p className="font-serif text-[30px] leading-[1.12]">{q}</p>
        </motion.div>
      </AnimatePresence>
      <div className="flex justify-between">
        <Button size="sm" variant="glass" icon={<ArrowLeft className="size-4" />} onClick={() => setIndex((i) => (i + list.length - 1) % list.length)}>
          Previous
        </Button>
        <Button size="sm" variant="glass" onClick={() => setIndex((i) => i + 1)}>
          Next <ArrowRight className="size-4" />
        </Button>
      </div>
      {saved ? (
        <div className="space-y-2.5">
          <p className="glass rounded-2xl p-3.5 text-[13.5px]">
            <span className="font-bold text-peach">You </span>
            {saved}
          </p>
          <p className="glass rounded-2xl p-3.5 text-[13.5px]">
            <span className="font-bold text-rose">{member.displayName} </span>
            {member.deep}
          </p>
        </div>
      ) : (
        <div className="space-y-2.5 text-ink">
          <TextArea aria-label="Your answer" placeholder="Take your time…" value={answer} maxLength={240} onChange={(e) => setAnswer(e.target.value)} />
          <Button
            variant="light"
            full
            disabled={!answer.trim()}
            onClick={() => {
              actions.saveDeep(q, answer.trim());
              actions.sendMessage(`b:${id}`, { type: 'question', ref: `Deep Talk · ${topic}`, text: q }, false);
              actions.sendMessage(`b:${id}`, { type: 'text', text: answer.trim() });
              setAnswer('');
              toast('Shared to your chat', 'success');
            }}
          >
            Share your answer
          </Button>
        </div>
      )}
    </div>
  );
}

/* ——— Shared Interests ——— */

const PHRASES: Record<string, [string, string]> = {
  Music: ['live music', 'What’s the best gig you’ve ever been to?'],
  Travel: ['travelling', 'Where would you go tomorrow if you could?'],
  Photography: ['photography', 'What’s your favourite thing you’ve photographed?'],
  Food: ['good food', 'What’s your death-row dinner?'],
  Nature: ['being outdoors', 'Mountains, woods or sea?'],
  Art: ['art', 'Which exhibition stayed with you?'],
  Reading: ['books', 'What are you reading right now?'],
  Movies: ['films', 'What’s your comfort rewatch?'],
  Fitness: ['keeping active', 'What gets you moving?'],
  Gaming: ['gaming', 'Co-op or competitive?'],
  Fashion: ['fashion', 'Most loved thing in your wardrobe?'],
  Nightlife: ['a good night out', 'What gets you on the dance floor?'],
  'Social activities': ['getting involved', 'Any community things you love?'],
};

export function sharedSentence(shared: string[]): string {
  const p = shared.slice(0, 3).map((s) => PHRASES[s]?.[0] ?? s.toLowerCase());
  if (!p.length) return 'No overlap yet — more to discover.';
  if (p.length === 1) return `You both love ${p[0]}.`;
  return `You both love ${p.slice(0, -1).join(', ')} and ${p[p.length - 1]}.`;
}

function SharedGame({ member, id }: GameProps) {
  const { state, actions, toast } = useApp();
  const shared = state.blurMe.interests.filter((i) => member.interests.includes(i));
  const yours = state.blurMe.interests.filter((i) => !shared.includes(i));
  const theirs = member.interests.filter((i) => !shared.includes(i));
  return (
    <div className="space-y-5">
      <div className="relative mx-auto h-44 w-full max-w-[320px]">
        <motion.div initial={{ x: -30 }} animate={{ x: 0 }} className="absolute top-0 left-0 size-44 rounded-full bg-tangerine/30 ring-1 ring-tangerine/50" />
        <motion.div initial={{ x: 30 }} animate={{ x: 0 }} className="absolute top-0 right-0 size-44 rounded-full bg-rose/30 ring-1 ring-rose/50" />
        <p className="absolute top-3 left-8 text-[11px] font-bold text-peach">YOU</p>
        <p className="absolute top-3 right-8 text-[11px] font-bold text-rose uppercase">{member.displayName}</p>
        <div className="absolute inset-0 flex items-center justify-between px-3 text-[10.5px] text-white/65">
          <span className="w-16 text-center">{yours.slice(0, 3).join(' · ')}</span>
          <span className="flex w-24 flex-col items-center gap-1 text-[12px] font-bold text-white">
            {shared.slice(0, 4).map((s) => (
              <span key={s}>{s}</span>
            ))}
          </span>
          <span className="w-16 text-center">{theirs.slice(0, 3).join(' · ')}</span>
        </div>
      </div>
      <p className="text-center font-serif text-[28px] leading-tight">{sharedSentence(shared)}</p>
      <div className="space-y-2">
        {shared.map((s) => {
          const Icon = INTEREST_ICONS[s] ?? Heart;
          return (
            <button
              key={s}
              type="button"
              onClick={() => {
                actions.sendMessage(`b:${id}`, { type: 'text', text: PHRASES[s]?.[1] ?? `Tell me about ${s}?` });
                toast('Conversation starter sent', 'success');
              }}
              className="glass flex w-full items-center gap-3 rounded-2xl p-3.5 text-left"
            >
              <Icon className="size-5 shrink-0 text-peach" />
              <span className="flex-1 text-[13.5px] font-medium">“{PHRASES[s]?.[1]}”</span>
              <Send className="size-4 text-white/60" />
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ——— Chemistry Check ——— */

function ChemistryGame({ member, id }: GameProps) {
  const { state, actions } = useApp();
  const answers = state.chemistry[id] ?? [];
  const done = answers.length === CHEMISTRY.length;
  if (done) {
    const same = answers.filter((a, i) => a === member.chemistry[i]).length;
    return (
      <div className="space-y-3">
        <div className="text-center">
          <p className="font-serif text-[52px] leading-none">
            {same}/{CHEMISTRY.length}
          </p>
          <p className="text-[13px] text-white/65">{same >= 4 ? 'Seriously in sync.' : same >= 2 ? 'A nice mix of same and surprising.' : 'Opposites with plenty to talk about.'}</p>
        </div>
        {CHEMISTRY.map((c, i) => {
          const match = answers[i] === member.chemistry[i];
          return (
            <motion.div key={c.q} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }} className="glass rounded-3xl p-3.5">
              <div className="flex items-center justify-between">
                <p className="text-[12.5px] font-semibold text-white/70">{c.q}</p>
                <span className={cx('flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-bold', match ? 'bg-peach text-plum' : 'bg-white/10')}>
                  {match ? <Check className="size-3" /> : <X className="size-3" />} {match ? 'Match' : 'Different'}
                </span>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2 text-center text-[13px] font-bold">
                <span className="rounded-2xl bg-white py-2 text-ink">
                  <span className="block text-[10px] font-semibold text-mute">You</span>
                  {c.options[answers[i]]}
                </span>
                <span className="brand-gradient rounded-2xl py-2">
                  <span className="block text-[10px] font-semibold text-white/70">{member.displayName}</span>
                  {c.options[member.chemistry[i]]}
                </span>
              </div>
            </motion.div>
          );
        })}
        <Button variant="glass" full onClick={() => actions.saveChemistry(id, [])}>
          Play again
        </Button>
      </div>
    );
  }
  const q = CHEMISTRY[answers.length];
  return (
    <div className="space-y-5 text-center">
      <p className="text-[12px] font-bold tracking-[0.1em] text-white/55 uppercase">
        {answers.length + 1} of {CHEMISTRY.length}
      </p>
      <motion.h2 key={q.q} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="font-serif text-[34px] leading-tight">
        {q.q}
      </motion.h2>
      <div className="grid grid-cols-2 gap-3">
        {q.options.map((o, i) => (
          <button key={o} type="button" onClick={() => actions.saveChemistry(id, [...answers, i])} className={cx('flex aspect-[3/4] items-center justify-center rounded-[28px] p-4 font-serif text-[28px] leading-tight transition active:scale-95', i === 0 ? 'bg-white text-ink' : 'brand-gradient')}>
            {o}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ——— Photo Reveal ——— */

function PhotoGame({ member, id }: GameProps) {
  const { state, actions } = useApp();
  const nav = useNav();
  const [confirm, setConfirm] = useState(false);
  const c = state.connections[id];
  const chatted = state.chats[`b:${id}`]?.some((m) => m.from === 'me');
  const mine = state.me.photos[0];
  const dating = state.flags[`dating:${id}`];
  if (!c) return null;

  if (c.revealed) {
    const photo = member.photos?.[0];
    return (
      <div className="space-y-4 text-center">
        <p className="font-serif text-[30px] leading-tight">Lovely to see you.</p>
        <div className="relative mx-auto aspect-[4/5] w-full max-w-[300px] overflow-hidden rounded-[30px] ring-2 ring-white/20">
          {photo ? (
            <motion.img src={img(photo.src)} alt={member.displayName} className="size-full object-cover" initial={{ filter: 'blur(34px)', scale: 1.25 }} animate={{ filter: 'blur(0px)', scale: 1 }} transition={{ duration: 2.2, ease: 'easeOut' }} />
          ) : (
            <BlurOrb palette={member.palette} className="size-full" />
          )}
          <Burst />
        </div>
        {member.photos && member.photos.length > 1 && (
          <div className="flex justify-center gap-2">
            {member.photos.slice(1).map((p) => (
              <img key={p.id} src={img(p.src)} alt={p.caption ?? ''} className="size-20 rounded-2xl object-cover" />
            ))}
          </div>
        )}
        {mine && (
          <p className="flex items-center justify-center gap-2 text-[12.5px] text-white/60">
            <img src={img(mine.src)} alt="You" className="size-7 rounded-full object-cover" /> {member.displayName} can now see your photos too.
          </p>
        )}
        {dating ? (
          <div className="glass rounded-3xl p-4">
            <p className="text-[14px] font-semibold">Plan a first date</p>
            <div className="mt-3 flex flex-col gap-2">
              {['A walk along the canal + tea?', 'The Sunday market this week?', 'A gig on Saturday?'].map((s) => (
                <Button
                  key={s}
                  variant="glass"
                  size="sm"
                  onClick={() => {
                    actions.sendMessage(`b:${id}`, { type: 'text', text: s });
                    nav.push({ name: 'chat', key: `b:${id}` });
                  }}
                >
                  {s}
                </Button>
              ))}
            </div>
          </div>
        ) : (
          <Button variant="light" full size="lg" icon={<Heart className="size-5 fill-current" />} onClick={() => actions.continueDating(id)}>
            Continue dating
          </Button>
        )}
        <Button variant="glass" full onClick={() => nav.push({ name: 'chat', key: `b:${id}` })}>
          Back to chat
        </Button>
      </div>
    );
  }

  const Status = ({ who, value, tone }: { who: string; value: string; tone: 'ready' | 'wait' | 'no' }) => (
    <div className="glass flex items-center justify-between rounded-2xl px-4 py-3 text-[13.5px]">
      <span className="font-semibold">{who}</span>
      <span className={cx('rounded-full px-2.5 py-1 text-[11px] font-bold', tone === 'ready' ? 'bg-peach text-plum' : tone === 'no' ? 'bg-white/15' : 'bg-white/10 text-white/70')}>{value}</span>
    </div>
  );

  return (
    <div className="space-y-4 text-center">
      <div className="relative mx-auto aspect-square w-56">
        <BlurOrb palette={member.palette} className="size-full rounded-full ring-2 ring-white/20" />
        {c.myReveal === 'ready' && c.theirReveal === 'none' && <span className="pulse-ring absolute inset-0 rounded-full border-2 border-peach" />}
      </div>
      <p className="font-serif text-[28px] leading-tight">Photos reveal only when you both choose.</p>
      <p className="text-[13px] leading-relaxed text-white/65">Nobody can reveal the other person on their own. You can change your mind right up until you both agree.</p>
      <div className="space-y-2 text-left">
        <Status who="You" value={c.myReveal === 'ready' ? 'Ready' : 'Not yet'} tone={c.myReveal === 'ready' ? 'ready' : 'wait'} />
        <Status who={member.displayName} value={c.theirReveal === 'notYet' ? 'Not ready yet' : c.myReveal === 'ready' ? 'Deciding…' : 'Hidden until you choose'} tone={c.theirReveal === 'notYet' ? 'no' : 'wait'} />
      </div>
      {c.myReveal === 'ready' ? (
        <>
          {c.theirReveal === 'notYet' && <p className="text-[13px] text-peach">No pressure. {member.displayName} can say yes whenever they’re ready.</p>}
          <Button variant="glass" full onClick={() => actions.withdrawReveal(id)}>
            Withdraw my request
          </Button>
        </>
      ) : (
        <Button variant="light" full size="lg" disabled={!chatted} onClick={() => setConfirm(true)}>
          I’m ready to reveal
        </Button>
      )}
      {!chatted && <p className="text-[12px] text-white/55">Send a message first — reveal comes after talking.</p>}
      <Confirm
        open={confirm}
        onClose={() => setConfirm(false)}
        onConfirm={() => actions.requestReveal(id)}
        title="Ready to reveal?"
        body={`If ${member.displayName} also says yes, you’ll see each other’s photos. If not, nothing is shown.`}
        confirmLabel="Yes, I’m ready"
        cancelLabel="Not yet"
      />
    </div>
  );
}

/* ——— Personality Playlist ——— */

function PlaylistGame({ member, id }: GameProps) {
  const { state, actions, toast } = useApp();
  const mine = state.blurMe.playlist;
  const options = TRACKS.filter((t) => !mine.includes(t.id) && !member.playlist.some((p) => p.trackId === t.id)).slice(0, 4);
  const share = (trackId: string) => {
    actions.sendMessage(`b:${id}`, { type: 'song', ref: trackId });
    toast('Song sent to your chat', 'success');
  };
  const shareBtn = (trackId: string) => (
    <button type="button" aria-label={`Send ${trackById(trackId).title} to chat`} onClick={() => share(trackId)} className="grid size-9 shrink-0 place-items-center rounded-full bg-white/10">
      <Send className="size-4" />
    </button>
  );
  return (
    <div className="space-y-5">
      <div>
        <p className="mb-2 text-[11px] font-bold tracking-[0.1em] text-peach uppercase">{member.displayName}’s picks</p>
        <div className="space-y-2">
          {member.playlist.map((p) => (
            <TrackRow key={p.trackId} trackId={p.trackId} label={p.note} tone="dark" right={shareBtn(p.trackId)} />
          ))}
        </div>
      </div>
      <div>
        <p className="mb-2 text-[11px] font-bold tracking-[0.1em] text-peach uppercase">Your picks</p>
        <div className="space-y-2">
          {mine.map((t) => (
            <TrackRow
              key={t}
              trackId={t}
              tone="dark"
              right={
                <span className="flex gap-1">
                  {shareBtn(t)}
                  <button type="button" aria-label="Remove song" onClick={() => actions.updateBlurMe({ playlist: mine.filter((x) => x !== t) })} className="grid size-9 place-items-center rounded-full bg-white/10">
                    <X className="size-4" />
                  </button>
                </span>
              }
            />
          ))}
          {!mine.length && <p className="text-[13px] text-white/55">Add a song that sounds like you.</p>}
        </div>
      </div>
      {options.length > 0 && (
        <div>
          <p className="mb-2 text-[11px] font-bold tracking-[0.1em] text-white/55 uppercase">Add to your picks</p>
          <div className="flex flex-wrap gap-2">
            {options.map((t) => (
              <button key={t.id} type="button" onClick={() => actions.updateBlurMe({ playlist: [...mine, t.id] })} className="glass flex items-center gap-1.5 rounded-full px-3 py-2 text-[12.5px] font-semibold">
                <Plus className="size-3.5" /> {t.title}
              </button>
            ))}
          </div>
        </div>
      )}
      <p className="text-center text-[11px] text-white/40">Fictional artists · previews are synthesised in your browser.</p>
    </div>
  );
}

const COMPONENTS: Record<GameId, (p: GameProps) => React.ReactNode> = {
  voice: VoiceGame,
  roulette: RouletteGame,
  truths: TruthsGame,
  deep: DeepGame,
  shared: SharedGame,
  chemistry: ChemistryGame,
  photo: PhotoGame,
  playlist: PlaylistGame,
};

export function GameScreen({ id, game }: { id: string; game: GameId }) {
  const { state } = useApp();
  const member = blurById(id);
  const Game = COMPONENTS[game];
  const title = GAMES.find((g) => g.id === game)!.title;
  return (
    <Screen tone="dark">
      <TopBar tone="dark" title={title} subtitle={member ? `with ${member.displayName}` : undefined} />
      <Scroll className="px-5 pt-2 pb-8">{member && state.connections[id] ? <Game member={member} id={id} /> : <p className="text-center text-white/60">This connection has ended.</p>}</Scroll>
    </Screen>
  );
}
