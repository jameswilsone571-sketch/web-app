import { Crown, Lock } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { Sheet } from '../components/Sheet';
import { Button, ChipGroup, DualRange, Field, PlusBadge, SelectInput, Slider, ToggleRow } from '../components/ui';
import { DRINKING_PREF, GENDERS, INTENTIONS, INTERESTS, PLUS_PRESENTATIONS, SEXUALITIES, SMOKING_PREF } from '../data/options';
import { DEFAULT_FILTERS } from '../data/seed';
import { discoveryDeck } from '../engine/discovery';
import { useApp } from '../store/app';
import { useNav } from '../store/nav';
import type { Filters } from '../types';

const Group = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className="border-b border-line py-4 last:border-0">
    <p className="mb-2.5 text-[13px] font-bold">{title}</p>
    {children}
  </div>
);

/** WEB Plus presentation filter — also shown on the Plus page. */
export function PresentationFilter({ value, onChange, locked, onUnlock }: { value: string[]; onChange: (v: string[]) => void; locked: boolean; onUnlock: () => void }) {
  return (
    <div className="relative">
      <div className={locked ? 'pointer-events-none opacity-45 blur-[1.5px]' : ''} aria-hidden={locked}>
        <ChipGroup options={PLUS_PRESENTATIONS} value={value} onChange={onChange} />
      </div>
      {locked && (
        <div className="absolute inset-0 grid place-items-center">
          <Button size="sm" variant="dark" icon={<Lock className="size-3.5" />} onClick={onUnlock}>
            Unlock with WEB Plus
          </Button>
        </div>
      )}
    </div>
  );
}

export function FiltersSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { state, actions } = useApp();
  const nav = useNav();
  const [draft, setDraft] = useState<Filters>(state.filters);
  useEffect(() => {
    if (open) setDraft(state.filters);
  }, [open, state.filters]);
  const set = (patch: Partial<Filters>) => setDraft((d) => ({ ...d, ...patch }));
  const results = discoveryDeck({ ...state, filters: draft }).length;
  const plus = state.plan === 'plus';

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Filters"
      footer={
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => setDraft(structuredClone(DEFAULT_FILTERS))}>
            Reset
          </Button>
          <Button
            full
            onClick={() => {
              actions.setFilters(draft);
              onClose();
            }}
          >
            Show {results} {results === 1 ? 'person' : 'people'}
          </Button>
        </div>
      }
    >
      <p className="rounded-2xl bg-peach-soft px-3 py-2 text-[12px] font-medium text-[#8a2b09]">Standard Discover filters. Behind the Blur answers never change this feed.</p>
      <Group title="">
        <div className="space-y-5">
          <DualRange label="Age" min={18} max={40} low={draft.ageMin} high={draft.ageMax} onChange={(ageMin, ageMax) => set({ ageMin, ageMax })} display={`${draft.ageMin} – ${draft.ageMax >= 40 ? '40+' : draft.ageMax}`} />
          <Slider label="Distance" min={1} max={200} value={draft.distance} onChange={(distance) => set({ distance })} display={draft.distance >= 200 ? 'Anywhere' : `Up to ${draft.distance} miles`} />
        </div>
      </Group>
      <Group title="Relationship intentions">
        <ChipGroup options={INTENTIONS} value={draft.intentions} onChange={(intentions) => set({ intentions })} />
      </Group>
      <Group title="Interests">
        <ChipGroup options={INTERESTS} value={draft.interests} onChange={(interests) => set({ interests })} />
      </Group>
      <Group title="Gender">
        <ChipGroup options={GENDERS.filter((g) => g !== 'Prefer not to say')} value={draft.gender} onChange={(gender) => set({ gender })} />
      </Group>
      <Group title="Sexuality">
        <ChipGroup options={SEXUALITIES.filter((g) => g !== 'Prefer not to say')} value={draft.sexuality} onChange={(sexuality) => set({ sexuality })} />
      </Group>
      <Group title="Lifestyle">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Smoking">
            <SelectInput label="Smoking filter" value={draft.smoking} options={SMOKING_PREF} onChange={(smoking) => set({ smoking })} />
          </Field>
          <Field label="Drinking">
            <SelectInput label="Drinking filter" value={draft.drinking} options={DRINKING_PREF} onChange={(drinking) => set({ drinking })} />
          </Field>
          <Field label="Relationship style">
            <SelectInput label="Relationship style filter" value={draft.monogamy} options={['Any', 'Monogamous', 'Non-monogamous']} onChange={(monogamy) => set({ monogamy })} />
          </Field>
        </div>
        <ToggleRow label="Verified profiles only" checked={draft.verifiedOnly} onChange={(verifiedOnly) => set({ verifiedOnly })} />
      </Group>
      <div className="py-4">
        <p className="mb-2.5 flex items-center gap-2 text-[13px] font-bold">
          <Crown className="size-4 text-berry" /> Presentation <PlusBadge />
        </p>
        <PresentationFilter
          locked={!plus}
          value={draft.presentation}
          onChange={(presentation) => set({ presentation })}
          onUnlock={() => {
            onClose();
            nav.push({ name: 'plus' });
          }}
        />
        {plus && <ToggleRow label="At least 2 shared interests" hint="Enhanced discovery (Plus)" checked={draft.sharedInterestsOnly} onChange={(sharedInterestsOnly) => set({ sharedInterestsOnly })} />}
        <p className="mt-2 text-[11.5px] text-mute">Only uses presentation that people have chosen to show.</p>
      </div>
    </Sheet>
  );
}
