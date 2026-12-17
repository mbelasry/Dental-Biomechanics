import type { Locale } from '../../engine/types';
import { useSimStore } from '../../store/useSimStore';
import { useT } from '../../i18n';

const LOCALES: Locale[] = ['en', 'fr'];

export function LanguageToggle() {
  const locale = useSimStore((s) => s.locale);
  const setLocale = useSimStore((s) => s.setLocale);
  const { t } = useT();

  return (
    <div
      role="radiogroup"
      aria-label={t.shell.language.ariaLabel}
      className="inline-flex items-center rounded-[var(--radius-pill)] border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-0.5"
    >
      {LOCALES.map((loc) => {
        const active = locale === loc;
        return (
          <button
            key={loc}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => setLocale(loc)}
            className={`px-1.5 sm:px-2 py-1 text-[10.5px] sm:text-[11px] font-medium rounded-[var(--radius-pill)] transition-colors cursor-pointer ${
              active
                ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-[0_1px_2px_rgba(17,19,24,0.06)]'
                : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
            }`}
          >
            {t.shell.language[loc]}
          </button>
        );
      })}
    </div>
  );
}
