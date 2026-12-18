import { Linkedin, Mail } from 'lucide-react';
import type { ModuleId } from '../../engine/types';
import { useT } from '../../i18n';
import { useSimStore } from '../../store/useSimStore';
import { BrandLogo } from '../shell/BrandLogo';
import { ArchitecturalRule, Reveal } from './landingMotion';

const FOOTER_MODULE_LINKS: ReadonlyArray<{ id: ModuleId; label: string }> = [
  { id: 'atlas', label: 'DentaAtlas' },
  { id: 'bracket', label: 'OrthoMotion' },
  { id: 'jaw', label: 'JawMotion' },
  { id: 'occlusion', label: 'OccluSim' },
];

export interface SiteFooterProps {
  onNavigateAnchor: (id: string) => void;
}

export function SiteCtaSection() {
  const setActiveModule = useSimStore((s) => s.setActiveModule);
  const { t } = useT();
  const finalCta = t.shell.landing.finalCta;

  return (
    /* 08 — Deep Graphite Final CTA */
    <section
      id="cta"
      className="bg-deep-graphite text-warm-porcelain border-b border-graphite-surface"
    >
      <Reveal
        y={14}
        className="max-w-4xl mx-auto px-5 sm:px-8 py-14 md:py-16 text-center flex flex-col items-center gap-4"
      >
        <div className="w-16">
          <ArchitecturalRule center className="bg-champagne-bronze/75" />
        </div>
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
          className="group mt-2 inline-flex items-center gap-1.5 px-7 py-3 rounded-[2px] bg-champagne-bronze text-deep-graphite font-headline font-medium text-[14px] leading-5 hover:bg-warm-porcelain transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-bronze cursor-pointer"
        >
          <span>{finalCta.cta.replace(/\s*↗$/, '')}</span>
          <span
            aria-hidden="true"
            className="inline-block transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          >
            ↗
          </span>
        </button>
      </Reveal>
    </section>
  );
}

export function SiteFooter({ onNavigateAnchor }: SiteFooterProps) {
  const setActiveModule = useSimStore((s) => s.setActiveModule);
  const { t } = useT();
  const footer = t.shell.landing.footer;

  return (
    /* 09 — Architectural Multi-Column Footer */
    <footer id="contact" className="scroll-mt-12 lg:scroll-mt-14 bg-deep-graphite text-warm-porcelain font-body overflow-x-clip">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-10 grid grid-cols-2 md:grid-cols-12 gap-8 border-b border-graphite-surface">
          {/* Brand Column */}
          <div className="col-span-2 md:col-span-4 flex flex-col gap-3">
            <BrandLogo variant="dark" size="md" showSubtitle />
            <p className="font-body text-[14px] leading-[22px] text-soft-limestone max-w-xs">
              {footer.tagline}
            </p>
          </div>

          {/* Modules Column */}
          <div className="md:col-span-2 flex flex-col items-start gap-2 font-body text-[14px] leading-[22px] text-soft-limestone">
            <span className="font-mono text-[11px] leading-4 tracking-[0.08em] uppercase text-champagne-bronze mb-1">
              {footer.modulesHeading}
            </span>
            {FOOTER_MODULE_LINKS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveModule(item.id)}
                className="dm-link-underline text-left hover:text-warm-porcelain transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-bronze cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Platform Anchors Column */}
          <div className="md:col-span-2 flex flex-col items-start gap-2 font-body text-[14px] leading-[22px] text-soft-limestone">
            <span className="font-mono text-[11px] leading-4 tracking-[0.08em] uppercase text-champagne-bronze mb-1">
              {footer.platformHeading}
            </span>
            <a
              href="#platform"
              onClick={(e) => {
                e.preventDefault();
                onNavigateAnchor('platform');
              }}
              className="dm-link-underline rounded-[2px] hover:text-warm-porcelain transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-bronze"
            >
              {footer.links.visualization3d}
            </a>
            <a
              href="#modules"
              onClick={(e) => {
                e.preventDefault();
                onNavigateAnchor('modules');
              }}
              className="dm-link-underline rounded-[2px] hover:text-warm-porcelain transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-bronze"
            >
              {footer.links.forceEngine}
            </a>
            <a
              href="#audience"
              onClick={(e) => {
                e.preventDefault();
                onNavigateAnchor('audience');
              }}
              className="dm-link-underline rounded-[2px] hover:text-warm-porcelain transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-bronze"
            >
              {footer.links.forEducators}
            </a>
          </div>

          {/* About & Asset Credits Column */}
          <div className="md:col-span-2 flex flex-col items-start gap-2 font-body text-[14px] leading-[22px] text-soft-limestone">
            <span className="font-mono text-[11px] leading-4 tracking-[0.08em] uppercase text-champagne-bronze mb-1">
              {footer.aboutHeading}
            </span>
            <a
              href="#faq"
              onClick={(e) => {
                e.preventDefault();
                onNavigateAnchor('faq');
              }}
              className="dm-link-underline rounded-[2px] hover:text-warm-porcelain transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-bronze"
            >
              {footer.links.faq}
            </a>
            <a
              href="/licenses/ASSET_CREDITS.md"
              target="_blank"
              rel="noopener noreferrer"
              data-testid="footer-asset-credits-link"
              className="dm-link-underline rounded-[2px] hover:text-warm-porcelain transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-bronze"
            >
              {footer.links.assetCredits}
            </a>
          </div>

          {/* Contact Column */}
          <div className="col-span-2 md:col-span-2 flex flex-col items-start gap-2.5 font-body text-[13px] leading-[20px] text-soft-limestone">
            <span className="font-mono text-[11px] leading-4 tracking-[0.08em] uppercase text-champagne-bronze mb-1">
              {footer.contactHeading}
            </span>
            <a
              href={`mailto:${footer.contactEmail}`}
              data-testid="footer-contact-email"
              className="group dm-link-underline inline-flex items-center gap-2 hover:text-warm-porcelain transition-colors duration-150 break-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-bronze"
            >
              <Mail
                size={14}
                strokeWidth={1.5}
                className="text-champagne-bronze shrink-0"
                aria-hidden="true"
              />
              <span>{footer.contactEmail}</span>
            </a>
            <a
              href={footer.contactLinkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="footer-contact-linkedin"
              className="group dm-link-underline inline-flex items-center gap-2 hover:text-warm-porcelain transition-colors duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-bronze"
            >
              <Linkedin
                size={14}
                strokeWidth={1.5}
                className="text-champagne-bronze shrink-0"
                aria-hidden="true"
              />
              <span>{footer.contactLinkedinLabel}</span>
              <span
                aria-hidden="true"
                className="inline-block text-[11px] text-champagne-bronze transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              >
                ↗
              </span>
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
  );
}
