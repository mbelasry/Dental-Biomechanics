import type { ModuleId, RenderStyle } from '../engine/types';

export interface ExportReadoutItem {
  label: string;
  value: string;
}

export interface ExportStagePngOptions {
  moduleId: ModuleId;
  title: string;
  badge?: string;
  readouts: ExportReadoutItem[];
  renderStyle?: RenderStyle;
  showGrid?: boolean;
}

const CANVAS_WIDTH = 2400;
const CANVAS_HEIGHT = 1500;
const WATERMARK_TEXT =
  'DentaMotion — Interactive Educational Model (Not for clinical diagnosis)';

const GRAPHIC_TAGS = new Set([
  'path',
  'rect',
  'circle',
  'ellipse',
  'polygon',
  'polyline',
  'line',
  'text',
  'tspan',
]);

function resolveCssVars(value: string, stageStyle: CSSStyleDeclaration): string {
  if (!value.includes('var(')) return value;
  let current = value;
  for (let pass = 0; pass < 4; pass++) {
    const next = current.replace(
      /var\(\s*(--[a-zA-Z0-9_-]+)(?:\s*,\s*([^)]+))?\s*\)/g,
      (_match, varName: string, fallback?: string) => {
        const resolved = stageStyle.getPropertyValue(varName).trim();
        if (resolved) return resolved;
        return fallback ? fallback.trim() : '';
      },
    );
    if (next === current) break;
    current = next;
  }
  return current;
}

function parseRenderStyleAttr(val: string | null): RenderStyle | undefined {
  if (val === 'specimen' || val === 'radiograph' || val === 'blueprint' || val === 'focus') {
    return val;
  }
  return undefined;
}

function getBackgroundColor(renderStyle: RenderStyle): string {
  if (renderStyle === 'radiograph') return '#030508';
  if (renderStyle === 'blueprint') return '#060A12';
  return '#07080A';
}

function getGridStrokeColor(renderStyle: RenderStyle): string {
  if (renderStyle === 'blueprint') return 'rgba(56, 189, 248, 0.055)';
  if (renderStyle === 'radiograph') return 'rgba(203, 213, 225, 0.036)';
  return 'rgba(255, 255, 255, 0.032)';
}

function inlineSvgStylesAndVars(
  origSvg: SVGSVGElement,
  cloneSvg: SVGSVGElement,
  stageStyle: CSSStyleDeclaration,
): void {
  const fontDisplay =
    stageStyle.getPropertyValue('--font-headline').trim() ||
    stageStyle.getPropertyValue('--font-display').trim() ||
    "'Manrope', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif";
  const fontSans =
    stageStyle.getPropertyValue('--font-sans').trim() ||
    "'Inter', -apple-system, BlinkMacSystemFont, sans-serif";
  const fontMono =
    stageStyle.getPropertyValue('--font-mono').trim() ||
    "'IBM Plex Mono', ui-monospace, monospace";

  const origEls: Element[] = [origSvg, ...Array.from(origSvg.querySelectorAll('*'))];
  const cloneEls: Element[] = [cloneSvg, ...Array.from(cloneSvg.querySelectorAll('*'))];

  const count = Math.min(origEls.length, cloneEls.length);

  for (let i = 0; i < count; i++) {
    const origEl = origEls[i];
    const cloneEl = cloneEls[i];
    if (!origEl || !cloneEl) continue;

    // 1. Resolve var(...) in all attributes on the cloned node
    for (const attr of Array.from(cloneEl.attributes)) {
      if (attr.value.includes('var(')) {
        cloneEl.setAttribute(attr.name, resolveCssVars(attr.value, stageStyle));
      }
    }

    const tag = cloneEl.tagName.toLowerCase();

    // Skip computed paint/display copying on root <svg> and non-rendered <defs> descendants
    if (i > 0 && !origEl.closest('defs')) {
      const cs = getComputedStyle(origEl);

      if (cs.display === 'none') {
        cloneEl.setAttribute('display', 'none');
        if (cloneEl instanceof SVGElement) {
          cloneEl.style.display = 'none';
        }
      }

      if (cs.opacity && cs.opacity !== '1') {
        cloneEl.setAttribute('opacity', cs.opacity);
        if (cloneEl instanceof SVGElement) {
          cloneEl.style.opacity = cs.opacity;
        }
      }

      if (GRAPHIC_TAGS.has(tag)) {
        const origFillAttr = origEl.getAttribute('fill') ?? '';
        const origStrokeAttr = origEl.getAttribute('stroke') ?? '';

        if (origFillAttr.trim().startsWith('url(') && cs.fill.startsWith('url(')) {
          cloneEl.setAttribute('fill', origFillAttr);
        } else if (cs.fill) {
          cloneEl.setAttribute('fill', cs.fill);
        }

        if (cs.fill !== 'none' && cs.fillOpacity) {
          cloneEl.setAttribute('fill-opacity', cs.fillOpacity);
        }

        if (origStrokeAttr.trim().startsWith('url(') && cs.stroke.startsWith('url(')) {
          cloneEl.setAttribute('stroke', origStrokeAttr);
        } else if (cs.stroke) {
          cloneEl.setAttribute('stroke', cs.stroke);
        }

        if (cs.stroke !== 'none' && cs.strokeOpacity) {
          cloneEl.setAttribute('stroke-opacity', cs.strokeOpacity);
        }
      }
    }

    // 2. Ensure font-family fallback & tabular-nums on SVG text nodes
    if (tag === 'text' || tag === 'tspan') {
      const currentFont = cloneEl.getAttribute('font-family');
      if (!currentFont) {
        cloneEl.setAttribute('font-family', fontSans);
      } else if (
        currentFont.includes('JetBrains Mono') ||
        currentFont.includes('IBM Plex Mono')
      ) {
        cloneEl.setAttribute('font-family', fontMono);
      } else if (
        currentFont.includes('Source Serif') ||
        currentFont.includes('Cormorant') ||
        currentFont.includes('Manrope')
      ) {
        cloneEl.setAttribute('font-family', fontDisplay);
      }

      const cls = cloneEl.getAttribute('class') ?? '';
      if (cls.includes('tabular')) {
        const existingStyle = cloneEl.getAttribute('style') ?? '';
        cloneEl.setAttribute(
          'style',
          `${existingStyle}${existingStyle && !existingStyle.endsWith(';') ? ';' : ''}font-variant-numeric:tabular-nums;`,
        );
      }
    }
  }
}

function parseViewBox(svg: SVGSVGElement): { width: number; height: number } {
  const vb = svg.getAttribute('viewBox');
  if (vb) {
    const parts = vb
      .trim()
      .split(/[\s,]+/)
      .map(Number);
    if (parts.length === 4 && Number.isFinite(parts[2]) && Number.isFinite(parts[3])) {
      const w = parts[2] ?? 800;
      const h = parts[3] ?? 500;
      if (w > 0 && h > 0) return { width: w, height: h };
    }
  }
  const rect = svg.getBoundingClientRect();
  return {
    width: rect.width > 0 ? rect.width : 800,
    height: rect.height > 0 ? rect.height : 500,
  };
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.closePath();
}

function fitInRect(
  srcW: number,
  srcH: number,
  boxX: number,
  boxY: number,
  boxW: number,
  boxH: number,
): { drawX: number; drawY: number; drawW: number; drawH: number } {
  const safeW = srcW > 0 ? srcW : 1;
  const safeH = srcH > 0 ? srcH : 1;
  const scale = Math.min(boxW / safeW, boxH / safeH);
  const drawW = safeW * scale;
  const drawH = safeH * scale;
  return {
    drawX: boxX + (boxW - drawW) / 2,
    drawY: boxY + (boxH - drawH) / 2,
    drawW,
    drawH,
  };
}

async function rasterizeStageSvg(
  stageSvg: SVGSVGElement,
  stageStyle: CSSStyleDeclaration,
): Promise<{ img: HTMLImageElement; vbWidth: number; vbHeight: number; svgUrl: string }> {
  const { width: vbWidth, height: vbHeight } = parseViewBox(stageSvg);
  const cloned = stageSvg.cloneNode(true) as SVGSVGElement;
  cloned.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  cloned.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');
  cloned.setAttribute('width', String(vbWidth));
  cloned.setAttribute('height', String(vbHeight));
  cloned.removeAttribute('class');
  cloned.style.filter = '';

  inlineSvgStylesAndVars(stageSvg, cloned, stageStyle);

  const serializer = new XMLSerializer();
  const svgMarkup = serializer.serializeToString(cloned);
  const svgBlob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
  const svgUrl = URL.createObjectURL(svgBlob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Failed to rasterize stage SVG'));
      image.src = svgUrl;
    });
    return { img, vbWidth, vbHeight, svgUrl };
  } catch (err) {
    URL.revokeObjectURL(svgUrl);
    throw err;
  }
}

export async function exportActiveStagePng(options: ExportStagePngOptions): Promise<boolean> {
  if (typeof document === 'undefined') return false;

  const rawSvg = document.querySelector('[data-stage-svg="true"]');
  const stageSvg = rawSvg instanceof SVGSVGElement ? rawSvg : null;

  const canvasHost = document.querySelector('[data-stage-canvas="true"]');
  const stageCanvas =
    canvasHost instanceof HTMLCanvasElement
      ? canvasHost
      : canvasHost?.querySelector('canvas') ?? null;

  if (!stageSvg && !stageCanvas) {
    return false;
  }

  if (document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed even if webfont loading settles with fallback fonts
    }
  }

  const stageRoot = document.querySelector('[data-stage-root="true"]');
  const stageStyle = getComputedStyle(
    stageRoot instanceof Element ? stageRoot : document.documentElement,
  );

  const renderStyle: RenderStyle =
    options.renderStyle ??
    parseRenderStyleAttr(stageRoot?.getAttribute('data-render-style') ?? null) ??
    'specimen';

  const gridAttr = stageRoot?.getAttribute('data-show-grid');
  const showGrid = options.showGrid ?? gridAttr !== 'false';

  let rasterizedSvg: {
    img: HTMLImageElement;
    vbWidth: number;
    vbHeight: number;
    svgUrl: string;
  } | null = null;

  try {
    if (stageSvg) {
      rasterizedSvg = await rasterizeStageSvg(stageSvg, stageStyle);
    }

    const canvas = document.createElement('canvas');
    canvas.width = CANVAS_WIDTH;
    canvas.height = CANVAS_HEIGHT;
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;

    // 1. Style-matched dark background + optional anatomical grid
    ctx.fillStyle = getBackgroundColor(renderStyle);
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    if (showGrid) {
      ctx.strokeStyle = getGridStrokeColor(renderStyle);
      ctx.lineWidth = 1;
      for (let x = 48; x < CANVAS_WIDTH; x += 48) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, CANVAS_HEIGHT);
        ctx.stroke();
      }
      for (let y = 48; y < CANVAS_HEIGHT; y += 48) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(CANVAS_WIDTH, y);
        ctx.stroke();
      }
    }

    // 2. Top editorial header & live telemetry readout strip (unfiltered)
    const padX = 72;
    ctx.fillStyle = '#F5F5F7';
    ctx.font = "600 34px 'Manrope', 'Inter', -apple-system, sans-serif";
    ctx.textBaseline = 'top';
    ctx.textAlign = 'left';
    ctx.fillText(options.title, padX, 34);

    if (options.badge) {
      ctx.fillStyle = '#9BA1AE';
      ctx.font = "500 16px 'Inter', -apple-system, sans-serif";
      ctx.fillText(options.badge.toUpperCase(), padX, 76);
    }

    ctx.fillStyle = '#B58B59';
    ctx.font = "500 20px 'IBM Plex Mono', ui-monospace, monospace";
    ctx.textAlign = 'right';
    ctx.fillText('DentaMotion', CANVAS_WIDTH - padX, 40);

    // Telemetry strip pills
    const pills = options.readouts.slice(0, 4);
    if (pills.length > 0) {
      const stripY = 104;
      const pillGap = 16;
      const pillH = 42;
      const totalAvailW = CANVAS_WIDTH - padX * 2;
      const pillW = Math.min(440, (totalAvailW - pillGap * (pills.length - 1)) / pills.length);

      pills.forEach((item, idx) => {
        const px = padX + idx * (pillW + pillGap);
        ctx.fillStyle = '#111318';
        drawRoundedRect(ctx, px, stripY, pillW, pillH, 4);
        ctx.fill();
        ctx.strokeStyle = '#23262E';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#9BA1AE';
        ctx.font = "500 14px 'Inter', -apple-system, sans-serif";
        ctx.fillText(item.label.toUpperCase(), px + 14, stripY + pillH / 2);

        ctx.textAlign = 'right';
        ctx.fillStyle = '#F5F5F7';
        ctx.font = "600 17px 'IBM Plex Mono', ui-monospace, monospace";
        ctx.fillText(item.value, px + pillW - 14, stripY + pillH / 2);
      });
    }

    // Header divider
    ctx.strokeStyle = '#23262E';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(padX, 162);
    ctx.lineTo(CANVAS_WIDTH - padX, 162);
    ctx.stroke();

    // 3. Stage Content (Combined 3D+2D, 3D-only, or 2D-only)
    const stageX = padX;
    const stageY = 176;
    const stageW = CANVAS_WIDTH - padX * 2;
    const stageH = 1236;

    const drawRasterizedSvg = (boxX: number, boxY: number, boxW: number, boxH: number) => {
      if (!rasterizedSvg) return;
      const rect = fitInRect(
        rasterizedSvg.vbWidth,
        rasterizedSvg.vbHeight,
        boxX,
        boxY,
        boxW,
        boxH,
      );
      if (renderStyle === 'radiograph') {
        ctx.save();
        ctx.filter = 'grayscale(1) contrast(1.16)';
        ctx.drawImage(rasterizedSvg.img, rect.drawX, rect.drawY, rect.drawW, rect.drawH);
        ctx.restore();
      } else {
        ctx.drawImage(rasterizedSvg.img, rect.drawX, rect.drawY, rect.drawW, rect.drawH);
      }
    };

    const drawWebglCanvas = (boxX: number, boxY: number, boxW: number, boxH: number) => {
      if (!stageCanvas) return;
      const srcW = stageCanvas.width || stageCanvas.clientWidth || 800;
      const srcH = stageCanvas.height || stageCanvas.clientHeight || 500;
      const rect = fitInRect(srcW, srcH, boxX, boxY, boxW, boxH);
      ctx.drawImage(stageCanvas, rect.drawX, rect.drawY, rect.drawW, rect.drawH);
    };

    if (stageCanvas && rasterizedSvg) {
      // Combined split layout: 3D left, 2D right
      const paneGap = 24;
      const paneW = (stageW - paneGap) / 2;
      drawWebglCanvas(stageX, stageY, paneW, stageH);

      ctx.strokeStyle = '#23262E';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(stageX + paneW + paneGap / 2, stageY + 12);
      ctx.lineTo(stageX + paneW + paneGap / 2, stageY + stageH - 12);
      ctx.stroke();

      drawRasterizedSvg(stageX + paneW + paneGap, stageY, paneW, stageH);
    } else if (stageCanvas) {
      // 3D-only
      drawWebglCanvas(stageX, stageY, stageW, stageH);
    } else if (rasterizedSvg) {
      // 2D-only
      drawRasterizedSvg(stageX, stageY, stageW, stageH);
    }

    // 4. Bottom educational watermark strip (unfiltered)
    ctx.strokeStyle = '#23262E';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(padX, 1428);
    ctx.lineTo(CANVAS_WIDTH - padX, 1428);
    ctx.stroke();

    ctx.fillStyle = '#9BA1AE';
    ctx.font = "400 18px 'Inter', -apple-system, sans-serif";
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(WATERMARK_TEXT, CANVAS_WIDTH / 2, 1464);

    const pngBlob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob((blob) => resolve(blob), 'image/png');
    });
    if (!pngBlob) return false;

    const pngUrl = URL.createObjectURL(pngBlob);
    try {
      const link = document.createElement('a');
      link.href = pngUrl;
      link.download = `dentamotion-${options.moduleId}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } finally {
      window.setTimeout(() => URL.revokeObjectURL(pngUrl), 1000);
    }

    return true;
  } finally {
    if (rasterizedSvg) {
      URL.revokeObjectURL(rasterizedSvg.svgUrl);
    }
  }
}
