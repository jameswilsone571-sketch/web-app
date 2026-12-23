import { CalendarPlus, Check, ChevronLeft, ChevronRight, Flag, Link2, MapPin, MoonStar, Share2, Star, Ticket, Users } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Burst, InstagramIcon } from '../components/Brand';
import { EventCard } from '../components/cards';
import { Screen, Scroll } from '../components/Layout';
import { Sheet } from '../components/Sheet';
import { Avatar, Button, Chip, EmptyState, IconButton, Segmented, SuccessTick, Tag } from '../components/ui';
import { blurById } from '../data/blur';
import { eventById, EVENTS } from '../data/events';
import { memberById } from '../data/members';
import { CITIES, EVENT_CATEGORIES, MAIN_EVENT_CITIES } from '../data/options';
import { cx, downloadText, eventDate } from '../lib/format';
import { img } from '../lib/images';
import { useApp } from '../store/app';
import { useNav } from '../store/nav';
import type { CommunityEvent } from '../types';
import { CreatorsList } from './Creators';

const OTHER = 'Other UK';

function downloadIcs(e: CommunityEvent) {
  const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const start = new Date(e.start);
  const end = new Date(start.getTime() + 3 * 36e5);
  downloadText(
    `${e.id}.ics`,
    ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//WEB prototype//EN', 'BEGIN:VEVENT', `UID:${e.id}@web.example`, `DTSTAMP:${stamp(new Date())}`, `DTSTART:${stamp(start)}`, `DTEND:${stamp(end)}`, `SUMMARY:${e.title} (demo event)`, `LOCATION:${e.venue}\\, ${e.city}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n'),
    'text/calendar',
  );
}

function useRsvp() {
  const { state, actions, toast } = useApp();
  const [celebrate, setCelebrate] = useState<CommunityEvent | null>(null);
  const toggle = (e: CommunityEvent, status: 'going' | 'interested') => {
    if (state.rsvps[e.id] === status) {
      actions.rsvp(e.id, null);
      toast(status === 'going' ? 'RSVP removed' : 'Removed from interested');
    } else {
      actions.rsvp(e.id, status);
      if (status === 'going') setCelebrate(e);
      else toast('Saved as interested', 'success');
    }
  };
  const sheet = (
    <Sheet
      open={!!celebrate}
      onClose={() => setCelebrate(null)}
      title=""
      footer={
        <div className="flex gap-2">
          <Button
            variant="secondary"
            full
            icon={<CalendarPlus className="size-4" />}
            onClick={() => {
              if (celebrate) downloadIcs(celebrate);
              toast('Calendar file created', 'success');
            }}
          >
            Add to calendar
          </Button>
          <Button full onClick={() => setCelebrate(null)}>
            Done
          </Button>
        </div>
      }
    >
      {celebrate && (
        <div className="relative flex flex-col items-center pb-2 text-center">
          <Burst />
          <SuccessTick />
          <h2 className="mt-4 font-serif text-[34px] leading-none">You’re going!</h2>
          <p className="mt-2 text-[14px] font-semibold">{celebrate.title}</p>
          <p className="text-[13px] text-mute">
            {eventDate(celebrate.start, true)} · {celebrate.venue}
          </p>
          <p className="mt-3 text-[12px] text-mute">Demo RSVP — no ticket is booked and no one is notified.</p>
        </div>
      )}
    </Sheet>
  );
  return { toggle, sheet };
}

function Events() {
  const { state, actions, toast } = useApp();
  const nav = useNav();
  const [category, setCategory] = useState('All');
  const [cityPicker, setCityPicker] = useState(false);
  const { toggle, sheet } = useRsvp();
  const city = state.city || 'All';
  const inCity = EVENTS.filter((e) => city === 'All' || e.city === city);
  const list = inCity.filter((e) => category === 'All' || e.categories.includes(category)).sort((a, b) => a.start.localeCompare(b.start));
  const isOther = city !== 'All' && !MAIN_EVENT_CITIES.includes(city);
  const notified = state.flags['web-nights'];
  const cityRow = useRef<HTMLDivElement>(null);

  // keep the chosen city visible in the horizontal chip row
  useEffect(() => {
    const row = cityRow.current;
    const chip = row?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (row && chip) row.scrollLeft = Math.max(0, chip.offsetLeft - (row.clientWidth - chip.offsetWidth) / 2);
  }, [city]);

  return (
    <>
      <div ref={cityRow} className="no-scrollbar relative -mx-4 flex gap-2 overflow-x-auto px-4" role="group" aria-label="City">
        {['All', ...MAIN_EVENT_CITIES].map((c) => (
          <Chip key={c} selected={city === c} onClick={() => actions.setCity(c === 'All' ? '' : c)} className="shrink-0">
            {c === 'All' ? 'All UK' : c}
          </Chip>
        ))}
        <Chip selected={isOther} onClick={() => setCityPicker(true)} className="shrink-0">
          {isOther ? city : OTHER}
        </Chip>
      </div>
      <div className="no-scrollbar -mx-4 mt-2.5 flex gap-1.5 overflow-x-auto px-4 pb-1">
        {['All', ...EVENT_CATEGORIES].map((c) => (
          <button key={c} type="button" aria-pressed={category === c} onClick={() => setCategory(c)} className={cx('shrink-0 rounded-full px-3 py-1.5 text-[12px] font-semibold', category === c ? 'bg-ink text-white' : 'bg-[#f5e9eb] text-ink-2')}>
            {c}
          </button>
        ))}
      </div>

      <div className="mt-4 space-y-4">
        {list.map((e) => (
          <EventCard key={e.id} event={e} status={state.rsvps[e.id]} onOpen={() => nav.push({ name: 'event', id: e.id })} onInterested={() => toggle(e, 'interested')} onGoing={() => toggle(e, 'going')} />
        ))}
        {!list.length && (
          <div className="rounded-3xl border border-dashed border-berry/25 bg-white">
            <EmptyState
              icon={<MapPin className="size-7" />}
              title={isOther && !inCity.length ? `Nothing in ${city} yet` : 'No events in this filter'}
              body={isOther && !inCity.length ? 'Tell us you want WEB events here and we’ll let you know.' : 'Try another category or city.'}
              action={
                isOther && !inCity.length ? (
                  <Button
                    onClick={() => {
                      actions.setFlag(`want:${city}`);
                      toast(`Noted — we’ll tell you when ${city} has events`, 'success');
                    }}
                    disabled={state.flags[`want:${city}`]}
                  >
                    {state.flags[`want:${city}`] ? 'On the list ✓' : 'I want events here'}
                  </Button>
                ) : (
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setCategory('All');
                      actions.setCity('');
                    }}
                  >
                    Show all events
                  </Button>
                )
              }
            />
          </div>
        )}
      </div>

      <section className="blur-bg relative mt-4 overflow-hidden rounded-3xl text-white">
        <img src={img('ev_nights')} alt="" className="h-28 w-full object-cover opacity-70" />
        <div className="p-4">
          <p className="flex items-center gap-1.5 text-[11px] font-bold tracking-[0.12em] text-peach uppercase">
            <MoonStar className="size-3.5" /> Coming soon
          </p>
          <h3 className="mt-1 font-serif text-[26px] leading-tight">WEB-hosted nights</h3>
          <p className="mt-1 text-[13px] text-white/70">Our own club nights and socials, with hosts, quiet corners and member-only early access.</p>
          <Button
            variant="light"
            size="sm"
            className="mt-3"
            icon={notified ? <Check className="size-4" /> : undefined}
            onClick={() => {
              actions.setFlag('web-nights', !notified);
              toast(notified ? 'Notification turned off' : 'We’ll let you know', 'success');
            }}
          >
            {notified ? 'You’re on the list' : 'Notify me'}
          </Button>
        </div>
      </section>
      <p className="py-4 text-center text-[11px] text-mute">All events shown are illustrative examples for this prototype, not confirmed real events.</p>

      <Sheet open={cityPicker} onClose={() => setCityPicker(false)} title="Other UK locations">
        <div className="grid grid-cols-2 gap-2">
          {CITIES.filter((c) => !MAIN_EVENT_CITIES.includes(c.name)).map((c) => (
            <Button
              key={c.name}
              variant={city === c.name ? 'primary' : 'secondary'}
              onClick={() => {
                actions.setCity(c.name);
                setCategory('All');
                setCityPicker(false);
              }}
            >
              {c.name}
            </Button>
          ))}
        </div>
      </Sheet>
      {sheet}
    </>
  );
}

export function CommunityTab() {
  const { state } = useApp();
  const nav = useNav();
  const segment = nav.segments.community;
  return (
    <div className="flex h-full min-h-0 flex-col bg-cream">
      <div className="app-scroll min-h-0 flex-1 px-4 pb-4">
        <header className="safe-top pt-3 pb-4">
          <h1 className="font-serif text-[34px] leading-none">Community</h1>
          <p className="mt-1.5 text-[14px] text-mute">Meet your people. Find your community.</p>
        </header>
        <button type="button" onClick={() => nav.push({ name: 'connectWeb' })} className="mb-3 flex w-full items-center gap-3 rounded-3xl border border-line bg-white p-3.5 text-left shadow-card">
          <span className="sunset-gradient grid size-11 shrink-0 place-items-center rounded-2xl text-white">
            {state.instagram.status === 'done' ? <InstagramIcon className="size-5" /> : <Link2 className="size-5" />}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[11px] font-bold tracking-[0.1em] text-berry uppercase">Connect Your Web</span>
            <span className="block text-[13px] leading-snug font-semibold">{state.instagram.status === 'done' ? 'You have 8 mutual Instagram connections.' : 'Find familiar faces and discover shared connections.'}</span>
          </span>
          <ChevronRight className="size-4 shrink-0 text-mute" />
        </button>
        <div className="mb-3">
          <Segmented value={segment} onChange={(v) => nav.setSegment('community', v)} options={[{ id: 'events', label: 'Events' }, { id: 'creators', label: 'Known Users' }]} />
        </div>
        {segment === 'events' ? <Events /> : <CreatorsList />}
      </div>
    </div>
  );
}

export function EventScreen({ id }: { id: string }) {
  const { state, actions, openReport, toast } = useApp();
  const nav = useNav();
  const [share, setShare] = useState(false);
  const { toggle, sheet } = useRsvp();
  const e = eventById(id);
  if (!e) return null;
  const status = state.rsvps[id];
  const chats = [
    ...state.matches.map((m) => ({ key: `m:${m.memberId}`, name: memberById(m.memberId)?.name ?? '', src: memberById(m.memberId)?.photos[0]?.src })),
    ...Object.values(state.connections)
      .filter((c) => c.answers.length >= 5)
      .map((c) => ({ key: `b:${c.id}`, name: blurById(c.id)?.displayName ?? '', src: undefined })),
  ];

  const Info = ({ icon, title, sub }: { icon: React.ReactNode; title: string; sub?: string }) => (
    <div className="flex items-start gap-3">
      <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-blush text-berry">{icon}</span>
      <div>
        <p className="text-[14px] font-bold">{title}</p>
        {sub && <p className="text-[12.5px] text-mute">{sub}</p>}
      </div>
    </div>
  );

  return (
    <Screen>
      <Scroll>
        <div className="relative">
          <img src={img(e.image)} alt="" className="aspect-[4/3] w-full object-cover" />
          <div className="safe-top absolute inset-x-0 top-0 flex justify-between px-4 pt-3">
            <IconButton label="Back" onClick={nav.pop} className="bg-white/95 text-ink shadow">
              <ChevronLeft className="size-5" />
            </IconButton>
            <IconButton label="Share to a chat" onClick={() => setShare(true)} className="bg-white/95 text-ink shadow">
              <Share2 className="size-[18px]" />
            </IconButton>
          </div>
        </div>
        <div className="relative -mt-6 rounded-t-[30px] bg-cream px-5 pt-5 pb-8">
          <div className="flex flex-wrap gap-1.5">
            {e.categories.map((c) => (
              <Tag key={c} tone="peach">
                {c}
              </Tag>
            ))}
          </div>
          <h1 className="mt-2.5 font-serif text-[34px] leading-[1.05]">{e.title}</h1>
          <p className="mt-1 text-[14px] text-mute">{e.subtitle}</p>
          <div className="mt-5 space-y-3.5">
            <Info icon={<CalendarPlus className="size-5" />} title={eventDate(e.start, true)} />
            <Info icon={<MapPin className="size-5" />} title={`${e.venue}, ${e.city}`} sub={e.address} />
            <Info icon={<Ticket className="size-5" />} title={e.price === 'Free' ? 'Free entry' : `${e.price} (placeholder price)`} sub={`Hosted by ${e.host}`} />
            <Info icon={<Users className="size-5" />} title={`${e.going + (status === 'going' ? 1 : 0)} going`} sub={status === 'going' ? 'Including you' : status === 'interested' ? 'You’re interested' : 'Come solo — lots of people do'} />
          </div>
          <p className="mt-5 text-[14.5px] leading-relaxed">{e.description}</p>
          <h2 className="mt-5 mb-2 text-[13px] font-bold tracking-[0.08em] text-mute uppercase">What to expect</h2>
          <ul className="space-y-2">
            {e.expect.map((x) => (
              <li key={x} className="flex gap-2 text-[14px]">
                <Check className="mt-0.5 size-4 shrink-0 text-berry" /> {x}
              </li>
            ))}
          </ul>
          <h2 className="mt-5 mb-1.5 text-[13px] font-bold tracking-[0.08em] text-mute uppercase">Accessibility</h2>
          <p className="text-[14px]">{e.access}</p>
          <p className="mt-5 rounded-2xl bg-peach-soft px-3.5 py-2.5 text-[12px] font-medium text-[#8a2b09]">Illustrative demo event — not a confirmed real event. Venue names are fictional.</p>
          <button
            type="button"
            className="mt-4 flex items-center gap-1.5 text-[13px] font-semibold text-mute"
            onClick={() => openReport({ id: e.id, name: e.title, kind: 'event' })}
          >
            <Flag className="size-4" /> Report this event
          </button>
        </div>
      </Scroll>
      <div className="safe-bottom flex shrink-0 gap-2 border-t border-line bg-cream px-5 py-3">
        <Button variant={status === 'interested' ? 'soft' : 'secondary'} size="lg" aria-pressed={status === 'interested'} icon={<Star className={cx('size-5', status === 'interested' && 'fill-current')} />} onClick={() => toggle(e, 'interested')}>
          Interested
        </Button>
        <Button size="lg" full variant={status === 'going' ? 'dark' : 'primary'} aria-pressed={status === 'going'} icon={status === 'going' ? <Check className="size-5" /> : undefined} onClick={() => toggle(e, 'going')}>
          {status === 'going' ? 'You’re going' : 'Going'}
        </Button>
      </div>
      <Sheet open={share} onClose={() => setShare(false)} title="Share this event">
        <div className="space-y-2">
          {chats.map((c) => (
            <button
              key={c.key}
              type="button"
              onClick={() => {
                actions.sendMessage(c.key, { type: 'event', ref: e.id });
                setShare(false);
                toast(`Sent to ${c.name}`, 'success');
              }}
              className="flex w-full items-center gap-3 rounded-2xl border border-line bg-white p-3 text-left"
            >
              <Avatar src={c.src} name={c.name} size={40} />
              <span className="flex-1 font-bold">{c.name}</span>
              <span className="text-[12px] font-bold text-berry">Send</span>
            </button>
          ))}
          <Button
            variant="secondary"
            full
            onClick={() => {
              void navigator.clipboard?.writeText(`https://web.example/events/${e.id}`).catch(() => {});
              toast('Link copied (demo link)', 'success');
              setShare(false);
            }}
          >
            Copy link
          </Button>
        </div>
      </Sheet>
      {sheet}
    </Screen>
  );
}
