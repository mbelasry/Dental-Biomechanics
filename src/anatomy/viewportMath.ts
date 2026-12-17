export const MIN_ZOOM = 0.75;
export const MAX_ZOOM = 3.5;
export const DEFAULT_ZOOM = 1.0;
export const ZOOM_STEP = 1.25;
export const DBLCLICK_ZOOM_TARGET = 1.85;

export interface ViewportTransform {
  zoom: number;
  panX: number;
  panY: number;
}

export interface FitScaleResult {
  fitScale: number;
  offsetX: number;
  offsetY: number;
}

export interface ScaleBarSpec {
  mm: number;
  widthPx: number;
}

export function clampZoom(z: number): number {
  if (!Number.isFinite(z)) return DEFAULT_ZOOM;
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, z));
}

export function zoomAroundPoint(
  state: ViewportTransform,
  nextZoom: number,
  pivotX: number,
  pivotY: number,
): ViewportTransform {
  const prevZoom = clampZoom(state.zoom);
  const clampedZoom = clampZoom(nextZoom);
  const panX = Number.isFinite(state.panX) ? state.panX : 0;
  const panY = Number.isFinite(state.panY) ? state.panY : 0;

  if (!Number.isFinite(pivotX) || !Number.isFinite(pivotY)) {
    return { zoom: clampedZoom, panX, panY };
  }

  const worldX = (pivotX - panX) / prevZoom;
  const worldY = (pivotY - panY) / prevZoom;

  return {
    zoom: clampedZoom,
    panX: pivotX - worldX * clampedZoom,
    panY: pivotY - worldY * clampedZoom,
  };
}

export function computeFitScale(
  containerW: number,
  containerH: number,
  vbW: number,
  vbH: number,
): FitScaleResult {
  if (
    !Number.isFinite(containerW) ||
    !Number.isFinite(containerH) ||
    !Number.isFinite(vbW) ||
    !Number.isFinite(vbH) ||
    containerW <= 0 ||
    containerH <= 0 ||
    vbW <= 0 ||
    vbH <= 0
  ) {
    return { fitScale: 1, offsetX: 0, offsetY: 0 };
  }

  const fitScale = Math.min(containerW / vbW, containerH / vbH);
  const offsetX = (containerW - vbW * fitScale) / 2;
  const offsetY = (containerH - vbH * fitScale) / 2;

  return { fitScale, offsetX, offsetY };
}

export function flyToBookmark(
  containerW: number,
  containerH: number,
  vbW: number,
  vbH: number,
  targetX: number,
  targetY: number,
  targetZoom: number,
): ViewportTransform {
  const zoom = clampZoom(targetZoom);

  if (
    !Number.isFinite(containerW) ||
    !Number.isFinite(containerH) ||
    !Number.isFinite(vbW) ||
    !Number.isFinite(vbH) ||
    !Number.isFinite(targetX) ||
    !Number.isFinite(targetY) ||
    containerW <= 0 ||
    containerH <= 0 ||
    vbW <= 0 ||
    vbH <= 0
  ) {
    return { zoom, panX: 0, panY: 0 };
  }

  const { fitScale, offsetX, offsetY } = computeFitScale(containerW, containerH, vbW, vbH);
  const localX = offsetX + targetX * fitScale;
  const localY = offsetY + targetY * fitScale;

  return {
    zoom,
    panX: containerW / 2 - localX * zoom,
    panY: containerH / 2 - localY * zoom,
  };
}

export function clampPan(
  state: ViewportTransform,
  containerW: number,
  containerH: number,
  minVisiblePx = 80,
): ViewportTransform {
  const zoom = clampZoom(state.zoom);
  const rawPanX = Number.isFinite(state.panX) ? state.panX : 0;
  const rawPanY = Number.isFinite(state.panY) ? state.panY : 0;

  if (
    !Number.isFinite(containerW) ||
    !Number.isFinite(containerH) ||
    containerW <= 0 ||
    containerH <= 0
  ) {
    return { zoom, panX: rawPanX, panY: rawPanY };
  }

  const safeVisible = Number.isFinite(minVisiblePx) ? Math.max(0, minVisiblePx) : 80;
  const visibleX = Math.min(safeVisible, containerW * zoom, containerW);
  const visibleY = Math.min(safeVisible, containerH * zoom, containerH);

  const minPanX = visibleX - containerW * zoom;
  const maxPanX = containerW - visibleX;
  const minPanY = visibleY - containerH * zoom;
  const maxPanY = containerH - visibleY;

  return {
    zoom,
    panX: Math.min(maxPanX, Math.max(minPanX, rawPanX)),
    panY: Math.min(maxPanY, Math.max(minPanY, rawPanY)),
  };
}

export function computeCalibratedScaleBar(
  pxPerMm: number,
  fitScale: number,
  zoom: number,
  maxBarPx = 150,
  minBarPx = 22,
): ScaleBarSpec {
  if (
    !Number.isFinite(pxPerMm) ||
    !Number.isFinite(fitScale) ||
    !Number.isFinite(zoom) ||
    pxPerMm <= 0 ||
    fitScale <= 0 ||
    zoom <= 0
  ) {
    return { mm: 10, widthPx: 0 };
  }

  const effectivePxPerMm = pxPerMm * fitScale * zoom;
  const safeMax = Number.isFinite(maxBarPx) && maxBarPx > 0 ? maxBarPx : 150;
  const safeMin = Number.isFinite(minBarPx) && minBarPx > 0 ? minBarPx : 22;

  let mm = 10;
  if (mm * effectivePxPerMm > safeMax) {
    const downLadder = [5, 2, 1] as const;
    mm = downLadder.find((candidate) => candidate * effectivePxPerMm <= safeMax) ?? 1;
  } else if (mm * effectivePxPerMm < safeMin) {
    const upLadder = [20, 50] as const;
    mm = upLadder.find((candidate) => candidate * effectivePxPerMm >= safeMin) ?? 50;
  }

  return {
    mm,
    widthPx: mm * effectivePxPerMm,
  };
}
