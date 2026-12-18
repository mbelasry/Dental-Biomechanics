import { useEffect, type RefObject } from 'react';
import { Maximize2, Minimize2 } from 'lucide-react';
import { useSimStore } from '../../store/useSimStore';
import { useT } from '../../i18n';

interface FullscreenToggleProps {
  stageRef?: RefObject<HTMLDivElement | null>;
  variant?: 'shell' | 'stage';
}

export function FullscreenToggle({ stageRef, variant = 'shell' }: FullscreenToggleProps) {
  const isFullscreen = useSimStore((s) => s.isFullscreen);
  const setIsFullscreen = useSimStore((s) => s.setIsFullscreen);
  const { t } = useT();

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFullscreenChange);
    };
  }, [setIsFullscreen]);

  const handleToggle = async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (stageRef?.current) {
        await stageRef.current.requestFullscreen();
      }
    } catch {
      setIsFullscreen(!isFullscreen);
    }
  };

  const label = isFullscreen ? t.shell.actions.exitFullscreen : t.shell.actions.fullscreen;

  const className =
    variant === 'stage'
      ? `inline-flex items-center justify-center w-7 h-7 rounded-[var(--radius-pill)] border transition-colors cursor-pointer backdrop-blur-[2px] ${
          isFullscreen
            ? 'border-[var(--accent-amber-bright)] bg-[rgba(245,158,11,0.16)] text-[var(--stage-ink)]'
            : 'border-[var(--stage-border)] bg-[rgba(17,19,24,0.88)] text-[var(--stage-ink-muted)] hover:text-[var(--stage-ink)]'
        }`
      : 'inline-flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--porcelain-pure)] text-[var(--ink-secondary)] hover:text-[var(--deep-graphite)] hover:bg-[var(--limestone-tint)] hover:border-[var(--border-strong)] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--bronze-ink)]';

  const iconSize = variant === 'stage' ? 12 : 15;

  return (
    <button
      type="button"
      data-no-pan={variant === 'stage' ? 'true' : undefined}
      onClick={handleToggle}
      title={label}
      aria-label={label}
      aria-pressed={isFullscreen}
      className={className}
    >
      {isFullscreen ? (
        <Minimize2 size={iconSize} strokeWidth={1.5} />
      ) : (
        <Maximize2 size={iconSize} strokeWidth={1.5} />
      )}
    </button>
  );
}
