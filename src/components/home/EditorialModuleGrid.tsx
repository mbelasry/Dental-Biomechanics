import { useT } from '../../i18n';
import { useSimStore } from '../../store/useSimStore';

export function EditorialModuleGrid() {
  const setActiveModule = useSimStore((s) => s.setActiveModule);
  const { t, term } = useT();
  const grid = t.shell.landing.editorialGrid;

  return (
    <section
      id="modules"
      className="bg-deep-graphite text-warm-porcelain border-b border-graphite-surface"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 md:py-16 flex flex-col gap-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-graphite-surface pb-6">
          <div className="max-w-xl flex flex-col gap-1.5">
            <span className="font-mono text-[11px] leading-4 tracking-[0.08em] uppercase text-champagne-bronze">
              {grid.eyebrow}
            </span>
            <h2 className="font-editorial text-[28px] leading-[34px] md:text-[40px] md:leading-[46px] tracking-[-0.015em] font-medium text-warm-porcelain text-balance">
              {grid.title}
            </h2>
          </div>
          <p className="font-body text-[14px] leading-[22px] text-soft-limestone max-w-md text-pretty">
            {grid.lead}
          </p>
        </div>

        {/* 12-Col Asymmetric Editorial Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {grid.cards.map((card, idx) => {
            const hasRowDivider = idx < 4;
            return (
              <article
                key={card.key}
                className={`${card.span} ${
                  hasRowDivider ? 'border-b border-graphite-surface pb-8' : ''
                }`}
              >
                <button
                  type="button"
                  data-testid={`editorial-card-${card.key}`}
                  onClick={() => setActiveModule(card.targetModule)}
                  className="group w-full text-left flex flex-col gap-4 rounded-[2px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-champagne-bronze cursor-pointer"
                >
                  <div className="w-full overflow-hidden rounded-[2px] border border-graphite-surface bg-graphite-surface">
                    <img
                      src={card.image}
                      alt={card.imageAlt}
                      width={1376}
                      height={768}
                      loading="eager"
                      decoding="async"
                      className={`w-full ${card.heightClass} object-cover transition-transform duration-500 ease-out group-hover:scale-[1.015] block`}
                    />
                  </div>

                  <div className="flex items-start justify-between gap-4">
                    <div className="flex flex-col gap-1 min-w-0">
                      <span className="font-mono text-[11px] leading-4 tracking-[0.08em] uppercase text-muted-sage">
                        {card.meta}
                      </span>
                      <h3 className="font-editorial text-[22px] leading-[28px] tracking-[-0.015em] font-medium text-warm-porcelain">
                        {card.title}
                      </h3>
                      <p className="font-body text-[14px] leading-[22px] text-soft-limestone max-w-prose">
                        {term(card.body)}
                      </p>
                    </div>
                    <span className="font-mono text-[11px] leading-4 tracking-[0.08em] uppercase text-champagne-bronze group-hover:text-warm-porcelain transition-colors duration-200 shrink-0 pt-1">
                      {grid.exploreCta}
                    </span>
                  </div>
                </button>
              </article>
            );
          })}
        </div>

        {/* Bottom Studio Launch Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-graphite-surface">
          <span className="font-mono text-[11px] leading-4 tracking-[0.08em] uppercase text-muted-sage">
            {grid.bottomNote}
          </span>
          <button
            type="button"
            data-testid="editorial-launch-studio"
            onClick={() => setActiveModule('atlas')}
            className="px-6 py-2.5 rounded-[2px] bg-champagne-bronze text-deep-graphite font-headline font-medium text-[14px] leading-5 hover:bg-warm-porcelain transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-bronze cursor-pointer"
          >
            {grid.launchStudioCta}
          </button>
        </div>
      </div>
    </section>
  );
}
