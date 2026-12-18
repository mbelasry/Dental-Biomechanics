import { useT } from '../../i18n';
import { useSimStore } from '../../store/useSimStore';

export interface AudienceSectionProps {
  onNavigateAnchor: (id: string) => void;
}

export function AudienceSection({ onNavigateAnchor }: AudienceSectionProps) {
  const setActiveModule = useSimStore((s) => s.setActiveModule);
  const { t } = useT();
  const audience = t.shell.landing.audience;
  const guidance = t.shell.landing.guidance;

  return (
    <>
      {/* 05 — Warm Porcelain Audience Section */}
      <section
        id="audience"
        className="bg-warm-porcelain text-obsidian border-b border-soft-limestone"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 md:py-16 flex flex-col gap-8">
          <div className="flex flex-col gap-1.5 max-w-2xl">
            <span className="font-mono text-[11px] leading-4 tracking-[0.08em] uppercase text-bronze-ink">
              {audience.eyebrow}
            </span>
            <h2 className="font-editorial text-[28px] leading-[34px] md:text-[40px] md:leading-[46px] tracking-[-0.015em] font-medium text-deep-graphite text-balance">
              {audience.title}
            </h2>
            <p className="font-body text-[16px] leading-[26px] text-obsidian-muted text-pretty">
              {audience.lead}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {audience.columns.map((col) => (
              <div
                key={col.index}
                className="pt-6 border-t border-deep-graphite flex flex-col justify-between gap-6"
              >
                <div className="flex flex-col gap-3">
                  <span className="font-mono text-[11px] leading-4 tracking-[0.08em] uppercase text-bronze-ink">
                    {col.index}
                  </span>
                  <h3 className="font-editorial text-[22px] leading-[28px] tracking-[-0.015em] font-medium text-deep-graphite">
                    {col.title}
                  </h3>
                  <ul className="flex flex-col gap-1.5 font-body text-[14px] leading-[22px] text-obsidian-muted">
                    {col.bullets.map((bullet, idx) => (
                      <li key={idx} className="flex items-start gap-2">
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
                  className="w-fit font-headline font-medium text-[14px] leading-5 text-deep-graphite border-b border-soft-limestone pb-0.5 hover:border-champagne-bronze hover:text-bronze-ink transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bronze-ink cursor-pointer"
                >
                  {col.cta}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 06 — Soft Limestone Guidance Band */}
      <section className="bg-soft-limestone text-deep-graphite border-b border-soft-limestone">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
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
            className="px-6 py-2.5 rounded-[2px] bg-deep-graphite text-warm-porcelain font-headline font-medium text-[14px] leading-5 hover:bg-obsidian transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bronze-ink shrink-0"
          >
            {guidance.cta}
          </a>
        </div>
      </section>
    </>
  );
}
