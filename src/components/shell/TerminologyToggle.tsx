import type { TerminologyMode } from '../../engine/types';
import { useSimStore } from '../../store/useSimStore';
import { useT } from '../../i18n';

const MODES: TerminologyMode[] = ['academic', 'patient'];

export function TerminologyToggle() {
  const terminology = useSimStore((s) => s.terminology);
  const setTerminology = useSimStore((s) => s.setTerminology);
  const { t } = useT();

  return (
    <div
      role="radiogroup"
      aria-label={t.shell.terminology.ariaLabel}
      className="inline-flex items-center rounded-[var(--radius-pill)] border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-0.5"
    >
      {MODES.map((mode) => {
        const active = terminology === mode;
        return (
          <button
            key={mode}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => setTerminology(mode)}
            className={`px-1.5 sm:px-2.5 py-1 text-[10.5px] sm:text-[11px] font-medium rounded-[var(--radius-pill)] transition-colors cursor-pointer whitespace-nowrap ${
              active
                ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-[0_1px_2px_rgba(17,19,24,0.06)]'
                : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
            }`}
          >
            {t.shell.terminology[mode]}
          </button>
        );
      })}
    </div>
  );
}
