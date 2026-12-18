import { useRef, type KeyboardEvent } from 'react';
import type { ModuleId } from '../../engine/types';
import { useSimStore } from '../../store/useSimStore';
import { useT } from '../../i18n';

const MODULE_ORDER: ModuleId[] = ['bracket', 'jaw', 'occlusion', 'atlas'];

export function ModuleTabs({ compact = false }: { compact?: boolean }) {
  const activeView = useSimStore((s) => s.activeView);
  const activeModule = useSimStore((s) => s.activeModule);
  const setActiveModule = useSimStore((s) => s.setActiveModule);
  const { t, term } = useT();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const isHome = activeView === 'home';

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
      aria-label={t.shell.landing.platform.tablistLabel}
      className={
        compact
          ? 'flex items-center justify-between w-full h-10 border-t border-[var(--border-hairline)] px-1 sm:px-2'
          : 'flex items-stretch h-14 gap-5 xl:gap-6'
      }
    >
      {MODULE_ORDER.map((id, idx) => {
        const isActive = !isHome && activeModule === id;
        const isFocusable = isHome ? idx === 0 : isActive;
        const meta = t.shell.modules[id];
        return (
          <button
            key={id}
            ref={(el) => {
              tabRefs.current[idx] = el;
            }}
            type="button"
            role="tab"
            data-testid={`module-tab-${id}`}
            aria-selected={isActive}
            tabIndex={isFocusable ? 0 : -1}
            onClick={() => setActiveModule(id)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={`relative flex flex-col items-center justify-center transition-colors cursor-pointer rounded-t-[var(--radius-sm)] hover:bg-[var(--limestone-tint)]/55 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--bronze-ink)] ${
              compact ? 'px-1 sm:px-2 py-1 flex-1 min-w-0' : 'px-2 h-full'
            }`}
          >
            <span
              className={`font-headline font-medium tracking-[-0.01em] whitespace-nowrap ${
                compact ? 'text-[11.5px] sm:text-[12.5px]' : 'text-[13px]'
              } ${
                isActive
                  ? 'text-[var(--deep-graphite)] font-semibold'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--deep-graphite)]'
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
                isActive ? 'bg-[var(--bronze-ink)] opacity-100' : 'opacity-0'
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}
