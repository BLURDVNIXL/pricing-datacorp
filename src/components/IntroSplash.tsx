import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect } from 'react';

interface IntroSplashProps {
  visible: boolean;
  onDone: () => void;
}

export function IntroSplash({ visible, onDone }: IntroSplashProps) {
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!visible) return;

    const durationMs = prefersReducedMotion ? 650 : 1500;
    const timer = window.setTimeout(onDone, durationMs);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onDone();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [visible, prefersReducedMotion, onDone]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="intro-splash"
          role="dialog"
          aria-modal="true"
          aria-label="Introduction DATA CORP."
          onClick={onDone}
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={
            prefersReducedMotion
              ? {
                  opacity: 0,
                  transition: { duration: 0.25, ease: 'easeOut' },
                }
              : {
                  opacity: 0,
                  scale: 1.05,
                  filter: 'blur(20px)',
                  transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
                }
          }
          className="intro-atmosphere fixed inset-0 z-50 flex cursor-pointer items-center justify-center px-6"
        >
          <motion.img
            src="/assets/emblem.png"
            alt="Logo DATA CORP."
            draggable={false}
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.92, filter: 'blur(14px)' }
            }
            animate={
              prefersReducedMotion
                ? { opacity: 1, transition: { duration: 0.25, ease: 'easeOut' } }
                : {
                    opacity: 1,
                    scale: 1,
                    filter: 'blur(0px)',
                    transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
                  }
            }
            className="h-auto w-40 select-none drop-shadow-[0_0_28px_rgba(34,211,238,0.28)] sm:w-48"
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
