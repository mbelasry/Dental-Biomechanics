import type { ModuleId } from '../../engine/types';
import { useT } from '../../i18n';
import { useSimStore } from '../../store/useSimStore';

const FOOTER_MODULE_LINKS: ReadonlyArray<{ id: ModuleId; label: string }> = [
  { id: 'atlas', label: 'DentaAtlas' },
  { id: 'bracket', label: 'OrthoMotion' },
  { id: 'jaw', label: 'JawMotion' },
  { id: 'occlusion', label: 'OccluSim' },
];

export interface SiteFooterProps {
  onNavigateAnchor: (id: string) => void;
}

export function SiteFooter({ onNavigateAnchor }: SiteFooterProps) {
  const setActiveModule = useSimStore((s) => s.setActiveModule);
  const { t } = useT();
  const finalCta = t.shell.landing.finalCta;
  const footer = t.shell.landing.footer;

  return (
    <>
      {/* 08 — Deep Graphite Final CTA */}
      <section
        id="cta"
        className="bg-deep-graphite text-warm-porcelain border-b border-graphite-surface"
      >
        <div className="max-w-4xl mx-auto px-5 sm:px-8 py-14 md:py-16 text-center flex flex-col items-center gap-4">
          <span className="font-mono text-[11px] leading-4 tracking-[0.08em] uppercase text-champagne-bronze">
            {finalCta.eyebrow}
          </span>
          <h2 className="font-editorial text-[36px] leading-[42px] md:text-[54px] md:leading-[58px] tracking-[-0.015em] font-medium text-warm-porcelain text-balance">
            {finalCta.titleStart}
            <em className="italic text-champagne-bronze">{finalCta.titleAccent}</em>
          </h2>
          <p className="font-body text-[16px] leading-[26px] text-soft-limestone max-w-prose">
            {finalCta.body}
          </p>
          <button
            type="button"
            data-testid="footer-primary-cta"
            onClick={() => setActiveModule('atlas')}
            className="mt-2 px-7 py-3 rounded-[2px] bg-champagne-bronze text-deep-graphite font-headline font-medium text-[14px] leading-5 hover:bg-warm-porcelain transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-bronze cursor-pointer"
          >
            {finalCta.cta}
          </button>
        </div>
      </section>

      {/* 09 — Architectural Multi-Column Footer */}
      <footer className="bg-deep-graphite text-warm-porcelain">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-10 grid grid-cols-2 md:grid-cols-5 gap-8 border-b border-graphite-surface">
          {/* Brand Column (2 cols) */}
          <div className="col-span-2 flex flex-col gap-2.5">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-champagne-bronze shrink-0" aria-hidden="true" />
              <span className="font-headline text-[19px] leading-[26px] font-semibold tracking-tight text-warm-porcelain">
                {t.shell.brand}
              </span>
            </div>
            <p className="font-body text-[14px] leading-[22px] text-soft-limestone max-w-xs">
              {footer.tagline}
            </p>
          </div>

          {/* Modules Column */}
          <div className="flex flex-col items-start gap-2 font-body text-[14px] leading-[22px] text-soft-limestone">
            <span className="font-mono text-[11px] leading-4 tracking-[0.08em] uppercase text-champagne-bronze mb-1">
              {footer.modulesHeading}
            </span>
            {FOOTER_MODULE_LINKS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveModule(item.id)}
                className="text-left hover:text-warm-porcelain transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-bronze cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Platform Anchors Column */}
          <div className="flex flex-col items-start gap-2 font-body text-[14px] leading-[22px] text-soft-limestone">
            <span className="font-mono text-[11px] leading-4 tracking-[0.08em] uppercase text-champagne-bronze mb-1">
              {footer.platformHeading}
            </span>
            <a
              href="#platform"
              onClick={(e) => {
                e.preventDefault();
                onNavigateAnchor('platform');
              }}
              className="hover:text-warm-porcelain transition-colors duration-150"
            >
              {footer.links.visualization3d}
            </a>
            <a
              href="#modules"
              onClick={(e) => {
                e.preventDefault();
                onNavigateAnchor('modules');
              }}
              className="hover:text-warm-porcelain transition-colors duration-150"
            >
              {footer.links.forceEngine}
            </a>
            <a
              href="#audience"
              onClick={(e) => {
                e.preventDefault();
                onNavigateAnchor('audience');
              }}
              className="hover:text-warm-porcelain transition-colors duration-150"
            >
              {footer.links.forEducators}
            </a>
          </div>

          {/* About & Asset Credits Column */}
          <div className="flex flex-col items-start gap-2 font-body text-[14px] leading-[22px] text-soft-limestone">
            <span className="font-mono text-[11px] leading-4 tracking-[0.08em] uppercase text-champagne-bronze mb-1">
              {footer.aboutHeading}
            </span>
            <a
              href="#faq"
              onClick={(e) => {
                e.preventDefault();
                onNavigateAnchor('faq');
              }}
              className="hover:text-warm-porcelain transition-colors duration-150"
            >
              {footer.links.faq}
            </a>
            <a
              href="/licenses/ASSET_CREDITS.md"
              target="_blank"
              rel="noopener noreferrer"
              data-testid="footer-asset-credits-link"
              className="hover:text-warm-porcelain transition-colors duration-150"
            >
              {footer.links.assetCredits}
            </a>
          </div>
        </div>

        {/* Educational Disclaimer & CC BY / CC BY-SA Asset Attribution */}
        <div className="border-b border-graphite-surface">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-5 flex flex-col gap-1.5 font-body text-[12.5px] leading-[19px] text-soft-limestone">
            <p>{footer.disclaimer}</p>
            <p className="font-mono text-[11px] leading-[17px] text-muted-sage">
              {t.shell.viewer3d.creditFull}
            </p>
          </div>
        </div>

        {/* Legal & Brand Signature Bar */}
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 font-mono text-[11px] leading-4 tracking-[0.08em] uppercase text-muted-sage">
          <span>{footer.copyright}</span>
          <span>{footer.signature}</span>
        </div>
      </footer>
    </>
  );
}
