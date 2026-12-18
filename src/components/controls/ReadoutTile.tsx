export type ReadoutStatus = 'optimal' | 'caution' | 'danger' | 'neutral';

export interface ReadoutTileProps {
  label: string;
  value: string | number;
  unit?: string;
  status?: ReadoutStatus;
}

const STATUS_DOT_CLASS: Record<ReadoutStatus, string> = {
  optimal: 'bg-[var(--status-optimal)]',
  caution: 'bg-[var(--status-caution)]',
  danger: 'bg-[var(--status-danger)]',
  neutral: 'bg-[var(--ink-muted)]',
};

export function ReadoutTile({ label, value, unit, status = 'neutral' }: ReadoutTileProps) {
  return (
    <div className="rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--warm-porcelain)] px-3 py-2.5 flex flex-col justify-between gap-1 min-w-0">
      <div className="flex items-center justify-between gap-1.5">
        <span className="text-[11px] font-medium text-[var(--obsidian)] leading-tight truncate">
          {label}
        </span>
        <span
          aria-hidden="true"
          className={`w-2 h-2 rounded-full shrink-0 ${STATUS_DOT_CLASS[status]}`}
        />
      </div>

      <div className="flex items-baseline gap-1 min-w-0">
        <span className="font-mono tabular text-[16.5px] sm:text-[20px] lg:text-[22px] font-semibold tracking-[-0.02em] text-[var(--deep-graphite)] leading-tight truncate">
          {value}
        </span>
        {unit && (
          <span className="font-mono text-[11px] font-normal text-[var(--obsidian-muted)] shrink-0">
            {unit}
          </span>
        )}
      </div>
    </div>
  );
}
