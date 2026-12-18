import { useCallback } from 'react';
import { AudienceSection } from './AudienceSection';
import { EditorialModuleGrid } from './EditorialModuleGrid';
import { FaqAccordion } from './FaqAccordion';
import { HeroSection } from './HeroSection';
import { LandingScrollProgress } from './landingMotion';
import { PlatformShowcase } from './PlatformShowcase';
import { SiteCtaSection, SiteFooter } from './SiteFooter';

export function HomeView() {
  const handleNavigateAnchor = useCallback((id: string) => {
    if (typeof document === 'undefined') return;
    const target = document.getElementById(id);
    if (!target) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    target.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  }, []);

  return (
    <>
      <main
        id="top"
        className="bg-warm-porcelain text-obsidian font-body overflow-x-clip relative"
      >
        <LandingScrollProgress />
        <HeroSection onNavigateAnchor={handleNavigateAnchor} />
        <PlatformShowcase />
        <EditorialModuleGrid />
        <AudienceSection onNavigateAnchor={handleNavigateAnchor} />
        <FaqAccordion />
        <SiteCtaSection />
      </main>
      <SiteFooter onNavigateAnchor={handleNavigateAnchor} />
    </>
  );
}
