import { Pin, PinOff } from 'lucide-react';
import { useT } from '../../i18n';

export type PinDeltaStatus = 'neutral' | 'optimal' | 'caution' | 'danger';

export interface PinReferenceDelta {
  label: string;
  value: string;
  status?: PinDeltaStatus;
}

export interface PinReferenceButtonProps {
  isPinned: boolean;
  onTogglePin: () => void;
  deltas?: PinReferenceDelta[];
}

const DELTA_STATUS_TEXT: Record<PinDeltaStatus, string> = {
  neutral: 'text-[var(--stage-ink)]',
  optimal: 'text-[#34D399]',
  caution: 'text-[var(--accent-amber-bright)]',
  danger: 'text-[var(--stress-compression)]',
};

const DELTA_STATUS_DOT: Record<PinDeltaStatus, string> = {
  neutral: 'bg-[var(--stage-ink-muted)]',
  optimal: 'bg-[var(--status-optimal)]',
  caution: 'bg-[var(--accent-amber-bright)]',
  danger: 'bg-[var(--stress-compression)]',
};

export function PinReferenceButton({
  isPinned,
  onTogglePin,
  deltas,
}: PinReferenceButtonProps) {
  const { t } = useT();

  const label = isPinned ? t.shell.stage.unpinReference : t.shell.stage.pinReference;

  return (
    <div
      data-no-pan="true"
      onPointerDown={(e) => e.stopPropagation()}
      onDoubleClick={(e) => e.stopPropagation()}
      className="inline-flex flex-wrap items-center gap-1 sm:gap-1.5"
    >
      <button
        type="button"
        data-no-pan="true"
        data-testid="pin-reference-button"
        aria-pressed={isPinned}
        aria-label={label}
        title={isPinned ? t.shell.stage.referencePinned : label}
        onClick={onTogglePin}
        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-[var(--radius-pill)] border text-[10.5px] sm:text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap backdrop-blur-[2px] ${
          isPinned
            ? 'border-[var(--accent-amber-bright)] bg-[rgba(245,158,11,0.16)] text-[var(--accent-amber-bright)]'
            : 'border-[var(--stage-border)] bg-[rgba(17,19,24,0.88)] text-[var(--stage-ink-muted)] hover:text-[var(--stage-ink)] hover:border-[rgba(245,245,247,0.3)]'
        }`}
      >
        {isPinned ? (
          <PinOff size={12} strokeWidth={1.5} aria-hidden="true" />
        ) : (
          <Pin size={12} strokeWidth={1.5} aria-hidden="true" />
        )}
        <span>{label}</span>
      </button>

      {isPinned && deltas && deltas.length > 0 && (
        <div
          data-testid="pin-reference-deltas"
          className="inline-flex flex-wrap items-center gap-1.5 px-2 py-0.5 rounded-[var(--radius-sm)] border border-[rgba(245,158,11,0.35)] bg-[rgba(17,19,24,0.88)] backdrop-blur-[2px]"
        >
          {deltas.map((delta, idx) => {
            const status = delta.status ?? 'neutral';
            return (
              <span
                key={`${delta.label}-${idx}`}
                className="inline-flex items-center gap-1 text-[10px] sm:text-[10.5px] font-mono tabular whitespace-nowrap"
              >
                <span
                  aria-hidden="true"
                  className={`w-1.5 h-1.5 rounded-full shrink-0 ${DELTA_STATUS_DOT[status]}`}
                />
                <span className="text-[var(--stage-ink-muted)]">{delta.label}</span>
                <span className={`font-medium ${DELTA_STATUS_TEXT[status]}`}>{delta.value}</span>
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}
