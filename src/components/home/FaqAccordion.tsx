import { useState } from 'react';
import { useT } from '../../i18n';
import { useSimStore } from '../../store/useSimStore';

export function FaqAccordion() {
  const setActiveModule = useSimStore((s) => s.setActiveModule);
  const { t } = useT();
  const faq = t.shell.landing.faq;

  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="bg-warm-porcelain text-obsidian border-b border-soft-limestone"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 md:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left 4 Columns */}
        <div className="lg:col-span-4 flex flex-col gap-4">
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
        </div>

        {/* Right 8 Columns: Accessible Accordion */}
        <div className="lg:col-span-8 flex flex-col divide-y divide-soft-limestone border-t border-b border-soft-limestone">
          {faq.items.map((item, idx) => {
            const isOpen = openIndex === idx;
            const buttonId = `faq-trigger-${idx}`;
            const panelId = `faq-panel-${idx}`;

            return (
              <div key={idx} className="py-4 sm:py-5">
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
                    <span
                      className="font-mono text-[16px] leading-none text-bronze-ink shrink-0 w-5 text-center select-none"
                      aria-hidden="true"
                    >
                      {isOpen ? '−' : '+'}
                    </span>
                  </button>
                </h3>

                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  aria-hidden={!isOpen}
                  className={`grid transition-[grid-template-rows,opacity] duration-250 ease-out ${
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
        </div>
      </div>
    </section>
  );
}
