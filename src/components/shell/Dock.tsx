import type { ReactNode } from 'react';
import { RotateCcw } from 'lucide-react';
import { useT } from '../../i18n';

interface DockProps {
  children: ReactNode;
  onReset?: () => void;
}

export function Dock({ children, onReset }: DockProps) {
  const { t } = useT();

  return (
    <div className="w-full lg:h-full rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--porcelain-pure)] p-4 lg:p-5 lg:overflow-y-auto flex flex-col gap-4">
      {children}
      {onReset && (
        <div className="pt-2 border-t border-[var(--border-hairline)] flex justify-end">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--warm-porcelain)] text-[11.5px] font-headline font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--limestone-tint)] hover:border-[var(--border-strong)] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--bronze-ink)]"
          >
            <RotateCcw size={13} strokeWidth={1.5} />
            <span>{t.shell.actions.reset}</span>
          </button>
        </div>
      )}
    </div>
  );
}
