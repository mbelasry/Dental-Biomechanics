import { useEffect } from 'react';
import { Keyboard, X } from 'lucide-react';
import { useT } from '../../i18n';

interface ShortcutsModalProps {
  open: boolean;
  onClose: () => void;
}

export function ShortcutsModal({ open, onClose }: ShortcutsModalProps) {
  const { t } = useT();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="shortcuts-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[rgba(17,19,24,0.42)]"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[440px] rounded-[var(--radius-lg)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 shadow-lg"
      >
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-[var(--border-hairline)]">
          <div className="flex items-center gap-2">
            <Keyboard size={17} strokeWidth={1.5} className="text-[var(--accent-primary)]" />
            <div>
              <h2
                id="shortcuts-modal-title"
                className="font-display text-[18px] font-semibold text-[var(--ink-primary)] leading-tight m-0"
              >
                {t.shell.shortcutsModal.title}
              </h2>
              <p className="text-[11.5px] text-[var(--ink-secondary)] mt-0.5 m-0">
                {t.shell.shortcutsModal.subtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.shell.actions.close}
            className="inline-flex items-center justify-center w-7 h-7 rounded-[var(--radius-md)] border border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
          >
            <X size={14} strokeWidth={1.5} />
          </button>
        </div>

        <ul className="mt-3 flex flex-col divide-y divide-[var(--border-hairline)] list-none p-0 m-0">
          {t.shell.shortcutsModal.items.map((item) => (
            <li key={item.keys} className="py-2 flex items-center justify-between gap-4">
              <span className="text-[12.5px] text-[var(--ink-secondary)]">{item.desc}</span>
              <kbd className="shrink-0 font-mono text-[11px] font-medium px-2 py-0.5 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-page)] text-[var(--ink-primary)]">
                {item.keys}
              </kbd>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
