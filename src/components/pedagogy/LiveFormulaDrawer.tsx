import { useState } from 'react';
import { ChevronDown, Sigma } from 'lucide-react';
import { useT } from '../../i18n';

export interface LiveFormulaLine {
  id: string;
  label: string;
  symbolic: string;
  substituted: string;
}

export interface LiveFormulaDrawerProps {
  lines: LiveFormulaLine[];
  defaultOpen?: boolean;
}

export function LiveFormulaDrawer({ lines, defaultOpen = false }: LiveFormulaDrawerProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const { t, terminology } = useT();

  if (terminology !== 'academic' || lines.length === 0) {
    return null;
  }

  return (
    <section
      data-testid="live-formula-drawer"
      className="rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-page)] p-3.5"
    >
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        className="w-full flex items-center justify-between gap-2 text-left cursor-pointer"
      >
        <span className="inline-flex items-center gap-1.5 min-w-0">
          <Sigma
            size={15}
            strokeWidth={1.5}
            aria-hidden="true"
            className="text-[var(--accent-primary)] shrink-0"
          />
          <h2 className="font-display text-[15px] font-semibold text-[var(--ink-primary)] tracking-[-0.01em] m-0">
            {t.shell.pedagogy.liveEquations}
          </h2>
        </span>
        <ChevronDown
          size={16}
          strokeWidth={1.5}
          className={`text-[var(--ink-secondary)] shrink-0 transition-transform duration-150 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div className="mt-2.5 flex flex-col gap-2">
          {lines.map((line) => (
            <div
              key={line.id}
              className="rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-2 flex flex-col gap-1"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                <span className="text-[11px] font-medium text-[var(--ink-secondary)]">
                  {line.label}
                </span>
                <span className="font-mono text-[10.5px] text-[var(--ink-muted)]">
                  {line.symbolic}
                </span>
              </div>
              <div className="font-mono tabular text-[11.5px] font-medium text-[var(--ink-primary)] bg-[var(--bg-subtle)] px-2 py-1 rounded-[var(--radius-sm)] overflow-x-auto">
                {line.substituted}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
