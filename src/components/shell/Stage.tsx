import type { ReactNode, RefObject } from 'react';

interface StageProps {
  stageRef?: RefObject<HTMLDivElement | null>;
  title: string;
  badge?: string;
  presets?: ReactNode;
  bottomLeft?: ReactNode;
  bottomRight?: ReactNode;
  children: ReactNode;
}

export function Stage({
  stageRef,
  title,
  badge,
  presets,
  bottomLeft,
  bottomRight,
  children,
}: StageProps) {
  return (
    <div
      ref={stageRef}
      className="relative w-full h-full rounded-[var(--radius-lg)] border border-[var(--stage-border)] stage-grid-bg overflow-hidden select-none"
    >
      {/* Primary SVG / anatomical canvas fills the container */}
      <div className="absolute inset-0 flex items-center justify-center">
        {children}
      </div>

      {/* Top Overlay: Title + Badge (left) & Presets (right) */}
      <div className="pointer-events-none absolute top-0 left-0 right-0 p-3.5 lg:p-4 flex items-start justify-between gap-3">
        <div className="pointer-events-auto flex flex-col gap-1 max-w-[60%]">
          <h1 className="font-display text-[17px] lg:text-[22px] font-semibold tracking-[-0.015em] text-[var(--stage-ink)] leading-tight">
            {title}
          </h1>
          {badge && (
            <span className="inline-flex w-fit items-center px-2 py-0.5 rounded-[var(--radius-pill)] border border-[var(--stage-border)] bg-[rgba(17,19,24,0.82)] text-[11px] font-medium text-[var(--stage-ink-muted)]">
              {badge}
            </span>
          )}
        </div>

        {presets && (
          <div className="pointer-events-auto flex items-center justify-end">
            {presets}
          </div>
        )}
      </div>

      {/* Bottom Overlay: Scale/Legend (left) & Module Inset/Scrubber (right) */}
      {(bottomLeft || bottomRight) && (
        <div className="pointer-events-none absolute bottom-0 left-0 right-0 p-3.5 lg:p-4 flex items-end justify-between gap-3">
          <div className="pointer-events-auto">{bottomLeft}</div>
          <div className="pointer-events-auto">{bottomRight}</div>
        </div>
      )}
    </div>
  );
}
