import { useT } from '../../i18n';

export function DisclaimerFooter() {
  const { t } = useT();

  return (
    <footer className="min-h-9 lg:h-9 px-4 py-1.5 lg:py-0 border-t border-[var(--border-hairline)] bg-[var(--bg-page)] flex items-center justify-center">
      <p className="text-[11px] text-[var(--ink-muted)] text-center leading-snug">
        {t.shell.disclaimer}
      </p>
    </footer>
  );
}
