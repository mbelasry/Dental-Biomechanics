import { useRef, type KeyboardEvent } from 'react';
import type { ModuleId } from '../../engine/types';
import { useSimStore } from '../../store/useSimStore';
import { useT } from '../../i18n';

const MODULE_ORDER: ModuleId[] = ['bracket', 'jaw', 'occlusion'];

export function ModuleTabs({ compact = false }: { compact?: boolean }) {
  const activeModule = useSimStore((s) => s.activeModule);
  const setActiveModule = useSimStore((s) => s.setActiveModule);
  const { t, term } = useT();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % MODULE_ORDER.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + MODULE_ORDER.length) % MODULE_ORDER.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = MODULE_ORDER.length - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      const mod = MODULE_ORDER[nextIdx];
      if (mod) {
        setActiveModule(mod);
        tabRefs.current[nextIdx]?.focus();
      }
    }
  };

  return (
    <div
      role="tablist"
      aria-label="Biomechanics modules"
      className={
        compact
          ? 'flex items-center justify-around w-full h-10 border-t border-[var(--border-hairline)] px-2'
          : 'flex items-stretch h-14 gap-6'
      }
    >
      {MODULE_ORDER.map((id, idx) => {
        const isActive = activeModule === id;
        const meta = t.shell.modules[id];
        return (
          <button
            key={id}
            ref={(el) => {
              tabRefs.current[idx] = el;
            }}
            type="button"
            role="tab"
            aria-selected={isActive}
            tabIndex={isActive ? 0 : -1}
            onClick={() => setActiveModule(id)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={`relative flex flex-col items-center justify-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--accent-primary)] ${
              compact ? 'px-2 py-1 flex-1' : 'px-1 h-full'
            }`}
          >
            <span
              className={`text-[13px] font-medium tracking-[-0.01em] whitespace-nowrap ${
                isActive ? 'text-[var(--ink-primary)] font-semibold' : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              {meta.label}
            </span>
            {!compact && (
              <span className="text-[10px] text-[var(--ink-muted)] leading-none mt-0.5 whitespace-nowrap hidden xl:inline">
                {term(meta.subtitle)}
              </span>
            )}
            <span
              aria-hidden="true"
              className={`absolute bottom-0 left-0 right-0 h-[2px] transition-opacity ${
                isActive ? 'bg-[var(--ink-primary)] opacity-100' : 'opacity-0'
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}
