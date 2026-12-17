import { useEffect, useRef, useState, type PointerEvent, type RefObject } from 'react';
import { Pause, Play } from 'lucide-react';
import { OCCLUSION_PX_PER_MM } from '../../../anatomy/articulatorGeometry';
import type { OcclusionInput, OcclusionOutput } from '../../../engine/types';
import { useT } from '../../../i18n';
import { OCCLUSION_PRESETS } from '../../../store/presets.occlusion';
import { useSimStore } from '../../../store/useSimStore';
import { ScenarioBar } from '../../controls/ScenarioBar';
import { Stage, type StageBookmark } from '../../shell/Stage';
import { ArticulatorSVG } from './ArticulatorSVG';

interface OcclusionStageProps {
  stageRef: RefObject<HTMLDivElement | null>;
  input: OcclusionInput;
  output: OcclusionOutput;
}

const MAX_PROTRUSION_PX = 6.0 * OCCLUSION_PX_PER_MM;

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function OcclusionStage({ stageRef, input, output }: OcclusionStageProps) {
  const activePresetId = useSimStore((s) => s.activeOcclusionPresetId);
  const updateOcclusion = useSimStore((s) => s.updateOcclusion);
  const applyPreset = useSimStore((s) => s.applyOcclusionPreset);
  const resetOcclusion = useSimStore((s) => s.resetOcclusion);
  const { t, term, locale } = useT();

  const svgRef = useRef<SVGSVGElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const dragOriginRef = useRef<{ startSvgX: number; startPct: number } | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => prefersReducedMotion());
  const sweepDirRef = useRef<1 | -1>(1);
  const protrusionRef = useRef<number>(input.protrusionPct);

  useEffect(() => {
    protrusionRef.current = input.protrusionPct;
  }, [input.protrusionPct]);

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
    // Ping-pong speed: 34% per second (~3s half-sweep)
    const speedPctPerSec = 34;

    const tick = (now: number) => {
      const dtSec = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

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
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, reducedMotion, updateOcclusion]);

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
      startPct: input.protrusionPct,
    };
  };

  const handleArchPointerMove = (e: PointerEvent<SVGGElement>) => {
    if (!isDragging || !dragOriginRef.current) return;
    const svgX = toSvgX(e.clientX, e.clientY);
    if (svgX === null) return;
    const deltaSvgX = svgX - dragOriginRef.current.startSvgX;
    // Anterior protrusion is -x in SVG coordinates
    const deltaPct = (-deltaSvgX / MAX_PROTRUSION_PX) * 100;
    const nextPct = clamp(dragOriginRef.current.startPct + deltaPct, 0, 100);
    updateOcclusion({ protrusionPct: Math.round(nextPct * 2) / 2 });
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

  const bookmarks: StageBookmark[] = [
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

  return (
    <Stage
      stageRef={stageRef}
      title={term(t.occlusion.title)}
      badge={term(t.occlusion.badge)}
      viewBoxWidth={800}
      viewBoxHeight={500}
      pxPerMm={OCCLUSION_PX_PER_MM}
      bookmarks={bookmarks}
      presets={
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
            resetOcclusion();
          }}
        />
      }
      bottomLeft={
        <div className="hidden sm:flex flex-wrap items-center gap-3 text-[11px] font-mono text-[var(--stage-ink-muted)]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[var(--stress-tension)]" />
            <span className="font-sans">{term(t.occlusion.stageLabels.legendClearance)}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[var(--status-danger)]" />
            <span className="font-sans">{term(t.occlusion.stageLabels.legendInterference)}</span>
          </span>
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
              isPlaying
                ? term(t.occlusion.stageLabels.pauseSweep)
                : term(t.occlusion.stageLabels.playSweep)
            }
            title={
              isPlaying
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

          <span className="font-mono tabular text-[11px] text-[var(--stage-ink)] min-w-[46px] text-right">
            {output.protrusionMm.toFixed(1)} mm
          </span>
        </div>
      }
    >
      <ArticulatorSVG
        svgRef={svgRef}
        input={input}
        output={output}
        isDragging={isDragging}
        onArchPointerDown={handleArchPointerDown}
        onArchPointerMove={handleArchPointerMove}
        onArchPointerUp={handleArchPointerUp}
      />
    </Stage>
  );
}
