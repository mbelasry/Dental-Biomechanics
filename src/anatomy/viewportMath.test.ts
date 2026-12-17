import { describe, expect, it } from 'vitest';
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
} from './viewportMath';

describe('viewportMath', () => {
  it('exposes locked zoom constants and clamps zoom within [0.75, 3.5]', () => {
    expect(MIN_ZOOM).toBe(0.75);
    expect(MAX_ZOOM).toBe(3.5);
    expect(DEFAULT_ZOOM).toBe(1.0);
    expect(ZOOM_STEP).toBe(1.25);
    expect(DBLCLICK_ZOOM_TARGET).toBe(1.85);

    expect(clampZoom(0.1)).toBe(0.75);
    expect(clampZoom(0.75)).toBe(0.75);
    expect(clampZoom(1.85)).toBe(1.85);
    expect(clampZoom(99)).toBe(3.5);
    expect(clampZoom(Number.NaN)).toBe(DEFAULT_ZOOM);
    expect(clampZoom(Number.POSITIVE_INFINITY)).toBe(DEFAULT_ZOOM);
  });

  it('zoomAroundPoint preserves the world point under the cursor pivot', () => {
    const initial = { zoom: 1.2, panX: -45, panY: 30 };
    const pivotX = 320;
    const pivotY = 210;

    const worldBeforeX = (pivotX - initial.panX) / initial.zoom;
    const worldBeforeY = (pivotY - initial.panY) / initial.zoom;

    const next = zoomAroundPoint(initial, 2.4, pivotX, pivotY);
    expect(next.zoom).toBe(2.4);

    const screenAfterX = next.panX + worldBeforeX * next.zoom;
    const screenAfterY = next.panY + worldBeforeY * next.zoom;

    expect(screenAfterX).toBeCloseTo(pivotX, 6);
    expect(screenAfterY).toBeCloseTo(pivotY, 6);
  });

  it('computeFitScale matches SVG xMidYMid meet and guards non-positive dimensions', () => {
    const wide = computeFitScale(1000, 500, 800, 500);
    expect(wide.fitScale).toBeCloseTo(1, 6);
    expect(wide.offsetX).toBeCloseTo(100, 6);
    expect(wide.offsetY).toBeCloseTo(0, 6);

    const tall = computeFitScale(800, 700, 800, 500);
    expect(tall.fitScale).toBeCloseTo(1, 6);
    expect(tall.offsetX).toBeCloseTo(0, 6);
    expect(tall.offsetY).toBeCloseTo(100, 6);

    expect(computeFitScale(0, 500, 800, 500)).toEqual({ fitScale: 1, offsetX: 0, offsetY: 0 });
    expect(computeFitScale(800, -10, 800, 500)).toEqual({ fitScale: 1, offsetX: 0, offsetY: 0 });
    expect(computeFitScale(800, 500, 0, 500)).toEqual({ fitScale: 1, offsetX: 0, offsetY: 0 });
  });

  it('flyToBookmark centers target viewBox coordinates inside container and handles zero dimensions', () => {
    const center = flyToBookmark(1000, 500, 800, 500, 400, 250, 1.0);
    expect(center.zoom).toBe(1.0);
    expect(center.panX).toBeCloseTo(0, 6);
    expect(center.panY).toBeCloseTo(0, 6);

    const apex = flyToBookmark(1000, 500, 800, 500, 400, 355, 2.0);
    const { fitScale, offsetX, offsetY } = computeFitScale(1000, 500, 800, 500);
    const screenX = apex.panX + (offsetX + 400 * fitScale) * apex.zoom;
    const screenY = apex.panY + (offsetY + 355 * fitScale) * apex.zoom;
    expect(screenX).toBeCloseTo(500, 6);
    expect(screenY).toBeCloseTo(250, 6);

    expect(flyToBookmark(0, 500, 800, 500, 400, 250, 5.0)).toEqual({
      zoom: MAX_ZOOM,
      panX: 0,
      panY: 0,
    });
  });

  it('clampPan keeps at least minVisiblePx inside the viewport across zoom levels', () => {
    const containerW = 900;
    const containerH = 600;

    const tooFarLeft = clampPan({ zoom: 1.5, panX: -5000, panY: -5000 }, containerW, containerH, 80);
    expect(tooFarLeft.panX).toBeCloseTo(80 - containerW * 1.5, 6);
    expect(tooFarLeft.panY).toBeCloseTo(80 - containerH * 1.5, 6);

    const tooFarRight = clampPan({ zoom: 0.75, panX: 5000, panY: 5000 }, containerW, containerH, 80);
    expect(tooFarRight.panX).toBeCloseTo(containerW - 80, 6);
    expect(tooFarRight.panY).toBeCloseTo(containerH - 80, 6);

    const neutral = clampPan({ zoom: 1.0, panX: 0, panY: 0 }, containerW, containerH, 80);
    expect(neutral).toEqual({ zoom: 1.0, panX: 0, panY: 0 });

    const badContainer = clampPan({ zoom: 1.0, panX: 12, panY: -8 }, 0, 600, 80);
    expect(badContainer).toEqual({ zoom: 1.0, panX: 12, panY: -8 });
  });

  it('computeCalibratedScaleBar steps cleanly between 1 mm and 50 mm across scales', () => {
    // 10 mm fits cleanly
    const nominal = computeCalibratedScaleBar(10, 1.0, 1.0);
    expect(nominal.mm).toBe(10);
    expect(nominal.widthPx).toBeCloseTo(100, 6);

    // Zoomed in heavily -> steps down to 5, 2, or 1 mm
    const zoomedIn = computeCalibratedScaleBar(14.5, 1.2, 3.5); // 60.9 px/mm -> 2 mm = 121.8 px
    expect(zoomedIn.mm).toBe(2);
    expect(zoomedIn.widthPx).toBeLessThanOrEqual(150);

    const ultraZoom = computeCalibratedScaleBar(20, 1.5, 3.5); // 105 px/mm -> 1 mm = 105 px
    expect(ultraZoom.mm).toBe(1);

    // Mobile Jaw stage (small fitScale * small pxPerMm) -> steps up to 20 mm
    const mobileJaw = computeCalibratedScaleBar(2.45, 0.48, 1.0); // 1.176 px/mm -> 10mm=11.76 < 22 -> 20mm=23.52
    expect(mobileJaw.mm).toBe(20);
    expect(mobileJaw.widthPx).toBeGreaterThanOrEqual(22);

    // Very small scale -> steps up to 50 mm
    const tinyScale = computeCalibratedScaleBar(1.0, 0.5, 0.75); // 0.375 px/mm -> 20mm=7.5 -> 50mm
    expect(tinyScale.mm).toBe(50);

    // Guard invalid inputs
    expect(computeCalibratedScaleBar(0, 1, 1)).toEqual({ mm: 10, widthPx: 0 });
    expect(computeCalibratedScaleBar(10, -1, 1)).toEqual({ mm: 10, widthPx: 0 });
  });

  it('preserves cursor-anchored world invariance across sequential zooms and extreme edge inputs', () => {
    // Extreme zoom clamping
    expect(clampZoom(0.001)).toBe(MIN_ZOOM);
    expect(clampZoom(-100)).toBe(MIN_ZOOM);
    expect(clampZoom(999)).toBe(MAX_ZOOM);
    expect(clampZoom(Number.NEGATIVE_INFINITY)).toBe(DEFAULT_ZOOM);

    // Sequential cursor-anchored zooms around fixed pivot
    const pivotX = 415;
    const pivotY = 230;
    let state = { zoom: 1.0, panX: 0, panY: 0 };
    const initialWorldX = (pivotX - state.panX) / state.zoom;
    const initialWorldY = (pivotY - state.panY) / state.zoom;

    for (const targetZoom of [1.25, 1.85, 2.75, 3.5, 99, 2.1, 0.75, 0.01]) {
      state = zoomAroundPoint(state, targetZoom, pivotX, pivotY);
      expect(state.zoom).toBeGreaterThanOrEqual(MIN_ZOOM);
      expect(state.zoom).toBeLessThanOrEqual(MAX_ZOOM);
      const worldX = (pivotX - state.panX) / state.zoom;
      const worldY = (pivotY - state.panY) / state.zoom;
      expect(worldX).toBeCloseTo(initialWorldX, 6);
      expect(worldY).toBeCloseTo(initialWorldY, 6);
    }

    // Non-finite pivots / state guard
    const safeFromNaN = zoomAroundPoint(
      { zoom: Number.NaN, panX: Number.POSITIVE_INFINITY, panY: -10 },
      1.5,
      Number.NaN,
      100,
    );
    expect(safeFromNaN).toEqual({ zoom: 1.5, panX: 0, panY: -10 });

    // clampPan bounds at 0.75x and 3.5x on both desktop and small containers
    for (const [w, h] of [
      [1200, 700],
      [360, 320],
      [40, 40],
    ] as const) {
      for (const z of [MIN_ZOOM, MAX_ZOOM]) {
        const clampedMin = clampPan({ zoom: z, panX: -1e6, panY: -1e6 }, w, h, 80);
        const clampedMax = clampPan({ zoom: z, panX: 1e6, panY: 1e6 }, w, h, 80);
        expect(Number.isFinite(clampedMin.panX)).toBe(true);
        expect(Number.isFinite(clampedMin.panY)).toBe(true);
        expect(clampedMin.panX).toBeLessThanOrEqual(clampedMax.panX);
        expect(clampedMin.panY).toBeLessThanOrEqual(clampedMax.panY);
      }
      expect(clampPan({ zoom: 1, panX: 5, panY: 5 }, -w, h)).toEqual({
        zoom: 1,
        panX: 5,
        panY: 5,
      });
    }

    // Extreme DPI/zoom scale bar checks
    const extremeLow = computeCalibratedScaleBar(0.1, 0.25, 0.75);
    expect(extremeLow.mm).toBe(50);
    expect(Number.isFinite(extremeLow.widthPx)).toBe(true);

    const extremeHigh = computeCalibratedScaleBar(100, 2.0, 3.5);
    expect(extremeHigh.mm).toBe(1);
    expect(Number.isFinite(extremeHigh.widthPx)).toBe(true);

    expect(computeCalibratedScaleBar(Number.NaN, 1, 1)).toEqual({ mm: 10, widthPx: 0 });
    expect(computeCalibratedScaleBar(10, 1, Number.POSITIVE_INFINITY)).toEqual({
      mm: 10,
      widthPx: 0,
    });
  });
});
