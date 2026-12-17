import type { ReactNode, RefObject } from 'react';
import { useSimStore } from '../../store/useSimStore';
import { StageStyleBar } from '../stage/StageStyleBar';
import { StageViewport } from '../stage/StageViewport';

export interface StageBookmark {
  id: string;
  label: string;
  targetX: number;
  targetY: number;
  zoom: number;
}

export interface StageProps {
  stageRef?: RefObject<HTMLDivElement | null>;
  title: string;
  badge?: string;
  secondaryBadge?: string;
  presets?: ReactNode;
  bottomLeft?: ReactNode;
  bottomRight?: ReactNode;
  viewBoxWidth?: number;
  viewBoxHeight?: number;
  pxPerMm?: number;
  bookmarks?: StageBookmark[];
  children: ReactNode;
}

export function Stage({
  stageRef,
  title,
  badge,
  secondaryBadge,
  presets,
  bottomLeft,
  bottomRight,
  viewBoxWidth = 800,
  viewBoxHeight = 500,
  pxPerMm,
  bookmarks,
  children,
}: StageProps) {
  const renderStyle = useSimStore((s) => s.renderStyle);
  const layers = useSimStore((s) => s.layers);

  const stageClassNames = [
    'relative w-full h-full rounded-[var(--radius-lg)] border border-[var(--stage-border)] bg-[var(--stage-bg)] overflow-hidden select-none',
    `stage-style-${renderStyle}`,
    layers.grid ? 'stage-grid-bg' : '',
    !layers.labels ? 'stage-hide-labels' : '',
    !layers.bone ? 'stage-hide-bone' : '',
    !layers.softTissue ? 'stage-hide-softTissue' : '',
    !layers.vectors ? 'stage-hide-vectors' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      ref={stageRef}
      data-stage-root="true"
      data-render-style={renderStyle}
      data-show-grid={String(layers.grid)}
      className={stageClassNames}
    >
      <StageViewport
        viewBoxWidth={viewBoxWidth}
        viewBoxHeight={viewBoxHeight}
        pxPerMm={pxPerMm}
        bookmarks={bookmarks}
        bottomLeft={bottomLeft}
        bottomRight={bottomRight}
      >
        {children}
      </StageViewport>

      {/* Top Overlay: Title + Badges (left) & Presets + StyleBar (right) */}
      <div className="pointer-events-none absolute top-0 left-0 right-0 z-10 p-2.5 sm:p-4 flex items-start justify-between gap-2 sm:gap-3">
        <div
          data-no-pan="true"
          onPointerDown={(e) => e.stopPropagation()}
          onDoubleClick={(e) => e.stopPropagation()}
          className="pointer-events-auto flex flex-col gap-1 shrink-0 max-w-[155px] sm:max-w-[260px] lg:max-w-[52%]"
        >
          <h1 className="font-display text-[13px] sm:text-[15px] lg:text-[22px] font-semibold tracking-[-0.015em] text-[var(--stage-ink)] leading-snug sm:leading-tight">
            {title}
          </h1>
          {(badge || secondaryBadge) && (
            <div className="flex flex-wrap items-center gap-1">
              {badge && (
                <span className="inline-flex w-fit items-center px-1.5 sm:px-2 py-0.5 rounded-[var(--radius-pill)] border border-[var(--stage-border)] bg-[rgba(17,19,24,0.82)] text-[10px] sm:text-[11px] font-medium text-[var(--stage-ink-muted)]">
                  {badge}
                </span>
              )}
              {secondaryBadge && (
                <span className="inline-flex w-fit items-center px-1.5 sm:px-2 py-0.5 rounded-[var(--radius-pill)] border border-[rgba(245,158,11,0.4)] bg-[rgba(17,19,24,0.86)] font-mono tabular text-[10px] sm:text-[11px] font-medium text-[var(--accent-amber-bright)]">
                  {secondaryBadge}
                </span>
              )}
            </div>
          )}
        </div>

        <div
          data-no-pan="true"
          onPointerDown={(e) => e.stopPropagation()}
          onDoubleClick={(e) => e.stopPropagation()}
          className="pointer-events-auto flex-1 min-w-0 flex flex-col items-end gap-1 sm:gap-1.5"
        >
          {presets && <div className="flex items-center justify-end max-w-full">{presets}</div>}
          <StageStyleBar stageRef={stageRef} />
        </div>
      </div>
    </div>
  );
}
