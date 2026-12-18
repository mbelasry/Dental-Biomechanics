import { useEffect, useState, type RefObject } from 'react';
import { Award, Check, Download, HelpCircle, Link2, QrCode } from 'lucide-react';
import { useSimStore } from '../../store/useSimStore';
import { useT } from '../../i18n';
import { ModuleTabs } from './ModuleTabs';
import { TerminologyToggle } from './TerminologyToggle';
import { LanguageToggle } from './LanguageToggle';
import { FullscreenToggle } from './FullscreenToggle';

interface HeaderProps {
  stageRef: RefObject<HTMLDivElement | null>;
  onCopyLink?: () => void;
  onOpenQr?: () => void;
  onExportPng?: () => void;
  onOpenShortcuts?: () => void;
  copySuccess?: boolean;
}

const HOME_ANCHORS = [
  { id: 'platform', key: 'platform' },
  { id: 'modules', key: 'modules' },
  { id: 'audience', key: 'about' },
] as const;

function scrollToSection(sectionId: string): void {
  if (typeof document === 'undefined') return;
  const el = document.getElementById(sectionId);
  if (!el) return;
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
}

export function Header({
  stageRef,
  onCopyLink,
  onOpenQr,
  onExportPng,
  onOpenShortcuts,
  copySuccess = false,
}: HeaderProps) {
  const activeView = useSimStore((s) => s.activeView);
  const setActiveView = useSimStore((s) => s.setActiveView);
  const setActiveModule = useSimStore((s) => s.setActiveModule);
  const isChallengeOpen = useSimStore((s) => s.isChallengeOpen);
  const setChallengeOpen = useSimStore((s) => s.setChallengeOpen);
  const { t } = useT();

  const isHome = activeView === 'home';
  const showQuiz = !isHome;

  const [isScrolled, setIsScrolled] = useState(false);
  const [activeAnchor, setActiveAnchor] = useState<'platform' | 'modules' | 'audience' | null>(null);

  useEffect(() => {
    if (!isHome || typeof window === 'undefined') {
      setIsScrolled(false);
      setActiveAnchor(null);
      return;
    }

    const onScroll = () => {
      setIsScrolled(window.scrollY > 12);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      const visibleRatios = new Map<string, number>();
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            visibleRatios.set(
              entry.target.id,
              entry.isIntersecting ? entry.intersectionRatio : 0,
            );
          }
          let bestId: 'platform' | 'modules' | 'audience' | null = null;
          let bestRatio = 0.05;
          for (const anchor of HOME_ANCHORS) {
            const ratio = visibleRatios.get(anchor.id) ?? 0;
            if (ratio > bestRatio) {
              bestRatio = ratio;
              bestId = anchor.id;
            }
          }
          setActiveAnchor(bestId);
        },
        { threshold: [0, 0.15, 0.35, 0.6], rootMargin: '-18% 0px -30% 0px' },
      );

      for (const anchor of HOME_ANCHORS) {
        const el = document.getElementById(anchor.id);
        if (el) observer.observe(el);
      }
    }

    return () => {
      window.removeEventListener('scroll', onScroll);
      observer?.disconnect();
    };
  }, [isHome]);

  return (
    <header
      className={`sticky top-0 z-30 border-b border-[var(--border-hairline)] lg:h-14 transition-colors duration-200 ${
        isHome && isScrolled
          ? 'bg-[var(--bg-page)]/94 backdrop-blur-[6px]'
          : 'bg-[var(--bg-page)]'
      }`}
    >
      <div className="max-w-[1600px] mx-auto px-2 sm:px-3 lg:px-4 h-12 lg:h-full flex items-center justify-between gap-1 sm:gap-2">
        {/* Left: DentaMotion brand mark -> Home */}
        <button
          type="button"
          onClick={() => setActiveView('home')}
          aria-label={t.shell.home.returnHome}
          title={t.shell.home.returnHome}
          className="inline-flex items-center gap-1 sm:gap-2 shrink-0 px-1 sm:px-1.5 py-1 -ml-1 sm:-ml-1.5 rounded-[var(--radius-sm)] transition-colors hover:bg-[var(--bg-subtle)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--bronze-ink)] cursor-pointer"
        >
          <span
            aria-hidden="true"
            className="w-2 h-2 bg-[var(--champagne-bronze)] rounded-[1px] shrink-0"
          />
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="hidden sm:block text-[var(--ink-primary)] shrink-0"
          >
            <path
              d="M8.2 4.5C6.4 4.5 5 6 5 8.1c0 2.4 1.1 4.1 1.7 6.8.4 1.9.7 4.6 1.7 4.6.9 0 1.3-2.6 2.1-4.3.4-.8.9-1.2 1.5-1.2s1.1.4 1.5 1.2c.8 1.7 1.2 4.3 2.1 4.3 1 0 1.3-2.7 1.7-4.6.6-2.7 1.7-4.4 1.7-6.8 0-2.1-1.4-3.6-3.2-3.6-1.4 0-2.6.8-3.8.8s-2.4-.8-3.8-.8Z"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </svg>
          <span className="font-headline text-[13px] sm:text-[16px] font-semibold tracking-[-0.02em] text-[var(--ink-primary)] whitespace-nowrap">
            {t.shell.brand}
          </span>
        </button>

        {/* Center: Editorial Anchor Links (Home) OR Desktop Module Tabs (Workspace) */}
        {isHome ? (
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-6 lg:gap-8 font-headline text-[13.5px] font-medium text-[var(--ink-muted)]"
          >
            {HOME_ANCHORS.map((anchor) => (
              <a
                key={anchor.id}
                href={`#${anchor.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection(anchor.id);
                }}
                className={`dm-link-underline transition-colors duration-150 rounded-[var(--radius-sm)] px-1 py-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--bronze-ink)] ${
                  activeAnchor === anchor.id
                    ? 'text-[var(--ink-primary)]'
                    : 'hover:text-[var(--ink-primary)]'
                }`}
                data-active={activeAnchor === anchor.id ? 'true' : 'false'}
              >
                {t.shell.landing.nav[anchor.key]}
              </a>
            ))}
          </nav>
        ) : (
          <div className="hidden lg:flex items-center h-full">
            <ModuleTabs />
          </div>
        )}

        {/* Right: Utility Controls */}
        <div
          className={`flex items-center shrink-0 ${
            isHome ? 'gap-1 sm:gap-2' : 'gap-0.5 min-[420px]:gap-1 sm:gap-2'
          }`}
        >
          {isHome ? (
            <>
              <div className="hidden sm:inline-flex">
                <TerminologyToggle />
              </div>
              <LanguageToggle />
              <button
                type="button"
                data-testid="header-open-platform"
                onClick={() => setActiveModule('atlas')}
                className="group inline-flex items-center justify-center gap-1 rounded-[var(--radius-sm)] bg-[var(--deep-graphite)] text-[var(--warm-porcelain)] hover:bg-[var(--obsidian)] font-headline text-[11.5px] sm:text-[12px] font-semibold px-2.5 sm:px-3.5 py-1.5 transition-colors duration-200 cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--bronze-ink)]"
              >
                <span className="sm:hidden">
                  {t.shell.landing.nav.openPlatform.split(' ')[0]}{' '}
                  <span
                    aria-hidden="true"
                    className="inline-block transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  >
                    ↗
                  </span>
                </span>
                <span className="hidden sm:inline-flex items-center gap-1">
                  <span>{t.shell.landing.nav.openPlatform.replace(/\s*↗$/, '')}</span>
                  <span
                    aria-hidden="true"
                    className="inline-block transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  >
                    ↗
                  </span>
                </span>
              </button>
            </>
          ) : (
            <>
              <TerminologyToggle compactMobile />
              <LanguageToggle compactMobile />

              {showQuiz && (
                <button
                  type="button"
                  onClick={() => setChallengeOpen(!isChallengeOpen)}
                  aria-pressed={isChallengeOpen}
                  aria-label={t.shell.actions.challenge}
                  title={t.shell.actions.challenge}
                  className={`inline-flex items-center justify-center gap-1.5 w-6 h-6 min-[420px]:w-7 min-[420px]:h-7 sm:w-auto sm:h-8 sm:px-2.5 rounded-[var(--radius-sm)] border text-[11px] font-headline font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--bronze-ink)] ${
                    isChallengeOpen
                      ? 'border-[var(--bronze-ink)] bg-[var(--limestone-tint)] text-[var(--bronze-ink)]'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--limestone-tint)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <Award size={14} strokeWidth={1.5} />
                  <span className="hidden sm:inline">{t.shell.actions.challenge}</span>
                </button>
              )}

              {onCopyLink && (
                <button
                  type="button"
                  onClick={onCopyLink}
                  title={copySuccess ? t.shell.actions.copied : t.shell.actions.share}
                  aria-label={copySuccess ? t.shell.actions.copied : t.shell.actions.share}
                  className="inline-flex items-center justify-center w-6 h-6 min-[420px]:w-7 min-[420px]:h-7 sm:w-8 sm:h-8 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--limestone-tint)] hover:border-[var(--border-strong)] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--bronze-ink)]"
                >
                  {copySuccess ? (
                    <Check size={14} strokeWidth={1.75} className="text-[var(--status-optimal)]" />
                  ) : (
                    <Link2 size={14} strokeWidth={1.5} />
                  )}
                </button>
              )}

              {onOpenQr && (
                <button
                  type="button"
                  data-testid="open-qr-btn"
                  onClick={onOpenQr}
                  title={t.shell.actions.qrCode}
                  aria-label={t.shell.actions.qrCode}
                  className="inline-flex items-center justify-center w-6 h-6 min-[420px]:w-7 min-[420px]:h-7 sm:w-8 sm:h-8 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--limestone-tint)] hover:border-[var(--border-strong)] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--bronze-ink)]"
                >
                  <QrCode size={14} strokeWidth={1.5} />
                </button>
              )}

              {onExportPng && (
                <button
                  type="button"
                  onClick={onExportPng}
                  title={t.shell.actions.exportPng}
                  aria-label={t.shell.actions.exportPng}
                  className="hidden min-[430px]:inline-flex items-center justify-center w-6 h-6 min-[420px]:w-7 min-[420px]:h-7 sm:w-8 sm:h-8 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--limestone-tint)] hover:border-[var(--border-strong)] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--bronze-ink)]"
                >
                  <Download size={14} strokeWidth={1.5} />
                </button>
              )}

              <div className="hidden min-[410px]:inline-flex">
                <FullscreenToggle stageRef={stageRef} />
              </div>

              {onOpenShortcuts && (
                <button
                  type="button"
                  onClick={onOpenShortcuts}
                  title={t.shell.actions.shortcuts}
                  aria-label={t.shell.actions.shortcuts}
                  className="hidden sm:inline-flex items-center justify-center w-8 h-8 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--limestone-tint)] hover:border-[var(--border-strong)] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--bronze-ink)]"
                >
                  <HelpCircle size={14} strokeWidth={1.5} />
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile: 4-tab horizontal bar below (workspace views only; suppressed on Home) */}
      {!isHome && (
        <div className="lg:hidden">
          <ModuleTabs compact />
        </div>
      )}
    </header>
  );
}
