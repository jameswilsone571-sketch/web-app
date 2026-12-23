import { X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { ReactNode } from 'react';
import { cx } from '../lib/format';
import { Button } from './ui';

export function Sheet({ open, onClose, title, children, footer, tone = 'light' }: { open: boolean; onClose: () => void; title?: string; children: ReactNode; footer?: ReactNode; tone?: 'light' | 'dark' }) {
  return (
    <AnimatePresence>
      {open && (
        <div className="absolute inset-0 z-40 flex flex-col justify-end">
          <motion.button type="button" aria-label="Close" className="absolute inset-0 cursor-default bg-night/45" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 340, damping: 36 }}
            className={cx('relative flex max-h-[88%] flex-col rounded-t-[28px]', tone === 'light' ? 'bg-cream text-ink' : 'bg-plum text-white')}
          >
            <div className="flex shrink-0 items-center justify-between gap-3 px-5 pt-4 pb-2">
              <h2 className="font-serif text-[24px] leading-tight">{title}</h2>
              <button type="button" aria-label="Close" onClick={onClose} className={cx('grid size-9 shrink-0 place-items-center rounded-full', tone === 'light' ? 'bg-blush text-berry' : 'bg-white/10')}>
                <X className="size-4" />
              </button>
            </div>
            <div className="app-scroll min-h-0 flex-1 px-5 pb-5">{children}</div>
            {footer && <div className={cx('safe-bottom shrink-0 border-t px-5 pt-3 pb-4', tone === 'light' ? 'border-line' : 'border-white/10')}>{footer}</div>}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function Confirm({ open, onClose, onConfirm, title, body, confirmLabel, cancelLabel = 'Cancel', danger }: { open: boolean; onClose: () => void; onConfirm: () => void; title: string; body: string; confirmLabel: string; cancelLabel?: string; danger?: boolean }) {
  return (
    <AnimatePresence>
      {open && (
        <div className="absolute inset-0 z-50 grid place-items-center p-7">
          <motion.button type="button" aria-label="Cancel" className="absolute inset-0 cursor-default bg-night/55" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div role="alertdialog" aria-label={title} initial={{ scale: 0.92, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="relative w-full rounded-3xl bg-white p-6 text-center text-ink shadow-float">
            <h2 className="font-serif text-[26px] leading-tight">{title}</h2>
            <p className="mt-2 text-[14px] leading-relaxed text-mute">{body}</p>
            <div className="mt-5 flex flex-col gap-2">
              <Button
                variant={danger ? 'dark' : 'primary'}
                full
                onClick={() => {
                  onConfirm();
                  onClose();
                }}
              >
                {confirmLabel}
              </Button>
              <Button variant="ghost" full onClick={onClose}>
                {cancelLabel}
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
