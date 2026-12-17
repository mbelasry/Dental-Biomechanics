import type { RefObject } from 'react';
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
  const isChallengeOpen = useSimStore((s) => s.isChallengeOpen);
  const setChallengeOpen = useSimStore((s) => s.setChallengeOpen);
  const { t } = useT();

  const isHome = activeView === 'home';
  const showQuiz = !isHome;

  return (
    <header className="sticky top-0 z-30 bg-[var(--bg-page)] border-b border-[var(--border-hairline)] lg:h-14">
      <div className="max-w-[1600px] mx-auto px-2 sm:px-3 lg:px-4 h-12 lg:h-full flex items-center justify-between gap-1 sm:gap-2">
        {/* Left: Clickable Swiss brand mark -> Home */}
        <button
          type="button"
          onClick={() => setActiveView('home')}
          aria-label={t.shell.home.returnHome}
          title={t.shell.home.returnHome}
          className="inline-flex items-center gap-1.5 sm:gap-2 shrink-0 px-1.5 py-1 -ml-1.5 rounded-[var(--radius-md)] transition-colors hover:bg-[var(--bg-subtle)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)] cursor-pointer"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="text-[var(--ink-primary)] shrink-0 sm:w-[22px] sm:h-[22px]"
          >
            <path
              d="M8.2 4.5C6.4 4.5 5 6 5 8.1c0 2.4 1.1 4.1 1.7 6.8.4 1.9.7 4.6 1.7 4.6.9 0 1.3-2.6 2.1-4.3.4-.8.9-1.2 1.5-1.2s1.1.4 1.5 1.2c.8 1.7 1.2 4.3 2.1 4.3 1 0 1.3-2.7 1.7-4.6.6-2.7 1.7-4.4 1.7-6.8 0-2.1-1.4-3.6-3.2-3.6-1.4 0-2.6.8-3.8.8s-2.4-.8-3.8-.8Z"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <line
              x1="12"
              y1="2.2"
              x2="12"
              y2="21.5"
              stroke="var(--accent-primary)"
              strokeWidth="1.2"
              strokeDasharray="2 2"
            />
          </svg>
          <span className="hidden min-[430px]:inline font-mono text-[12px] sm:text-[13px] font-medium tracking-[-0.02em] text-[var(--ink-primary)]">
            {t.shell.brand}
          </span>
        </button>

        {/* Center: Desktop Module Tabs */}
        <div className="hidden lg:flex items-center h-full">
          <ModuleTabs />
        </div>

        {/* Right: Utility Controls */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <TerminologyToggle />
          <LanguageToggle />

          {showQuiz && (
            <button
              type="button"
              onClick={() => setChallengeOpen(!isChallengeOpen)}
              aria-pressed={isChallengeOpen}
              aria-label={t.shell.actions.challenge}
              title={t.shell.actions.challenge}
              className={`inline-flex items-center justify-center gap-1.5 w-7 h-7 sm:w-auto sm:h-8 sm:px-2.5 rounded-[var(--radius-md)] border text-[11px] font-medium transition-colors cursor-pointer ${
                isChallengeOpen
                  ? 'border-[var(--accent-primary)] bg-[#FEF3C7] text-[#92400E]'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)]'
              }`}
            >
              <Award size={14} strokeWidth={1.5} />
              <span className="hidden sm:inline">{t.shell.actions.challenge}</span>
            </button>
          )}

          {!isHome && onCopyLink && (
            <button
              type="button"
              onClick={onCopyLink}
              title={copySuccess ? t.shell.actions.copied : t.shell.actions.share}
              aria-label={copySuccess ? t.shell.actions.copied : t.shell.actions.share}
              className="inline-flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
            >
              {copySuccess ? (
                <Check size={14} strokeWidth={1.75} className="text-[var(--status-optimal)]" />
              ) : (
                <Link2 size={14} strokeWidth={1.5} />
              )}
            </button>
          )}

          {!isHome && onOpenQr && (
            <button
              type="button"
              data-testid="open-qr-btn"
              onClick={onOpenQr}
              title={t.shell.actions.qrCode}
              aria-label={t.shell.actions.qrCode}
              className="inline-flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
            >
              <QrCode size={14} strokeWidth={1.5} />
            </button>
          )}

          {!isHome && onExportPng && (
            <button
              type="button"
              onClick={onExportPng}
              title={t.shell.actions.exportPng}
              aria-label={t.shell.actions.exportPng}
              className="inline-flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
            >
              <Download size={14} strokeWidth={1.5} />
            </button>
          )}

          {!isHome && <FullscreenToggle stageRef={stageRef} />}

          {onOpenShortcuts && (
            <button
              type="button"
              onClick={onOpenShortcuts}
              title={t.shell.actions.shortcuts}
              aria-label={t.shell.actions.shortcuts}
              className="hidden sm:inline-flex items-center justify-center w-8 h-8 rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
            >
              <HelpCircle size={14} strokeWidth={1.5} />
            </button>
          )}
        </div>
      </div>

      {/* Mobile: 4-tab horizontal bar below */}
      <div className="lg:hidden">
        <ModuleTabs compact />
      </div>
    </header>
  );
}
