import type { Locale } from '../../engine/types';
import { useSimStore } from '../../store/useSimStore';
import { useT } from '../../i18n';

const LOCALES: Locale[] = ['en', 'fr'];

export function LanguageToggle({ compactMobile = false }: { compactMobile?: boolean }) {
  const locale = useSimStore((s) => s.locale);
  const setLocale = useSimStore((s) => s.setLocale);
  const { t } = useT();

  return (
    <div
      role="radiogroup"
      aria-label={t.shell.language.ariaLabel}
      className="inline-flex items-center rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--limestone-tint)] p-0.5"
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
            className={`${
              compactMobile ? 'px-1.5 sm:px-2 py-0.5 sm:py-1 text-[10px] sm:text-[11px]' : 'px-1.5 sm:px-2 py-1 text-[10.5px] sm:text-[11px]'
            } font-mono font-medium rounded-[var(--radius-sm)] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--bronze-ink)] ${
              active
                ? 'bg-[var(--deep-graphite)] text-[var(--warm-porcelain)]'
                : 'text-[var(--ink-secondary)] hover:text-[var(--deep-graphite)]'
            }`}
          >
            {t.shell.language[loc]}
          </button>
        );
      })}
    </div>
  );
}
