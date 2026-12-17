import { useEffect, type RefObject } from 'react';
import { Maximize2, Minimize2 } from 'lucide-react';
import { useSimStore } from '../../store/useSimStore';
import { useT } from '../../i18n';

interface FullscreenToggleProps {
  stageRef: RefObject<HTMLDivElement | null>;
}

export function FullscreenToggle({ stageRef }: FullscreenToggleProps) {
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
      } else if (stageRef.current) {
        await stageRef.current.requestFullscreen();
      }
    } catch {
      setIsFullscreen(!isFullscreen);
    }
  };

  const label = isFullscreen ? t.shell.actions.exitFullscreen : t.shell.actions.fullscreen;

  return (
    <button
      type="button"
      onClick={handleToggle}
      title={label}
      aria-label={label}
      className="inline-flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
    >
      {isFullscreen ? (
        <Minimize2 size={15} strokeWidth={1.5} />
      ) : (
        <Maximize2 size={15} strokeWidth={1.5} />
      )}
    </button>
  );
}
