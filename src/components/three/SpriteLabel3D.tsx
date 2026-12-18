import { useEffect, useMemo, type ReactElement } from 'react';
import * as THREE from 'three';

export interface SpriteLabel3DProps {
  position: [number, number, number];
  text: string;
  color?: string;
  borderColor?: string;
  bgColor?: string;
  scale?: number;
}

const CANVAS_DPR = 2;
const LOGICAL_HEIGHT = 24;
const LOGICAL_PAD_X = 9;
const LOGICAL_FONT_PX = 13;
const BORDER_WIDTH_PX = 1.5;

function tracePillPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const radius = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.arcTo(x + w, y, x + w, y + radius, radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.arcTo(x + w, y + h, x + w - radius, y + h, radius);
  ctx.lineTo(x + radius, y + h);
  ctx.arcTo(x, y + h, x, y + h - radius, radius);
  ctx.lineTo(x, y + radius);
  ctx.arcTo(x, y, x + radius, y, radius);
  ctx.closePath();
}

export function SpriteLabel3D({
  position,
  text,
  color = '#F59E0B',
  borderColor = '#F59E0B',
  bgColor = 'rgba(17, 19, 24, 0.92)',
  scale = 0.26,
}: SpriteLabel3DProps): ReactElement | null {
  const spriteAsset = useMemo(() => {
    if (typeof document === 'undefined' || !text) return null;

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const fontPx = LOGICAL_FONT_PX * CANVAS_DPR;
    const font = `700 ${fontPx}px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace`;
    ctx.font = font;

    const metrics = ctx.measureText(text);
    const height = LOGICAL_HEIGHT * CANVAS_DPR;
    const padX = LOGICAL_PAD_X * CANVAS_DPR;
    const width = Math.max(height, Math.ceil(metrics.width) + padX * 2);

    canvas.width = width;
    canvas.height = height;

    const strokeW = BORDER_WIDTH_PX * CANVAS_DPR;
    const inset = strokeW * 0.5;
    const pillW = width - strokeW;
    const pillH = height - strokeW;

    tracePillPath(ctx, inset, inset, pillW, pillH, pillH * 0.5);
    ctx.fillStyle = bgColor;
    ctx.fill();

    ctx.lineWidth = strokeW;
    ctx.strokeStyle = borderColor;
    ctx.stroke();

    ctx.font = font;
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, width * 0.5, height * 0.5 + 0.5 * CANVAS_DPR);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.generateMipmaps = false;
    texture.needsUpdate = true;

    return {
      texture,
      aspect: width / height,
    };
  }, [bgColor, borderColor, color, text]);

  useEffect(() => {
    if (!spriteAsset) return;
    return () => {
      spriteAsset.texture.dispose();
    };
  }, [spriteAsset]);

  if (!spriteAsset) return null;

  return (
    <sprite
      position={position}
      scale={[scale * spriteAsset.aspect, scale, 1]}
      renderOrder={20}
      raycast={() => undefined}
    >
      <spriteMaterial
        map={spriteAsset.texture}
        transparent
        depthTest={false}
        depthWrite={false}
        toneMapped={false}
      />
    </sprite>
  );
}
