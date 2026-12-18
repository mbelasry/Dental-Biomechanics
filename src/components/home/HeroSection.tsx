import type { CSSProperties } from 'react';
import { useT } from '../../i18n';
import { useSimStore } from '../../store/useSimStore';
import { HeroSpecimenStage } from './HeroSpecimenStage';
import { Reveal } from './landingMotion';

export interface HeroSectionProps {
  onNavigateAnchor: (id: string) => void;
}

function delayStyle(ms: number): CSSProperties {
  return { '--dm-delay': `${ms}ms` } as CSSProperties;
}

export function HeroSection({ onNavigateAnchor }: HeroSectionProps) {
  const setActiveModule = useSimStore((s) => s.setActiveModule);
  const { t, term } = useT();
  const hero = t.shell.landing.hero;

  const primaryLabel = hero.primaryCta.replace(/\s*→$/, '');
  const hasPrimaryArrow = hero.primaryCta.trimEnd().endsWith('→');

  return (
    <section className="bg-warm-porcelain border-b border-soft-limestone">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-10 pb-10 md:pt-14 md:pb-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Left 5 Columns: Choreographed Editorial Typography & CTAs */}
        <div className="lg:col-span-5 flex flex-col gap-5 sm:gap-6">
          <div className="flex items-center gap-2.5 dm-hero-up" style={delayStyle(0)}>
            <span
              className="w-6 h-px bg-champagne-bronze shrink-0 dm-line-draw"
              style={delayStyle(60)}
              aria-hidden="true"
            />
            <span className="font-mono text-[11px] leading-4 tracking-[0.08em] uppercase text-bronze-ink">
              {hero.eyebrow}
            </span>
          </div>

          <h1
            className="dm-hero-up font-editorial text-[36px] leading-[42px] md:text-[54px] md:leading-[58px] tracking-[-0.015em] font-medium text-deep-graphite text-balance"
            style={delayStyle(70)}
          >
            {hero.headlineStart}
            <em className="italic text-bronze-ink">{hero.headlineAccent}</em>
            {hero.headlineEnd}
          </h1>

          <p
            className="dm-hero-up font-body text-[16px] leading-[26px] text-obsidian-muted max-w-prose text-pretty"
            style={delayStyle(150)}
          >
            {term(hero.supportingCopy)}
          </p>

          <div
            className="dm-hero-up flex flex-wrap items-center gap-5 pt-1"
            style={delayStyle(220)}
          >
            <button
              type="button"
              data-testid="hero-primary-cta"
              onClick={() => setActiveModule('atlas')}
              className="group inline-flex items-center gap-2 px-6 py-2.5 rounded-[2px] bg-deep-graphite text-warm-porcelain font-headline font-medium text-[14px] leading-5 tracking-[0.01em] hover:bg-obsidian transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bronze-ink cursor-pointer"
            >
              <span>{primaryLabel}</span>
              {hasPrimaryArrow && (
                <span
                  aria-hidden="true"
                  className="inline-block transition-transform duration-200 group-hover:translate-x-1"
                >
                  →
                </span>
              )}
            </button>

            <a
              href="#modules"
              onClick={(e) => {
                e.preventDefault();
                onNavigateAnchor('modules');
              }}
              className="dm-link-underline font-headline font-medium text-[14px] leading-5 text-deep-graphite border-b border-champagne-bronze/50 pb-0.5 hover:text-bronze-ink transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bronze-ink"
            >
              {hero.secondaryCta}
            </a>
          </div>

          <div
            className="dm-hero-up pt-4 border-t border-soft-limestone flex flex-wrap gap-4 font-mono text-[11px] leading-4 tracking-[0.08em] uppercase text-obsidian-muted"
            style={delayStyle(290)}
          >
            <span>{hero.supportingLine}</span>
          </div>
        </div>

        {/* Right 7 Columns: Luxury Interactive 3D Specimen Stage */}
        <div className="lg:col-span-7 flex justify-center">
          <HeroSpecimenStage />
        </div>
      </div>

      {/* 4-Column Architectural Capability Strip */}
      <div className="border-t border-soft-limestone bg-porcelain-pure">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-0 lg:divide-x divide-soft-limestone">
          {hero.metrics.map((metric, idx) => (
            <Reveal
              key={metric.index}
              delayMs={idx * 70}
              y={10}
              className={`group flex flex-col gap-1 transition-colors duration-200 ${
                idx === 0
                  ? 'lg:pr-6'
                  : idx === hero.metrics.length - 1
                    ? 'lg:pl-6'
                    : 'lg:px-6'
              }`}
            >
              <span className="font-mono text-[11px] leading-4 tracking-[0.08em] uppercase text-bronze-ink">
                {metric.index}
              </span>
              <span className="font-editorial text-[22px] leading-[28px] tracking-[-0.015em] font-medium text-deep-graphite tabular group-hover:text-bronze-ink transition-colors duration-200">
                {metric.value}
              </span>
              <span className="font-body text-[14px] leading-[21px] text-obsidian-muted">
                {metric.sub}
              </span>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
