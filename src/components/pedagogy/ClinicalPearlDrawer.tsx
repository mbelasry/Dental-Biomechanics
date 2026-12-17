import { useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import { useT } from '../../i18n';

export interface ClinicalPearlDrawerProps {
  title?: string;
  children: ReactNode;
  defaultOpen?: boolean;
}

export function ClinicalPearlDrawer({
  title,
  children,
  defaultOpen = true,
}: ClinicalPearlDrawerProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const { t, term } = useT();
  const heading = title ?? term(t.shell.pedagogy.clinicalInsight);

  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3.5">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        className="w-full flex items-center justify-between gap-2 text-left cursor-pointer"
      >
        <h2 className="font-display text-[15px] font-semibold text-[var(--ink-primary)] tracking-[-0.01em]">
          {heading}
        </h2>
        <ChevronDown
          size={16}
          strokeWidth={1.5}
          className={`text-[var(--ink-secondary)] transition-transform duration-150 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div className="mt-2 text-[12.5px] leading-[1.55] text-[var(--ink-secondary)]">
          {children}
        </div>
      )}
    </section>
  );
}
