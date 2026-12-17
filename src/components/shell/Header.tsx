import type { RefObject } from 'react';
import { Award, Download, Link2 } from 'lucide-react';
import { useSimStore } from '../../store/useSimStore';
import { useT } from '../../i18n';
import { ModuleTabs } from './ModuleTabs';
import { TerminologyToggle } from './TerminologyToggle';
import { LanguageToggle } from './LanguageToggle';
import { FullscreenToggle } from './FullscreenToggle';

interface HeaderProps {
  stageRef: RefObject<HTMLDivElement | null>;
  onCopyLink?: () => void;
  onExportPng?: () => void;
}

export function Header({ stageRef, onCopyLink, onExportPng }: HeaderProps) {
  const isChallengeOpen = useSimStore((s) => s.isChallengeOpen);
  const setChallengeOpen = useSimStore((s) => s.setChallengeOpen);
  const { t } = useT();

  return (
    <header className="sticky top-0 z-30 bg-[var(--bg-page)] border-b border-[var(--border-hairline)] lg:h-14">
      <div className="max-w-[1600px] mx-auto px-2 sm:px-3 lg:px-4 h-12 lg:h-full flex items-center justify-between gap-1 sm:gap-2">
        {/* Left: Swiss brand mark */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0" title={t.shell.brand}>
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            aria-label={t.shell.brand}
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
        </div>

        {/* Center: Desktop Module Tabs */}
        <div className="hidden lg:flex items-center h-full">
          <ModuleTabs />
        </div>

        {/* Right: Utility Controls */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <TerminologyToggle />
          <LanguageToggle />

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

          {onCopyLink && (
            <button
              type="button"
              onClick={onCopyLink}
              title={t.shell.actions.share}
              aria-label={t.shell.actions.share}
              className="inline-flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
            >
              <Link2 size={14} strokeWidth={1.5} />
            </button>
          )}

          {onExportPng && (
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

          <FullscreenToggle stageRef={stageRef} />
        </div>
      </div>

      {/* Mobile: 3-tab horizontal bar below */}
      <div className="lg:hidden">
        <ModuleTabs compact />
      </div>
    </header>
  );
}
