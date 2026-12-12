import { motion } from 'motion/react';

interface IosSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
  trailingLabel?: string;
  disabled?: boolean;
}

export function IosSwitch({
  checked,
  onChange,
  label,
  description,
  trailingLabel,
  disabled = false,
}: IosSwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`focus-ring flex min-h-11 w-full items-center justify-between gap-4 py-2 text-start ${
        disabled ? 'cursor-default' : 'pressable cursor-pointer'
      }`}
    >
      <span className="min-w-0 flex-1 space-y-0.5">
        <span className="block text-[15px] font-medium text-[var(--color-text-primary)]">
          {label}
        </span>
        {description && (
          <span className="block text-[13px] leading-snug text-[var(--color-text-muted)]">
            {description}
          </span>
        )}
      </span>

      <span className="flex shrink-0 items-center gap-3">
        {trailingLabel && (
          <span className="tabular text-sm font-medium text-[var(--color-text-secondary)]">
            {trailingLabel}
          </span>
        )}

        <span
          aria-hidden="true"
          className={`relative inline-flex h-[26px] w-[44px] items-center rounded-full p-[3px] transition-colors duration-150 ${
            checked ? 'bg-[var(--color-accent-solid)]' : 'bg-[var(--color-bg-control-hover)]'
          } ${checked ? 'justify-end' : 'justify-start'}`}
        >
          <motion.span
            layout
            transition={{ type: 'spring', duration: 0.3, bounce: 0 }}
            className="pill-ring h-5 w-5 rounded-full bg-[var(--color-bg-surface)]"
          />
        </span>
      </span>
    </button>
  );
}
