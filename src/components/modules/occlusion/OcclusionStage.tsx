import { Suspense, lazy, useEffect, useRef, useState, type PointerEvent, type RefObject } from 'react';
import { Pause, Play } from 'lucide-react';
import { OCCLUSION_PX_PER_MM } from '../../../anatomy/articulatorGeometry';
import { OCCLUSION_LATERAL_PX_PER_MM } from '../../../anatomy/articulatorLateralGeometry';
import type {
  OcclusionInput,
  OcclusionLateralInput,
  OcclusionLateralOutput,
  OcclusionOutput,
  OcclusionPlaneView,
} from '../../../engine/types';
import { useT } from '../../../i18n';
import { OCCLUSION_PRESETS } from '../../../store/presets.occlusion';
import { useSimStore } from '../../../store/useSimStore';
import { ScenarioBar } from '../../controls/ScenarioBar';
import { Stage, type StageBookmark } from '../../shell/Stage';
import { PinReferenceButton, type PinReferenceDelta } from '../../stage/PinReferenceButton';
import { ArticulatorLateralSVG } from './ArticulatorLateralSVG';
import { ArticulatorSVG } from './ArticulatorSVG';

const Occlusion3DStage = lazy(() =>
  import('../../three/Occlusion3DStage').then((m) => ({ default: m.Occlusion3DStage })),
);

interface OcclusionStageProps {
  stageRef: RefObject<HTMLDivElement | null>;
  plane: OcclusionPlaneView;
  input: OcclusionInput;
  output: OcclusionOutput;
  lateralInput: OcclusionLateralInput;
  lateralOutput: OcclusionLateralOutput;
  pinnedInput?: OcclusionInput | null;
  pinnedOutput?: OcclusionOutput | null;
  pinnedLateralInput?: OcclusionLateralInput | null;
  pinnedLateralOutput?: OcclusionLateralOutput | null;
}

const MAX_PROTRUSION_PX = 6.0 * OCCLUSION_PX_PER_MM;

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

function formatSignedDelta(val: number, decimals: number, unit: string): string {
  const safe = Math.abs(val) < 1e-6 ? 0 : val;
  const sign = safe >= 0 ? '+' : '';
  return `${sign}${safe.toFixed(decimals)}${unit}`;
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function OcclusionStage({
  stageRef,
  plane,
  input,
  output,
  lateralInput,
  lateralOutput,
  pinnedInput,
  pinnedOutput,
  pinnedLateralInput,
  pinnedLateralOutput,
}: OcclusionStageProps) {
  const activePresetId = useSimStore((s) => s.activeOcclusionPresetId);
  const updateOcclusion = useSimStore((s) => s.updateOcclusion);
  const applyPreset = useSimStore((s) => s.applyOcclusionPreset);
  const resetOcclusion = useSimStore((s) => s.resetOcclusion);
  const setOcclusionPlane = useSimStore((s) => s.setOcclusionPlane);
  const updateOcclusionLateral = useSimStore((s) => s.updateOcclusionLateral);
  const resetOcclusionLateral = useSimStore((s) => s.resetOcclusionLateral);
  const pinModuleRef = useSimStore((s) => s.pinModuleRef);
  const clearModuleRef = useSimStore((s) => s.clearModuleRef);
  const setWebglFallback = useSimStore((s) => s.setWebglFallback);
  const { t, term, locale } = useT();

  const isFrontal = plane === 'frontal';

  const svgRef = useRef<SVGSVGElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const dragOriginRef = useRef<{ startSvgX: number; startVal: number } | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => prefersReducedMotion());
  const sweepDirRef = useRef<1 | -1>(1);
  const protrusionRef = useRef<number>(input.protrusionPct);
  const lateralExcRef = useRef<number>(lateralInput.lateralExcursionMm);

  useEffect(() => {
    protrusionRef.current = input.protrusionPct;
  }, [input.protrusionPct]);

  useEffect(() => {
    lateralExcRef.current = lateralInput.lateralExcursionMm;
  }, [lateralInput.lateralExcursionMm]);

  useEffect(() => {
    setIsPlaying(false);
  }, [plane]);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => {
      setReducedMotion(mq.matches);
      if (mq.matches) {
        setIsPlaying(false);
      }
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (!isPlaying || reducedMotion) return;

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dtSec = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (isFrontal) {
        // Ping-pong speed: 1.7 mm/s (~3s half-sweep across 0..5 mm)
        const speedMmPerSec = 1.7;
        let next = lateralExcRef.current + sweepDirRef.current * speedMmPerSec * dtSec;
        if (next >= 5) {
          next = 5;
          sweepDirRef.current = -1;
        } else if (next <= 0) {
          next = 0;
          sweepDirRef.current = 1;
        }
        lateralExcRef.current = next;
        updateOcclusionLateral({ lateralExcursionMm: Number(next.toFixed(2)) });
      } else {
        // Ping-pong speed: 34% per second (~3s half-sweep)
        const speedPctPerSec = 34;
        let next = protrusionRef.current + sweepDirRef.current * speedPctPerSec * dtSec;
        if (next >= 100) {
          next = 100;
          sweepDirRef.current = -1;
        } else if (next <= 0) {
          next = 0;
          sweepDirRef.current = 1;
        }
        protrusionRef.current = next;
        updateOcclusion({ protrusionPct: Number(next.toFixed(1)) });
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isFrontal, isPlaying, reducedMotion, updateOcclusion, updateOcclusionLateral]);

  const toSvgX = (clientX: number, clientY: number): number | null => {
    const svg = svgRef.current;
    if (!svg) return null;
    const ctm = svg.getScreenCTM();
    if (!ctm) return null;
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    return pt.matrixTransform(ctm.inverse()).x;
  };

  const handleArchPointerDown = (e: PointerEvent<SVGGElement>) => {
    e.stopPropagation();
    const svgX = toSvgX(e.clientX, e.clientY);
    if (svgX === null) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsPlaying(false);
    setIsDragging(true);
    dragOriginRef.current = {
      startSvgX: svgX,
      startVal: isFrontal ? lateralInput.lateralExcursionMm : input.protrusionPct,
    };
  };

  const handleArchPointerMove = (e: PointerEvent<SVGGElement>) => {
    if (!isDragging || !dragOriginRef.current) return;
    const svgX = toSvgX(e.clientX, e.clientY);
    if (svgX === null) return;
    const deltaSvgX = svgX - dragOriginRef.current.startSvgX;
    if (isFrontal) {
      // Working side is patient right (-x in SVG coordinates)
      const deltaMm = -deltaSvgX / OCCLUSION_LATERAL_PX_PER_MM;
      const nextMm = clamp(dragOriginRef.current.startVal + deltaMm, 0, 5);
      updateOcclusionLateral({ lateralExcursionMm: Math.round(nextMm * 20) / 20 });
    } else {
      // Anterior protrusion is -x in SVG coordinates
      const deltaPct = (-deltaSvgX / MAX_PROTRUSION_PX) * 100;
      const nextPct = clamp(dragOriginRef.current.startVal + deltaPct, 0, 100);
      updateOcclusion({ protrusionPct: Math.round(nextPct * 2) / 2 });
    }
  };

  const handleArchPointerUp = (e: PointerEvent<SVGGElement>) => {
    if (!isDragging) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setIsDragging(false);
    dragOriginRef.current = null;
  };

  const presetItems = OCCLUSION_PRESETS.map((p) => ({
    id: p.id,
    label: term(p.label[locale]),
  }));

  const bookmarks: StageBookmark[] = isFrontal
    ? [
        {
          id: 'full',
          label: t.occlusion.stageLabels.bookmarksFrontal.full,
          targetX: 400,
          targetY: 250,
          zoom: 1.0,
        },
        {
          id: 'working',
          label: t.occlusion.stageLabels.bookmarksFrontal.working,
          targetX: 300,
          targetY: 245,
          zoom: 2.1,
        },
        {
          id: 'balancing',
          label: t.occlusion.stageLabels.bookmarksFrontal.balancing,
          targetX: 545,
          targetY: 210,
          zoom: 2.1,
        },
      ]
    : [
        {
          id: 'full',
          label: t.shell.viewport.bookmarks.occlusion.full,
          targetX: 400,
          targetY: 250,
          zoom: 1.0,
        },
        {
          id: 'condyle',
          label: t.shell.viewport.bookmarks.occlusion.condyle,
          targetX: 562,
          targetY: 164,
          zoom: 2.2,
        },
        {
          id: 'molars',
          label: t.shell.viewport.bookmarks.occlusion.molars,
          targetX: 415,
          targetY: 255,
          zoom: 2.2,
        },
      ];

  const isPinned = Boolean(
    isFrontal
      ? pinnedLateralInput && pinnedLateralOutput
      : pinnedInput && pinnedOutput,
  );

  const pinDeltas: PinReferenceDelta[] | undefined = (() => {
    if (isFrontal && pinnedLateralOutput) {
      const dBal = lateralOutput.nonWorkingClearanceMm - pinnedLateralOutput.nonWorkingClearanceMm;
      const dExc = lateralOutput.lateralExcursionMm - pinnedLateralOutput.lateralExcursionMm;
      return [
        {
          label: term(t.occlusion.stageLabels.pinDeltaBal),
          value: formatSignedDelta(dBal, 2, ' mm'),
          status: lateralOutput.hasBalancingInterference
            ? 'danger'
            : lateralOutput.balanceStatus === 'optimal'
              ? 'optimal'
              : 'neutral',
        },
        {
          label: term(t.occlusion.stageLabels.pinDeltaExc),
          value: formatSignedDelta(dExc, 1, ' mm'),
          status: 'neutral',
        },
      ];
    }
    if (!isFrontal && pinnedOutput) {
      const dGap = output.posteriorClearanceMm - pinnedOutput.posteriorClearanceMm;
      const dQuint = output.hanauDeltaDeg - pinnedOutput.hanauDeltaDeg;
      return [
        {
          label: term(t.occlusion.stageLabels.pinDeltaGap),
          value: formatSignedDelta(dGap, 2, ' mm'),
          status: output.hasInterference
            ? 'danger'
            : output.balanceStatus === 'optimal'
              ? 'optimal'
              : 'neutral',
        },
        {
          label: term(t.occlusion.stageLabels.pinDeltaQuint),
          value: formatSignedDelta(dQuint, 1, '°'),
          status: 'neutral',
        },
      ];
    }
    return undefined;
  })();

  const stage3dNode = (
    <Suspense
      fallback={
        <div className="w-full h-full flex flex-col items-center justify-center gap-2.5 bg-[#07080A] text-[var(--stage-ink-muted)] px-4">
          <div className="w-5 h-5 rounded-full border-2 border-[var(--stage-border)] border-t-[var(--accent-amber-bright)] animate-spin" />
          <span className="text-[11.5px] font-medium text-center">
            {t.shell.viewer3d.loading}
          </span>
        </div>
      }
    >
      <Occlusion3DStage
        plane={plane}
        input={input}
        output={output}
        lateralInput={lateralInput}
        lateralOutput={lateralOutput}
        onWebGLError={() => setWebglFallback(true)}
      />
    </Suspense>
  );

  return (
    <Stage
      stageRef={stageRef}
      title={term(t.occlusion.title)}
      badge={isFrontal ? term(t.occlusion.badgeFrontal) : term(t.occlusion.badge)}
      viewBoxWidth={800}
      viewBoxHeight={500}
      pxPerMm={isFrontal ? OCCLUSION_LATERAL_PX_PER_MM : OCCLUSION_PX_PER_MM}
      bookmarks={bookmarks}
      stage3d={stage3dNode}
      presets={
        <div className="flex flex-wrap items-center justify-end gap-1.5 max-w-full">
          {/* Compact Stage Plane Pill Toggle (Sagittal | Frontal) */}
          <div
            data-testid="stage-plane-toggle"
            role="group"
            aria-label={term(t.occlusion.planeSwitch.label)}
            className="inline-flex items-center rounded-[var(--radius-pill)] border border-[var(--stage-border)] bg-[rgba(17,19,24,0.88)] p-0.5"
          >
            {(['sagittal', 'frontal'] as const).map((mode) => {
              const active = plane === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setOcclusionPlane(mode)}
                  className={`px-2 py-0.5 rounded-[var(--radius-pill)] text-[10.5px] sm:text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[rgba(245,158,11,0.18)] text-[var(--accent-amber-bright)] border border-[rgba(245,158,11,0.45)]'
                      : 'text-[var(--stage-ink-muted)] hover:text-[var(--stage-ink)] border border-transparent'
                  }`}
                >
                  {mode === 'sagittal'
                    ? term(t.occlusion.planeSwitch.sagittalShort)
                    : term(t.occlusion.planeSwitch.frontalShort)}
                </button>
              );
            })}
          </div>

          <ScenarioBar
            presets={presetItems}
            activeId={activePresetId}
            onSelect={(id) => {
              setIsPlaying(false);
              const found = OCCLUSION_PRESETS.find((p) => p.id === id);
              if (found) applyPreset(found.id, found.input);
            }}
            onReset={() => {
              setIsPlaying(false);
              if (isFrontal) {
                resetOcclusionLateral();
              } else {
                resetOcclusion();
              }
            }}
          />
        </div>
      }
      bottomLeft={
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2.5">
          {/* Always-visible A/B Pin Reference control (visible on mobile 390x844 and desktop) */}
          <PinReferenceButton
            isPinned={isPinned}
            onTogglePin={() => {
              if (isPinned) {
                clearModuleRef('occlusion');
              } else {
                pinModuleRef('occlusion');
              }
            }}
            deltas={pinDeltas}
          />

          <div className="hidden sm:flex flex-wrap items-center gap-3 text-[11px] font-mono text-[var(--stage-ink-muted)]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[var(--stress-tension)]" />
              <span className="font-sans">{term(t.occlusion.stageLabels.legendClearance)}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className={`w-2 h-2 rounded-full ${
                  isFrontal ? 'bg-[var(--stress-compression)]' : 'bg-[var(--status-danger)]'
                }`}
              />
              <span className="font-sans">{term(t.occlusion.stageLabels.legendInterference)}</span>
            </span>
          </div>
        </div>
      }
      bottomRight={
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="flex items-center gap-2 rounded-[var(--radius-pill)] border border-[var(--stage-border)] bg-[rgba(17,19,24,0.88)] px-2.5 py-1"
        >
          <button
            type="button"
            disabled={reducedMotion}
            onClick={() => {
              if (!reducedMotion) {
                setIsPlaying((prev) => !prev);
              }
            }}
            aria-label={
              isFrontal
                ? isPlaying
                  ? term(t.occlusion.stageLabels.pauseLateralSweep)
                  : term(t.occlusion.stageLabels.playLateralSweep)
                : isPlaying
                  ? term(t.occlusion.stageLabels.pauseSweep)
                  : term(t.occlusion.stageLabels.playSweep)
            }
            title={
              isFrontal
                ? isPlaying
                  ? term(t.occlusion.stageLabels.pauseLateralSweep)
                  : term(t.occlusion.stageLabels.playLateralSweep)
                : isPlaying
                  ? term(t.occlusion.stageLabels.pauseSweep)
                  : term(t.occlusion.stageLabels.playSweep)
            }
            className={`inline-flex items-center justify-center w-6 h-6 rounded-full border border-[var(--stage-border)] text-[var(--stage-ink)] transition-colors ${
              reducedMotion
                ? 'opacity-40 cursor-not-allowed'
                : 'hover:border-[var(--accent-amber-bright)] hover:text-[var(--accent-amber-bright)] cursor-pointer'
            }`}
          >
            {isPlaying ? (
              <Pause size={12} strokeWidth={1.5} />
            ) : (
              <Play size={12} strokeWidth={1.5} className="ml-0.5" />
            )}
          </button>

          {isFrontal ? (
            <input
              type="range"
              min={0}
              max={5}
              step={0.1}
              value={lateralInput.lateralExcursionMm}
              aria-label={term(t.occlusion.controls.lateralExcursion)}
              onChange={(e) => {
                setIsPlaying(false);
                updateOcclusionLateral({ lateralExcursionMm: Number(e.target.value) });
              }}
              className="w-20 sm:w-24 accent-[#D97706] cursor-pointer h-1"
            />
          ) : (
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={Math.round(input.protrusionPct)}
              aria-label={term(t.occlusion.controls.protrusionPct)}
              onChange={(e) => {
                setIsPlaying(false);
                updateOcclusion({ protrusionPct: Number(e.target.value) });
              }}
              className="w-20 sm:w-24 accent-[#D97706] cursor-pointer h-1"
            />
          )}

          <span className="font-mono tabular text-[11px] text-[var(--stage-ink)] min-w-[46px] text-right">
            {isFrontal
              ? `${lateralOutput.lateralExcursionMm.toFixed(1)} mm`
              : `${output.protrusionMm.toFixed(1)} mm`}
          </span>
        </div>
      }
    >
      {isFrontal ? (
        <ArticulatorLateralSVG
          svgRef={svgRef}
          input={lateralInput}
          output={lateralOutput}
          pinnedInput={pinnedLateralInput}
          pinnedOutput={pinnedLateralOutput}
          isDragging={isDragging}
          onArchPointerDown={handleArchPointerDown}
          onArchPointerMove={handleArchPointerMove}
          onArchPointerUp={handleArchPointerUp}
        />
      ) : (
        <ArticulatorSVG
          svgRef={svgRef}
          input={input}
          output={output}
          pinnedInput={pinnedInput}
          pinnedOutput={pinnedOutput}
          isDragging={isDragging}
          onArchPointerDown={handleArchPointerDown}
          onArchPointerMove={handleArchPointerMove}
          onArchPointerUp={handleArchPointerUp}
        />
      )}
    </Stage>
  );
}
