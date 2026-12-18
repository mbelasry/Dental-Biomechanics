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
  stage3d?: ReactNode;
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
  stage3d,
  children,
}: StageProps) {
  const renderStyle = useSimStore((s) => s.renderStyle);
  const layers = useSimStore((s) => s.layers);
  const viewMode = useSimStore((s) => s.viewMode);

  const has3d = Boolean(stage3d);
  const effectiveMode = has3d ? viewMode : '2d';

  const stageClassNames = [
    'relative w-full h-full rounded-[var(--radius-md)] border border-[var(--stage-border)] bg-[var(--stage-bg)] overflow-hidden select-none',
    effectiveMode !== '2d' ? 'flex flex-col' : '',
    `stage-style-${renderStyle}`,
    layers.grid ? 'stage-grid-bg' : '',
    !layers.labels ? 'stage-hide-labels' : '',
    !layers.bone ? 'stage-hide-bone' : '',
    !layers.softTissue ? 'stage-hide-softTissue' : '',
    !layers.vectors ? 'stage-hide-vectors' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const isStackedChrome = effectiveMode !== '2d';

  const headerTitleBlock = (
    <div
      data-no-pan="true"
      onPointerDown={(e) => e.stopPropagation()}
      onDoubleClick={(e) => e.stopPropagation()}
      className={`pointer-events-auto flex flex-col gap-1 shrink-0 ${
        isStackedChrome
          ? 'w-full sm:w-auto sm:max-w-[260px] lg:max-w-[44%]'
          : 'max-w-[155px] sm:max-w-[260px] lg:max-w-[44%]'
      }`}
    >
      <h1 className="font-headline text-[13px] sm:text-[15px] lg:text-[22px] font-semibold tracking-[-0.015em] text-[var(--stage-ink)] leading-snug sm:leading-tight">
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
  );

  const headerControlsBlock = (
    <div
      data-no-pan="true"
      onPointerDown={(e) => e.stopPropagation()}
      onDoubleClick={(e) => e.stopPropagation()}
      className={
        isStackedChrome
          ? 'pointer-events-auto w-full sm:w-auto sm:flex-1 min-w-0 flex flex-col items-stretch sm:items-end gap-1 sm:gap-1.5'
          : 'pointer-events-auto flex-1 min-w-0 flex flex-col items-end gap-1 sm:gap-1.5'
      }
    >
      {presets && (
        <div
          className={`flex items-center justify-start sm:justify-end max-w-full ${
            isStackedChrome ? 'overflow-x-auto no-scrollbar' : ''
          }`}
        >
          {presets}
        </div>
      )}
      {isStackedChrome ? (
        <div className="self-end max-w-full">
          <StageStyleBar stageRef={stageRef} has3d={has3d} />
        </div>
      ) : (
        <StageStyleBar stageRef={stageRef} has3d={has3d} />
      )}
    </div>
  );

  return (
    <div
      ref={stageRef}
      data-stage-root="true"
      data-render-style={renderStyle}
      data-show-grid={String(layers.grid)}
      data-view-mode={effectiveMode}
      className={stageClassNames}
    >
      {effectiveMode === '2d' && (
        <>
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
            {headerTitleBlock}
            {headerControlsBlock}
          </div>
        </>
      )}

      {effectiveMode === '3d' && (
        <>
          {/* Dedicated shrink-0 Top Chrome Bar above 3D viewport */}
          <div className="shrink-0 border-b border-[var(--stage-border)] bg-[rgba(7,8,10,0.96)] px-2.5 py-2 sm:px-4 sm:py-2.5 z-20 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1.5 sm:gap-3">
            {headerTitleBlock}
            {headerControlsBlock}
          </div>

          <div className="flex-1 min-h-0 relative overflow-hidden">
            {stage3d}

            {(bottomLeft || bottomRight) && (
              <div className="pointer-events-none absolute bottom-8 sm:bottom-9 left-0 right-0 z-10 px-2.5 sm:px-3.5 lg:px-4 pb-1 flex items-end justify-between gap-2 sm:gap-3">
                <div className="min-w-0 flex-1 flex flex-col items-start gap-1">
                  {bottomLeft && (
                    <div
                      data-no-pan="true"
                      onPointerDown={(e) => e.stopPropagation()}
                      onDoubleClick={(e) => e.stopPropagation()}
                      className="pointer-events-auto flex flex-wrap items-center gap-1.5 sm:gap-2 max-w-full"
                    >
                      {bottomLeft}
                    </div>
                  )}
                </div>

                {bottomRight && (
                  <div
                    data-no-pan="true"
                    onPointerDown={(e) => e.stopPropagation()}
                    onDoubleClick={(e) => e.stopPropagation()}
                    className="pointer-events-auto shrink-0"
                  >
                    {bottomRight}
                  </div>
                )}
              </div>
            )}
          </div>
        </>
      )}

      {effectiveMode === 'combined' && (
        <>
          {/* Dedicated shrink-0 Top Chrome Bar above Split 3D + 2D panes */}
          <div className="shrink-0 border-b border-[var(--stage-border)] bg-[rgba(7,8,10,0.96)] px-2.5 py-2 sm:px-4 sm:py-2.5 z-20 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1.5 sm:gap-3">
            {headerTitleBlock}
            {headerControlsBlock}
          </div>

          <div className="flex-1 min-h-0 grid grid-cols-1 grid-rows-2 md:grid-cols-2 md:grid-rows-1">
            {/* Pane 1: 3D Anatomical Stage */}
            <div className="relative min-w-0 min-h-0 w-full h-full overflow-hidden border-b md:border-b-0 md:border-r border-[var(--stage-border)]">
              {stage3d}
            </div>

            {/* Pane 2: 2D Precision Diagram */}
            <div className="relative min-w-0 min-h-0 w-full h-full overflow-hidden">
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
            </div>
          </div>
        </>
      )}
    </div>
  );
}
