import { useState } from 'react';
import { Linkedin, Mail } from 'lucide-react';
import { useT } from '../../i18n';
import { useSimStore } from '../../store/useSimStore';
import { Reveal } from './landingMotion';

export function FaqAccordion() {
  const setActiveModule = useSimStore((s) => s.setActiveModule);
  const { t } = useT();
  const faq = t.shell.landing.faq;

  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="scroll-mt-12 lg:scroll-mt-14 bg-warm-porcelain text-obsidian border-b border-soft-limestone"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 md:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left 4 Columns */}
        <Reveal className="lg:col-span-4 flex flex-col gap-4">
          <span className="font-mono text-[11px] leading-4 tracking-[0.08em] uppercase text-bronze-ink">
            {faq.eyebrow}
          </span>
          <h2 className="font-editorial text-[28px] leading-[34px] md:text-[40px] md:leading-[46px] tracking-[-0.015em] font-medium text-deep-graphite">
            {faq.title}
          </h2>
          <p className="font-body text-[14px] leading-[22px] text-obsidian-muted text-pretty">
            {faq.lead}
          </p>
          <button
            type="button"
            onClick={() => setActiveModule('atlas')}
            className="w-fit px-4 py-2 rounded-[2px] border border-deep-graphite text-deep-graphite font-headline font-semibold text-[12px] tracking-[0.02em] hover:bg-limestone-tint transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bronze-ink cursor-pointer"
          >
            {faq.cta}
          </button>

          {/* Editorial Direct Contact */}
          <div className="border-t border-soft-limestone pt-5 mt-2 flex flex-col gap-2.5">
            <span className="font-mono text-[10.5px] leading-4 tracking-[0.08em] uppercase text-bronze-ink">
              {faq.contactHeading}
            </span>
            <p className="font-body text-[13px] leading-[20px] text-obsidian-muted text-pretty">
              {faq.contactBody}
            </p>
            <div className="flex flex-col items-start gap-2 pt-0.5">
              <a
                href={`mailto:${t.shell.landing.footer.contactEmail}`}
                className="group dm-link-underline inline-flex items-center gap-2 font-mono text-[12px] leading-5 text-deep-graphite hover:text-bronze-ink transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bronze-ink"
              >
                <Mail size={14} strokeWidth={1.5} className="text-bronze-ink shrink-0" aria-hidden="true" />
                <span>{t.shell.landing.footer.contactEmail}</span>
              </a>
              <a
                href={t.shell.landing.footer.contactLinkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group dm-link-underline inline-flex items-center gap-2 font-mono text-[12px] leading-5 text-deep-graphite hover:text-bronze-ink transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bronze-ink"
              >
                <Linkedin size={14} strokeWidth={1.5} className="text-bronze-ink shrink-0" aria-hidden="true" />
                <span>{t.shell.landing.footer.contactLinkedinLabel}</span>
                <span
                  aria-hidden="true"
                  className="inline-block text-[11px] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                >
                  ↗
                </span>
              </a>
            </div>
          </div>
        </Reveal>

        {/* Right 8 Columns: Accessible Architectural Accordion */}
        <Reveal
          delayMs={80}
          className="lg:col-span-8 flex flex-col divide-y divide-soft-limestone border-t border-b border-soft-limestone"
        >
          {faq.items.map((item, idx) => {
            const isOpen = openIndex === idx;
            const buttonId = `faq-trigger-${idx}`;
            const panelId = `faq-panel-${idx}`;

            return (
              <div
                key={idx}
                className={`py-4 sm:py-5 pl-3 sm:pl-4 border-l-2 transition-colors duration-250 ${
                  isOpen ? 'border-l-champagne-bronze' : 'border-l-transparent'
                }`}
              >
                <h3 className="m-0">
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    data-testid={`faq-toggle-${idx}`}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between gap-4 text-left font-headline text-[16px] leading-[22px] font-semibold tracking-[-0.01em] text-deep-graphite hover:text-bronze-ink transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bronze-ink cursor-pointer"
                  >
                    <span>{item.q}</span>
                    {/* 2-hairline architectural +/- indicator */}
                    <span
                      className="relative w-3.5 h-3.5 shrink-0 flex items-center justify-center"
                      aria-hidden="true"
                    >
                      <span className="absolute w-3.5 h-[1.5px] bg-bronze-ink" />
                      <span
                        className={`absolute h-3.5 w-[1.5px] bg-bronze-ink transition-transform duration-220 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                          isOpen ? 'scale-y-0 rotate-90' : 'scale-y-100 rotate-0'
                        }`}
                      />
                    </span>
                  </button>
                </h3>

                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  aria-hidden={!isOpen}
                  className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="pt-2.5 font-body text-[14px] leading-[22px] text-obsidian-muted text-pretty">
                      {item.a}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </Reveal>
      </div>
    </section>
  );
}
