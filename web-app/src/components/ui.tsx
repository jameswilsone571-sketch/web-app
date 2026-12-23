import { BadgeCheck, Check, ChevronRight, Crown } from 'lucide-react';
import { motion } from 'motion/react';
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from 'react';
import { img } from '../lib/images';
import { cx } from '../lib/format';

/* ——— Buttons ——— */

const variants = {
  primary: 'brand-gradient text-white shadow-[0_10px_24px_-12px_rgba(165,0,98,0.7)]',
  secondary: 'bg-white text-ink border border-line shadow-[0_1px_2px_rgba(60,10,35,0.05)]',
  soft: 'bg-blush text-berry',
  outline: 'border border-berry/25 text-berry bg-white',
  ghost: 'text-ink-2 hover:bg-black/5',
  dark: 'bg-ink text-white',
  light: 'bg-white text-berry',
  glass: 'glass text-white',
  danger: 'bg-white border border-ember/30 text-ember',
} as const;

const sizes = { sm: 'h-9 min-h-9 px-3.5 text-[13px]', md: 'h-12 min-h-12 px-5 text-[15px]', lg: 'h-14 min-h-14 px-6 text-base' };

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
  full?: boolean;
  icon?: ReactNode;
}

export function Button({ variant = 'primary', size = 'md', full, icon, children, className, ...props }: ButtonProps) {
  return (
    <button
      type="button"
      className={cx(
        'inline-flex items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap transition active:scale-[0.97] disabled:opacity-40 disabled:active:scale-100',
        variants[variant],
        sizes[size],
        // full buttons must be able to shrink when they sit in a row beside another button
        full ? 'w-full min-w-0' : 'shrink-0',
        className,
      )}
      {...props}
    >
      {icon}
      {children}
    </button>
  );
}

export function IconButton({ label, children, className, badge, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string; badge?: number }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cx('relative grid size-10 shrink-0 place-items-center rounded-full transition active:scale-90', className ?? 'bg-white text-ink border border-line')}
      {...props}
    >
      {children}
      {!!badge && <span className="absolute -top-0.5 -right-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-ember px-1 text-[10px] font-bold text-white">{badge}</span>}
    </button>
  );
}

/* ——— Chips & choices ——— */

export function Chip({ selected, children, onClick, tone = 'light', className, disabled }: { selected?: boolean; children: ReactNode; onClick?: () => void; tone?: 'light' | 'dark'; className?: string; disabled?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      disabled={disabled}
      onClick={onClick}
      className={cx(
        'inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition active:scale-95 disabled:opacity-40',
        tone === 'light' && (selected ? 'border-berry bg-berry text-white' : 'border-line bg-white text-ink-2'),
        tone === 'dark' && (selected ? 'border-white bg-white text-plum' : 'border-white/15 bg-white/5 text-white/80'),
        className,
      )}
    >
      {selected && <Check className="size-3.5" strokeWidth={3} />}
      {children}
    </button>
  );
}

export function ChipGroup({ options, value, onChange, max, tone, single }: { options: readonly string[]; value: string[]; onChange: (v: string[]) => void; max?: number; tone?: 'light' | 'dark'; single?: boolean }) {
  const toggle = (o: string) => {
    if (value.includes(o)) onChange(value.filter((x) => x !== o));
    else if (single) onChange([o]);
    else if (!max || value.length < max) onChange([...value, o]);
  };
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <Chip key={o} tone={tone} selected={value.includes(o)} disabled={!single && !!max && value.length >= max && !value.includes(o)} onClick={() => toggle(o)}>
          {o}
        </Chip>
      ))}
    </div>
  );
}

export function Tag({ children, tone = 'blush', icon }: { children: ReactNode; tone?: 'blush' | 'peach' | 'white' | 'glass' | 'ink' | 'outline'; icon?: ReactNode }) {
  const tones = {
    blush: 'bg-blush text-berry',
    peach: 'bg-peach-soft text-[#a8320b]',
    white: 'bg-white/90 text-ink',
    glass: 'bg-white/10 text-white/90 border border-white/10',
    ink: 'bg-ink text-white',
    outline: 'border border-line bg-white text-ink-2',
  };
  return (
    <span className={cx('inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[12px] font-medium', tones[tone])}>
      {icon}
      {children}
    </span>
  );
}

export function Segmented<T extends string>({ options, value, onChange, tone = 'light' }: { options: { id: T; label: string; count?: number }[]; value: T; onChange: (v: T) => void; tone?: 'light' | 'dark' }) {
  return (
    <div className={cx('flex rounded-full p-1', tone === 'light' ? 'bg-[#f3e7e8]' : 'bg-white/8 border border-white/10')} role="tablist">
      {options.map((o) => {
        const active = o.id === value;
        return (
          <button key={o.id} type="button" role="tab" aria-selected={active} onClick={() => onChange(o.id)} className="relative flex-1 rounded-full px-2 py-2 text-[13px] font-semibold">
            {active && <motion.span layoutId={`seg-${tone}-${options.map((x) => x.id).join('')}`} className="absolute inset-0 rounded-full bg-white shadow-sm" transition={{ type: 'spring', stiffness: 420, damping: 36 }} />}
            <span className={cx('relative whitespace-nowrap', active ? 'text-ink' : tone === 'light' ? 'text-mute' : 'text-white/70')}>
              {o.label}
              {!!o.count && <span className={cx('ml-1.5 rounded-full px-1.5 text-[11px]', active ? 'bg-blush text-berry' : 'bg-black/10')}>{o.count}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* ——— Form controls ——— */

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)} className={cx('relative h-7 w-12 shrink-0 rounded-full transition', checked ? 'bg-berry' : 'bg-[#dccbd0]')}>
      <span className={cx('absolute top-0.5 size-6 rounded-full bg-white shadow transition-all', checked ? 'left-[22px]' : 'left-0.5')} />
    </button>
  );
}

export function ToggleRow({ label, hint, checked, onChange }: { label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center gap-4 py-3">
      <div className="min-w-0 flex-1">
        <p className="text-[14px] font-semibold">{label}</p>
        {hint && <p className="mt-0.5 text-[12px] leading-snug text-mute">{hint}</p>}
      </div>
      <Toggle checked={checked} onChange={onChange} label={label} />
    </div>
  );
}

export function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[13px] font-semibold text-ink-2">{label}</span>
      {children}
      {error ? <span className="mt-1 block text-[12px] font-medium text-ember">{error}</span> : hint ? <span className="mt-1 block text-[12px] text-mute">{hint}</span> : null}
    </label>
  );
}

const inputClass = 'w-full rounded-2xl border border-line bg-white px-4 text-[15px] text-ink placeholder:text-mute/60 focus:border-berry focus:outline-none';

export function TextInput({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cx(inputClass, 'h-12', className)} {...props} />;
}

export function TextArea({ className, value, maxLength = 200, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <div className="relative">
      <textarea className={cx(inputClass, 'min-h-[92px] resize-none py-3 pb-6 leading-relaxed', className)} value={value} maxLength={maxLength} {...props} />
      <span className="pointer-events-none absolute right-3 bottom-2.5 text-[11px] text-mute">
        {String(value ?? '').length}/{maxLength}
      </span>
    </div>
  );
}

export function SelectInput({ value, options, onChange, placeholder, label }: { value: string; options: readonly string[]; onChange: (v: string) => void; placeholder?: string; label: string }) {
  return (
    <div className="relative">
      <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className={cx(inputClass, 'h-12 appearance-none pr-10', !value && 'text-mute')}>
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
      <ChevronRight className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 rotate-90 text-mute" />
    </div>
  );
}

export function Slider({ min, max, value, onChange, label, display }: { min: number; max: number; value: number; onChange: (v: number) => void; label: string; display: string }) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <span className="text-[13px] font-semibold text-ink-2">{label}</span>
        <span className="text-[13px] font-bold text-berry">{display}</span>
      </div>
      <div className="relative">
        <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-[#f1e2e5]" />
        <div className="brand-gradient absolute top-1/2 left-0 h-1.5 -translate-y-1/2 rounded-full" style={{ width: `${pct}%` }} />
        <input type="range" className="range relative" min={min} max={max} value={value} aria-label={label} onChange={(e) => onChange(Number(e.target.value))} />
      </div>
    </div>
  );
}

export function DualRange({ min, max, low, high, onChange, label, display }: { min: number; max: number; low: number; high: number; onChange: (lo: number, hi: number) => void; label: string; display: string }) {
  const l = ((low - min) / (max - min)) * 100;
  const h = ((high - min) / (max - min)) * 100;
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <span className="text-[13px] font-semibold text-ink-2">{label}</span>
        <span className="text-[13px] font-bold text-berry">{display}</span>
      </div>
      <div className="relative h-7">
        <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-[#f1e2e5]" />
        <div className="brand-gradient absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full" style={{ left: `${l}%`, width: `${h - l}%` }} />
        <input type="range" className="range pointer-events-none absolute inset-0" aria-label={`${label} minimum`} min={min} max={max} value={low} onChange={(e) => onChange(Math.min(Number(e.target.value), high - 1), high)} />
        <input type="range" className="range pointer-events-none absolute inset-0" aria-label={`${label} maximum`} min={min} max={max} value={high} onChange={(e) => onChange(low, Math.max(Number(e.target.value), low + 1))} />
      </div>
    </div>
  );
}

/* ——— Feedback ——— */

export function ProgressBar({ value, tone = 'brand' }: { value: number; tone?: 'brand' | 'light' }) {
  return (
    <div className={cx('h-1.5 w-full overflow-hidden rounded-full', tone === 'light' ? 'bg-white/20' : 'bg-[#f1e2e5]')}>
      <motion.div className={cx('h-full rounded-full', tone === 'light' ? 'bg-white' : 'brand-gradient')} initial={false} animate={{ width: `${Math.round(value * 100)}%` }} transition={{ type: 'spring', stiffness: 160, damping: 26 }} />
    </div>
  );
}

export function ProgressRing({ value, size = 72, stroke = 6, children, tone = 'light' }: { value: number; size?: number; stroke?: number; children?: ReactNode; tone?: 'light' | 'dark' }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const id = `ring-${tone}`;
  return (
    <div className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ff9b56" />
            <stop offset="1" stopColor={tone === 'dark' ? '#d461a6' : '#a50062'} />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={tone === 'dark' ? 'rgba(255,255,255,0.12)' : '#f4e6e9'} strokeWidth={stroke} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={`url(#${id})`}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c * (1 - value) }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">{children}</div>
    </div>
  );
}

export function SuccessTick({ size = 72 }: { size?: number }) {
  return (
    <motion.div initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 18 }} className="brand-gradient grid place-items-center rounded-full text-white shadow-float" style={{ width: size, height: size }}>
      <motion.svg viewBox="0 0 24 24" width={size * 0.5} height={size * 0.5} fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
        <motion.path d="M5 13l4 4L19 7" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.2, duration: 0.45 }} />
      </motion.svg>
    </motion.div>
  );
}

export function EmptyState({ icon, title, body, action, tone = 'light' }: { icon: ReactNode; title: string; body: string; action?: ReactNode; tone?: 'light' | 'dark' }) {
  return (
    <div className="flex flex-col items-center px-8 py-12 text-center">
      <div className={cx('grid size-16 place-items-center rounded-full', tone === 'light' ? 'bg-blush text-berry' : 'bg-white/10 text-peach')}>{icon}</div>
      <h3 className="mt-4 font-serif text-[26px] leading-tight">{title}</h3>
      <p className={cx('mt-2 max-w-[260px] text-[14px] leading-relaxed', tone === 'light' ? 'text-mute' : 'text-white/65')}>{body}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

/* ——— Identity & content bits ——— */

export function Avatar({ src, name, size = 48, className }: { src?: string; name: string; size?: number; className?: string }) {
  const url = img(src);
  return url ? (
    <img src={url} alt={name} className={cx('shrink-0 rounded-full object-cover', className)} style={{ width: size, height: size }} />
  ) : (
    <span className={cx('brand-gradient grid shrink-0 place-items-center rounded-full font-serif text-white', className)} style={{ width: size, height: size, fontSize: size * 0.46 }} aria-label={name}>
      {name.charAt(0)}
    </span>
  );
}

export const Verified = ({ className }: { className?: string }) => <BadgeCheck aria-label="Verified (demo)" className={cx('inline size-5 shrink-0', className ?? 'text-berry')} />;

export const PlusBadge = () => (
  <span className="inline-flex items-center gap-1 rounded-full bg-ink px-2 py-0.5 text-[10px] font-bold tracking-wide text-peach uppercase">
    <Crown className="size-3" /> Plus
  </span>
);

export function KindBadge({ kind }: { kind: 'core' | 'personality' }) {
  return (
    <span className={cx('inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold tracking-[0.08em] uppercase', kind === 'core' ? 'bg-peach-soft text-[#a8320b]' : 'bg-white/12 text-peach ring-1 ring-white/15')}>
      {kind === 'core' ? 'Core dating' : 'Personality-first'}
    </span>
  );
}

export function SectionTitle({ children, action, tone = 'light' }: { children: ReactNode; action?: ReactNode; tone?: 'light' | 'dark' }) {
  return (
    <div className="mt-6 mb-3 flex items-end justify-between gap-3">
      <h2 className={cx('text-[13px] font-bold tracking-[0.08em] uppercase', tone === 'light' ? 'text-mute' : 'text-white/55')}>{children}</h2>
      {action}
    </div>
  );
}

export function ListRow({ icon, label, detail, onClick, danger, right }: { icon?: ReactNode; label: string; detail?: string; onClick: () => void; danger?: boolean; right?: ReactNode }) {
  return (
    <button type="button" onClick={onClick} className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition active:bg-blush/60">
      {icon && <span className={cx('grid size-9 shrink-0 place-items-center rounded-xl', danger ? 'bg-ember/10 text-ember' : 'bg-blush text-berry')}>{icon}</span>}
      <span className="min-w-0 flex-1">
        <span className={cx('block text-[14px] font-semibold', danger && 'text-ember')}>{label}</span>
        {detail && <span className="block truncate text-[12px] text-mute">{detail}</span>}
      </span>
      {right ?? <ChevronRight className="size-4 shrink-0 text-mute/70" />}
    </button>
  );
}

export const Card = ({ children, className }: { children: ReactNode; className?: string }) => <div className={cx('rounded-3xl border border-line bg-white shadow-card', className)}>{children}</div>;
