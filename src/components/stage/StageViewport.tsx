import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { Maximize2, Minus, Plus, X } from 'lucide-react';
import {
  DBLCLICK_ZOOM_TARGET,
  DEFAULT_ZOOM,
  MAX_ZOOM,
  MIN_ZOOM,
  ZOOM_STEP,
  clampPan,
  clampZoom,
  computeCalibratedScaleBar,
  computeFitScale,
  flyToBookmark,
  zoomAroundPoint,
  type ViewportTransform,
} from '../../anatomy/viewportMath';
import { useT } from '../../i18n';
import type { StageBookmark } from '../shell/Stage';

export interface StageViewportProps {
  viewBoxWidth: number;
  viewBoxHeight: number;
  pxPerMm?: number;
  bookmarks?: StageBookmark[];
  bottomLeft?: ReactNode;
  bottomRight?: ReactNode;
  children: ReactNode;
}

const DEFAULT_TRANSFORM: ViewportTransform = {
  zoom: DEFAULT_ZOOM,
  panX: 0,
  panY: 0,
};

function isInteractiveTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return Boolean(
    target.closest(
      'button, input, select, textarea, a, [role="button"], [role="slider"], [data-no-pan="true"]',
    ),
  );
}

export function StageViewport({
  viewBoxWidth,
  viewBoxHeight,
  pxPerMm,
  bookmarks,
  bottomLeft,
  bottomRight,
  children,
}: StageViewportProps) {
  const { t } = useT();
  const containerRef = useRef<HTMLDivElement>(null);

  const [containerSize, setContainerSize] = useState<{ width: number; height: number }>({
    width: 0,
    height: 0,
  });
  const [transform, setTransform] = useState<ViewportTransform>(DEFAULT_TRANSFORM);
  const transformRef = useRef<ViewportTransform>(DEFAULT_TRANSFORM);

  const [isAnimating, setIsAnimating] = useState(false);
  const animTimerRef = useRef<number | undefined>(undefined);
  const [isPanning, setIsPanning] = useState(false);
  const [activeBookmarkId, setActiveBookmarkId] = useState<string | null>(null);

  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const panRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    startPanX: number;
    startPanY: number;
  } | null>(null);
  const pinchRef = useRef<{
    dist: number;
    midX: number;
    midY: number;
  } | null>(null);

  const triggerAnimation = useCallback(() => {
    setIsAnimating(true);
    if (animTimerRef.current !== undefined) {
      window.clearTimeout(animTimerRef.current);
    }
    animTimerRef.current = window.setTimeout(() => {
      setIsAnimating(false);
    }, 220);
  }, []);

  const stopAnimation = useCallback(() => {
    if (animTimerRef.current !== undefined) {
      window.clearTimeout(animTimerRef.current);
      animTimerRef.current = undefined;
    }
    setIsAnimating(false);
  }, []);

  useEffect(() => {
    return () => {
      if (animTimerRef.current !== undefined) {
        window.clearTimeout(animTimerRef.current);
      }
    };
  }, []);

  // Track container dimensions with ResizeObserver
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateSize = (width: number, height: number) => {
      setContainerSize((prev) =>
        Math.abs(prev.width - width) < 0.5 && Math.abs(prev.height - height) < 0.5
          ? prev
          : { width, height },
      );
      if (width > 0 && height > 0) {
        setTransform((prev) => {
          const clamped = clampPan(prev, width, height);
          if (
            Math.abs(clamped.panX - prev.panX) < 0.01 &&
            Math.abs(clamped.panY - prev.panY) < 0.01 &&
            Math.abs(clamped.zoom - prev.zoom) < 0.0001
          ) {
            return prev;
          }
          transformRef.current = clamped;
          return clamped;
        });
      }
    };

    const rect = el.getBoundingClientRect();
    updateSize(rect.width, rect.height);

    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      updateSize(entry.contentRect.width, entry.contentRect.height);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Non-passive wheel listener for smooth cursor-anchored zoom without page scroll
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const handleWheel = (e: WheelEvent) => {
      if (e.target instanceof Element && e.target.closest('[data-stage-popover="true"]')) {
        return;
      }
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const pivotX = e.clientX - rect.left;
      const pivotY = e.clientY - rect.top;

      stopAnimation();
      setActiveBookmarkId(null);
      setTransform((prev) => {
        const nextZoom = clampZoom(prev.zoom * Math.exp(-e.deltaY * 0.0018));
        const zoomed = zoomAroundPoint(prev, nextZoom, pivotX, pivotY);
        const clamped = clampPan(zoomed, rect.width, rect.height);
        transformRef.current = clamped;
        return clamped;
      });
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [stopAnimation]);

  const getContainerBounds = useCallback(() => {
    const el = containerRef.current;
    if (el) {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        return rect;
      }
    }
    return {
      left: 0,
      top: 0,
      width: containerSize.width,
      height: containerSize.height,
    };
  }, [containerSize.height, containerSize.width]);

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (isInteractiveTarget(e.target)) return;

    const el = containerRef.current;
    if (el && el.setPointerCapture) {
      try {
        el.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer cannot be captured
      }
    }

    stopAnimation();
    setActiveBookmarkId(null);
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 1) {
      pinchRef.current = null;
      panRef.current = {
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        startPanX: transformRef.current.panX,
        startPanY: transformRef.current.panY,
      };
      setIsPanning(true);
    } else if (pointersRef.current.size === 2) {
      panRef.current = null;
      setIsPanning(false);
      const pts = Array.from(pointersRef.current.values());
      const p0 = pts[0];
      const p1 = pts[1];
      if (p0 && p1) {
        const bounds = getContainerBounds();
        pinchRef.current = {
          dist: Math.hypot(p1.x - p0.x, p1.y - p0.y),
          midX: (p0.x + p1.x) / 2 - bounds.left,
          midY: (p0.y + p1.y) / 2 - bounds.top,
        };
      }
    }
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!pointersRef.current.has(e.pointerId)) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    const bounds = getContainerBounds();
    if (bounds.width <= 0 || bounds.height <= 0) return;

    if (pointersRef.current.size >= 2 && pinchRef.current) {
      const pts = Array.from(pointersRef.current.values());
      const p0 = pts[0];
      const p1 = pts[1];
      if (!p0 || !p1) return;

      const nextDist = Math.hypot(p1.x - p0.x, p1.y - p0.y);
      const nextMidX = (p0.x + p1.x) / 2 - bounds.left;
      const nextMidY = (p0.y + p1.y) / 2 - bounds.top;

      const prevPinch = pinchRef.current;
      const ratio = prevPinch.dist > 1 ? nextDist / prevPinch.dist : 1;
      const panDx = nextMidX - prevPinch.midX;
      const panDy = nextMidY - prevPinch.midY;

      pinchRef.current = { dist: nextDist, midX: nextMidX, midY: nextMidY };

      setTransform((prev) => {
        const shifted: ViewportTransform = {
          zoom: prev.zoom,
          panX: prev.panX + panDx,
          panY: prev.panY + panDy,
        };
        const zoomed = zoomAroundPoint(shifted, prev.zoom * ratio, nextMidX, nextMidY);
        const clamped = clampPan(zoomed, bounds.width, bounds.height);
        transformRef.current = clamped;
        return clamped;
      });
      return;
    }

    if (panRef.current && panRef.current.pointerId === e.pointerId) {
      const dx = e.clientX - panRef.current.startX;
      const dy = e.clientY - panRef.current.startY;
      const startPanX = panRef.current.startPanX;
      const startPanY = panRef.current.startPanY;

      setTransform((prev) => {
        const clamped = clampPan(
          {
            zoom: prev.zoom,
            panX: startPanX + dx,
            panY: startPanY + dy,
          },
          bounds.width,
          bounds.height,
        );
        transformRef.current = clamped;
        return clamped;
      });
    }
  };

  const handlePointerEnd = (e: PointerEvent<HTMLDivElement>) => {
    pointersRef.current.delete(e.pointerId);

    const el = containerRef.current;
    if (el && el.hasPointerCapture?.(e.pointerId)) {
      try {
        el.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore if not captured
      }
    }

    if (pointersRef.current.size < 2) {
      pinchRef.current = null;
    }

    if (pointersRef.current.size === 1) {
      const entry = pointersRef.current.entries().next().value as
        | [number, { x: number; y: number }]
        | undefined;
      if (entry) {
        panRef.current = {
          pointerId: entry[0],
          startX: entry[1].x,
          startY: entry[1].y,
          startPanX: transformRef.current.panX,
          startPanY: transformRef.current.panY,
        };
        setIsPanning(true);
        return;
      }
    }

    panRef.current = null;
    setIsPanning(false);
  };

  const handleDoubleClick = (e: MouseEvent<HTMLDivElement>) => {
    if (isInteractiveTarget(e.target)) return;
    const bounds = getContainerBounds();
    if (bounds.width <= 0 || bounds.height <= 0) return;

    const pivotX = e.clientX - bounds.left;
    const pivotY = e.clientY - bounds.top;

    triggerAnimation();
    setActiveBookmarkId(null);
    setTransform((prev) => {
      if (prev.zoom < 1.2) {
        const zoomed = zoomAroundPoint(prev, DBLCLICK_ZOOM_TARGET, pivotX, pivotY);
        const clamped = clampPan(zoomed, bounds.width, bounds.height);
        transformRef.current = clamped;
        return clamped;
      }
      transformRef.current = DEFAULT_TRANSFORM;
      return DEFAULT_TRANSFORM;
    });
  };

  const handleStepZoom = useCallback(
    (factor: number) => {
      const bounds = getContainerBounds();
      triggerAnimation();
      setActiveBookmarkId(null);
      setTransform((prev) => {
        const pivotX = bounds.width > 0 ? bounds.width / 2 : 0;
        const pivotY = bounds.height > 0 ? bounds.height / 2 : 0;
        const nextZoom = clampZoom(prev.zoom * factor);
        const zoomed = zoomAroundPoint(prev, nextZoom, pivotX, pivotY);
        const clamped = clampPan(zoomed, bounds.width, bounds.height);
        transformRef.current = clamped;
        return clamped;
      });
    },
    [getContainerBounds, triggerAnimation],
  );

  const handleResetView = useCallback(() => {
    triggerAnimation();
    setActiveBookmarkId(null);
    transformRef.current = DEFAULT_TRANSFORM;
    setTransform(DEFAULT_TRANSFORM);
  }, [triggerAnimation]);

  const [hintDismissed, setHintDismissed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    try {
      return window.localStorage.getItem('dental.biomech.hintDismissed') === '1';
    } catch {
      return false;
    }
  });

  const dismissHint = useCallback(() => {
    setHintDismissed(true);
    try {
      window.localStorage.setItem('dental.biomech.hintDismissed', '1');
    } catch {
      // Ignore storage failures
    }
  }, []);

  useEffect(() => {
    const onCommand = (e: Event) => {
      const detail = (e as CustomEvent<{ type?: string }>).detail;
      if (!detail?.type) return;
      if (detail.type === 'reset') handleResetView();
      else if (detail.type === 'zoomIn') handleStepZoom(ZOOM_STEP);
      else if (detail.type === 'zoomOut') handleStepZoom(1 / ZOOM_STEP);
    };
    window.addEventListener('dental:viewport-command', onCommand);
    return () => window.removeEventListener('dental:viewport-command', onCommand);
  }, [handleResetView, handleStepZoom]);

  const handleFlyTo = useCallback(
    (bm: StageBookmark) => {
      const bounds = getContainerBounds();
      triggerAnimation();
      setActiveBookmarkId(bm.id);
      const next = clampPan(
        flyToBookmark(
          bounds.width,
          bounds.height,
          viewBoxWidth,
          viewBoxHeight,
          bm.targetX,
          bm.targetY,
          bm.zoom,
        ),
        bounds.width,
        bounds.height,
      );
      transformRef.current = next;
      setTransform(next);
    },
    [getContainerBounds, triggerAnimation, viewBoxHeight, viewBoxWidth],
  );

  const { fitScale } = useMemo(
    () =>
      computeFitScale(
        containerSize.width,
        containerSize.height,
        viewBoxWidth,
        viewBoxHeight,
      ),
    [containerSize.height, containerSize.width, viewBoxHeight, viewBoxWidth],
  );

  const scaleBar = useMemo(() => {
    if (pxPerMm === undefined || pxPerMm <= 0) return null;
    const spec = computeCalibratedScaleBar(pxPerMm, fitScale, transform.zoom);
    return spec.widthPx > 0 ? spec : null;
  }, [fitScale, pxPerMm, transform.zoom]);

  const isDefaultView =
    Math.abs(transform.zoom - DEFAULT_ZOOM) < 0.01 &&
    Math.abs(transform.panX) < 1 &&
    Math.abs(transform.panY) < 1;

  return (
    <div
      ref={containerRef}
      data-stage-viewport="true"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onDoubleClick={handleDoubleClick}
      style={{ touchAction: 'none' }}
      className={`absolute inset-0 overflow-hidden ${isPanning ? 'cursor-grabbing' : 'cursor-grab'}`}
    >
      {/* Transformed SVG Stage Layer */}
      <div
        onTransitionEnd={(e) => {
          if (e.target === e.currentTarget) {
            setIsAnimating(false);
          }
        }}
        className={`w-full h-full flex items-center justify-center ${
          isAnimating ? 'transition-transform duration-200 ease-out' : 'transition-none'
        }`}
        style={{
          transform: `translate(${transform.panX.toFixed(2)}px, ${transform.panY.toFixed(2)}px) scale(${transform.zoom.toFixed(4)})`,
          transformOrigin: '0 0',
        }}
      >
        {children}
      </div>

      {/* Subtle first-use interaction hint (desktop only, dismissible) */}
      {!hintDismissed && (
        <div
          data-no-pan="true"
          onPointerDown={(e) => e.stopPropagation()}
          className="hidden sm:inline-flex items-center gap-2 absolute bottom-3 left-1/2 -translate-x-1/2 z-10 px-2.5 py-1 rounded-[var(--radius-pill)] border border-[var(--stage-border)] bg-[rgba(17,19,24,0.88)] text-[10.5px] text-[var(--stage-ink-muted)] backdrop-blur-[2px] whitespace-nowrap"
        >
          <span>{t.shell.viewport.gestureHint}</span>
          <button
            type="button"
            onClick={dismissHint}
            aria-label={t.shell.viewport.dismissHint}
            title={t.shell.viewport.dismissHint}
            className="inline-flex items-center justify-center w-4 h-4 rounded-full hover:bg-[rgba(255,255,255,0.08)] text-[var(--stage-ink-muted)] hover:text-[var(--stage-ink)] cursor-pointer"
          >
            <X size={10} strokeWidth={1.75} />
          </button>
        </div>
      )}

      {/* Bottom Overlay: ScaleBar + Legends + Bookmarks (left) & Map Controls + Module Inset (right) */}
      <div className="pointer-events-none absolute bottom-0 left-0 right-0 z-10 p-2.5 sm:p-3.5 lg:p-4 flex items-end justify-between gap-2 sm:gap-3">
        {/* Bottom-Left Column */}
        <div className="min-w-0 flex-1 flex flex-col items-start gap-1 sm:gap-1.5">
          {(scaleBar || bottomLeft) && (
            <div
              data-no-pan="true"
              onPointerDown={(e) => e.stopPropagation()}
              onDoubleClick={(e) => e.stopPropagation()}
              className="pointer-events-auto flex flex-wrap items-center gap-1.5 sm:gap-2 max-w-full"
            >
              {scaleBar && (
                <div
                  data-testid="stage-scale-bar"
                  className="flex items-center gap-1.5 px-2 py-0.5 rounded-[var(--radius-sm)] border border-[var(--stage-border)] bg-[rgba(17,19,24,0.86)] font-mono tabular text-[10.5px] sm:text-[11px] text-[var(--stage-ink)]"
                >
                  <span
                    className="inline-block h-[1.5px] bg-[var(--stage-ink)]"
                    style={{ width: `${Math.max(8, Math.round(scaleBar.widthPx))}px` }}
                  />
                  <span>{scaleBar.mm} mm</span>
                </div>
              )}
              {bottomLeft}
            </div>
          )}

          {bookmarks && bookmarks.length > 0 && (
            <div
              data-no-pan="true"
              onPointerDown={(e) => e.stopPropagation()}
              onDoubleClick={(e) => e.stopPropagation()}
              className="pointer-events-auto flex items-center gap-1 flex-nowrap overflow-x-auto max-w-full no-scrollbar"
            >
              {bookmarks.map((bm) => {
                const selected = activeBookmarkId === bm.id;
                return (
                  <button
                    key={bm.id}
                    type="button"
                    data-no-pan="true"
                    data-bookmark-id={bm.id}
                    onClick={() => handleFlyTo(bm)}
                    className={`px-1.5 sm:px-2 py-0.5 rounded-[var(--radius-pill)] border text-[10px] sm:text-[10.5px] font-medium whitespace-nowrap transition-colors cursor-pointer backdrop-blur-[2px] ${
                      selected
                        ? 'border-[var(--accent-amber-bright)] bg-[rgba(245,158,11,0.16)] text-[var(--stage-ink)]'
                        : 'border-[var(--stage-border)] bg-[rgba(17,19,24,0.86)] text-[var(--stage-ink-muted)] hover:text-[var(--stage-ink)] hover:border-[rgba(245,245,247,0.3)]'
                    }`}
                  >
                    {bm.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Bottom-Right Column: Map Control Pill stacked cleanly above module bottomRight inset */}
        <div className="flex flex-col items-end gap-1 sm:gap-1.5 shrink-0">
          <div
            data-no-pan="true"
            data-testid="stage-zoom-controls"
            onPointerDown={(e) => e.stopPropagation()}
            onDoubleClick={(e) => e.stopPropagation()}
            className="pointer-events-auto inline-flex items-center rounded-[var(--radius-pill)] border border-[var(--stage-border)] bg-[rgba(17,19,24,0.88)] px-1 py-0.5 text-[11px] font-mono text-[var(--stage-ink)] backdrop-blur-[2px]"
          >
            <button
              type="button"
              data-no-pan="true"
              aria-label={t.shell.viewport.zoomOut}
              title={t.shell.viewport.zoomOut}
              disabled={transform.zoom <= MIN_ZOOM + 0.001}
              onClick={() => handleStepZoom(1 / ZOOM_STEP)}
              className="inline-flex items-center justify-center w-6 h-6 rounded-full text-[var(--stage-ink-muted)] hover:text-[var(--stage-ink)] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
            >
              <Minus size={12} strokeWidth={1.5} />
            </button>

            <button
              type="button"
              data-no-pan="true"
              aria-label={t.shell.viewport.zoomReset}
              title={t.shell.viewport.resetView}
              onClick={handleResetView}
              className="px-1.5 h-6 tabular text-[10.5px] sm:text-[11px] font-medium text-[var(--stage-ink)] hover:text-[var(--accent-amber-bright)] cursor-pointer transition-colors min-w-[40px] text-center"
            >
              {Math.round(transform.zoom * 100)}%
            </button>

            <button
              type="button"
              data-no-pan="true"
              aria-label={t.shell.viewport.zoomIn}
              title={t.shell.viewport.zoomIn}
              disabled={transform.zoom >= MAX_ZOOM - 0.001}
              onClick={() => handleStepZoom(ZOOM_STEP)}
              className="inline-flex items-center justify-center w-6 h-6 rounded-full text-[var(--stage-ink-muted)] hover:text-[var(--stage-ink)] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
            >
              <Plus size={12} strokeWidth={1.5} />
            </button>

            <span aria-hidden="true" className="w-px h-3.5 bg-[var(--stage-border)] mx-0.5" />

            <button
              type="button"
              data-no-pan="true"
              aria-label={t.shell.viewport.resetView}
              title={t.shell.viewport.resetView}
              disabled={isDefaultView}
              onClick={handleResetView}
              className="inline-flex items-center gap-1 px-1.5 h-6 rounded-full text-[10.5px] font-sans font-medium text-[var(--stage-ink-muted)] hover:text-[var(--stage-ink)] disabled:opacity-40 disabled:cursor-default cursor-pointer transition-colors"
            >
              <Maximize2 size={11} strokeWidth={1.5} />
              <span className="hidden sm:inline">Fit</span>
            </button>
          </div>

          {bottomRight && (
            <div
              data-no-pan="true"
              onPointerDown={(e) => e.stopPropagation()}
              onDoubleClick={(e) => e.stopPropagation()}
              className="pointer-events-auto"
            >
              {bottomRight}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
