import { useRef, useState, type PointerEvent } from 'react';
import { BRACKET_APPLIANCE_DEFAULTS } from '../../../engine/bracketSolver';
import type { BracketInput, BracketOutput } from '../../../engine/types';
import {
  BRACKET_STAGE_VIEWBOX,
  getBracketToothGeometrySpec,
  getRootLingualXMm,
  mmPointToSvg,
  mmToPx,
  svgPointToMm,
} from '../../../anatomy/toothGeometry';
import { useSimStore } from '../../../store/useSimStore';
import { transformToothPointMm } from './ToothSVG';

interface ForceVectorHandleProps {
  input: BracketInput;
  output: BracketOutput;
  toothFdi?: string;
  dragForceAria: string;
  dragHookAria: string;
  dragTadAria: string;
  tadBadge: string;
  onUpdate: (patch: Partial<BracketInput>) => void;
}

const MIN_ARROW_MM = 2.4;
const MAX_ARROW_MM = 8.4;

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

function clientToSvgPoint(
  svg: SVGSVGElement,
  clientX: number,
  clientY: number,
): { x: number; y: number } {
  const ctm = svg.getScreenCTM();
  if (ctm) {
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const transformed = pt.matrixTransform(ctm.inverse());
    return { x: transformed.x, y: transformed.y };
  }
  const rect = svg.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / Math.max(rect.width, 1)) * BRACKET_STAGE_VIEWBOX.width,
    y: ((clientY - rect.top) / Math.max(rect.height, 1)) * BRACKET_STAGE_VIEWBOX.height,
  };
}

export function ForceVectorHandle({
  input,
  output,
  toothFdi,
  dragForceAria,
  dragHookAria,
  dragTadAria,
  tadBadge,
  onUpdate,
}: ForceVectorHandleProps) {
  const storeToothFdi = useSimStore((s) => s.selectedToothFdi);
  const geomSpec = getBracketToothGeometrySpec(toothFdi ?? storeToothFdi);
  const repFdi = geomSpec.fdi;
  const applianceMode = output.applianceMode;

  const [draggingTarget, setDraggingTarget] = useState<'force' | 'hook' | 'tad' | null>(null);
  const anchorRef = useRef<{ bracketYMm: number; hookXMm: number; hookYMm: number } | null>(null);

  const bracketPtMm = transformToothPointMm(
    geomSpec.bracketXMm,
    geomSpec.bracketYMm,
    output,
  );
  const hookPtMm = transformToothPointMm(
    geomSpec.bracketXMm,
    geomSpec.bracketYMm + input.powerArmMm,
    output,
  );

  const bracketSvg = mmPointToSvg(bracketPtMm.xMm, bracketPtMm.yMm, repFdi);
  const hookSvg = mmPointToSvg(hookPtMm.xMm, hookPtMm.yMm, repFdi);

  const arrowLenMm =
    MIN_ARROW_MM + ((input.forceCN - 25) / 175) * (MAX_ARROW_MM - MIN_ARROW_MM);
  const thetaRad = (input.angleDeg * Math.PI) / 180;
  const dirX = Math.cos(thetaRad);
  const dirY = -Math.sin(thetaRad);

  const tailPtMm = {
    xMm: hookPtMm.xMm - arrowLenMm * dirX,
    yMm: hookPtMm.yMm - arrowLenMm * dirY,
  };
  const tailSvg = mmPointToSvg(tailPtMm.xMm, tailPtMm.yMm, repFdi);

  // Arrowhead geometry pointing into hookSvg along (dirX, dirY)
  const tipOffsetPx = 5;
  const tipX = hookSvg.x - dirX * tipOffsetPx;
  const tipY = hookSvg.y - dirY * tipOffsetPx;
  const headLen = 10;
  const headHalfW = 4.6;
  const perpX = -dirY;
  const perpY = dirX;
  const baseMidX = tipX - dirX * headLen;
  const baseMidY = tipY - dirY * headLen;
  const arrowPoints = [
    `${tipX.toFixed(2)},${tipY.toFixed(2)}`,
    `${(baseMidX + perpX * headHalfW).toFixed(2)},${(baseMidY + perpY * headHalfW).toFixed(2)}`,
    `${(baseMidX - perpX * headHalfW).toFixed(2)},${(baseMidY - perpY * headHalfW).toFixed(2)}`,
  ].join(' ');

  // TAD mode line-of-action from hook node (hookSvg.x - 4, hookSvg.y) toward cortical TAD anchor
  const tadXMm = clamp(input.tadXMm ?? BRACKET_APPLIANCE_DEFAULTS.tadXMm, 3.5, 9.5);
  const tadYMm = clamp(input.tadYMm ?? BRACKET_APPLIANCE_DEFAULTS.tadYMm, 1.5, 13.0);
  const tadSvg = mmPointToSvg(tadXMm, tadYMm, repFdi);
  const hookNodeX = hookSvg.x - 4;
  const hookNodeY = hookSvg.y;
  const tadDxPx = tadSvg.x - hookNodeX;
  const tadDyPx = tadSvg.y - hookNodeY;
  const tadDistPx = Math.max(Math.hypot(tadDxPx, tadDyPx), 1);
  const tadUx = tadDxPx / tadDistPx;
  const tadUy = tadDyPx / tadDistPx;
  const tadStartOffsetPx = 6;
  const tadMaxArrowPx = Math.max(28, tadDistPx - 14);
  const tadArrowTotalPx = clamp(mmToPx(arrowLenMm, repFdi), 24, tadMaxArrowPx);
  const tadShaftStartX = hookNodeX + tadUx * tadStartOffsetPx;
  const tadShaftStartY = hookNodeY + tadUy * tadStartOffsetPx;
  const tadTipX = hookNodeX + tadUx * (tadStartOffsetPx + tadArrowTotalPx);
  const tadTipY = hookNodeY + tadUy * (tadStartOffsetPx + tadArrowTotalPx);
  const tadBaseMidX = tadTipX - tadUx * headLen;
  const tadBaseMidY = tadTipY - tadUy * headLen;
  const tadPerpX = -tadUy;
  const tadPerpY = tadUx;
  const tadArrowPoints = [
    `${tadTipX.toFixed(2)},${tadTipY.toFixed(2)}`,
    `${(tadBaseMidX + tadPerpX * headHalfW).toFixed(2)},${(tadBaseMidY + tadPerpY * headHalfW).toFixed(2)}`,
    `${(tadBaseMidX - tadPerpX * headHalfW).toFixed(2)},${(tadBaseMidY - tadPerpY * headHalfW).toFixed(2)}`,
  ].join(' ');

  // Position TAD pill clear of palatal PDL ticks (left), CEJ text (y=0), and right leader shelf (x=626)
  const tadPillLabel = `${tadBadge} ${Math.round(input.forceCN)}cN · ${output.effectiveAngleDeg > 0 ? `+${Math.round(output.effectiveAngleDeg)}` : Math.round(output.effectiveAngleDeg)}°`;
  const tadPillW = tadBadge.length > 4 ? 112 : 94;
  const tadPillH = 16;
  const coronalSampleY = Math.max(1.5, tadYMm - 2.0);
  const widestLingualXMm = Math.max(
    getRootLingualXMm(tadYMm, repFdi),
    getRootLingualXMm(coronalSampleY, repFdi),
  );
  const pdlClearX = mmPointToSvg(widestLingualXMm + 1.45, tadYMm, repFdi).x + 6;
  const tadPillLeft = clamp(
    Math.max(tadSvg.x + 12, pdlClearX),
    pdlClearX,
    616 - tadPillW,
  );
  const tadPillCenterX = tadPillLeft + tadPillW * 0.5;
  const tadPillCenterY = tadYMm < 3.6 ? tadSvg.y + 22 : tadSvg.y - 21;

  const handleForcePointerDown = (e: PointerEvent<SVGGElement>) => {
    e.stopPropagation();
    const svg = e.currentTarget.ownerSVGElement;
    if (!svg) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    anchorRef.current = {
      bracketYMm: bracketPtMm.yMm,
      hookXMm: hookPtMm.xMm,
      hookYMm: hookPtMm.yMm,
    };
    setDraggingTarget('force');
  };

  const handleForcePointerMove = (e: PointerEvent<SVGGElement>) => {
    if (draggingTarget !== 'force') return;
    const svg = e.currentTarget.ownerSVGElement;
    if (!svg) return;
    const svgPt = clientToSvgPoint(svg, e.clientX, e.clientY);
    const ptrMm = svgPointToMm(svgPt.x, svgPt.y, repFdi);
    const anchor = anchorRef.current ?? {
      bracketYMm: bracketPtMm.yMm,
      hookXMm: hookPtMm.xMm,
      hookYMm: hookPtMm.yMm,
    };

    const dx = Math.max(0.4, anchor.hookXMm - ptrMm.xMm);
    const dy = anchor.hookYMm - ptrMm.yMm;
    const distMm = Math.hypot(dx, dy);

    const rawForce =
      25 + ((distMm - MIN_ARROW_MM) / (MAX_ARROW_MM - MIN_ARROW_MM)) * 175;
    const rawAngleDeg = (-Math.atan2(dy, dx) * 180) / Math.PI;

    onUpdate({
      forceCN: Math.round(clamp(rawForce, 25, 200)),
      angleDeg: Math.round(clamp(rawAngleDeg, -45, 45)),
    });
  };

  const handleHookPointerDown = (e: PointerEvent<SVGGElement>) => {
    e.stopPropagation();
    const svg = e.currentTarget.ownerSVGElement;
    if (!svg) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    anchorRef.current = {
      bracketYMm: bracketPtMm.yMm,
      hookXMm: hookPtMm.xMm,
      hookYMm: hookPtMm.yMm,
    };
    setDraggingTarget('hook');
  };

  const handleHookPointerMove = (e: PointerEvent<SVGGElement>) => {
    if (draggingTarget !== 'hook') return;
    const svg = e.currentTarget.ownerSVGElement;
    if (!svg) return;
    const svgPt = clientToSvgPoint(svg, e.clientX, e.clientY);
    const ptrMm = svgPointToMm(svgPt.x, svgPt.y, repFdi);
    const baseBracketY = anchorRef.current?.bracketYMm ?? bracketPtMm.yMm;
    const armMm = clamp(ptrMm.yMm - baseBracketY, 0, 10);
    onUpdate({
      powerArmMm: Number(armMm.toFixed(1)),
    });
  };

  const handleTadPointerDown = (e: PointerEvent<SVGGElement>) => {
    e.stopPropagation();
    const svg = e.currentTarget.ownerSVGElement;
    if (!svg) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDraggingTarget('tad');
  };

  const handleTadPointerMove = (e: PointerEvent<SVGGElement>) => {
    if (draggingTarget !== 'tad') return;
    const svg = e.currentTarget.ownerSVGElement;
    if (!svg) return;
    const svgPt = clientToSvgPoint(svg, e.clientX, e.clientY);
    const ptrMm = svgPointToMm(svgPt.x, svgPt.y, repFdi);
    onUpdate({
      tadXMm: Number(clamp(ptrMm.xMm, 3.5, 9.5).toFixed(1)),
      tadYMm: Number(clamp(ptrMm.yMm, 1.5, 13.0).toFixed(1)),
    });
  };

  const handlePointerUp = (e: PointerEvent<SVGGElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    anchorRef.current = null;
    setDraggingTarget(null);
  };

  return (
    <g data-layer="vectors">
      {/* Power-arm vertical rigid extension wire from bracket slot to hook node */}
      {input.powerArmMm > 0.05 && (
        <line
          x1={bracketSvg.x - 4}
          y1={bracketSvg.y}
          x2={hookSvg.x - 4}
          y2={hookSvg.y}
          stroke="#D1D5DB"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      )}

      {applianceMode === 'tad' ? (
        <>
          {/* Full line-of-action guide from hook to cortical TAD anchor */}
          <line
            x1={hookNodeX}
            y1={hookNodeY}
            x2={tadSvg.x}
            y2={tadSvg.y}
            stroke="rgba(245, 158, 11, 0.36)"
            strokeWidth="1"
            strokeDasharray="3.5 3"
          />

          {/* Amber Force Vector Shaft + Arrowhead from hook toward TAD */}
          <line
            data-testid="tad-force-shaft"
            x1={tadShaftStartX}
            y1={tadShaftStartY}
            x2={tadBaseMidX}
            y2={tadBaseMidY}
            stroke="var(--accent-amber-bright)"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <polygon points={tadArrowPoints} fill="var(--accent-amber-bright)" />

          {/* Draggable Cortical TAD Anchor Handle */}
          <g
            role="button"
            tabIndex={0}
            data-testid="tad-anchor-handle"
            aria-label={dragTadAria}
            onPointerDown={handleTadPointerDown}
            onPointerMove={handleTadPointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onKeyDown={(e) => {
              if (e.key === 'ArrowLeft') {
                e.preventDefault();
                onUpdate({ tadXMm: Number(clamp(tadXMm - 0.2, 3.5, 9.5).toFixed(1)) });
              } else if (e.key === 'ArrowRight') {
                e.preventDefault();
                onUpdate({ tadXMm: Number(clamp(tadXMm + 0.2, 3.5, 9.5).toFixed(1)) });
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                onUpdate({ tadYMm: Number(clamp(tadYMm - 0.2, 1.5, 13.0).toFixed(1)) });
              } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                onUpdate({ tadYMm: Number(clamp(tadYMm + 0.2, 1.5, 13.0).toFixed(1)) });
              }
            }}
            style={{
              cursor: draggingTarget === 'tad' ? 'grabbing' : 'grab',
              touchAction: 'none',
            }}
            className="focus-visible:outline-none"
          >
            <circle cx={tadSvg.x} cy={tadSvg.y} r="18" fill="transparent" />
            <circle
              cx={tadSvg.x}
              cy={tadSvg.y}
              r={draggingTarget === 'tad' ? 12 : 10}
              fill="rgba(245, 158, 11, 0.16)"
              stroke="var(--accent-amber-bright)"
              strokeWidth="1.5"
            />
            <g transform={`translate(${tadPillCenterX.toFixed(1)}, ${tadPillCenterY.toFixed(1)})`}>
              <rect
                x={(-tadPillW / 2).toFixed(1)}
                y={(-tadPillH / 2 - 1).toFixed(1)}
                width={tadPillW}
                height={tadPillH}
                rx="4"
                fill="rgba(17, 19, 24, 0.9)"
                stroke="rgba(245, 158, 11, 0.45)"
                strokeWidth="0.75"
              />
              <text
                x="0"
                y="2"
                textAnchor="middle"
                fill="var(--stage-ink)"
                fontSize="8.5"
                fontFamily="var(--font-mono)"
                className="tabular"
              >
                {tadPillLabel}
              </text>
            </g>
          </g>
        </>
      ) : (
        <>
          {/* Horizontal reference dashed ray from hook to aid angle perception */}
          <line
            x1={hookSvg.x - 132}
            y1={hookSvg.y}
            x2={hookSvg.x - 6}
            y2={hookSvg.y}
            stroke="rgba(245, 158, 11, 0.25)"
            strokeWidth="0.85"
            strokeDasharray="2.5 2.5"
          />

          {/* Amber Force Vector Shaft + Arrowhead */}
          <line
            x1={tailSvg.x}
            y1={tailSvg.y}
            x2={baseMidX}
            y2={baseMidY}
            stroke="var(--accent-amber-bright)"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <polygon points={arrowPoints} fill="var(--accent-amber-bright)" />

          {/* Draggable Force Vector Tip/Tail Handle */}
          <g
            role="button"
            tabIndex={0}
            aria-label={dragForceAria}
            onPointerDown={handleForcePointerDown}
            onPointerMove={handleForcePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onKeyDown={(e) => {
              if (e.key === 'ArrowLeft') {
                e.preventDefault();
                onUpdate({ forceCN: Math.min(200, input.forceCN + 5) });
              } else if (e.key === 'ArrowRight') {
                e.preventDefault();
                onUpdate({ forceCN: Math.max(25, input.forceCN - 5) });
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                onUpdate({ angleDeg: Math.max(-45, input.angleDeg - 2) });
              } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                onUpdate({ angleDeg: Math.min(45, input.angleDeg + 2) });
              }
            }}
            style={{
              cursor: draggingTarget === 'force' ? 'grabbing' : 'grab',
              touchAction: 'none',
            }}
            className="focus-visible:outline-none"
          >
            <circle cx={tailSvg.x} cy={tailSvg.y} r="18" fill="transparent" />
            <circle
              cx={tailSvg.x}
              cy={tailSvg.y}
              r={draggingTarget === 'force' ? 12 : 10}
              fill="rgba(245, 158, 11, 0.16)"
              stroke="var(--accent-amber-bright)"
              strokeWidth="1.5"
            />
            <circle
              cx={tailSvg.x}
              cy={tailSvg.y}
              r="4"
              fill="var(--accent-amber-bright)"
            />
            <g transform={`translate(${tailSvg.x.toFixed(1)}, ${(tailSvg.y - 18).toFixed(1)})`}>
              <rect
                x="-36"
                y="-10"
                width="72"
                height="17"
                rx="4"
                fill="rgba(17, 19, 24, 0.88)"
                stroke="rgba(245, 158, 11, 0.45)"
                strokeWidth="0.75"
              />
              <text
                x="0"
                y="2"
                textAnchor="middle"
                fill="var(--stage-ink)"
                fontSize="9.5"
                fontFamily="var(--font-mono)"
                className="tabular"
              >
                {`${Math.round(input.forceCN)}cN · ${input.angleDeg > 0 ? `+${input.angleDeg}` : input.angleDeg}°`}
              </text>
            </g>
          </g>
        </>
      )}

      {/* Draggable Power-Arm Hook Node */}
      <g
        role="button"
        tabIndex={0}
        aria-label={dragHookAria}
        onPointerDown={handleHookPointerDown}
        onPointerMove={handleHookPointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            onUpdate({ powerArmMm: Math.min(10, Number((input.powerArmMm + 0.5).toFixed(1))) });
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            onUpdate({ powerArmMm: Math.max(0, Number((input.powerArmMm - 0.5).toFixed(1))) });
          }
        }}
        style={{
          cursor: draggingTarget === 'hook' ? 'ns-resize' : 'grab',
          touchAction: 'none',
        }}
        className="focus-visible:outline-none"
      >
        <circle cx={hookSvg.x - 4} cy={hookSvg.y} r="14" fill="transparent" />
        <circle
          cx={hookSvg.x - 4}
          cy={hookSvg.y}
          r={draggingTarget === 'hook' ? 7 : 5.5}
          fill="var(--stage-surface)"
          stroke="var(--accent-amber-bright)"
          strokeWidth="1.6"
        />
        <circle
          cx={hookSvg.x - 4}
          cy={hookSvg.y}
          r="2"
          fill="var(--stage-ink)"
        />
      </g>
    </g>
  );
}
