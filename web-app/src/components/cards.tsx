/** Reusable profile, compatibility, prompt, music, event and creator cards. */
import { CalendarDays, Heart, MapPin, MessageCircle, Pause, Play, Star, Ticket } from 'lucide-react';
import type { ReactNode } from 'react';
import { promptById } from '../data/prompts';
import { trackById } from '../data/music';
import { compactFollowers } from '../data/creators';
import { PREVIEW_SECONDS, toggleTrack, usePlayback } from '../lib/audio';
import { cx, dayNum, eventDate, monthShort } from '../lib/format';
import { img } from '../lib/images';
import type { Factor } from '../engine/compatibility';
import type { CommunityEvent, Creator, LoreAnswer, Track } from '../types';
import { InstagramIcon, TikTokIcon, TrackArt } from './Brand';
import { Button, ProgressRing, Tag } from './ui';

/* ——— LORE / prompt card ——— */

export function PromptCard({ lore, onComment, tone = 'light', footer }: { lore: LoreAnswer; onComment?: () => void; tone?: 'light' | 'dark'; footer?: ReactNode }) {
  const prompt = promptById(lore.promptId);
  return (
    <div className={cx('relative rounded-3xl p-5', tone === 'light' ? 'border border-line bg-white shadow-card' : 'glass')}>
      <p className={cx('text-[11px] font-bold tracking-[0.1em] uppercase', tone === 'light' ? 'text-berry' : 'text-peach')}>LORE · {prompt.text}</p>
      <p className={cx('mt-2 font-serif text-[23px] leading-[1.22]', onComment && 'pr-9')}>{lore.answer}</p>
      {onComment && (
        <button type="button" aria-label={`Comment on: ${prompt.text}`} onClick={onComment} className="absolute right-3 bottom-3 grid size-10 place-items-center rounded-full bg-blush text-berry transition active:scale-90">
          <MessageCircle className="size-[18px]" />
        </button>
      )}
      {footer}
    </div>
  );
}

/* ——— Music ——— */

export function Equaliser({ className = 'text-berry' }: { className?: string }) {
  return (
    <span className={cx('flex h-3.5 items-end gap-[2px]', className)} aria-hidden>
      {[0, 1, 2, 3].map((i) => (
        <span key={i} className="eq-bar w-[3px] rounded-full bg-current" style={{ height: '100%', animationDelay: `${i * -0.23}s`, animationDuration: `${0.6 + i * 0.13}s` }} />
      ))}
    </span>
  );
}

export function TrackRow({ trackId, label, tone = 'light', right }: { trackId: string; label?: string; tone?: 'light' | 'dark'; right?: ReactNode }) {
  const track = trackById(trackId);
  const playback = usePlayback();
  const playing = playback.id === track.id;
  return (
    <div className={cx('relative flex items-center gap-3 overflow-hidden rounded-2xl p-2.5', tone === 'light' ? 'border border-line bg-white' : 'glass')}>
      <button type="button" onClick={() => toggleTrack(track)} aria-label={`${playing ? 'Pause' : 'Play'} ${track.title} preview`} className="relative size-14 shrink-0 overflow-hidden rounded-xl">
        <TrackArt track={track} className="size-full" />
        <span className="absolute inset-0 grid place-items-center bg-black/20 text-white">{playing ? <Pause className="size-5 fill-current" /> : <Play className="size-5 fill-current" />}</span>
      </button>
      <div className="min-w-0 flex-1">
        {label && <p className={cx('text-[10px] font-bold tracking-[0.1em] uppercase', tone === 'light' ? 'text-mute' : 'text-white/55')}>{label}</p>}
        <p className="truncate text-[14px] font-bold">{track.title}</p>
        <p className={cx('truncate text-[12px]', tone === 'light' ? 'text-mute' : 'text-white/65')}>{track.artist}</p>
      </div>
      {playing && <Equaliser className={tone === 'light' ? 'text-berry' : 'text-peach'} />}
      {right}
      {playing && <span key={playback.startedAt} className="brand-gradient absolute bottom-0 left-0 h-[3px]" style={{ animation: `progress ${PREVIEW_SECONDS}s linear forwards` }} />}
    </div>
  );
}

export function TrackCard({ track, label }: { track: Track; label: string }) {
  const playback = usePlayback();
  const playing = playback.id === track.id;
  return (
    <button type="button" onClick={() => toggleTrack(track)} className="w-full text-left" aria-label={`${playing ? 'Pause' : 'Play'} ${label}: ${track.title}`}>
      <span className="relative block aspect-square overflow-hidden rounded-3xl shadow-card">
        <TrackArt track={track} className="size-full" />
        <span className="absolute right-2.5 bottom-2.5 grid size-10 place-items-center rounded-full bg-white/95 text-berry shadow-float">{playing ? <Pause className="size-4 fill-current" /> : <Play className="size-4 fill-current" />}</span>
        {playing && (
          <span className="absolute bottom-3.5 left-3.5">
            <Equaliser className="text-white" />
          </span>
        )}
      </span>
      <span className="mt-2 block text-[10px] font-bold tracking-[0.1em] text-mute uppercase">{label}</span>
      <span className="block truncate text-[14px] font-bold">{track.title}</span>
      <span className="block truncate text-[12px] text-mute">{track.artist}</span>
    </button>
  );
}

/* ——— Compatibility ——— */

export function ScoreRing({ score, size = 64, tone = 'light' }: { score: number; size?: number; tone?: 'light' | 'dark' }) {
  return (
    <ProgressRing value={score / 100} size={size} stroke={Math.max(4, size / 14)} tone={tone}>
      <span className="font-bold" style={{ fontSize: size * 0.26 }}>
        {score}
        <span style={{ fontSize: size * 0.16 }}>%</span>
      </span>
    </ProgressRing>
  );
}

export function FactorBars({ factors, tone = 'light' }: { factors: Factor[]; tone?: 'light' | 'dark' }) {
  return (
    <ul className="space-y-3">
      {factors.map((f) => (
        <li key={f.key}>
          <div className="flex justify-between text-[13px] font-semibold">
            <span>{f.label}</span>
            <span className={tone === 'light' ? 'text-berry' : 'text-peach'}>{Math.round(f.value * 100)}%</span>
          </div>
          <div className={cx('mt-1 h-1.5 overflow-hidden rounded-full', tone === 'light' ? 'bg-[#f1e2e5]' : 'bg-white/10')}>
            <div className="sunset-gradient h-full rounded-full transition-all duration-700" style={{ width: `${f.value * 100}%` }} />
          </div>
          <p className={cx('mt-1 text-[12px]', tone === 'light' ? 'text-mute' : 'text-white/60')}>{f.note}</p>
        </li>
      ))}
    </ul>
  );
}

export function CompatibilityCard({ score, title, body, onClick, tone = 'dark' }: { score: number; title: string; body: string; onClick?: () => void; tone?: 'light' | 'dark' }) {
  return (
    <button type="button" onClick={onClick} className={cx('flex w-full items-center gap-4 rounded-3xl p-4 text-left transition active:scale-[0.99]', tone === 'dark' ? 'glass' : 'border border-line bg-white shadow-card')}>
      <ScoreRing score={score} size={68} tone={tone} />
      <span className="min-w-0 flex-1">
        <span className="block text-[14px] leading-snug font-bold">{title}</span>
        <span className={cx('mt-1 block text-[12.5px] leading-snug', tone === 'dark' ? 'text-white/65' : 'text-mute')}>{body}</span>
      </span>
    </button>
  );
}

/* ——— Events ——— */

export function EventCard({ event, status, onOpen, onInterested, onGoing }: { event: CommunityEvent; status?: 'going' | 'interested'; onOpen: () => void; onInterested: () => void; onGoing: () => void }) {
  return (
    <article className="overflow-hidden rounded-3xl border border-line bg-white shadow-card">
      <button type="button" onClick={onOpen} className="relative block w-full text-left" aria-label={`View ${event.title}`}>
        <img src={img(event.image)} alt="" className="aspect-[16/9] w-full object-cover" />
        <span className="absolute top-3 left-3 grid w-12 rounded-2xl bg-white/95 py-1.5 text-center leading-none shadow">
          <span className="text-[18px] font-extrabold">{dayNum(event.start)}</span>
          <span className="text-[10px] font-bold text-berry uppercase">{monthShort(event.start)}</span>
        </span>
        <span className="absolute top-3 right-3">
          <Tag tone="white">{event.categories[0]}</Tag>
        </span>
      </button>
      <div className="p-4">
        <h3 className="font-serif text-[23px] leading-tight">
          <button type="button" onClick={onOpen} className="text-left">
            {event.title}
          </button>
        </h3>
        <p className="mt-1.5 flex items-center gap-1.5 text-[12.5px] font-medium text-ink-2">
          <CalendarDays className="size-3.5 text-berry" /> {eventDate(event.start)}
        </p>
        <p className="mt-1 flex items-center gap-1.5 text-[12.5px] font-medium text-ink-2">
          <MapPin className="size-3.5 text-berry" /> {event.venue}, {event.city}
        </p>
        <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-mute">{event.description}</p>
        <p className="mt-2 flex items-center gap-1.5 text-[12.5px] font-semibold">
          <Ticket className="size-3.5 text-mute" /> {event.price} <span className="font-normal text-mute">· {event.going + (status === 'going' ? 1 : 0)} going</span>
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Button size="sm" variant={status === 'interested' ? 'soft' : 'secondary'} aria-pressed={status === 'interested'} icon={<Star className={cx('size-4', status === 'interested' && 'fill-current')} />} onClick={onInterested}>
            Interested
          </Button>
          <Button size="sm" variant={status === 'going' ? 'primary' : 'outline'} aria-pressed={status === 'going'} icon={<Heart className={cx('size-4', status === 'going' && 'fill-current')} />} onClick={onGoing}>
            Going
          </Button>
        </div>
        <Button size="sm" variant="ghost" full className="mt-1.5 text-berry" onClick={onOpen}>
          View Details
        </Button>
      </div>
    </article>
  );
}

/* ——— Creators ——— */

export const PlatformLabel = ({ creator }: { creator: Creator }) => (
  <span className="inline-flex items-center gap-1">
    {creator.platform === 'TikTok' ? <TikTokIcon className="size-3.5" /> : <InstagramIcon className="size-3.5" />}
    {creator.platform} · {compactFollowers(creator.followers)}
  </span>
);

export function KnownBadge() {
  return <span className="brand-gradient inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold tracking-wide text-white uppercase">★ Known on WEB</span>;
}

export function CreatorCard({ creator, following, onOpen, onFollow }: { creator: Creator; following: boolean; onOpen: () => void; onFollow: () => void }) {
  return (
    <article className="flex gap-3 rounded-3xl border border-line bg-white p-3 shadow-card">
      <button type="button" onClick={onOpen} className="shrink-0" aria-label={`View ${creator.name}`}>
        <img src={img(creator.image)} alt="" className="h-[136px] w-[104px] rounded-2xl object-cover" />
      </button>
      <div className="flex min-w-0 flex-1 flex-col">
        <button type="button" onClick={onOpen} className="text-left">
          <KnownBadge />
          <span className="mt-1 block truncate font-serif text-[21px] leading-tight">{creator.name}</span>
          <span className="block text-[12px] text-mute">
            <PlatformLabel creator={creator} />
          </span>
          <span className="mt-1 line-clamp-2 text-[12.5px] leading-snug text-ink-2">{creator.bio}</span>
        </button>
        <div className="mt-auto flex items-center justify-between gap-2 pt-1.5">
          <span className="truncate text-[11px] font-medium text-berry">{creator.interests.slice(0, 2).join(' · ')}</span>
          <Button size="sm" variant={following ? 'soft' : 'dark'} className="h-8" onClick={onFollow} aria-pressed={following}>
            {following ? 'Following' : 'Follow'}
          </Button>
        </div>
      </div>
    </article>
  );
}
