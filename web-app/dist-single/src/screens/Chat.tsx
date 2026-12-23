import { CalendarDays, ChevronRight, EyeOff, Gamepad2, Image as ImageIcon, LockOpen, MessageCircle, Mic, MoreHorizontal, Pause, Play, Send, Smile, Trash2, UserRound, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { BlurOrb } from '../components/Brand';
import { TrackRow } from '../components/cards';
import { Screen, Scroll, TopBar } from '../components/Layout';
import { Confirm } from '../components/Sheet';
import { Avatar, EmptyState, IconButton, ListRow, Verified } from '../components/ui';
import { blurById } from '../data/blur';
import { eventById } from '../data/events';
import { memberById } from '../data/members';
import { clockTime, cx, duration, eventDate, timeAgo } from '../lib/format';
import { img } from '../lib/images';
import { useApp } from '../store/app';
import { useNav } from '../store/nav';
import type { Message } from '../types';
import { SafetyMenu } from './MemberProfile';

const EMOJI = ['😊', '😂', '🥰', '😍', '😏', '🙈', '😭', '🤭', '✨', '💜', '🧡', '🤍', '🔥', '👀', '🙌', '🫶', '🌈', '🎶', '☕', '🍜', '🌿', '🌊', '🐶', '🐱', '📚', '🎮', '🎬', '💃', '🤝', '👋'];
const ATTACHMENTS = ['ev_brighton', 'cr_soil', 'alex3', 'cr_lavender', 'ev_leeds', 'cr_supper'];

function preview(m: Message | undefined) {
  if (!m) return 'Say hello';
  const who = m.from === 'me' ? 'You: ' : '';
  if (m.type === 'image') return `${who}📷 Photo`;
  if (m.type === 'voice') return `${who}🎤 Voice note`;
  if (m.type === 'song') return `${who}🎶 Sent a song`;
  if (m.type === 'question') return `${who}❓ ${m.text}`;
  if (m.type === 'event') return `${who}📅 Shared an event`;
  return `${who}${m.text}`;
}

export function InboxList() {
  const { state } = useApp();
  const nav = useNav();
  const last = (key: string) => state.chats[key]?.[state.chats[key].length - 1];
  const lastReal = (key: string) => [...(state.chats[key] ?? [])].reverse().find((m) => m.from !== 'system');

  // Core dating chats only. Behind the Blur conversations stay in their own space.
  const rows = state.matches.map((m) => ({ key: `m:${m.memberId}`, id: m.memberId, at: last(`m:${m.memberId}`)?.at ?? m.at })).sort((a, b) => b.at - a.at);
  const blurCount = Object.keys(state.connections).length;

  return (
    <>
      {!rows.length && <EmptyState icon={<MessageCircle className="size-7" />} title="No chats yet" body="When you match with someone, your conversation appears here." />}
      <ul className="divide-y divide-line">
        {rows.map((r) => {
          const member = memberById(r.id);
          const msg = lastReal(r.key);
          const unread = state.unread[r.key] ?? 0;
          const name = member?.name ?? '';
          return (
            <li key={r.key}>
              <button type="button" className="flex w-full items-center gap-3 py-3.5 text-left" onClick={() => nav.push({ name: 'chat', key: r.key })}>
                <Avatar src={member?.photos[0]?.src} name={name} size={56} />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1.5">
                    <span className="truncate text-[15px] font-bold">{name}</span>
                    {member?.verified && <Verified className="size-4 text-berry" />}
                    {!msg && <span className="rounded-full bg-peach-soft px-1.5 py-0.5 text-[9px] font-bold text-[#a8320b] uppercase">New match</span>}
                  </span>
                  <span className={cx('mt-0.5 block truncate text-[13px]', unread ? 'font-semibold text-ink' : 'text-mute')}>{preview(msg)}</span>
                </span>
                <span className="flex shrink-0 flex-col items-end gap-1">
                  <span className="text-[11px] text-mute">{timeAgo(r.at)}</span>
                  {unread > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-ember px-1 text-[10px] font-bold text-white">{unread}</span>}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {blurCount > 0 && (
        <button
          type="button"
          onClick={() => {
            nav.reset('blur');
            nav.setSegment('blur', 'connections');
          }}
          className="mt-3 flex w-full items-center gap-3 rounded-3xl bg-plum p-3.5 text-left text-white"
        >
          <EyeOff className="size-5 shrink-0 text-peach" />
          <span className="min-w-0 flex-1">
            <span className="block text-[13.5px] font-bold">Behind the Blur chats are kept separate</span>
            <span className="block text-[12px] text-white/65">
              {blurCount} connection{blurCount > 1 ? 's' : ''} · open Connections
            </span>
          </span>
          <ChevronRight className="size-4 shrink-0 text-white/50" />
        </button>
      )}
    </>
  );
}

export function InboxScreen() {
  return (
    <Screen>
      <TopBar title="Messages" />
      <Scroll className="px-4">
        <InboxList />
      </Scroll>
    </Screen>
  );
}

function Waveform({ seed, progress, tone }: { seed: string; progress: number; tone: 'light' | 'dark' }) {
  const bars = Array.from({ length: 24 }, (_, i) => 30 + ((seed.charCodeAt(i % seed.length) * (i + 7)) % 70));
  return (
    <span className="flex h-7 items-center gap-[2px]">
      {bars.map((h, i) => (
        <span key={i} className={cx('w-[3px] rounded-full', tone === 'dark' ? (i / 24 < progress ? 'bg-white' : 'bg-white/40') : i / 24 < progress ? 'bg-berry' : 'bg-berry/25')} style={{ height: `${h}%` }} />
      ))}
    </span>
  );
}

export function VoiceBubble({ id, seconds, mine }: { id: string; seconds: number; mine: boolean }) {
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setT((x) => {
        if (x + 0.1 >= seconds) {
          setPlaying(false);
          return 0;
        }
        return x + 0.1;
      });
    }, 100);
    return () => window.clearInterval(timer);
  }, [playing, seconds]);
  return (
    <span className="flex items-center gap-2.5">
      <button type="button" aria-label={playing ? 'Pause voice note' : 'Play voice note'} onClick={() => setPlaying(!playing)} className={cx('grid size-9 shrink-0 place-items-center rounded-full', mine ? 'bg-white text-berry' : 'brand-gradient text-white')}>
        {playing ? <Pause className="size-4 fill-current" /> : <Play className="size-4 fill-current" />}
      </button>
      <Waveform seed={id} progress={t / seconds} tone={mine ? 'dark' : 'light'} />
      <span className={cx('text-[11px] font-semibold tabular-nums', mine ? 'text-white/85' : 'text-mute')}>{duration(playing ? t : seconds)}</span>
    </span>
  );
}

function Bubble({ m, onOpenEvent }: { m: Message; onOpenEvent: (id: string) => void }) {
  if (m.from === 'system') return <p className="mx-auto max-w-[260px] py-1 text-center text-[11.5px] leading-snug font-semibold text-mute">{m.text}</p>;
  const mine = m.from === 'me';
  const bubble = cx('max-w-[78%] rounded-[22px] px-4 py-2.5 text-[14.5px] leading-snug', mine ? 'brand-gradient rounded-br-md text-white' : 'rounded-bl-md border border-line bg-white');
  const event = m.type === 'event' && m.ref ? eventById(m.ref) : undefined;
  return (
    <motion.div initial={{ opacity: 0, y: 8, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} className={cx('flex flex-col', mine ? 'items-end' : 'items-start')}>
      {m.type === 'image' ? (
        <img src={img(m.ref)} alt="Shared photo" className="max-h-56 w-[64%] rounded-[22px] object-cover" />
      ) : m.type === 'song' && m.ref ? (
        <div className="w-[82%]">
          <TrackRow trackId={m.ref} label={mine ? 'You shared' : 'Shared with you'} />
        </div>
      ) : event ? (
        <button type="button" onClick={() => onOpenEvent(event.id)} className="w-[78%] overflow-hidden rounded-[22px] border border-line bg-white text-left">
          <img src={img(event.image)} alt="" className="h-24 w-full object-cover" />
          <span className="block p-3">
            <span className="block text-[13px] font-bold">{event.title}</span>
            <span className="flex items-center gap-1 text-[11.5px] text-mute">
              <CalendarDays className="size-3" /> {eventDate(event.start)}
            </span>
          </span>
        </button>
      ) : m.type === 'voice' ? (
        <div className={bubble}>
          <VoiceBubble id={m.id} seconds={Number(m.ref) || 5} mine={mine} />
        </div>
      ) : m.type === 'question' ? (
        <div className="max-w-[82%] rounded-[22px] border border-rose/40 bg-blush px-4 py-3">
          <p className="text-[10px] font-bold tracking-[0.1em] text-berry uppercase">{m.ref ?? 'Question'}</p>
          <p className="mt-1 font-serif text-[19px] leading-snug">{m.text}</p>
        </div>
      ) : (
        <div className={bubble}>{m.text}</div>
      )}
      <span className="mt-1 px-1 text-[10px] text-mute/80">{clockTime(m.at)}</span>
    </motion.div>
  );
}

function Composer({ chatKey }: { chatKey: string }) {
  const { actions } = useApp();
  const [text, setText] = useState('');
  const [panel, setPanel] = useState<'emoji' | 'image' | null>(null);
  const [recording, setRecording] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (recording === null) return;
    const t = window.setInterval(() => setElapsed(Math.floor((Date.now() - recording) / 1000)), 200);
    return () => window.clearInterval(t);
  }, [recording]);

  const send = () => {
    if (!text.trim()) return;
    actions.sendMessage(chatKey, { type: 'text', text: text.trim() });
    setText('');
    setPanel(null);
  };

  return (
    <div className="safe-bottom shrink-0 border-t border-line bg-white px-3 pt-2 pb-3">
      <AnimatePresence initial={false}>
        {panel === 'emoji' && (
          <motion.div key="emoji" initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden">
            <div className="grid grid-cols-10 gap-1 pb-2 text-[21px]">
              {EMOJI.map((e) => (
                <button key={e} type="button" aria-label={`Insert ${e}`} onClick={() => setText((t) => t + e)} className="rounded-lg py-0.5 active:bg-blush">
                  {e}
                </button>
              ))}
            </div>
          </motion.div>
        )}
        {panel === 'image' && (
          <motion.div key="image" initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden">
            <p className="mb-1.5 text-[11px] font-semibold text-mute">Sample photos (prototype)</p>
            <div className="no-scrollbar flex gap-2 overflow-x-auto pb-2.5">
              {ATTACHMENTS.map((a) => (
                <button
                  key={a}
                  type="button"
                  aria-label="Send this photo"
                  onClick={() => {
                    actions.sendMessage(chatKey, { type: 'image', ref: a });
                    setPanel(null);
                  }}
                  className="size-20 shrink-0 overflow-hidden rounded-2xl"
                >
                  <img src={img(a)} alt="" className="size-full object-cover" />
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {recording !== null ? (
        <div className="flex items-center gap-3">
          <IconButton label="Discard recording" onClick={() => setRecording(null)} className="bg-blush text-ember">
            <Trash2 className="size-[18px]" />
          </IconButton>
          <div className="flex h-11 flex-1 items-center gap-3 rounded-full bg-blush px-4">
            <span className="relative grid size-2.5 place-items-center">
              <span className="pulse-ring absolute inset-0 rounded-full bg-ember" />
              <span className="size-2.5 rounded-full bg-ember" />
            </span>
            <span className="text-[13px] font-semibold">Recording… {duration(elapsed)}</span>
          </div>
          <IconButton
            label="Send voice note"
            className="brand-gradient text-white"
            onClick={() => {
              actions.sendMessage(chatKey, { type: 'voice', ref: String(Math.max(2, elapsed)) });
              setRecording(null);
            }}
          >
            <Send className="size-[18px]" />
          </IconButton>
        </div>
      ) : (
        <form
          className="flex items-center gap-1.5"
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          <IconButton label="Attach photo" onClick={() => setPanel(panel === 'image' ? null : 'image')} className={panel === 'image' ? 'bg-blush text-berry' : 'text-ink-2'}>
            {panel === 'image' ? <X className="size-5" /> : <ImageIcon className="size-5" />}
          </IconButton>
          <div className="flex h-11 min-w-0 flex-1 items-center rounded-full bg-[#f6ecee] pr-1 pl-4">
            <input aria-label="Message" value={text} onChange={(e) => setText(e.target.value)} onFocus={() => setPanel(null)} placeholder="Message" className="min-w-0 flex-1 bg-transparent text-[15px] focus:outline-none" />
            <button type="button" aria-label="Emoji" onClick={() => setPanel(panel === 'emoji' ? null : 'emoji')} className={cx('grid size-9 place-items-center rounded-full', panel === 'emoji' ? 'text-berry' : 'text-mute')}>
              <Smile className="size-5" />
            </button>
          </div>
          {text.trim() ? (
            <IconButton label="Send" type="submit" className="brand-gradient text-white">
              <Send className="size-[18px]" />
            </IconButton>
          ) : (
            <IconButton
              label="Record voice note"
              className="bg-blush text-berry"
              onClick={() => {
                setPanel(null);
                setElapsed(0);
                setRecording(Date.now());
              }}
            >
              <Mic className="size-5" />
            </IconButton>
          )}
        </form>
      )}
    </div>
  );
}

export function ChatScreen({ chatKey }: { chatKey: string }) {
  const { state, actions, typing, setActiveChat } = useApp();
  const nav = useNav();
  const [menu, setMenu] = useState(false);
  const [unmatch, setUnmatch] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const [kind, id] = chatKey.split(':');
  const isBlur = kind === 'b';
  const member = isBlur ? undefined : memberById(id);
  const blur = isBlur ? blurById(id) : undefined;
  const conn = isBlur ? state.connections[id] : undefined;
  const thread = state.chats[chatKey] ?? [];
  const name = member?.name ?? blur?.displayName ?? 'Chat';
  const unread = state.unread[chatKey] ?? 0;

  useEffect(() => {
    setActiveChat(chatKey);
    return () => setActiveChat(null);
  }, [chatKey, setActiveChat]);

  useEffect(() => {
    if (unread) actions.markRead(chatKey);
  }, [unread, chatKey, actions]);

  useEffect(() => {
    end.current?.scrollIntoView({ block: 'end' });
  }, [thread.length, typing[chatKey]]);

  const profile = () => nav.push(isBlur ? { name: 'blurDetail', id } : { name: 'member', id });
  const revealed = !!conn?.revealed;

  if (!member && !conn)
    return (
      <Screen>
        <TopBar title="Chat" />
        <EmptyState icon={<MessageCircle className="size-7" />} title="This chat has ended" body="It’s no longer available." />
      </Screen>
    );

  return (
    <Screen>
      <TopBar
        title={
          <button type="button" onClick={profile} className="inline-flex items-center gap-2">
            {blur && !revealed ? <BlurOrb palette={blur.palette} className="size-8 rounded-full" /> : <Avatar src={member?.photos[0]?.src ?? blur?.photos?.[0]?.src} name={name} size={32} />}
            <span>{name}</span>
          </button>
        }
        subtitle={isBlur ? (revealed ? 'Revealed · Behind the Blur' : 'Behind the Blur · photos hidden') : member?.verified ? 'Verified · active today' : 'Active today'}
        right={
          <>
            <IconButton label={`View ${name}’s profile`} onClick={profile}>
              <UserRound className="size-[18px]" />
            </IconButton>
            <IconButton label="More options" onClick={() => setMenu(true)}>
              <MoreHorizontal className="size-5" />
            </IconButton>
          </>
        }
      />
      {isBlur && conn && (
        <div className="no-scrollbar flex shrink-0 gap-2 overflow-x-auto px-4 pb-2">
          <button type="button" onClick={() => nav.push({ name: 'connection', id })} className="brand-gradient inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[12.5px] font-semibold text-white">
            <Gamepad2 className="size-4" /> Games
          </button>
          <button type="button" onClick={() => nav.push({ name: 'game', id, game: 'photo' })} className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-line bg-white px-3.5 text-[12.5px] font-semibold">
            <LockOpen className="size-4 text-berry" /> {revealed ? 'Photos' : conn.myReveal === 'ready' ? 'Reveal status' : 'Reveal'}
          </button>
          {(['roulette', 'deep', 'voice'] as const).map((g) => (
            <button key={g} type="button" onClick={() => nav.push({ name: 'game', id, game: g })} className="inline-flex h-9 shrink-0 items-center rounded-full border border-line bg-white px-3.5 text-[12.5px] font-semibold">
              {g === 'roulette' ? 'Question Roulette' : g === 'deep' ? 'Deep Talk' : 'Voice Reveal'}
            </button>
          ))}
        </div>
      )}
      <Scroll className="border-t border-line px-4">
        <div className="flex min-h-full flex-col justify-end gap-2.5 py-4">
          {thread.length === 0 && (
            <div className="pb-6 text-center">
              <p className="font-serif text-[24px]">You matched with {name}</p>
              <p className="mt-1 text-[13px] text-mute">Break the ice — ask about their LORE.</p>
              <div className="mt-3 flex flex-col items-center gap-2">
                {[`Tell me more about your ${member?.lore[0] ? 'LORE answer' : 'weekend'} 👀`, 'Top song on repeat right now?'].map((s) => (
                  <button key={s} type="button" onClick={() => actions.sendMessage(chatKey, { type: 'text', text: s })} className="rounded-full border border-berry/25 bg-white px-4 py-2 text-[13px] font-semibold text-berry">
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}
          {thread.map((m) => (
            <Bubble key={m.id} m={m} onOpenEvent={(eid) => nav.push({ name: 'event', id: eid })} />
          ))}
          {typing[chatKey] && (
            <div className="flex w-16 items-center justify-center gap-1 rounded-[22px] rounded-bl-md border border-line bg-white py-3" aria-label={`${name} is typing`}>
              {[0, 1, 2].map((i) => (
                <motion.span key={i} className="size-1.5 rounded-full bg-mute" animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 0.9, delay: i * 0.15 }} />
              ))}
            </div>
          )}
          <div ref={end} />
        </div>
      </Scroll>
      <Composer chatKey={chatKey} />

      {isBlur ? (
        <SafetyMenu
          open={menu}
          onClose={() => setMenu(false)}
          id={id}
          name={name}
          kind="blur"
          extra={
            <ListRow
              icon={<X className="size-4" />}
              label="End connection"
              detail="Removes this chat for both of you"
              onClick={() => {
                setMenu(false);
                setUnmatch(true);
              }}
            />
          }
        />
      ) : (
        <SafetyMenu
          open={menu}
          onClose={() => setMenu(false)}
          id={id}
          name={name}
          extra={
            <ListRow
              icon={<X className="size-4" />}
              label="Unmatch"
              detail="Removes this chat for both of you"
              onClick={() => {
                setMenu(false);
                setUnmatch(true);
              }}
            />
          }
        />
      )}
      <Confirm
        open={unmatch}
        onClose={() => setUnmatch(false)}
        onConfirm={() => {
          if (isBlur) actions.endConnection(id);
          else actions.unmatch(id);
          nav.reset();
        }}
        title={isBlur ? `End connection with ${name}?` : `Unmatch ${name}?`}
        body="Your conversation will disappear for both of you."
        confirmLabel={isBlur ? 'End connection' : 'Unmatch'}
        danger
      />
    </Screen>
  );
}
