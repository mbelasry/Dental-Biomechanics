import { useRef, type KeyboardEvent } from 'react';

export interface StateSwitchOption<T extends string> {
  value: T;
  label: string;
}

export interface StateSwitchProps<T extends string> {
  label?: string;
  options: Array<StateSwitchOption<T>>;
  value: T;
  onChange: (value: T) => void;
}

export function StateSwitch<T extends string>({
  label,
  options,
  value,
  onChange,
}: StateSwitchProps<T>) {
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      nextIdx = (idx + 1) % options.length;
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      nextIdx = (idx - 1 + options.length) % options.length;
    } else if (e.key === 'Home') {
      nextIdx = 0;
    } else if (e.key === 'End') {
      nextIdx = options.length - 1;
    }

    if (nextIdx !== null) {
      e.preventDefault();
      const option = options[nextIdx];
      if (option) {
        onChange(option.value);
        btnRefs.current[nextIdx]?.focus();
      }
    }
  };

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <span className="font-headline text-[11px] font-semibold uppercase tracking-[0.04em] text-[var(--obsidian)]">
          {label}
        </span>
      )}
      <div
        role="radiogroup"
        aria-label={label ?? 'State switch'}
        className="grid gap-1 rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--limestone-tint)] p-1"
        style={{ gridTemplateColumns: `repeat(${Math.max(options.length, 1)}, minmax(0, 1fr))` }}
      >
        {options.map((option, idx) => {
          const active = option.value === value;
          return (
            <button
              key={option.value}
              ref={(el) => {
                btnRefs.current[idx] = el;
              }}
              type="button"
              role="radio"
              aria-checked={active}
              tabIndex={active ? 0 : -1}
              onClick={() => onChange(option.value)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className={`px-2 py-1.5 text-[11px] font-headline font-medium rounded-[var(--radius-sm)] transition-colors cursor-pointer text-center leading-tight focus-visible:outline-2 focus-visible:outline-[var(--bronze-ink)] ${
                active
                  ? 'bg-[var(--deep-graphite)] text-[var(--warm-porcelain)]'
                  : 'text-[var(--obsidian)] hover:text-[var(--deep-graphite)]'
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
