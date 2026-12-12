import {
  MotionConfig,
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ConfigSheet } from './components/ConfigSheet.tsx';
import { IntroSplash } from './components/IntroSplash.tsx';
import { PlansShowcase } from './components/PlansShowcase.tsx';
import { VideoBackground } from './components/VideoBackground.tsx';
import { CONFIG, OPTIONS, PACKS, type PackItem } from './data/pricing.ts';
import {
  buildWhatsAppUrl,
  computeQuote,
  formatCFA,
  type OptionSelection,
} from './utils/format.ts';

const EMPTY_SELECTION: OptionSelection = {
  quantities: {},
  toggles: [],
};

export function App() {
  const prefersReducedMotion = useReducedMotion();
  const [showIntro, setShowIntro] = useState(true);
  const [activeSheetPackId, setActiveSheetPackId] = useState<PackItem['id'] | null>(null);
  const [selectedPackId, setSelectedPackId] = useState<PackItem['id'] | null>(null);
  const [selection, setSelection] = useState<OptionSelection>(EMPTY_SELECTION);

  const sheetTriggerRef = useRef<HTMLButtonElement | null>(null);

  const activeSheetPack = useMemo(
    () => PACKS.find((p) => p.id === activeSheetPackId) ?? null,
    [activeSheetPackId],
  );
  const isSheetOpen = activeSheetPack !== null;

  const sheetDragY = useMotionValue(0);
  const bgScale = useMotionValue(1);

  // Parallaxe légère pour le logo DATA CORP.
  const { scrollY } = useScroll();
  const scrollParallaxY = useTransform(scrollY, [0, 600], [0, 40]);
  const mouseRawX = useMotionValue(0);
  const mouseRawY = useMotionValue(0);
  const mouseParallaxX = useSpring(mouseRawX, { stiffness: 120, damping: 24 });
  const mouseParallaxY = useSpring(mouseRawY, { stiffness: 120, damping: 24 });

  useEffect(() => {
    if (prefersReducedMotion) return;
    const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!isFinePointer) return;

    const handleMouseMove = (event: MouseEvent) => {
      const nx = (event.clientX / window.innerWidth - 0.5) * 2;
      const ny = (event.clientY / window.innerHeight - 0.5) * 2;
      mouseRawX.set(nx * 12);
      mouseRawY.set(ny * 8);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [mouseRawX, mouseRawY, prefersReducedMotion]);

  // Sync background 3D pushback with sheet open state
  useEffect(() => {
    const targetScale = isSheetOpen && !prefersReducedMotion ? 0.968 : 1;
    if (prefersReducedMotion) {
      bgScale.set(1);
      return;
    }
    const ctrl = animate(bgScale, targetScale, {
      type: 'spring',
      duration: 0.42,
      bounce: 0,
    });
    return () => ctrl.stop();
  }, [isSheetOpen, prefersReducedMotion, bgScale]);

  // Real-time 1:1 link: pulling ConfigSheet downward restores background scale seamlessly
  useMotionValueEvent(sheetDragY, 'change', (latest) => {
    if (!isSheetOpen || prefersReducedMotion) return;
    const progress = Math.max(0, Math.min(1, latest / 320));
    bgScale.set(0.968 + progress * (1 - 0.968));
  });

  const handleFinishIntro = useCallback(() => {
    setShowIntro(false);
  }, []);

  const handleChoosePlan = useCallback(
    (pack: PackItem, triggerElement: HTMLButtonElement) => {
      sheetTriggerRef.current = triggerElement;
      setSelection({ quantities: {}, toggles: [] });
      setSelectedPackId(pack.id);
      setActiveSheetPackId(pack.id);
    },
    [],
  );

  const handleCloseSheet = useCallback(() => {
    setActiveSheetPackId(null);
    setSelectedPackId(null);
    window.requestAnimationFrame(() => {
      sheetTriggerRef.current?.focus();
    });
  }, []);

  const handleQuantityChange = useCallback((id: string, delta: number) => {
    const option = OPTIONS.find((o) => o.id === id);
    const max = option?.type === 'quantity' ? option.max : 10;

    setSelection((prev) => {
      const current = prev.quantities[id] ?? 0;
      const next = Math.min(max, Math.max(0, current + delta));
      return {
        ...prev,
        quantities: { ...prev.quantities, [id]: next },
      };
    });
  }, []);

  const handleToggleOption = useCallback((id: string) => {
    setSelection((prev) => {
      const exists = prev.toggles.includes(id);
      return {
        ...prev,
        toggles: exists ? prev.toggles.filter((item) => item !== id) : [...prev.toggles, id],
      };
    });
  }, []);

  const activePack = useMemo(
    () => PACKS.find((p) => p.id === selectedPackId) ?? null,
    [selectedPackId],
  );
  const activeQuote = useMemo(() => {
    if (!activePack) return null;
    return computeQuote(activePack, selection);
  }, [activePack, selection]);

  const statusAnnouncement =
    activePack && activeQuote
      ? `Pack ${activePack.name} sélectionné. Total : ${formatCFA(activeQuote.total)}, acompte 50 % : ${formatCFA(activeQuote.deposit)}.`
      : '';

  return (
    <MotionConfig reducedMotion="user" transition={{ type: 'spring', duration: 0.35, bounce: 0 }}>
      <div id="top" className="relative min-h-dvh text-[var(--color-text-primary)]">
        <a href="#contenu-principal" className="skip-link">
          Aller au contenu principal
        </a>

        {/* Persistent empty-mounted polite live region */}
        <div role="status" aria-live="polite" className="sr-only">
          {statusAnnouncement}
        </div>

        {/* Intro Splash avec flou progressif */}
        <IntroSplash visible={showIntro} onDone={handleFinishIntro} />

        {/* Video background rendered FIRST outside the scaled/blurred wrapper */}
        <VideoBackground />

        {/* 3D depth pushback background wrapper */}
        <motion.div
          inert={showIntro || isSheetOpen ? true : undefined}
          style={
            prefersReducedMotion
              ? undefined
              : { scale: bgScale, transformOrigin: 'center top' }
          }
          animate={
            prefersReducedMotion
              ? undefined
              : {
                  borderRadius: isSheetOpen ? 24 : 0,
                  filter: showIntro ? 'blur(12px)' : isSheetOpen ? 'blur(2px)' : 'none',
                }
          }
          transition={{ type: 'spring', duration: 0.42, bounce: 0 }}
          className="relative z-10 min-h-dvh overflow-x-clip"
        >
          <main id="contenu-principal">
            <section
              id="tarifs"
              aria-label="Tarifs DATA CORPORATION"
              className="mx-auto max-w-5xl px-4 pt-14 pb-16 sm:px-6 sm:pt-20"
            >
              {/* Logo DATA CORP. à la place de "Pricing" */}
              <h1 className="hero-stagger relative z-0 flex justify-center">
                <motion.div
                  style={prefersReducedMotion ? undefined : { y: scrollParallaxY }}
                  className="flex justify-center"
                >
                  <motion.img
                    src="/assets/logo.png"
                    alt="DATA CORP."
                    draggable={false}
                    style={
                      prefersReducedMotion
                        ? undefined
                        : { x: mouseParallaxX, y: mouseParallaxY }
                    }
                    className="h-auto w-[min(92vw,820px)] select-none drop-shadow-[0_10px_32px_rgba(34,211,238,0.22)]"
                  />
                </motion.div>
              </h1>

              {/* Cartes superposées au bas du logo */}
              <div className="relative z-10 -mt-3 sm:-mt-7 lg:-mt-12">
                <PlansShowcase
                  packs={PACKS}
                  selectedPackId={selectedPackId}
                  onChoose={handleChoosePlan}
                />
              </div>
            </section>
          </main>

          <footer id="contact" className="border-t border-[var(--color-border-hairline)] py-8">
            <div className="mx-auto flex max-w-5xl flex-col items-start justify-between gap-3 px-4 text-xs text-[#D1D5DB] sm:flex-row sm:items-center sm:px-6">
              <div>{CONFIG.footerText}</div>

              <a
                href={buildWhatsAppUrl(CONFIG.whatsappPhone)}
                target="_blank"
                rel="noopener noreferrer"
                className="focus-ring hover-link inline-flex min-h-11 items-center font-medium text-[var(--color-text-primary)] underline decoration-[var(--color-border-hairline)] underline-offset-4 transition-colors duration-150"
              >
                {CONFIG.whatsappFormatted}
              </a>
            </div>
          </footer>
        </motion.div>

        {/* Fluid Thick-Glass Configuration Sheet */}
        <ConfigSheet
          pack={activeSheetPack}
          selection={selection}
          onQuantityChange={handleQuantityChange}
          onToggle={handleToggleOption}
          sheetDragY={sheetDragY}
          onClose={handleCloseSheet}
        />
      </div>
    </MotionConfig>
  );
}

export default App;
