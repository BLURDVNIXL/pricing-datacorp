import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { formatCFA } from '../utils/format.ts';

interface AnimatedPriceProps {
  amount: number;
  className?: string;
}

export function AnimatedPrice({ amount, className = '' }: AnimatedPriceProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <span className={`tabular inline-flex overflow-hidden ${className}`}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={amount}
          initial={
            prefersReducedMotion
              ? { opacity: 0 }
              : { opacity: 0, y: 6, filter: 'blur(3px)' }
          }
          animate={
            prefersReducedMotion
              ? { opacity: 1 }
              : { opacity: 1, y: 0, filter: 'blur(0px)' }
          }
          exit={
            prefersReducedMotion
              ? { opacity: 0 }
              : { opacity: 0, y: -6, filter: 'blur(3px)' }
          }
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="inline-block"
        >
          {formatCFA(amount)}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
