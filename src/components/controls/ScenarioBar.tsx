import { RotateCcw } from 'lucide-react';
import { useT } from '../../i18n';

export interface ScenarioPresetItem {
  id: string;
  label: string;
}

export interface ScenarioBarProps {
  presets: ScenarioPresetItem[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onReset: () => void;
}

export function ScenarioBar({ presets, activeId, onSelect, onReset }: ScenarioBarProps) {
  const { t } = useT();

  return (
    <div className="flex items-center justify-start sm:justify-end gap-1 sm:gap-1.5 flex-nowrap overflow-x-auto max-w-[185px] sm:max-w-none sm:flex-wrap [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {presets.map((preset) => {
        const active = preset.id === activeId;
        return (
          <button
            key={preset.id}
            type="button"
            onClick={() => onSelect(preset.id)}
            className={`shrink-0 px-2 py-0.5 text-[10.5px] sm:px-2.5 sm:py-1 sm:text-[11px] rounded-[var(--radius-pill)] border font-medium transition-colors cursor-pointer whitespace-nowrap ${
              active
                ? 'border-[var(--accent-amber-bright)] bg-[rgba(245,158,11,0.16)] text-[var(--stage-ink)]'
                : 'border-[var(--stage-border)] bg-[rgba(17,19,24,0.82)] text-[var(--stage-ink-muted)] hover:text-[var(--stage-ink)] hover:border-[rgba(245,245,247,0.3)]'
            }`}
          >
            {preset.label}
          </button>
        );
      })}

      <button
        type="button"
        onClick={onReset}
        title={t.shell.actions.reset}
        aria-label={t.shell.actions.reset}
        className="shrink-0 inline-flex items-center justify-center w-7 h-7 rounded-[var(--radius-pill)] border border-[var(--stage-border)] bg-[rgba(17,19,24,0.82)] text-[var(--stage-ink-muted)] hover:text-[var(--stage-ink)] hover:border-[rgba(245,245,247,0.3)] transition-colors cursor-pointer"
      >
        <RotateCcw size={13} strokeWidth={1.5} />
      </button>
    </div>
  );
}
