import type { TerminologyMode } from '../../engine/types';
import { useSimStore } from '../../store/useSimStore';
import { useT } from '../../i18n';

const MODES: TerminologyMode[] = ['academic', 'patient'];

export function TerminologyToggle({ compactMobile = false }: { compactMobile?: boolean }) {
  const terminology = useSimStore((s) => s.terminology);
  const setTerminology = useSimStore((s) => s.setTerminology);
  const { t } = useT();

  return (
    <div
      role="radiogroup"
      aria-label={t.shell.terminology.ariaLabel}
      className="inline-flex items-center rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--limestone-tint)] p-0.5"
    >
      {MODES.map((mode) => {
        const active = terminology === mode;
        return (
          <button
            key={mode}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={t.shell.terminology[mode]}
            title={t.shell.terminology[mode]}
            onClick={() => setTerminology(mode)}
            className={`${
              compactMobile
                ? 'px-1 min-[420px]:px-1.5 sm:px-2.5 py-0.5 sm:py-1 text-[10px] sm:text-[11px]'
                : 'px-1.5 sm:px-2.5 py-1 text-[10.5px] sm:text-[11px]'
            } font-headline font-medium rounded-[var(--radius-sm)] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--bronze-ink)] ${
              active
                ? 'bg-[var(--deep-graphite)] text-[var(--warm-porcelain)]'
                : 'text-[var(--ink-secondary)] hover:text-[var(--deep-graphite)]'
            }`}
          >
            {compactMobile ? (
              <>
                <span className="min-[420px]:hidden">
                  {t.shell.terminology[mode].slice(0, mode === 'academic' ? 4 : 3)}.
                </span>
                <span className="hidden min-[420px]:inline">{t.shell.terminology[mode]}</span>
              </>
            ) : (
              t.shell.terminology[mode]
            )}
          </button>
        );
      })}
    </div>
  );
}
