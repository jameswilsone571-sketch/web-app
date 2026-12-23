/** Profile editing building blocks, shared by onboarding and Edit Profile. */
import { BookOpen, Camera, ChevronLeft, ChevronRight, Clapperboard, Dumbbell, Gamepad2, ImagePlus, Leaf, MoonStar, Music, Palette, Plane, Shirt, Users, UtensilsCrossed, X } from 'lucide-react';
import { motion } from 'motion/react';
import { useRef, useState, type ReactNode } from 'react';
import { CHILDREN, CHILDREN_PREF, DRINKING, DRINKING_PREF, GENDERS, INTENTIONS, INTERESTS, MONOGAMY, MONOGAMY_PREF, PRESENTATIONS, PRONOUNS, SEXUALITIES, SMOKING, SMOKING_PREF, VALUES } from '../data/options';
import { DEMO_ME } from '../data/seed';
import { cx, uid } from '../lib/format';
import { img } from '../lib/images';
import type { DatingProfile, Lifestyle, Photo, Preferences } from '../types';
import { ChipGroup, DualRange, Field, SelectInput, Slider, TextInput, Toggle } from './ui';

/* ——— Photos ——— */

function resizeImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      const scale = Math.min(1, 900 / Math.max(image.width, image.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(image.width * scale);
      canvas.height = Math.round(image.height * scale);
      canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', 0.8));
    };
    image.onerror = () => reject(new Error('Unsupported image'));
    image.src = url;
  });
}

export function PhotoManager({ photos, onChange, max = 6 }: { photos: Photo[]; onChange: (p: Photo[]) => void; max?: number }) {
  const input = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState<number | null>(null);
  const [error, setError] = useState('');

  const move = (from: number, to: number) => {
    if (to < 0 || to >= photos.length || from === to) return;
    const next = [...photos];
    const [p] = next.splice(from, 1);
    next.splice(to, 0, p);
    onChange(next);
  };

  const addFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setError('');
    const room = max - photos.length;
    try {
      const added = await Promise.all([...files].slice(0, room).map(async (f) => ({ id: uid(), src: await resizeImage(f) })));
      onChange([...photos, ...added]);
    } catch {
      setError('That file couldn’t be read. Try a JPG or PNG.');
    }
  };

  const samples = DEMO_ME.photos.filter((s) => !photos.some((p) => p.src === s.src)).slice(0, max - photos.length);

  return (
    <div>
      <div className="grid grid-cols-3 gap-2.5">
        {Array.from({ length: max }, (_, i) => {
          const p = photos[i];
          if (!p)
            return (
              <button key={`empty-${i}`} type="button" onClick={() => input.current?.click()} className="grid aspect-[4/5] place-items-center rounded-2xl border-2 border-dashed border-berry/25 bg-white text-berry transition active:scale-95" aria-label={`Add photo ${i + 1}`}>
                <ImagePlus className="size-6" />
              </button>
            );
          return (
            <motion.div
              layout
              key={p.id}
              draggable
              onDragStart={() => setDrag(i)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (drag !== null) move(drag, i);
                setDrag(null);
              }}
              className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-blush"
            >
              <img src={img(p.src)} alt={`Your photo ${i + 1}`} className="size-full object-cover" />
              {i === 0 && <span className="absolute top-1.5 left-1.5 rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-bold text-berry">Main</span>}
              <button type="button" aria-label={`Remove photo ${i + 1}`} onClick={() => onChange(photos.filter((x) => x.id !== p.id))} className="absolute top-1.5 right-1.5 grid size-6 place-items-center rounded-full bg-night/65 text-white">
                <X className="size-3.5" />
              </button>
              <div className="absolute inset-x-1.5 bottom-1.5 flex justify-between">
                <button type="button" aria-label={`Move photo ${i + 1} earlier`} disabled={i === 0} onClick={() => move(i, i - 1)} className="grid size-6 place-items-center rounded-full bg-white/90 text-ink disabled:invisible">
                  <ChevronLeft className="size-3.5" />
                </button>
                <button type="button" aria-label={`Move photo ${i + 1} later`} disabled={i === photos.length - 1} onClick={() => move(i, i + 1)} className="grid size-6 place-items-center rounded-full bg-white/90 text-ink disabled:invisible">
                  <ChevronRight className="size-3.5" />
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>
      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          void addFiles(e.target.files);
          e.target.value = '';
        }}
      />
      <div className="mt-2.5 flex items-center justify-between gap-3 text-[12px] text-mute">
        <span>
          {photos.length}/{max} · drag or use arrows to reorder
        </span>
        {samples.length > 0 && (
          <button type="button" className="font-bold text-berry" onClick={() => onChange([...photos, ...samples])}>
            Use sample photos
          </button>
        )}
      </div>
      {error && <p className="mt-1 text-[12px] font-medium text-ember">{error}</p>}
    </div>
  );
}

/* ——— Identity ——— */

type IdentityValue = Pick<DatingProfile, 'pronouns' | 'gender' | 'sexuality' | 'presentation' | 'show' | 'genderOther' | 'sexualityOther' | 'presentationOther'>;

const PNTS = 'Prefer not to say';

function nextSelection(current: string[], option: string): string[] {
  if (current.includes(option)) return current.filter((x) => x !== option);
  if (option === PNTS) return [PNTS];
  return [...current.filter((x) => x !== PNTS), option];
}

function OptionCards({ options, value, onToggle }: { options: string[]; value: string[]; onToggle: (o: string) => void }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {options.map((o) => {
        const on = value.includes(o);
        return (
          <button key={o} type="button" aria-pressed={on} onClick={() => onToggle(o)} className={cx('flex min-h-12 items-center justify-between gap-2 rounded-2xl border px-3 py-2 text-left text-[13px] leading-tight font-semibold transition active:scale-[0.97]', on ? 'border-berry bg-blush text-berry' : 'border-line bg-white text-ink-2')}>
            {o}
            <span className={cx('size-4 shrink-0 rounded-full border-2', on ? 'border-[5px] border-berry' : 'border-[#d9c6cc]')} />
          </button>
        );
      })}
    </div>
  );
}

function IdentityBlock({ title, note, shown, onShown, children }: { title: string; note?: string; shown: boolean; onShown: (v: boolean) => void; children: ReactNode }) {
  return (
    <section className="rounded-3xl border border-line bg-white/60 p-3.5">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <h3 className="text-[15px] font-bold">{title}</h3>
          {note && <p className="text-[12px] text-mute">{note}</p>}
        </div>
        <label className="flex shrink-0 items-center gap-2 text-[11px] font-semibold text-mute">
          {shown ? 'Shown' : 'Hidden'}
          <Toggle checked={shown} onChange={onShown} label={`Show ${title.toLowerCase()} on my profile`} />
        </label>
      </div>
      {children}
    </section>
  );
}

export function IdentityPicker({ value, onChange }: { value: IdentityValue; onChange: (patch: Partial<IdentityValue>) => void }) {
  const show = (field: keyof IdentityValue['show'], v: boolean) => onChange({ show: { ...value.show, [field]: v } });
  return (
    <div className="space-y-4">
      <IdentityBlock title="Pronouns" shown={value.show.pronouns} onShown={(v) => show('pronouns', v)}>
        <ChipGroup single options={PRONOUNS} value={value.pronouns ? [value.pronouns] : []} onChange={(v) => onChange({ pronouns: v[0] ?? '' })} />
      </IdentityBlock>
      <IdentityBlock title="Gender" note="Choose all that fit" shown={value.show.gender} onShown={(v) => show('gender', v)}>
        <OptionCards options={GENDERS} value={value.gender} onToggle={(o) => onChange({ gender: nextSelection(value.gender, o) })} />
        {value.gender.includes('Another identity') && <TextInput className="mt-2" placeholder="Describe your gender (optional)" aria-label="Describe your gender" value={value.genderOther} onChange={(e) => onChange({ genderOther: e.target.value })} />}
      </IdentityBlock>
      <IdentityBlock title="Sexuality" note="Choose all that fit" shown={value.show.sexuality} onShown={(v) => show('sexuality', v)}>
        <OptionCards options={SEXUALITIES} value={value.sexuality} onToggle={(o) => onChange({ sexuality: nextSelection(value.sexuality, o) })} />
        {value.sexuality.includes('Another identity') && <TextInput className="mt-2" placeholder="Describe your sexuality (optional)" aria-label="Describe your sexuality" value={value.sexualityOther} onChange={(e) => onChange({ sexualityOther: e.target.value })} />}
      </IdentityBlock>
      <IdentityBlock title="Presentation" note="Optional — skip if labels aren’t your thing" shown={value.show.presentation} onShown={(v) => show('presentation', v)}>
        <OptionCards options={PRESENTATIONS} value={value.presentation} onToggle={(o) => onChange({ presentation: nextSelection(value.presentation, o) })} />
        {value.presentation.includes('Self-described') && <TextInput className="mt-2" placeholder="In your own words" aria-label="Describe your presentation" value={value.presentationOther} onChange={(e) => onChange({ presentationOther: e.target.value })} />}
      </IdentityBlock>
    </div>
  );
}

/** Identity labels as shown to other people — hidden fields never appear. */
export function visibleIdentity(p: IdentityValue) {
  const pick = (values: string[], other: string, show: boolean) =>
    show ? values.filter((v) => v !== PNTS).map((v) => ((v === 'Another identity' || v === 'Self-described') && other ? other : v)) : [];
  return {
    gender: pick(p.gender, p.genderOther, p.show.gender),
    sexuality: pick(p.sexuality, p.sexualityOther, p.show.sexuality),
    presentation: pick(p.presentation, p.presentationOther, p.show.presentation),
    pronouns: p.show.pronouns ? p.pronouns : '',
  };
}

/* ——— Intentions & interests ——— */

const INTENTION_HINTS: Record<string, string> = {
  'Serious relationship': 'Something with a future',
  'Casual dating': 'Fun, honest, low pressure',
  Friendship: 'New queer mates',
  'Queer connections': 'Community first',
  Exploring: 'Seeing what feels right',
  Unsure: 'Figuring it out',
};

export function IntentionCards({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {INTENTIONS.map((o) => {
        const on = value.includes(o);
        return (
          <button key={o} type="button" aria-pressed={on} onClick={() => onChange(on ? value.filter((x) => x !== o) : [...value, o])} className={cx('rounded-2xl border p-3 text-left transition active:scale-[0.97]', on ? 'border-berry bg-blush' : 'border-line bg-white')}>
            <span className={cx('block text-[13.5px] leading-tight font-bold', on && 'text-berry')}>{o}</span>
            <span className="mt-0.5 block text-[11.5px] text-mute">{INTENTION_HINTS[o]}</span>
          </button>
        );
      })}
    </div>
  );
}

export const INTEREST_ICONS: Record<string, typeof Music> = {
  Music, Travel: Plane, Fitness: Dumbbell, Art: Palette, Food: UtensilsCrossed, Reading: BookOpen, Gaming: Gamepad2, Movies: Clapperboard,
  Fashion: Shirt, Nightlife: MoonStar, Photography: Camera, Nature: Leaf, 'Social activities': Users,
};

export function InterestGrid({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {INTERESTS.map((o) => {
        const Icon = INTEREST_ICONS[o] ?? Music;
        const on = value.includes(o);
        return (
          <button key={o} type="button" aria-pressed={on} onClick={() => onChange(on ? value.filter((x) => x !== o) : [...value, o])} className={cx('flex aspect-square flex-col items-center justify-center gap-2 rounded-2xl border p-1.5 text-center text-[12px] leading-tight font-semibold transition active:scale-95', on ? 'brand-gradient border-transparent text-white shadow-float' : 'border-line bg-white text-ink-2')}>
            <Icon className="size-6" strokeWidth={1.8} />
            {o}
          </button>
        );
      })}
    </div>
  );
}

/* ——— Lifestyle & preferences ——— */

export function LifestyleFields({ value, onChange }: { value: Lifestyle; onChange: (v: Lifestyle) => void }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <Field label="Smoking">
        <SelectInput label="Smoking" placeholder="Choose" value={value.smoking} options={SMOKING} onChange={(v) => onChange({ ...value, smoking: v })} />
      </Field>
      <Field label="Drinking">
        <SelectInput label="Drinking" placeholder="Choose" value={value.drinking} options={DRINKING} onChange={(v) => onChange({ ...value, drinking: v })} />
      </Field>
      <Field label="Children">
        <SelectInput label="Children" placeholder="Choose" value={value.children} options={CHILDREN} onChange={(v) => onChange({ ...value, children: v })} />
      </Field>
      <Field label="Relationship style">
        <SelectInput label="Relationship style" placeholder="Choose" value={value.monogamy} options={MONOGAMY} onChange={(v) => onChange({ ...value, monogamy: v })} />
      </Field>
    </div>
  );
}

export function PreferencesForm({ prefs, onChange }: { prefs: Preferences; onChange: (p: Partial<Preferences>) => void }) {
  return (
    <div className="space-y-6">
      <DualRange label="Age range" min={18} max={40} low={prefs.ageMin} high={prefs.ageMax} onChange={(ageMin, ageMax) => onChange({ ageMin, ageMax })} display={`${prefs.ageMin} – ${prefs.ageMax >= 40 ? '40+' : prefs.ageMax}`} />
      <Slider label="Maximum distance" min={5} max={200} value={prefs.distance} onChange={(distance) => onChange({ distance })} display={prefs.distance >= 200 ? 'Anywhere' : `${prefs.distance} miles`} />
      <div>
        <p className="mb-2 text-[13px] font-semibold text-ink-2">Looking for</p>
        <IntentionCards value={prefs.intentions} onChange={(intentions) => onChange({ intentions })} />
      </div>
      <div>
        <p className="mb-2 text-[13px] font-semibold text-ink-2">Relationship values (up to 4)</p>
        <ChipGroup options={VALUES} max={4} value={prefs.values} onChange={(values) => onChange({ values })} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Their smoking">
          <SelectInput label="Smoking preference" value={prefs.smoking} options={SMOKING_PREF} onChange={(smoking) => onChange({ smoking })} />
        </Field>
        <Field label="Their drinking">
          <SelectInput label="Drinking preference" value={prefs.drinking} options={DRINKING_PREF} onChange={(drinking) => onChange({ drinking })} />
        </Field>
        <Field label="Children">
          <SelectInput label="Children preference" value={prefs.children} options={CHILDREN_PREF} onChange={(children) => onChange({ children })} />
        </Field>
        <Field label="Relationship style">
          <SelectInput label="Relationship style preference" value={prefs.monogamy} options={MONOGAMY_PREF} onChange={(monogamy) => onChange({ monogamy })} />
        </Field>
      </div>
    </div>
  );
}
