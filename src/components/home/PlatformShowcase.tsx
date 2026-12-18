import { useRef, useState, type KeyboardEvent } from 'react';
import { ArrowUpRight, Layers } from 'lucide-react';
import type { ModuleId } from '../../engine/types';
import { useT } from '../../i18n';
import { useSimStore } from '../../store/useSimStore';
import { Reveal } from './landingMotion';

const MODULE_TAB_ORDER: readonly ModuleId[] = ['atlas', 'bracket', 'jaw', 'occlusion'];

export function PlatformShowcase() {
  const setActiveModule = useSimStore((s) => s.setActiveModule);
  const { t, term } = useT();
  const platform = t.shell.landing.platform;

  const [activeTab, setActiveTab] = useState<ModuleId>('atlas');
  const tabRefs = useRef<Partial<Record<ModuleId, HTMLButtonElement | null>>>({});

  const activeItem = platform.modules[activeTab];

  const handleTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
    let nextIndex: number | null = null;
    if (e.key === 'ArrowRight') {
      nextIndex = (currentIndex + 1) % MODULE_TAB_ORDER.length;
    } else if (e.key === 'ArrowLeft') {
      nextIndex = (currentIndex - 1 + MODULE_TAB_ORDER.length) % MODULE_TAB_ORDER.length;
    } else if (e.key === 'Home') {
      nextIndex = 0;
    } else if (e.key === 'End') {
      nextIndex = MODULE_TAB_ORDER.length - 1;
    }

    if (nextIndex !== null) {
      e.preventDefault();
      const nextId = MODULE_TAB_ORDER[nextIndex];
      if (nextId) {
        setActiveTab(nextId);
        tabRefs.current[nextId]?.focus();
      }
    }
  };

  return (
    <section
      id="platform"
      className="scroll-mt-12 lg:scroll-mt-14 bg-limestone-tint text-obsidian border-b border-soft-limestone"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 md:py-16 flex flex-col gap-8">
        {/* Header + Square Architectural Tabs */}
        <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-soft-limestone pb-6">
          <div className="flex flex-col gap-1.5">
            <span className="font-mono text-[11px] leading-4 tracking-[0.08em] uppercase text-bronze-ink">
              {platform.eyebrow}
            </span>
            <h2 className="font-editorial text-[28px] leading-[34px] md:text-[40px] md:leading-[46px] tracking-[-0.015em] font-medium text-deep-graphite text-balance">
              {platform.title}
            </h2>
          </div>

          <div
            role="tablist"
            aria-label={platform.tablistLabel}
            className="flex flex-wrap gap-1.5"
          >
            {MODULE_TAB_ORDER.map((id, idx) => {
              const item = platform.modules[id];
              const isSelected = activeTab === id;
              return (
                <button
                  key={id}
                  ref={(el) => {
                    tabRefs.current[id] = el;
                  }}
                  id={`platform-tab-${id}`}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-controls={`platform-panel-${id}`}
                  tabIndex={isSelected ? 0 : -1}
                  data-testid={`platform-tab-${id}`}
                  onClick={() => setActiveTab(id)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                  className={`relative px-4 py-2 rounded-[2px] font-headline font-semibold text-[12px] tracking-[0.02em] transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bronze-ink cursor-pointer ${
                    isSelected
                      ? 'bg-deep-graphite text-warm-porcelain border border-deep-graphite'
                      : 'bg-porcelain-pure border border-soft-limestone text-deep-graphite hover:border-champagne-bronze'
                  }`}
                >
                  {item.tabLabel}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 -bottom-px h-[2px] bg-champagne-bronze transition-transform duration-250 origin-left ${
                      isSelected ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </Reveal>

        {/* Split Editorial Feature Frame */}
        <Reveal
          delayMs={80}
          className="w-full"
        >
        <div
          role="tabpanel"
          id={`platform-panel-${activeTab}`}
          aria-labelledby={`platform-tab-${activeTab}`}
          className="w-full bg-porcelain-pure border border-soft-limestone rounded-[2px] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
        >
          <div key={activeTab} className="dm-tab-panel-in lg:col-span-5 flex flex-col gap-4">
            <span className="font-mono text-[11px] leading-4 tracking-[0.08em] uppercase text-bronze-ink">
              {activeItem.badge}
            </span>
            <h3 className="font-editorial text-[28px] leading-[34px] tracking-[-0.01em] font-medium text-deep-graphite">
              {term(activeItem.title)}
            </h3>
            <ul className="flex flex-col gap-2.5 font-body text-[14px] leading-[22px] text-obsidian-muted border-t border-soft-limestone pt-4">
              {activeItem.bullets.map((bullet, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span
                    className="w-1.5 h-1.5 bg-champagne-bronze shrink-0 mt-2"
                    aria-hidden="true"
                  />
                  <span>{term(bullet)}</span>
                </li>
              ))}
            </ul>
            <button
              type="button"
              data-testid="platform-open-module"
              onClick={() => setActiveModule(activeTab)}
              className="group dm-link-underline mt-1 w-fit inline-flex items-center gap-1.5 font-headline font-medium text-[14px] leading-5 text-deep-graphite border-b border-champagne-bronze/50 pb-0.5 hover:text-bronze-ink transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bronze-ink cursor-pointer"
            >
              <span>{activeItem.cta.replace(/\s*→$/, '')}</span>
              <span
                aria-hidden="true"
                className="inline-block transition-transform duration-200 group-hover:translate-x-1"
              >
                →
              </span>
            </button>
          </div>

          <div className="lg:col-span-7">
            <div className="relative aspect-[1376/768] w-full overflow-hidden border border-soft-limestone rounded-[2px] bg-deep-graphite">
              {MODULE_TAB_ORDER.map((id) => {
                const item = platform.modules[id];
                const isActive = id === activeTab;
                return (
                  <img
                    key={id}
                    src={item.image}
                    alt={item.imageAlt}
                    width={1376}
                    height={768}
                    loading="eager"
                    decoding="async"
                    aria-hidden={!isActive}
                    className={`absolute inset-0 w-full h-full object-cover transition-[opacity,transform] duration-[400ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isActive
                        ? 'opacity-100 scale-100'
                        : 'opacity-0 scale-[1.02] pointer-events-none'
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </div>
        </Reveal>

        {/* 2 Compact Architectural Capability Rows */}
        <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-6">
          {platform.capabilities.map((cap, idx) => (
            <Reveal
              key={cap.eyebrow}
              delayMs={idx * 90}
              y={12}
              className="group p-6 bg-porcelain-pure border border-soft-limestone hover:border-champagne-bronze/70 transition-colors duration-200 rounded-[2px] flex items-center justify-between gap-4"
            >
              <div className="flex flex-col gap-1">
                <span className="font-mono text-[11px] leading-4 tracking-[0.08em] uppercase text-bronze-ink">
                  {cap.eyebrow}
                </span>
                <h3 className="font-headline text-[16px] leading-[22px] font-semibold tracking-[-0.01em] text-deep-graphite">
                  {cap.title}
                </h3>
                <p className="font-body text-[14px] leading-[22px] text-obsidian-muted">
                  {cap.body}
                </p>
              </div>
              <span
                className="w-10 h-10 rounded-[2px] bg-deep-graphite text-champagne-bronze flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105"
                aria-hidden="true"
              >
                {cap.icon === 'vector' ? (
                  <ArrowUpRight
                    size={18}
                    strokeWidth={1.5}
                    className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                ) : (
                  <Layers size={18} strokeWidth={1.5} />
                )}
              </span>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
