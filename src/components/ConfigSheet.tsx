import { Check, MessageCircle, Minus, Plus, X } from 'lucide-react';
import {
  AnimatePresence,
  animate,
  motion,
  useDragControls,
  useReducedMotion,
  useTransform,
  type MotionValue,
  type PanInfo,
} from 'motion/react';
import { useEffect, useMemo, useRef } from 'react';
import { CONFIG, OPTIONS, type PackItem } from '../data/pricing.ts';
import {
  buildWhatsAppMessage,
  buildWhatsAppUrl,
  computeQuote,
  formatCFA,
  type OptionSelection,
} from '../utils/format.ts';
import { AnimatedPrice } from './AnimatedPrice.tsx';
import { IosSwitch } from './IosSwitch.tsx';

interface ConfigSheetProps {
  pack: PackItem | null;
  selection: OptionSelection;
  onQuantityChange: (id: string, delta: number) => void;
  onToggle: (id: string) => void;
  sheetDragY: MotionValue<number>;
  onClose: () => void;
}

export function ConfigSheet({
  pack,
  selection,
  onQuantityChange,
  onToggle,
  sheetDragY,
  onClose,
}: ConfigSheetProps) {
  const prefersReducedMotion = useReducedMotion();
  const dragControls = useDragControls();
  const sheetRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const scrimOpacity = useTransform(sheetDragY, [0, 320], [1, 0.12], { clamp: true });

  useEffect(() => {
    if (pack) {
      sheetDragY.set(0);
    }
  }, [pack, sheetDragY]);

  // Focus entry, Escape close, and Tab trap inside modal dialog
  useEffect(() => {
    if (!pack) return;

    const rafId = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== 'Tab' || !sheetRef.current) return;

      const focusables = Array.from(
        sheetRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], input:not([disabled]), [tabindex="0"]',
        ),
      );
      if (focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.cancelAnimationFrame(rafId);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [pack, onClose]);

  const quote = useMemo(() => {
    if (!pack) return null;
    return computeQuote(pack, selection);
  }, [pack, selection]);

  const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.y > 90 || info.velocity.y > 450) {
      onClose();
      return;
    }

    if (prefersReducedMotion) {
      animate(sheetDragY, 0, { duration: 0.15, ease: 'easeOut' });
    } else {
      animate(sheetDragY, 0, {
        type: 'spring',
        duration: 0.42,
        bounce: 0.16,
        velocity: info.velocity.y,
      });
    }
  };

  const whatsappHref =
    pack && quote
      ? buildWhatsAppUrl(CONFIG.whatsappPhone, buildWhatsAppMessage(pack, quote))
      : '#';

  return (
    <AnimatePresence>
      {pack && quote && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6">
          {/* Dimming Scrim fading on open/close AND 1:1 with finger drag */}
          <motion.div
            key="sheet-backdrop"
            aria-hidden="true"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.25, ease: 'easeOut' } }}
            exit={{ opacity: 0, transition: { duration: 0.15, ease: 'easeOut' } }}
            className="fixed inset-0"
          >
            <motion.div
              style={prefersReducedMotion ? undefined : { opacity: scrimOpacity }}
              className="h-full w-full bg-[var(--color-bg-scrim)]"
            />
          </motion.div>

          {/* Frosted Glass Dialog Panel */}
          <motion.div
            key="sheet-panel"
            ref={sheetRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="sheet-title"
            drag={prefersReducedMotion ? false : 'y'}
            dragControls={dragControls}
            dragListener={false}
            dragConstraints={{ top: 0 }}
            dragElastic={{ top: 0.08, bottom: 0.45 }}
            dragMomentum={false}
            onDragEnd={handleDragEnd}
            style={prefersReducedMotion ? undefined : { y: sheetDragY }}
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 28, scale: 0.98, filter: 'blur(10px)' }
            }
            animate={
              prefersReducedMotion
                ? { opacity: 1, transition: { duration: 0.15, ease: 'easeOut' } }
                : {
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    filter: 'blur(0px)',
                    transition: { type: 'spring', duration: 0.42, bounce: 0 },
                  }
            }
            exit={
              prefersReducedMotion
                ? { opacity: 0, transition: { duration: 0.15, ease: 'easeOut' } }
                : {
                    opacity: 0,
                    y: 12,
                    scale: 0.99,
                    filter: 'blur(4px)',
                    transition: { duration: 0.15, ease: 'easeOut' },
                  }
            }
            className="glass-sheet relative z-10 flex max-h-[88dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl"
          >
            {/* Dedicated Drag Handle Strip + Header */}
            <div
              onPointerDown={(e) => {
                if (!prefersReducedMotion) dragControls.start(e);
              }}
              className="touch-none border-b border-[var(--color-border-hairline)] px-5 pt-3 pb-4 sm:px-7 sm:pt-5"
            >
              <div
                aria-hidden="true"
                className="mx-auto mb-3 h-1 w-9 rounded-full bg-[var(--color-dot-inactive)] sm:hidden"
              />

              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <h2
                    id="sheet-title"
                    className="text-xl font-semibold tracking-tight text-[var(--color-text-primary)]"
                  >
                    Pack {pack.name}
                  </h2>
                  <p className="text-sm text-[var(--color-text-muted)]">
                    Livraison estimée : {quote.delivery}
                  </p>
                </div>

                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={onClose}
                  aria-label="Fermer la configuration"
                  className="focus-ring pressable hover-control-fill flex min-h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[var(--color-bg-control)] text-[var(--color-text-primary)]"
                >
                  <X className="h-4 w-4" strokeWidth={2} />
                </button>
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="sheet-scroll flex-1 space-y-5 overflow-y-auto overscroll-contain px-5 pt-5 pb-10 sm:px-7 sm:pb-6">
              {/* Récapitulatif du pack sélectionné */}
              <div className="space-y-2.5 rounded-2xl border border-[var(--color-border-hairline)] bg-white/[0.03] p-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-semibold tracking-wide uppercase text-[var(--color-accent-text)]">
                    Inclus dans le Pack {pack.name}
                  </span>
                  <span className="tabular text-xs font-semibold text-[var(--color-text-primary)]">
                    {formatCFA(pack.price)}
                  </span>
                </div>

                <ul className="space-y-2 text-[13px] leading-snug text-[var(--color-text-secondary)]">
                  {pack.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5">
                      <Check
                        aria-hidden="true"
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-accent-text)]"
                        strokeWidth={2.5}
                      />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-1">
                <h3 className="text-sm font-medium text-[var(--color-text-secondary)]">
                  Options à la carte
                </h3>

                <div className="divide-y divide-[var(--color-border-hairline)]">
                  {OPTIONS.map((option) => {
                    if (option.type === 'toggle') {
                      const isChecked = selection.toggles.includes(option.id);
                      const displayLabel =
                        pack.id === 'ultra' && option.ultraName ? option.ultraName : option.name;

                      return (
                        <div key={option.id} className="py-1">
                          <IosSwitch
                            checked={isChecked}
                            onChange={() => onToggle(option.id)}
                            label={displayLabel}
                            trailingLabel={`+${formatCFA(option.unitPrice)}`}
                          />
                        </div>
                      );
                    }

                    const qty = selection.quantities[option.id] ?? 0;
                    const atMax = qty >= option.max;

                    return (
                      <div
                        key={option.id}
                        className="flex min-h-11 items-center justify-between gap-4 py-2"
                      >
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <div className="text-[15px] font-medium text-[var(--color-text-primary)]">
                            {option.name}
                          </div>
                          <div className="tabular text-[13px] text-[var(--color-text-muted)]">
                            +{formatCFA(option.unitPrice)} / unité (max {option.max})
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          <button
                            type="button"
                            disabled={qty === 0}
                            onClick={() => onQuantityChange(option.id, -1)}
                            aria-label={`Diminuer ${option.name}`}
                            className="focus-ring pressable hover-control-fill flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-full bg-[var(--color-bg-control)] text-[var(--color-text-primary)] disabled:cursor-default disabled:opacity-35"
                          >
                            <Minus aria-hidden="true" className="h-4 w-4" strokeWidth={2} />
                          </button>

                          <span
                            aria-live="polite"
                            className="tabular min-w-6 text-center text-sm font-semibold text-[var(--color-text-primary)]"
                          >
                            {qty}
                          </span>

                          <button
                            type="button"
                            disabled={atMax}
                            onClick={() => onQuantityChange(option.id, 1)}
                            aria-label={`Augmenter ${option.name}`}
                            className="focus-ring pressable hover-control-fill flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-full bg-[var(--color-bg-control)] text-[var(--color-text-primary)] disabled:cursor-default disabled:opacity-35"
                          >
                            <Plus aria-hidden="true" className="h-4 w-4" strokeWidth={2} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Footer Totals & WhatsApp Action with Home Indicator Safe Padding */}
            <div className="sheet-safe-bottom space-y-4 border-t border-[var(--color-border-hairline)] bg-[var(--color-bg-band)] px-5 pt-4 sm:px-7">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="text-xs font-medium text-[var(--color-text-muted)]">Total</div>
                  <div className="tabular flex flex-wrap items-baseline gap-1 text-xs font-medium text-[var(--color-positive-text)]">
                    <span>Acompte 50 % :</span>
                    <AnimatedPrice amount={quote.deposit} />
                  </div>
                </div>

                <AnimatedPrice
                  amount={quote.total}
                  className="text-2xl font-bold tracking-tight text-[var(--color-text-primary)]"
                />
              </div>

              <div className="flex justify-end">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="focus-ring pressable btn-liquid-primary inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold no-underline sm:w-auto"
                >
                  <span>Commander sur WhatsApp</span>
                  <MessageCircle aria-hidden="true" className="h-4 w-4" strokeWidth={2} />
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
