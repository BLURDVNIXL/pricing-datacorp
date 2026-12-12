import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  type PanInfo,
} from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { PackItem } from '../data/pricing.ts';
import { PlanColumn } from './PlanColumn.tsx';

interface PlansShowcaseProps {
  packs: readonly PackItem[];
  selectedPackId: string | null;
  onChoose: (pack: PackItem, triggerElement: HTMLButtonElement) => void;
}

const DESKTOP_ORGANIC_DELAYS = [0, 0.055, 0.095];
const CAROUSEL_GAP = 12;

function getMetrics(width: number) {
  const safeWidth = Math.max(300, width);
  const cardWidth = Math.max(260, Math.min(Math.round(safeWidth * 0.83), 352));
  const sideInset = Math.max(16, (safeWidth - cardWidth) / 2);
  const stride = cardWidth + CAROUSEL_GAP;
  return { cardWidth, sideInset, stride };
}

export function PlansShowcase({ packs, selectedPackId, onChoose }: PlansShowcaseProps) {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const initialWidth = typeof window !== 'undefined' ? window.innerWidth : 360;
  const [containerWidth, setContainerWidth] = useState(initialWidth);
  const defaultIndex = Math.min(1, Math.max(0, packs.length - 1));
  const [activeIndex, setActiveIndex] = useState(defaultIndex);
  const x = useMotionValue(-defaultIndex * getMetrics(initialWidth).stride);

  const activeIndexRef = useRef<number>(activeIndex);
  activeIndexRef.current = activeIndex;

  // Persistent ResizeObserver keeps card width and translateX strictly synchronized
  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;

    const updateWidth = () => {
      const w = node.clientWidth;
      if (w > 0) {
        setContainerWidth(w);
        x.set(-activeIndexRef.current * getMetrics(w).stride);
      }
    };

    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(node);
    return () => observer.disconnect();
  }, [x]);

  const { cardWidth, sideInset, stride } = getMetrics(containerWidth);
  const minX = -Math.max(0, (packs.length - 1) * stride);
  const maxX = 0;

  const xForIndex = useCallback((idx: number) => -idx * stride, [stride]);

  useEffect(() => {
    x.set(-activeIndexRef.current * stride);
  }, [stride, x]);

  const snapToIndex = useCallback(
    (nextIndex: number, velocity = 0) => {
      const clamped = Math.max(0, Math.min(packs.length - 1, nextIndex));
      setActiveIndex(clamped);
      const targetX = xForIndex(clamped);

      if (prefersReducedMotion) {
        animate(x, targetX, { duration: 0.16, ease: 'easeOut' });
      } else {
        animate(x, targetX, {
          type: 'spring',
          duration: 0.45,
          bounce: 0.14,
          velocity,
        });
      }
    },
    [packs.length, prefersReducedMotion, x, xForIndex],
  );

  const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const current = x.get();
    const projected = prefersReducedMotion
      ? current
      : current + ((info.velocity.x / 1000) * 0.99) / (1 - 0.99);
    const nearest = Math.round(-projected / stride);
    snapToIndex(nearest, info.velocity.x);
  };

  return (
    <div>
      {/* Desktop View: 3 Open Liquid Glass Slabs Side-by-Side */}
      <div className="relative hidden lg:block">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key="desktop"
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.985, filter: 'blur(6px)' }
            }
            animate={
              prefersReducedMotion
                ? { opacity: 1, transition: { duration: 0.15, ease: 'easeOut' } }
                : {
                    opacity: 1,
                    scale: 1,
                    filter: 'blur(0px)',
                    transitionEnd: { filter: 'none' },
                    transition: { type: 'spring', duration: 0.36, bounce: 0 },
                  }
            }
            exit={
              prefersReducedMotion
                ? { opacity: 0, transition: { duration: 0.15, ease: 'easeOut' } }
                : {
                    opacity: 0,
                    scale: 0.985,
                    filter: 'blur(6px)',
                    transition: { duration: 0.15, ease: 'easeOut' },
                  }
            }
            className="grid grid-cols-3 items-stretch gap-7 py-4"
          >
            {packs.map((pack, index) => (
              <motion.div
                key={pack.id}
                initial={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: 12, filter: 'blur(8px)' }
                }
                animate={
                  prefersReducedMotion
                    ? { opacity: 1 }
                    : {
                        opacity: 1,
                        y: 0,
                        filter: 'blur(0px)',
                        transitionEnd: { filter: 'none' },
                      }
                }
                transition={
                  prefersReducedMotion
                    ? { duration: 0.15, ease: 'easeOut' }
                    : {
                        duration: 0.38,
                        delay: DESKTOP_ORGANIC_DELAYS[index] ?? 0,
                        ease: [0.22, 1, 0.36, 1],
                      }
                }
                className={`h-full ${pack.featured ? 'lg:z-10 lg:-my-2.5' : ''}`}
              >
                <PlanColumn
                  pack={pack}
                  selected={selectedPackId === pack.id}
                  onChoose={onChoose}
                />
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Mobile View: Stable ResizeObserver Container + Horizontal Glass Carousel */}
      <div className="lg:hidden">
        <div
          ref={containerRef}
          className="relative -mx-4 overflow-hidden touch-pan-y py-6"
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key="mobile"
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.985, filter: 'blur(6px)' }
              }
              animate={
                prefersReducedMotion
                  ? { opacity: 1, transition: { duration: 0.15, ease: 'easeOut' } }
                  : {
                      opacity: 1,
                      scale: 1,
                      filter: 'blur(0px)',
                      transitionEnd: { filter: 'none' },
                      transition: { type: 'spring', duration: 0.36, bounce: 0 },
                    }
              }
              exit={
                prefersReducedMotion
                  ? { opacity: 0, transition: { duration: 0.15, ease: 'easeOut' } }
                  : {
                      opacity: 0,
                      scale: 0.985,
                      filter: 'blur(6px)',
                      transition: { duration: 0.15, ease: 'easeOut' },
                    }
              }
            >
              <motion.div
                drag="x"
                dragConstraints={{ left: minX, right: maxX }}
                dragElastic={prefersReducedMotion ? 0.04 : 0.22}
                dragMomentum={false}
                onDragEnd={handleDragEnd}
                style={{ x, paddingInline: sideInset, gap: CAROUSEL_GAP }}
                className="flex cursor-grab items-stretch active:cursor-grabbing"
              >
                {packs.map((pack) => (
                  <div
                    key={`mobile-${pack.id}`}
                    style={{ width: cardWidth, flexShrink: 0 }}
                  >
                    <PlanColumn
                      pack={pack}
                      selected={selectedPackId === pack.id}
                      onChoose={onChoose}
                      disableHoverLift
                    />
                  </div>
                ))}
              </motion.div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Single-pointer + iOS Page Dots Control Bar */}
        <div className="mt-1 flex items-center justify-center gap-3">
          <button
            type="button"
            disabled={activeIndex === 0}
            onClick={() => snapToIndex(activeIndex - 1)}
            aria-label="Formule précédente"
            className="focus-ring pressable hover-control-fill flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-full bg-[var(--color-bg-control)] text-[var(--color-text-primary)] disabled:cursor-default disabled:opacity-35"
          >
            <ChevronLeft className="h-4 w-4 rtl:rotate-180" strokeWidth={2} />
          </button>

          <div className="flex items-center gap-1" role="group" aria-label="Choix de carte">
            {packs.map((pack, index) => {
              const isActive = index === activeIndex;
              return (
                <button
                  key={pack.id}
                  type="button"
                  onClick={() => snapToIndex(index)}
                  aria-label={`Afficher ${pack.name}`}
                  aria-current={isActive ? 'step' : undefined}
                  className="focus-ring flex min-h-11 min-w-7 cursor-pointer items-center justify-center rounded-full"
                >
                  <motion.span
                    layout={!prefersReducedMotion}
                    transition={{ type: 'spring', duration: 0.3, bounce: 0 }}
                    className={`h-2 rounded-full transition-colors duration-150 ${
                      isActive
                        ? 'w-6 bg-[var(--color-accent-solid)]'
                        : 'w-2 bg-[var(--color-dot-inactive)]'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <button
            type="button"
            disabled={activeIndex === packs.length - 1}
            onClick={() => snapToIndex(activeIndex + 1)}
            aria-label="Formule suivante"
            className="focus-ring pressable hover-control-fill flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-full bg-[var(--color-bg-control)] text-[var(--color-text-primary)] disabled:cursor-default disabled:opacity-35"
          >
            <ChevronRight className="h-4 w-4 rtl:rotate-180" strokeWidth={2} />
          </button>
        </div>
      </div>
    </div>
  );
}
