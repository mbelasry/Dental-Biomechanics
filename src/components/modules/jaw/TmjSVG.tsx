import { useMemo, useRef, useState, type PointerEvent, type RefObject } from 'react';
import {
  buildDynamicJointGeometry,
  buildMandibleLocalPaths,
  buildMaxillaPaths,
  buildTemporalBonePaths,
  mmToSvg,
  solveRotationDegFromPointer,
  svgToMm,
  TMJ_VIEWBOX,
  transformMandibleMm,
  type SvgPoint,
} from '../../../anatomy/tmjGeometry';
import { useT } from '../../../i18n';
import type { JawInput, JawOutput } from '../../../engine/types';

interface TmjSVGProps {
  input: JawInput;
  output: JawOutput;
  onUpdate: (patch: Partial<JawInput>) => void;
  pinnedInput?: JawInput | null;
  pinnedOutput?: JawOutput | null;
  svgRef?: RefObject<SVGSVGElement | null>;
}

interface LeaderProps {
  landmark: SvgPoint;
  shelfX: number;
  shelfY: number;
  side: 'left' | 'right';
  label: string;
  italic?: boolean;
}

function LeaderLine({ landmark, shelfX, shelfY, side, label, italic }: LeaderProps) {
  const dy = Math.abs(shelfY - landmark.y);
  const rawElbowX = side === 'left' ? landmark.x - dy : landmark.x + dy;
  const elbowX =
    side === 'left'
      ? Math.max(shelfX + 10, Math.min(landmark.x - 4, rawElbowX))
      : Math.min(shelfX - 10, Math.max(landmark.x + 4, rawElbowX));

  const path = `M ${landmark.x.toFixed(1)} ${landmark.y.toFixed(1)} L ${elbowX.toFixed(1)} ${shelfY.toFixed(1)} L ${shelfX.toFixed(1)} ${shelfY.toFixed(1)}`;
  const textX = side === 'left' ? shelfX - 6 : shelfX + 6;
  const textAnchor = side === 'left' ? 'end' : 'start';

  return (
    <g className="pointer-events-none select-none">
      <path
        d={path}
        fill="none"
        stroke="var(--stage-leader)"
        strokeWidth="0.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={landmark.x} cy={landmark.y} r="2.5" fill="var(--stage-ink)" />
      <text
        x={textX}
        y={shelfY + 3.5}
        textAnchor={textAnchor}
        fill="var(--stage-ink)"
        fontSize="11"
        fontWeight="500"
        fontStyle={italic ? 'italic' : 'normal'}
        fontFamily="var(--font-sans)"
        letterSpacing="0.01em"
      >
        {label}
      </text>
    </g>
  );
}

function clientToSvgPoint(
  svgEl: SVGSVGElement | null,
  clientX: number,
  clientY: number,
): SvgPoint | null {
  if (!svgEl) return null;
  const ctm = svgEl.getScreenCTM();
  if (!ctm) return null;
  const pt = new DOMPoint(clientX, clientY).matrixTransform(ctm.inverse());
  return { x: pt.x, y: pt.y };
}

export function TmjSVG({
  input,
  output,
  onUpdate,
  pinnedInput,
  pinnedOutput,
  svgRef: externalRef,
}: TmjSVGProps) {
  const internalRef = useRef<SVGSVGElement>(null);
  const svgRef = externalRef ?? internalRef;
  const [draggingHandle, setDraggingHandle] = useState<'chin' | 'condyle' | null>(null);
  const { t, term, terminology } = useT();

  const temporal = useMemo(() => buildTemporalBonePaths(), []);
  const maxilla = useMemo(() => buildMaxillaPaths(), []);
  const mandible = useMemo(() => buildMandibleLocalPaths(), []);

  const dynamic = useMemo(() => buildDynamicJointGeometry(input, output), [input, output]);
  const pinnedDynamic = useMemo(
    () => (pinnedInput && pinnedOutput ? buildDynamicJointGeometry(pinnedInput, pinnedOutput) : null),
    [pinnedInput, pinnedOutput],
  );
  const pinnedCondyleSvg = pinnedOutput
    ? mmToSvg(pinnedOutput.condylePosMm.x, pinnedOutput.condylePosMm.y)
    : null;
  const pinnedIncisorSvg = pinnedOutput
    ? mmToSvg(pinnedOutput.incisorPosMm.x, pinnedOutput.incisorPosMm.y)
    : null;

  const condyleSvg = mmToSvg(output.condylePosMm.x, output.condylePosMm.y);
  const restCondyleSvg = mmToSvg(0, 0);

  const upperIncisorTipSvg = mmToSvg(-89.5, 40.5);
  const lowerIncisorTipSvg = mmToSvg(output.incisorPosMm.x, output.incisorPosMm.y);

  const chinHandleMm = transformMandibleMm(
    { x: -87.5, y: 58.0 },
    output.condylePosMm,
    output.effectiveRotationDeg,
  );
  const chinHandleSvg = mmToSvg(chinHandleMm.x, chinHandleMm.y);

  const isAcademic = terminology === 'academic';

  // Muscle visual weights
  const massOpacity = 0.22 + 0.78 * (input.masseterPct / 100);
  const massWidth = 1.0 + 2.2 * (input.masseterPct / 100);

  const tempOpacity = 0.22 + 0.78 * (input.temporalisPct / 100);
  const tempWidth = 1.0 + 2.2 * (input.temporalisPct / 100);

  const latPtOpacity = 0.22 + 0.78 * (input.lateralPterygoidPct / 100);
  const latPtWidth = 1.0 + 2.2 * (input.lateralPterygoidPct / 100);

  const handleChinPointerDown = (e: PointerEvent<SVGGElement>) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    setDraggingHandle('chin');
    const pt = clientToSvgPoint(svgRef.current, e.clientX, e.clientY);
    if (pt) {
      const nextRot = solveRotationDegFromPointer(pt.x, pt.y, input);
      onUpdate({ rotationDeg: nextRot });
    }
  };

  const handleChinPointerMove = (e: PointerEvent<SVGGElement>) => {
    if (draggingHandle !== 'chin') return;
    const pt = clientToSvgPoint(svgRef.current, e.clientX, e.clientY);
    if (pt) {
      const nextRot = solveRotationDegFromPointer(pt.x, pt.y, input);
      onUpdate({ rotationDeg: nextRot });
    }
  };

  const handleCondylePointerDown = (e: PointerEvent<SVGGElement>) => {
    if (input.coupleTranslation) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    setDraggingHandle('condyle');
    const pt = clientToSvgPoint(svgRef.current, e.clientX, e.clientY);
    if (pt) {
      const mm = svgToMm(pt.x, pt.y);
      const t = Math.max(0, Math.min(15, -mm.x));
      onUpdate({ translationMm: Number(t.toFixed(1)) });
    }
  };

  const handleCondylePointerMove = (e: PointerEvent<SVGGElement>) => {
    if (draggingHandle !== 'condyle' || input.coupleTranslation) return;
    const pt = clientToSvgPoint(svgRef.current, e.clientX, e.clientY);
    if (pt) {
      const mm = svgToMm(pt.x, pt.y);
      const t = Math.max(0, Math.min(15, -mm.x));
      onUpdate({ translationMm: Number(t.toFixed(1)) });
    }
  };

  const handlePointerUp = (e: PointerEvent<SVGGElement>) => {
    if (!draggingHandle) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setDraggingHandle(null);
  };

  const lowerIncisorShelfY = Math.max(264, Math.min(365, lowerIncisorTipSvg.y));

  return (
    <svg
      ref={svgRef}
      data-stage-svg="true"
      viewBox={`0 0 ${TMJ_VIEWBOX.width} ${TMJ_VIEWBOX.height}`}
      className="w-full h-full max-w-full max-h-full"
      aria-label={term(t.jaw.title)}
    >
      <defs>
        <style>{`
          @keyframes tmjClickPulse {
            0% { transform: scale(0.85); opacity: 0.92; }
            70% { transform: scale(1.75); opacity: 0.15; }
            100% { transform: scale(2.0); opacity: 0; }
          }
          .tmj-click-pulse {
            transform-box: fill-box;
            transform-origin: center;
            animation: tmjClickPulse 1.15s ease-out infinite;
          }
          @media (prefers-reduced-motion: reduce) {
            .tmj-click-pulse {
              animation: none !important;
              opacity: 0.85;
            }
          }
        `}</style>

        {/* Subtle trabecular bone texture pattern */}
        <pattern id="tmj-trabecular" width="8" height="8" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="0.65" fill="rgba(190,181,164,0.16)" />
          <circle cx="6" cy="5.5" r="0.55" fill="rgba(110,104,94,0.18)" />
        </pattern>

        {/* Ivory tooth enamel/dentin gradient */}
        <linearGradient id="tmj-tooth-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--anat-enamel)" stopOpacity="0.92" />
          <stop offset="100%" stopColor="var(--anat-dentin)" stopOpacity="0.72" />
        </linearGradient>

        {/* Muscle vector arrowhead */}
        <marker
          id="tmj-muscle-arrow"
          viewBox="0 0 8 8"
          refX="6"
          refY="4"
          markerWidth="5.5"
          markerHeight="5.5"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 7 4 L 0 7 z" fill="var(--anat-muscle)" />
        </marker>
      </defs>

      {/* 1. Ghost Mandible at Rest (ICP reference) */}
      <g
        data-layer="anatomy"
        transform={`translate(${restCondyleSvg.x.toFixed(2)}, ${restCondyleSvg.y.toFixed(2)})`}
        opacity="0.16"
        className="pointer-events-none"
      >
        <path
          d={mandible.mandibleBodyPath}
          fill="none"
          stroke="var(--stage-ink-muted)"
          strokeWidth="0.9"
          strokeDasharray="3 3"
        />
        <path
          d={mandible.lowerIncisorPath}
          fill="none"
          stroke="var(--stage-ink-muted)"
          strokeWidth="0.8"
          strokeDasharray="2 2"
        />
      </g>

      {/* 1b. Pinned Reference A Ghost Mandible, Condyle & Disc */}
      {pinnedOutput && pinnedDynamic && pinnedCondyleSvg && pinnedIncisorSvg && (
        <g data-layer="anatomy" data-testid="jaw-pinned-ghost" className="pointer-events-none">
          <g
            transform={`translate(${pinnedCondyleSvg.x.toFixed(2)}, ${pinnedCondyleSvg.y.toFixed(2)}) rotate(${(-pinnedOutput.effectiveRotationDeg).toFixed(2)})`}
          >
            <path
              d={mandible.mandibleBodyPath}
              fill="rgba(56,189,248,0.06)"
              stroke="var(--stress-tension)"
              strokeWidth="1.2"
              strokeOpacity="0.65"
              strokeDasharray="4.5 2.5"
              strokeLinejoin="round"
            />
            <path
              d={mandible.condyleHeadPath}
              fill="rgba(56,189,248,0.10)"
              stroke="var(--stress-tension)"
              strokeWidth="1.25"
              strokeOpacity="0.78"
              strokeDasharray="3.5 2"
            />
            <path
              d={mandible.lowerIncisorPath}
              fill="rgba(56,189,248,0.08)"
              stroke="var(--stress-tension)"
              strokeWidth="1.05"
              strokeOpacity="0.72"
              strokeDasharray="3 2"
            />
            <path
              d={mandible.lowerMolarPath}
              fill="rgba(56,189,248,0.08)"
              stroke="var(--stress-tension)"
              strokeWidth="0.95"
              strokeOpacity="0.62"
              strokeDasharray="3 2"
            />
          </g>

          {/* Pinned Reference A Articular Disc */}
          <g transform={pinnedDynamic.discTransform}>
            <path
              d={pinnedDynamic.discPath}
              fill="rgba(56,189,248,0.14)"
              stroke="var(--stress-tension)"
              strokeWidth="1.3"
              strokeOpacity="0.8"
              strokeDasharray="2.5 1.8"
              strokeLinejoin="round"
            />
          </g>

          {/* Reference A Incisal Tag */}
          <circle
            cx={pinnedIncisorSvg.x}
            cy={pinnedIncisorSvg.y}
            r="3"
            fill="none"
            stroke="var(--stress-tension)"
            strokeWidth="1.15"
            strokeOpacity="0.85"
          />
          <text
            x={pinnedIncisorSvg.x - 7}
            y={pinnedIncisorSvg.y + 3.5}
            textAnchor="end"
            fill="var(--stress-tension)"
            fontSize="9.5"
            fontWeight="600"
            fontFamily="var(--font-mono)"
            opacity="0.9"
          >
            {t.jaw.stage.pinDeltas.refALabel}
          </text>
        </g>
      )}

      {/* 2. Temporal, Maxillary & Mandibular Bone */}
      <g data-layer="bone" className="pointer-events-none">
        {/* Temporal Bone (Glenoid Fossa + Sigmoidal Articular Eminence + Zygomatic Arch) */}
        <path
          d={temporal.boneFillPath}
          fill="rgba(190,181,164,0.12)"
          stroke="var(--anat-bone-cortical)"
          strokeWidth="1.25"
          strokeLinejoin="round"
        />
        <path d={temporal.boneFillPath} fill="url(#tmj-trabecular)" />
        {/* Highlighted articular cortical lining */}
        <path
          d={temporal.articularLinePath}
          fill="none"
          stroke="var(--anat-enamel)"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        {/* External auditory meatus */}
        <circle
          cx={temporal.auditoryMeatus.cx}
          cy={temporal.auditoryMeatus.cy}
          r={temporal.auditoryMeatus.r}
          fill="rgba(7,8,10,0.75)"
          stroke="var(--anat-bone-trabecular)"
          strokeWidth="1.1"
        />

        {/* Fixed Maxillary Bone */}
        <path
          d={maxilla.maxillaBonePath}
          fill="rgba(190,181,164,0.11)"
          stroke="var(--anat-bone-cortical)"
          strokeWidth="1.1"
          strokeLinejoin="round"
        />
        <path d={maxilla.maxillaBonePath} fill="url(#tmj-trabecular)" />

        {/* Live Articulated Mandible Bone */}
        <g
          transform={`translate(${condyleSvg.x.toFixed(2)}, ${condyleSvg.y.toFixed(2)}) rotate(${(-output.effectiveRotationDeg).toFixed(2)})`}
        >
          <path
            d={mandible.mandibleBodyPath}
            fill="rgba(223,213,195,0.14)"
            stroke="var(--anat-bone-cortical)"
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <path d={mandible.mandibleBodyPath} fill="url(#tmj-trabecular)" />
          <path
            d={mandible.condyleHeadPath}
            fill="rgba(243,239,230,0.22)"
            stroke="var(--anat-enamel)"
            strokeWidth="1.3"
          />
        </g>
      </g>

      {/* 3. Upper & Lower Dentition */}
      <g data-layer="anatomy" className="pointer-events-none">
        <path
          d={maxilla.upperIncisorPath}
          fill="url(#tmj-tooth-grad)"
          stroke="var(--anat-enamel)"
          strokeWidth="1.1"
        />
        <path
          d={maxilla.upperMolarPath}
          fill="url(#tmj-tooth-grad)"
          stroke="var(--anat-enamel)"
          strokeWidth="1.0"
        />
        <g
          transform={`translate(${condyleSvg.x.toFixed(2)}, ${condyleSvg.y.toFixed(2)}) rotate(${(-output.effectiveRotationDeg).toFixed(2)})`}
        >
          <path
            d={mandible.lowerIncisorPath}
            fill="url(#tmj-tooth-grad)"
            stroke="var(--anat-enamel)"
            strokeWidth="1.1"
          />
          <path
            d={mandible.lowerMolarPath}
            fill="url(#tmj-tooth-grad)"
            stroke="var(--anat-enamel)"
            strokeWidth="1.0"
          />
        </g>
      </g>

      {/* 4. Soft Tissue: Retrodiscal Bilaminar Zone & Biconcave Articular Disc */}
      <g data-layer="softTissue" className="pointer-events-none">
        {dynamic.bilaminarPaths.map((d, idx) => (
          <path
            key={idx}
            d={d}
            fill="none"
            stroke="var(--anat-pulp)"
            strokeWidth="1.15"
            strokeOpacity="0.72"
            strokeDasharray={idx === 1 ? undefined : '2.5 2'}
          />
        ))}
        <g transform={dynamic.discTransform}>
          <path
            d={dynamic.discPath}
            fill={dynamic.discColorVar}
            fillOpacity="0.32"
            stroke={dynamic.discColorVar}
            strokeWidth="1.65"
            strokeLinejoin="round"
          />
        </g>
      </g>

      {/* 5. Kinematic Trajectory, Click Callout, Muscle Vectors & Caliper */}
      <g data-layer="vectors" className="pointer-events-none">
        {/* Condyle center path along eminence */}
        <path
          d={temporal.eminenceTrackPath}
          fill="none"
          stroke="rgba(245,158,11,0.38)"
          strokeWidth="1"
          strokeDasharray="3 3"
        />

        {/* DDwR Click Zone Pulse & Callout */}
        {output.isClickZone && (
          <g>
            <circle
              cx={dynamic.discCenterSvg.x}
              cy={dynamic.discCenterSvg.y}
              r="14"
              fill="none"
              stroke="var(--accent-amber-bright)"
              strokeWidth="2"
              className="tmj-click-pulse"
            />
            <circle
              cx={dynamic.discCenterSvg.x}
              cy={dynamic.discCenterSvg.y}
              r="9"
              fill="rgba(245,158,11,0.22)"
              stroke="var(--accent-amber-bright)"
              strokeWidth="1.25"
            />
            <g
              transform={`translate(${(dynamic.discCenterSvg.x - 12).toFixed(1)}, ${(dynamic.discCenterSvg.y - 34).toFixed(1)})`}
            >
              <rect
                x="-86"
                y="-12"
                width="172"
                height="22"
                rx="11"
                fill="rgba(17,19,24,0.92)"
                stroke="var(--accent-amber-bright)"
                strokeWidth="1"
              />
              <text
                x="0"
                y="2.5"
                textAnchor="middle"
                fill="var(--accent-amber-bright)"
                fontSize="10.5"
                fontWeight="600"
                fontFamily="var(--font-mono)"
              >
                {term(t.jaw.stage.clickCallout)}
              </text>
            </g>
          </g>
        )}

        {/* Masseter */}
        <line
          x1={dynamic.masseterLine.from.x}
          y1={dynamic.masseterLine.from.y}
          x2={dynamic.masseterLine.to.x}
          y2={dynamic.masseterLine.to.y}
          stroke="var(--anat-muscle)"
          strokeWidth={massWidth}
          strokeOpacity={massOpacity}
          markerEnd="url(#tmj-muscle-arrow)"
        />
        {/* Temporalis */}
        <line
          x1={dynamic.temporalisLine.from.x}
          y1={dynamic.temporalisLine.from.y}
          x2={dynamic.temporalisLine.to.x}
          y2={dynamic.temporalisLine.to.y}
          stroke="var(--anat-muscle)"
          strokeWidth={tempWidth}
          strokeOpacity={tempOpacity}
          markerEnd="url(#tmj-muscle-arrow)"
        />
        {/* Lateral Pterygoid */}
        <line
          x1={dynamic.lateralPterygoidLine.from.x}
          y1={dynamic.lateralPterygoidLine.from.y}
          x2={dynamic.lateralPterygoidLine.to.x}
          y2={dynamic.lateralPterygoidLine.to.y}
          stroke="var(--anat-muscle)"
          strokeWidth={latPtWidth}
          strokeOpacity={latPtOpacity}
          markerEnd="url(#tmj-muscle-arrow)"
        />

        {/* Interincisal Opening Gap Caliper */}
        {output.interincisalOpeningMm > 1.5 && (
          <g>
            <line
              x1={upperIncisorTipSvg.x - 14}
              y1={upperIncisorTipSvg.y}
              x2={lowerIncisorTipSvg.x - 14}
              y2={lowerIncisorTipSvg.y}
              stroke="var(--accent-amber-bright)"
              strokeWidth="1"
              strokeDasharray="2.5 2"
            />
            <line
              x1={upperIncisorTipSvg.x - 18}
              y1={upperIncisorTipSvg.y}
              x2={upperIncisorTipSvg.x - 10}
              y2={upperIncisorTipSvg.y}
              stroke="var(--accent-amber-bright)"
              strokeWidth="1"
            />
            <line
              x1={lowerIncisorTipSvg.x - 18}
              y1={lowerIncisorTipSvg.y}
              x2={lowerIncisorTipSvg.x - 10}
              y2={lowerIncisorTipSvg.y}
              stroke="var(--accent-amber-bright)"
              strokeWidth="1"
            />
            <text
              x={(upperIncisorTipSvg.x + lowerIncisorTipSvg.x) / 2 - 22}
              y={(upperIncisorTipSvg.y + lowerIncisorTipSvg.y) / 2 + 3.5}
              textAnchor="end"
              fill="var(--accent-amber-bright)"
              fontSize="11"
              fontWeight="600"
              fontFamily="var(--font-mono)"
              className="tabular"
            >
              {output.interincisalOpeningMm.toFixed(1)} mm
            </text>
          </g>
        )}
      </g>

      {/* 6. Non-overlapping Anatomical Hairline Leader Lines */}
      <g data-layer="labels" className="pointer-events-none">
        {/* Left Column (strict top-to-bottom order matching anatomical Y) */}
        <LeaderLine
          landmark={mmToSvg(-20, -14)}
          shelfX={168}
          shelfY={104}
          side="left"
          label={term(t.jaw.labels.temporalis)}
          italic={isAcademic}
        />
        <LeaderLine
          landmark={temporal.eminenceLandmark}
          shelfX={168}
          shelfY={144}
          side="left"
          label={term(t.jaw.labels.articularEminence)}
          italic={isAcademic}
        />
        <LeaderLine
          landmark={dynamic.lateralPterygoidLine.mid}
          shelfX={168}
          shelfY={184}
          side="left"
          label={term(t.jaw.labels.lateralPterygoid)}
          italic={isAcademic}
        />
        <LeaderLine
          landmark={lowerIncisorTipSvg}
          shelfX={168}
          shelfY={lowerIncisorShelfY}
          side="left"
          label={term(t.jaw.labels.lowerIncisor)}
          italic={isAcademic}
        />

        {/* Right Column (kept <= 256px so bottom-right Posselt inset never overlaps) */}
        <LeaderLine
          landmark={temporal.fossaRoofLandmark}
          shelfX={636}
          shelfY={96}
          side="right"
          label={term(t.jaw.labels.glenoidFossa)}
          italic={isAcademic}
        />
        <LeaderLine
          landmark={dynamic.discCenterSvg}
          shelfX={636}
          shelfY={136}
          side="right"
          label={term(t.jaw.labels.articularDisc)}
          italic={isAcademic}
        />
        <LeaderLine
          landmark={dynamic.bilaminarMidSvg}
          shelfX={636}
          shelfY={176}
          side="right"
          label={term(t.jaw.labels.retrodiscalZone)}
          italic={isAcademic}
        />
        <LeaderLine
          landmark={{ x: condyleSvg.x + 6, y: condyleSvg.y + 4 }}
          shelfX={636}
          shelfY={216}
          side="right"
          label={term(t.jaw.labels.condyle)}
          italic={isAcademic}
        />
        <LeaderLine
          landmark={dynamic.masseterLine.mid}
          shelfX={636}
          shelfY={256}
          side="right"
          label={term(t.jaw.labels.masseter)}
          italic={isAcademic}
        />
      </g>

      {/* 7. Direct Pointer Drag Handles */}
      <g data-layer="vectors">
        {!input.coupleTranslation && (
          <g
            role="slider"
            aria-label={term(t.jaw.controls.translation)}
            aria-valuemin={0}
            aria-valuemax={15}
            aria-valuenow={input.translationMm}
            onPointerDown={handleCondylePointerDown}
            onPointerMove={handleCondylePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            style={{ cursor: draggingHandle === 'condyle' ? 'grabbing' : 'grab', touchAction: 'none' }}
          >
            <circle
              cx={condyleSvg.x}
              cy={condyleSvg.y}
              r="14"
              fill="transparent"
            />
            <circle
              cx={condyleSvg.x}
              cy={condyleSvg.y}
              r="8.5"
              fill="rgba(125,211,252,0.16)"
              stroke="var(--stress-tension)"
              strokeWidth="1.75"
            />
            <circle cx={condyleSvg.x} cy={condyleSvg.y} r="2.5" fill="var(--stress-tension)" />
          </g>
        )}

        <g
          role="slider"
          aria-label={term(t.jaw.controls.rotation)}
          aria-valuemin={0}
          aria-valuemax={34}
          aria-valuenow={input.rotationDeg}
          onPointerDown={handleChinPointerDown}
          onPointerMove={handleChinPointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          style={{ cursor: draggingHandle === 'chin' ? 'grabbing' : 'grab', touchAction: 'none' }}
        >
          {/* Invisible 20px touch-friendly hit target */}
          <circle cx={chinHandleSvg.x} cy={chinHandleSvg.y} r="20" fill="transparent" />
          {/* Outer amber halo */}
          <circle
            cx={chinHandleSvg.x}
            cy={chinHandleSvg.y}
            r={draggingHandle === 'chin' ? '12.5' : '10.5'}
            fill="rgba(245,158,11,0.18)"
            stroke="var(--accent-amber-bright)"
            strokeWidth="1.75"
          />
          <circle
            cx={chinHandleSvg.x}
            cy={chinHandleSvg.y}
            r="3.2"
            fill="var(--accent-amber-bright)"
          />
        </g>
      </g>
    </svg>
  );
}
