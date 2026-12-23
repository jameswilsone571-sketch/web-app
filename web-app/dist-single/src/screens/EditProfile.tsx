import { BookOpen, Disc3, HeartHandshake, Lock } from 'lucide-react';
import { useRef, type ReactNode } from 'react';
import { IdentityPicker, IntentionCards, InterestGrid, LifestyleFields, PhotoManager, PreferencesForm } from '../components/forms';
import { Footer, Screen, Scroll, TopBar } from '../components/Layout';
import { Button, ChipGroup, Field, ListRow, SelectInput, TextArea, TextInput } from '../components/ui';
import { CITIES, VALUES } from '../data/options';
import { useApp } from '../store/app';
import { useNav } from '../store/nav';
import type { Preferences } from '../types';

const SECTIONS = ['Photos', 'About', 'Identity', 'Looking for', 'Interests', 'Lifestyle', 'Preferences', 'More'];

export function EditProfileScreen() {
  const { state, actions, toast } = useApp();
  const nav = useNav();
  const { me } = state;
  const refs = useRef<Record<string, HTMLElement | null>>({});

  const updatePrefs = (patch: Partial<Preferences>) => {
    actions.updatePrefs(patch);
    const next = { ...state.prefs, ...patch };
    actions.setFilters({ ...state.filters, ageMin: next.ageMin, ageMax: next.ageMax, distance: next.distance });
  };

  const section = (title: string, children: ReactNode) => (
    <section
      ref={(el) => {
        refs.current[title] = el;
      }}
      className="scroll-mt-3 pt-6"
    >
      <h2 className="mb-3 font-serif text-[26px] leading-none">{title}</h2>
      {children}
    </section>
  );

  return (
    <Screen>
      <TopBar
        title="Edit profile"
        subtitle="Changes save automatically"
        right={
          <button type="button" className="text-[13px] font-bold text-berry" onClick={() => nav.push({ name: 'profilePreview' })}>
            Preview
          </button>
        }
      />
      <div className="no-scrollbar flex shrink-0 gap-1.5 overflow-x-auto border-b border-line px-4 pb-2.5">
        {SECTIONS.map((s) => (
          <button key={s} type="button" onClick={() => refs.current[s]?.scrollIntoView({ behavior: 'smooth', block: 'start' })} className="shrink-0 rounded-full bg-white px-3 py-1.5 text-[12px] font-semibold text-ink-2 ring-1 ring-line">
            {s}
          </button>
        ))}
      </div>
      <Scroll className="px-5 pb-10">
        {section('Photos', <PhotoManager photos={me.photos} onChange={(photos) => actions.updateMe({ photos })} />)}
        {section(
          'About',
          <div className="space-y-4">
            <Field label="First name">
              <TextInput value={me.name} maxLength={24} onChange={(e) => actions.updateMe({ name: e.target.value })} />
            </Field>
            <Field label="Bio">
              <TextArea aria-label="Bio" value={me.bio} maxLength={220} onChange={(e) => actions.updateMe({ bio: e.target.value })} />
            </Field>
            <Field label="Job or study">
              <TextInput value={me.job} onChange={(e) => actions.updateMe({ job: e.target.value })} />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="City">
                <SelectInput label="City" value={me.city} placeholder="Choose" options={CITIES.map((c) => c.name)} onChange={(city) => actions.updateMe({ city })} />
              </Field>
              <Field label="Area">
                <TextInput value={me.area} onChange={(e) => actions.updateMe({ area: e.target.value })} />
              </Field>
            </div>
          </div>,
        )}
        {section('Identity', <IdentityPicker value={me} onChange={(patch) => actions.updateMe(patch)} />)}
        {section(
          'Looking for',
          <>
            <IntentionCards value={me.intentions} onChange={(intentions) => actions.updateMe({ intentions })} />
            <p className="mt-4 mb-2 text-[13px] font-semibold text-ink-2">Values (up to 4)</p>
            <ChipGroup options={VALUES} max={4} value={me.values} onChange={(values) => actions.updateMe({ values })} />
          </>,
        )}
        {section('Interests', <InterestGrid value={me.interests} onChange={(interests) => actions.updateMe({ interests })} />)}
        {section('Lifestyle', <LifestyleFields value={me.lifestyle} onChange={(lifestyle) => actions.updateMe({ lifestyle })} />)}
        {section(
          'Preferences',
          <>
            <p className="mb-3 text-[12.5px] text-mute">Used by standard Discover.</p>
            <PreferencesForm prefs={state.prefs} onChange={updatePrefs} />
          </>,
        )}
        {section(
          'More',
          <div className="divide-y divide-line overflow-hidden rounded-3xl border border-line bg-white">
            <ListRow icon={<BookOpen className="size-4" />} label="LORE" detail={`${me.lore.length} answers`} onClick={() => nav.push({ name: 'lore', target: 'me' })} />
            <ListRow icon={<Disc3 className="size-4" />} label="On Repeat" onClick={() => nav.push({ name: 'onRepeat' })} />
            <ListRow icon={<HeartHandshake className="size-4" />} label="Personality-First profile" detail="Behind the Blur only" onClick={() => nav.push({ name: 'personality' })} />
            <ListRow icon={<Lock className="size-4" />} label="Privacy" onClick={() => nav.push({ name: 'settings', section: 'privacy' })} />
          </div>,
        )}
      </Scroll>
      <Footer>
        <Button
          full
          onClick={() => {
            toast('Profile saved', 'success');
            nav.pop();
          }}
        >
          Done
        </Button>
      </Footer>
    </Screen>
  );
}
