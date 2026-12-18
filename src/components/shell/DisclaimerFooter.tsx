import { useT } from '../../i18n';
import { useSimStore } from '../../store/useSimStore';

export function DisclaimerFooter() {
  const activeView = useSimStore((s) => s.activeView);
  const { t } = useT();

  if (activeView === 'home') {
    return null;
  }

  return (
    <footer className="min-h-9 lg:h-9 px-4 py-1.5 lg:py-0 border-t border-[var(--border-hairline)] bg-[var(--warm-porcelain)] flex items-center justify-center">
      <p className="text-[11px] text-[var(--obsidian-muted)] text-center leading-snug">
        {t.shell.disclaimer}
      </p>
    </footer>
  );
}
