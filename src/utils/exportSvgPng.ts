import type { ModuleId } from '../engine/types';

export interface ExportReadoutItem {
  label: string;
  value: string;
}

export interface ExportStagePngOptions {
  moduleId: ModuleId;
  title: string;
  badge?: string;
  readouts: ExportReadoutItem[];
}

const CANVAS_WIDTH = 2400;
const CANVAS_HEIGHT = 1500;
const WATERMARK_TEXT =
  'Dental Biomechanics Live — Educational Teaching Model (Not for clinical diagnosis)';

function resolveCssVars(value: string, rootStyle: CSSStyleDeclaration): string {
  if (!value.includes('var(')) return value;
  let current = value;
  for (let pass = 0; pass < 4; pass++) {
    const next = current.replace(
      /var\(\s*(--[a-zA-Z0-9_-]+)(?:\s*,\s*([^)]+))?\s*\)/g,
      (_match, varName: string, fallback?: string) => {
        const resolved = rootStyle.getPropertyValue(varName).trim();
        if (resolved) return resolved;
        return fallback ? fallback.trim() : '';
      },
    );
    if (next === current) break;
    current = next;
  }
  return current;
}

function inlineSvgStylesAndVars(svgClone: SVGSVGElement, rootStyle: CSSStyleDeclaration): void {
  const fontDisplay =
    rootStyle.getPropertyValue('--font-display').trim() || "'Source Serif 4', Georgia, serif";
  const fontSans =
    rootStyle.getPropertyValue('--font-sans').trim() ||
    "'Inter', -apple-system, BlinkMacSystemFont, sans-serif";
  const fontMono =
    rootStyle.getPropertyValue('--font-mono').trim() || "'JetBrains Mono', ui-monospace, monospace";

  const elements: Element[] = [svgClone, ...Array.from(svgClone.querySelectorAll('*'))];

  for (const el of elements) {
    // Resolve var(...) in all attributes
    for (const attr of Array.from(el.attributes)) {
      if (attr.value.includes('var(')) {
        el.setAttribute(attr.name, resolveCssVars(attr.value, rootStyle));
      }
    }

    // Ensure font-family fallback & tabular-nums on SVG text nodes
    if (el.tagName.toLowerCase() === 'text' || el.tagName.toLowerCase() === 'tspan') {
      const currentFont = el.getAttribute('font-family');
      if (!currentFont) {
        el.setAttribute('font-family', fontSans);
      } else if (currentFont.includes('JetBrains Mono')) {
        el.setAttribute('font-family', fontMono);
      } else if (currentFont.includes('Source Serif')) {
        el.setAttribute('font-family', fontDisplay);
      }

      const cls = el.getAttribute('class') ?? '';
      if (cls.includes('tabular')) {
        const existingStyle = el.getAttribute('style') ?? '';
        el.setAttribute(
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

export async function exportActiveStagePng(options: ExportStagePngOptions): Promise<boolean> {
  if (typeof document === 'undefined') return false;

  const stageSvg = document.querySelector('[data-stage-svg="true"]');
  if (!(stageSvg instanceof SVGSVGElement)) {
    return false;
  }

  if (document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed even if webfont loading settles with fallback fonts
    }
  }

  const rootStyle = getComputedStyle(document.documentElement);
  const { width: vbWidth, height: vbHeight } = parseViewBox(stageSvg);

  const cloned = stageSvg.cloneNode(true) as SVGSVGElement;
  cloned.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  cloned.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');
  cloned.setAttribute('width', String(vbWidth));
  cloned.setAttribute('height', String(vbHeight));
  cloned.removeAttribute('class');

  inlineSvgStylesAndVars(cloned, rootStyle);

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

    const canvas = document.createElement('canvas');
    canvas.width = CANVAS_WIDTH;
    canvas.height = CANVAS_HEIGHT;
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;

    // 1. Pitch-dark obsidian background + subtle anatomical grid
    ctx.fillStyle = '#07080A';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.032)';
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

    // 2. Top editorial header & live telemetry readout strip
    const padX = 72;
    ctx.fillStyle = '#F5F5F7';
    ctx.font = "600 34px 'Source Serif 4', Georgia, serif";
    ctx.textBaseline = 'top';
    ctx.textAlign = 'left';
    ctx.fillText(options.title, padX, 34);

    if (options.badge) {
      ctx.fillStyle = '#9BA1AE';
      ctx.font = "500 16px 'Inter', -apple-system, sans-serif";
      ctx.fillText(options.badge.toUpperCase(), padX, 76);
    }

    ctx.fillStyle = '#D97706';
    ctx.font = "500 20px 'JetBrains Mono', ui-monospace, monospace";
    ctx.textAlign = 'right';
    ctx.fillText('dental.biomech', CANVAS_WIDTH - padX, 40);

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
        drawRoundedRect(ctx, px, stripY, pillW, pillH, 8);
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
        ctx.font = "600 17px 'JetBrains Mono', ui-monospace, monospace";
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

    // 3. Center SVG preserving exact viewBox aspect ratio
    const stageX = padX;
    const stageY = 176;
    const stageW = CANVAS_WIDTH - padX * 2;
    const stageH = 1236;
    const scale = Math.min(stageW / vbWidth, stageH / vbHeight);
    const drawW = vbWidth * scale;
    const drawH = vbHeight * scale;
    const drawX = stageX + (stageW - drawW) / 2;
    const drawY = stageY + (stageH - drawH) / 2;

    ctx.drawImage(img, drawX, drawY, drawW, drawH);

    // 4. Bottom educational watermark strip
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
      link.download = `dental-biomech-${options.moduleId}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } finally {
      window.setTimeout(() => URL.revokeObjectURL(pngUrl), 1000);
    }

    return true;
  } finally {
    URL.revokeObjectURL(svgUrl);
  }
}
