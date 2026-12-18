import { ArrowRight, ArrowUpRight } from 'lucide-react';
import type { ModuleId } from '../../engine/types';
import { useT } from '../../i18n';
import { useSimStore } from '../../store/useSimStore';
import { SpecimenPreviewSvg } from './SpecimenPreviewSvg';

const SPECIMEN_ORDER: ModuleId[] = ['bracket', 'jaw', 'occlusion', 'atlas'];

export function HomeView() {
  const setActiveModule = useSimStore((s) => s.setActiveModule);
  const { t, term } = useT();

  return (
    <main className="bg-[var(--bg-page)]">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7 lg:py-8">
        {/* Editorial Hero */}
        <section className="pb-5 sm:pb-6 border-b border-[var(--border-hairline)]">
          <p className="mb-3 font-mono text-[10.5px] sm:text-[11px] uppercase tracking-[0.1em] text-[var(--ink-secondary)]">
            {t.shell.home.eyebrow}
          </p>

          <h1 className="font-[family-name:var(--font-display)] text-[26px] sm:text-[34px] lg:text-[38px] font-semibold tracking-[-0.02em] leading-[1.12] text-[var(--ink-primary)] max-w-[30ch]">
            {term(t.shell.home.headline)}
          </h1>

          <p className="mt-2.5 text-[13.5px] sm:text-[14.5px] leading-[1.58] text-[var(--ink-secondary)] max-w-[78ch]">
            {term(t.shell.home.lead)}
          </p>

          <p className="mt-3 font-mono text-[11px] text-[var(--ink-muted)] tracking-[0.01em] break-words">
            {t.shell.home.specs.join(' · ')}
          </p>
        </section>

        {/* 2x2 Specimen Grid */}
        <section
          aria-label={t.shell.home.eyebrow}
          className="mt-5 sm:mt-6 grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-5"
        >
          {SPECIMEN_ORDER.map((id) => {
            const moduleMeta = t.shell.modules[id];
            const cardMeta = t.shell.home.cards[id];

            return (
              <button
                key={id}
                type="button"
                data-testid={`home-card-${id}`}
                onClick={() => setActiveModule(id)}
                className="group text-left flex flex-col rounded-[var(--radius-lg)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden transition-colors hover:border-[var(--border-strong)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)] cursor-pointer"
              >
                {/* Dark Specimen Preview */}
                <div className="w-full h-[184px] sm:h-[196px] bg-[#07080A] border-b border-[#23262E] overflow-hidden shrink-0">
                  <SpecimenPreviewSvg moduleId={id} />
                </div>

                {/* Editorial Metadata Footer */}
                <div className="p-4 sm:p-5 flex-1 w-full flex flex-col justify-between gap-3 bg-[var(--bg-surface)]">
                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-mono text-[10.5px] tracking-[0.06em] uppercase text-[var(--ink-muted)]">
                        {cardMeta.meta}
                      </span>
                      <span className="text-[11px] font-medium text-[var(--ink-secondary)]">
                        {term(moduleMeta.subtitle)}
                      </span>
                    </div>

                    <h2 className="mt-1 font-[family-name:var(--font-display)] text-[20px] sm:text-[22px] font-semibold tracking-[-0.015em] leading-[1.2] text-[var(--ink-primary)]">
                      {moduleMeta.label}
                    </h2>

                    <p className="mt-1.5 text-[13px] leading-[1.52] text-[var(--ink-secondary)]">
                      {term(cardMeta.summary)}
                    </p>
                  </div>

                  <div className="pt-2.5 border-t border-[var(--border-hairline)] flex items-center justify-between">
                    <span className="text-[12.5px] font-medium text-[var(--ink-primary)] group-hover:text-[var(--accent-primary)] transition-colors">
                      {t.shell.home.openSpecimen}
                    </span>
                    <ArrowRight
                      size={15}
                      strokeWidth={1.5}
                      className="text-[var(--ink-secondary)] group-hover:text-[var(--accent-primary)] group-hover:translate-x-0.5 transition-all"
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </section>

        {/* Editorial Bottom Description */}
        <section
          aria-label={t.shell.home.footerAbout.eyebrow}
          className="mt-7 sm:mt-9 pt-6 sm:pt-7 border-t border-[var(--border-hairline)]"
        >
          <p className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-[var(--ink-muted)]">
            {t.shell.home.footerAbout.eyebrow}
          </p>
          <h2 className="mt-1.5 font-[family-name:var(--font-display)] text-[20px] sm:text-[24px] font-semibold tracking-[-0.015em] leading-[1.2] text-[var(--ink-primary)] max-w-[38ch]">
            {term(t.shell.home.footerAbout.title)}
          </h2>

          <div className="mt-4 sm:mt-5 grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-6">
            {t.shell.home.footerAbout.columns.map((col, idx) => (
              <div
                key={idx}
                className="rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4"
              >
                <h3 className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--ink-primary)] font-medium">
                  {term(col.heading)}
                </h3>
                <p className="mt-1.5 text-[12.5px] leading-[1.55] text-[var(--ink-secondary)]">
                  {term(col.body)}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Credits & CC BY / CC BY-SA Licenses */}
        <section
          aria-label={t.shell.home.credits.eyebrow}
          data-testid="home-credits-section"
          className="mt-6 sm:mt-7 pt-5 sm:pt-6 border-t border-[var(--border-hairline)]"
        >
          <p className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-[var(--ink-muted)]">
            {t.shell.home.credits.eyebrow}
          </p>
          <div className="mt-2 rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="min-w-0 space-y-2">
              <h2 className="font-[family-name:var(--font-display)] text-[17px] sm:text-[19px] font-semibold tracking-[-0.015em] leading-[1.25] text-[var(--ink-primary)]">
                {t.shell.home.credits.title}
              </h2>
              <ul className="space-y-1.5 border-l border-[var(--border-hairline)] pl-3">
                <li
                  data-testid="home-credits-bodyparts3d"
                  className="text-[12.5px] leading-[1.55] font-medium text-[var(--ink-primary)]"
                >
                  {t.shell.home.credits.bodyPartsAttribution}
                </li>
                <li
                  data-testid="home-credits-dundee"
                  className="text-[12.5px] leading-[1.55] text-[var(--ink-primary)]"
                >
                  {t.shell.home.credits.attribution}
                </li>
                <li
                  data-testid="home-credits-nih"
                  className="text-[12px] leading-[1.5] text-[var(--ink-secondary)]"
                >
                  {t.shell.home.credits.mandibleAttribution}
                </li>
              </ul>
              <p className="font-mono text-[11px] leading-[1.5] text-[var(--ink-muted)] pt-0.5">
                {t.shell.home.credits.licenseNote}
              </p>
            </div>

            <a
              href="/licenses/ASSET_CREDITS.md"
              target="_blank"
              rel="noopener noreferrer"
              data-testid="home-credits-link"
              className="inline-flex items-center justify-center gap-1.5 shrink-0 self-start lg:self-center px-3.5 py-2 rounded-[var(--radius-pill)] border border-[var(--border-hairline)] bg-[var(--bg-page)] text-[12px] font-medium text-[var(--ink-primary)] hover:border-[var(--border-strong)] hover:text-[var(--accent-primary)] transition-colors whitespace-nowrap"
            >
              <span>{t.shell.home.credits.viewCredits}</span>
              <ArrowUpRight size={14} strokeWidth={1.5} />
            </a>
          </div>
        </section>
      </div>
    </main>
  );
}
