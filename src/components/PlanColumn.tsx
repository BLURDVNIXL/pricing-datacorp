import { Check } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useRef, type PointerEvent } from 'react';
import type { PackItem } from '../data/pricing.ts';
import { formatCFA } from '../utils/format.ts';

interface PlanColumnProps {
  pack: PackItem;
  selected: boolean;
  onChoose: (pack: PackItem, triggerElement: HTMLButtonElement) => void;
  disableHoverLift?: boolean;
}

export function PlanColumn({
  pack,
  selected,
  onChoose,
  disableHoverLift = false,
}: PlanColumnProps) {
  const prefersReducedMotion = useReducedMotion();
  const cardRef = useRef<HTMLElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== 'mouse' || prefersReducedMotion) return;
    if (!cardRef.current || !glowRef.current) return;

    const rect = cardRef.current.getBoundingClientRect();
    const x = Math.round(event.clientX - rect.left);
    const y = Math.round(event.clientY - rect.top);
    glowRef.current.style.background = `radial-gradient(320px circle at ${x}px ${y}px, rgba(255,255,255,0.16) 0%, rgba(34,211,238,0.11) 38%, transparent 72%)`;
  };

  const surfaceClass = selected
    ? 'glass-card-selected'
    : pack.featured
      ? 'glass-card-featured'
      : 'glass-card';

  const buttonClass =
    pack.featured || selected ? 'btn-liquid-primary' : 'btn-liquid-glass';

  return (
    <motion.article
      ref={cardRef}
      onPointerMove={handlePointerMove}
      whileHover={prefersReducedMotion || disableHoverLift ? undefined : { y: -6 }}
      transition={{ type: 'spring', duration: 0.3, bounce: 0 }}
      className={`glass-interactive relative flex h-full flex-col gap-6 overflow-hidden rounded-[28px] p-6 sm:p-7 ${surfaceClass}`}
    >
      {/* Desktop specular mouse reflection layer (hidden on touch via CSS) */}
      <div
        ref={glowRef}
        aria-hidden="true"
        className="glass-pointer-glow pointer-events-none absolute inset-0 z-0"
      />

      {/* En-tête + Prix */}
      <div className="relative z-10 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="type-plan-title text-[var(--color-text-primary)]">{pack.name}</h2>

          {pack.badge && (
            <span className="inline-flex shrink-0 items-center rounded-full border border-cyan-300/40 bg-cyan-400/15 px-3 py-1 text-xs font-semibold text-[#E0FCFF] shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_0_16px_rgba(34,211,238,0.32)]">
              {pack.badge}
            </span>
          )}
        </div>

        <div className="font-['Montserrat','Inter',system-ui,sans-serif] tabular text-3xl font-extrabold tracking-[-0.025em] text-white sm:text-[2.15rem]">
          {formatCFA(pack.price)}
        </div>
      </div>

      {/* Séparateur réfractif + liste des inclusions */}
      <ul className="relative z-10 flex-1 space-y-3.5 border-t border-white/12 pt-5 text-[15px] leading-[1.45] text-[#EDF2F7]">
        {pack.features.map((item) => (
          <li key={item} className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-cyan-300/40 bg-cyan-400/14 shadow-[inset_0_1px_0_rgba(255,255,255,0.38),0_0_10px_rgba(34,211,238,0.22)]"
            >
              <Check className="h-3 w-3 text-[#67F3FF]" strokeWidth={2.5} />
            </span>
            <span>{item}</span>
          </li>
        ))}
      </ul>

      {/* CTA aligné en bas de carte */}
      <div className="relative z-10 pt-2">
        <button
          type="button"
          aria-pressed={selected}
          onClick={(e) => onChoose(pack, e.currentTarget)}
          className={`focus-ring pressable inline-flex min-h-11 w-full cursor-pointer items-center justify-center rounded-full px-6 py-2.5 text-sm font-semibold ${buttonClass}`}
        >
          Choisir ce pack
        </button>
      </div>
    </motion.article>
  );
}
