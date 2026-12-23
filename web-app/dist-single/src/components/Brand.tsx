import { motion } from 'motion/react';
import { useId } from 'react';
import { cx } from '../lib/format';
import type { Track } from '../types';

export function LogoMark({ size = 44, className }: { size?: number; className?: string }) {
  // unique per instance: a gradient defined inside a hidden copy would not paint the others
  const id = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" className={className} aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#d62900" />
          <stop offset="1" stopColor="#a50062" />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="14" fill={`url(#${id})`} />
      <path d="M9 14c3 14 5 21 8 21s5-9 7-15c2 6 4 15 7 15s5-7 8-21" fill="none" stroke="#fff" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="24" cy="19.6" r="3.2" fill="#ffcc99" />
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return <span className={cx('font-serif tracking-[0.04em]', className)}>WEB</span>;
}

/** Abstract stand-in for a person whose photo hasn't been revealed. */
export function BlurOrb({ palette, className, silhouette = true }: { palette: [string, string, string]; className?: string; silhouette?: boolean }) {
  return (
    <div className={cx('relative isolate overflow-hidden', className)} style={{ background: palette[0] }} aria-label="Photo hidden until you both reveal" role="img">
      <span className="drift absolute -top-[20%] -left-[15%] size-[75%] rounded-full opacity-90 blur-xl" style={{ background: palette[1] }} />
      <span className="drift absolute -right-[20%] bottom-[-15%] size-[80%] rounded-full opacity-80 blur-2xl" style={{ background: palette[2], animationDelay: '-4s' }} />
      {silhouette && (
        <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 size-full opacity-45" style={{ filter: 'blur(7px)' }} aria-hidden>
          <circle cx="50" cy="44" r="17" fill="#3b0d29" />
          <path d="M16 104c2-26 17-38 34-38s32 12 34 38z" fill="#3b0d29" />
        </svg>
      )}
      <span className="absolute inset-0 bg-white/10 backdrop-blur-md" />
    </div>
  );
}

export function TrackArt({ track, className }: { track: Track; className?: string }) {
  const { from, to, accent, style } = track.art;
  const id = useId();
  return (
    <svg viewBox="0 0 100 100" className={cx('block shrink-0', className)} preserveAspectRatio="xMidYMid slice" role="img" aria-label={`${track.title} artwork`}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={from} />
          <stop offset="1" stopColor={to} />
        </linearGradient>
      </defs>
      <rect width="100" height="100" fill={`url(#${id})`} />
      {style === 'sun' && (
        <>
          <circle cx="50" cy="56" r="26" fill={accent} opacity="0.92" />
          {[62, 69, 76].map((y, i) => (
            <rect key={y} x="0" y={y} width="100" height={2 + i} fill={from} opacity="0.85" />
          ))}
        </>
      )}
      {style === 'waves' && [34, 48, 62, 76, 90].map((y, i) => <path key={y} d={`M-5 ${y} Q 20 ${y - 14} 45 ${y} T 105 ${y}`} fill="none" stroke={accent} strokeWidth={2.4} opacity={0.35 + i * 0.13} />)}
      {style === 'orbit' && (
        <>
          {[14, 25, 36].map((r) => (
            <ellipse key={r} cx="50" cy="50" rx={r + 8} ry={r} fill="none" stroke={accent} strokeWidth="1.4" opacity="0.6" transform={`rotate(-24 50 50)`} />
          ))}
          <circle cx="50" cy="50" r="9" fill={accent} />
          <circle cx="80" cy="30" r="4" fill="#fff" opacity="0.9" />
        </>
      )}
      {style === 'blocks' && (
        <>
          <rect x="14" y="44" width="30" height="42" rx="15" fill={accent} opacity="0.95" />
          <rect x="50" y="18" width="34" height="34" rx="17" fill="#fff" opacity="0.28" />
          <rect x="50" y="56" width="34" height="30" rx="4" fill={accent} opacity="0.55" />
        </>
      )}
    </svg>
  );
}

export const InstagramIcon = ({ className = 'size-4' }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4.2" />
    <circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none" />
  </svg>
);

export const TikTokIcon = ({ className = 'size-4' }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M14 4v10.5a4 4 0 1 1-4-4" />
    <path d="M14 4c.5 2.8 2.4 4.6 5 4.8" />
  </svg>
);

export const GoogleIcon = () => (
  <svg viewBox="0 0 24 24" className="size-[18px]" aria-hidden>
    <path fill="#4285F4" d="M22.5 12.27c0-.78-.07-1.53-.2-2.27H12v4.3h5.9a5.05 5.05 0 0 1-2.19 3.31v2.75h3.54c2.07-1.9 3.25-4.72 3.25-8.09z" />
    <path fill="#34A853" d="M12 23c2.95 0 5.43-.98 7.24-2.64l-3.54-2.75c-.98.66-2.23 1.05-3.7 1.05-2.85 0-5.26-1.92-6.12-4.5H2.23v2.83A11 11 0 0 0 12 23z" />
    <path fill="#FBBC05" d="M5.88 14.16a6.6 6.6 0 0 1 0-4.22V7.1H2.23a11 11 0 0 0 0 9.89l3.65-2.83z" />
    <path fill="#EA4335" d="M12 5.44c1.6 0 3.05.55 4.19 1.64l3.14-3.14C17.42 2.17 14.95 1.1 12 1.1A11 11 0 0 0 2.23 7.1l3.65 2.83C6.74 7.36 9.15 5.44 12 5.44z" />
  </svg>
);

export const AppleIcon = () => (
  <svg viewBox="0 0 24 24" className="size-[18px]" fill="currentColor" aria-hidden>
    <path d="M16.37 12.7c.02 2.6 2.28 3.46 2.3 3.47-.02.06-.36 1.24-1.2 2.45-.72 1.05-1.47 2.1-2.65 2.12-1.16.02-1.53-.69-2.86-.69s-1.74.67-2.83.71c-1.14.04-2.01-1.14-2.74-2.19-1.49-2.15-2.63-6.08-1.1-8.73a4.26 4.26 0 0 1 3.6-2.18c1.12-.02 2.18.76 2.86.76.68 0 1.97-.94 3.32-.8.57.02 2.15.23 3.17 1.72-.08.05-1.89 1.1-1.87 3.36zM14.2 5.6c.6-.73 1.01-1.74.9-2.75-.87.03-1.92.58-2.54 1.3-.56.64-1.05 1.68-.92 2.66.97.08 1.96-.49 2.56-1.21z" />
  </svg>
);

/** Small burst of hearts/sparks used for like, match and RSVP moments. */
export function Burst({ count = 18, className }: { count?: number; className?: string }) {
  const colors = ['#d62900', '#ff9b56', '#ffcc99', '#d461a6', '#a50062', '#ffffff'];
  return (
    <div className={cx('pointer-events-none absolute top-1/2 left-1/2', className)} aria-hidden>
      {Array.from({ length: count }, (_, i) => {
        const angle = (i / count) * Math.PI * 2 + (i % 3) * 0.3;
        const dist = 90 + ((i * 37) % 90);
        return (
          <motion.span
            key={i}
            className="absolute text-[14px]"
            style={{ color: colors[i % colors.length] }}
            initial={{ x: 0, y: 0, opacity: 1, scale: 0.4 }}
            animate={{ x: Math.cos(angle) * dist, y: Math.sin(angle) * dist, opacity: 0, scale: 1.3, rotate: angle * 40 }}
            transition={{ duration: 1.2 + (i % 4) * 0.15, ease: 'easeOut' }}
          >
            {i % 3 === 0 ? '✦' : '♥'}
          </motion.span>
        );
      })}
    </div>
  );
}
