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
    <div className="flex flex-wrap items-center justify-end gap-1.5">
      {presets.map((preset) => {
        const active = preset.id === activeId;
        return (
          <button
            key={preset.id}
            type="button"
            onClick={() => onSelect(preset.id)}
            className={`px-2.5 py-1 rounded-[var(--radius-pill)] border text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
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
        className="inline-flex items-center justify-center w-7 h-7 rounded-[var(--radius-pill)] border border-[var(--stage-border)] bg-[rgba(17,19,24,0.82)] text-[var(--stage-ink-muted)] hover:text-[var(--stage-ink)] hover:border-[rgba(245,245,247,0.3)] transition-colors cursor-pointer"
      >
        <RotateCcw size={13} strokeWidth={1.5} />
      </button>
    </div>
  );
}
