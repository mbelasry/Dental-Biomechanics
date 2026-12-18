import { useT } from '../../i18n';
import { useSimStore } from '../../store/useSimStore';
import { ArchitecturalRule, Reveal } from './landingMotion';

export interface AudienceSectionProps {
  onNavigateAnchor: (id: string) => void;
}

export function AudienceSection({ onNavigateAnchor }: AudienceSectionProps) {
  const setActiveModule = useSimStore((s) => s.setActiveModule);
  const { t } = useT();
  const audience = t.shell.landing.audience;
  const guidance = t.shell.landing.guidance;

  const guidanceLabel = guidance.cta.replace(/\s*→$/, '');

  return (
    <>
      {/* 05 — Warm Porcelain Audience Section */}
      <section
        id="audience"
        className="scroll-mt-12 lg:scroll-mt-14 bg-warm-porcelain text-obsidian border-b border-soft-limestone"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 md:py-16 flex flex-col gap-8">
          <Reveal className="flex flex-col gap-1.5 max-w-2xl">
            <span className="font-mono text-[11px] leading-4 tracking-[0.08em] uppercase text-bronze-ink">
              {audience.eyebrow}
            </span>
            <h2 className="font-editorial text-[28px] leading-[34px] md:text-[40px] md:leading-[46px] tracking-[-0.015em] font-medium text-deep-graphite text-balance">
              {audience.title}
            </h2>
            <p className="font-body text-[16px] leading-[26px] text-obsidian-muted text-pretty">
              {audience.lead}
            </p>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {audience.columns.map((col, idx) => {
              const ctaLabel = col.cta.replace(/\s*→$/, '');
              return (
                <Reveal
                  key={col.index}
                  delayMs={idx * 85}
                  y={14}
                  className="flex flex-col justify-between gap-6"
                >
                  <div className="flex flex-col gap-3">
                    <ArchitecturalRule delayMs={idx * 85} className="bg-deep-graphite mb-3" />
                    <span className="font-mono text-[11px] leading-4 tracking-[0.08em] uppercase text-bronze-ink">
                      {col.index}
                    </span>
                    <h3 className="font-editorial text-[22px] leading-[28px] tracking-[-0.015em] font-medium text-deep-graphite">
                      {col.title}
                    </h3>
                    <ul className="flex flex-col gap-1.5 font-body text-[14px] leading-[22px] text-obsidian-muted">
                      {col.bullets.map((bullet, bIdx) => (
                        <li key={bIdx} className="flex items-start gap-2">
                          <span aria-hidden="true" className="text-bronze-ink select-none">
                            •
                          </span>
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveModule(col.targetModule)}
                    className="group dm-link-underline w-fit inline-flex items-center gap-1.5 font-headline font-medium text-[14px] leading-5 text-deep-graphite border-b border-soft-limestone pb-0.5 hover:text-bronze-ink transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bronze-ink cursor-pointer"
                  >
                    <span>{ctaLabel}</span>
                    <span
                      aria-hidden="true"
                      className="inline-block transition-transform duration-200 group-hover:translate-x-1"
                    >
                      →
                    </span>
                  </button>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 06 — Soft Limestone Guidance Band */}
      <section className="bg-soft-limestone text-deep-graphite border-b border-soft-limestone">
        <Reveal className="max-w-7xl mx-auto px-5 sm:px-8 py-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex flex-col gap-1">
            <span className="font-mono text-[11px] leading-4 tracking-[0.08em] uppercase text-obsidian">
              {guidance.eyebrow}
            </span>
            <h2 className="font-editorial text-[22px] leading-[28px] tracking-[-0.015em] font-medium text-deep-graphite">
              {guidance.title}
            </h2>
            <p className="font-body text-[14px] leading-[22px] text-obsidian">
              {guidance.body}
            </p>
          </div>

          <a
            href="#platform"
            onClick={(e) => {
              e.preventDefault();
              onNavigateAnchor('platform');
            }}
            className="group inline-flex items-center gap-2 px-6 py-2.5 rounded-[2px] bg-deep-graphite text-warm-porcelain font-headline font-medium text-[14px] leading-5 hover:bg-obsidian transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bronze-ink shrink-0"
          >
            <span>{guidanceLabel}</span>
            <span
              aria-hidden="true"
              className="inline-block transition-transform duration-200 group-hover:translate-x-1"
            >
              →
            </span>
          </a>
        </Reveal>
      </section>
    </>
  );
}
