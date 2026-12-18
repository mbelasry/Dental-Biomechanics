import { useEffect, useMemo, useRef, useState, type ReactElement } from 'react';
import { useFrame } from '@react-three/fiber';
import { Check, Layers } from 'lucide-react';
import * as THREE from 'three';
import {
  INVERTED_MAXILLARY_VARIANT_PATHS,
  JAW_3D_ASSETS,
  getArch3DEntries,
  type Dental3DToothEntry,
} from '../../anatomy/dental3dManifest';
import type {
  OcclusionInput,
  OcclusionLateralInput,
  OcclusionLateralOutput,
  OcclusionOutput,
  OcclusionPlaneView,
} from '../../engine/types';
import { useT } from '../../i18n';
import { useSimStore } from '../../store/useSimStore';
import { AnatomicalModel } from './AnatomicalModel';
import {
  Dental3DViewer,
  type CameraPresetId,
  type CameraPresetTarget,
} from './Dental3DViewer';

export interface Occlusion3DStageProps {
  plane: OcclusionPlaneView;
  input: OcclusionInput;
  output: OcclusionOutput;
  lateralInput: OcclusionLateralInput;
  lateralOutput: OcclusionLateralOutput;
  onWebGLError?: () => void;
}

interface OcclusionLayerState {
  maxilla: boolean;
  mandible: boolean;
  guides: boolean;
}

const MM_TO_WORLD = 0.095;
const MANDIBLE_REST_OFFSET_Y = 0.16;
const DEG_TO_RAD = Math.PI / 180;

const OCCLUSION_CAMERA_PRESETS: Partial<Record<CameraPresetId, CameraPresetTarget>> = {
  frontal: { position: [0, 0.28, 6.2], target: [0, 0.04, 0.08] },
  lateral: { position: [6.4, 0.34, -0.15], target: [0, 0.04, -0.15] },
  occlusal: { position: [0, 6.3, 0.35], target: [0, 0.04, 0.08] },
  lingual: { position: [0, 0.28, -6.2], target: [0, 0.04, 0.08] },
};

interface ToothHighlightSpec {
  emissiveColor: string;
  emissiveIntensity: number;
}

interface ContactBeadSpec {
  id: string;
  position: [number, number, number];
  color: string;
  radius?: number;
}

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

function PulsingInterferenceBeacon({
  position,
  radius = 0.13,
}: {
  position: [number, number, number];
  radius?: number;
}) {
  const ringRef = useRef<THREE.Mesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const pulse = 1 + 0.22 * Math.sin(t * 5.2);
    if (ringRef.current) {
      ringRef.current.scale.setScalar(pulse);
    }
    if (coreRef.current) {
      coreRef.current.scale.setScalar(0.95 + 0.1 * Math.sin(t * 5.2));
    }
  });

  return (
    <group position={position}>
      <mesh ref={coreRef} raycast={() => undefined}>
        <sphereGeometry args={[radius * 0.48, 18, 14]} />
        <meshStandardMaterial
          color="#EF4444"
          emissive="#EF4444"
          emissiveIntensity={1.1}
          roughness={0.3}
        />
      </mesh>
      <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]} raycast={() => undefined}>
        <torusGeometry args={[radius, radius * 0.16, 12, 28]} />
        <meshStandardMaterial
          color="#FCA5A5"
          emissive="#EF4444"
          emissiveIntensity={0.85}
          transparent
          opacity={0.78}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

function ChristensenWedgeMesh({
  clearanceMm,
  protrusionWorldZ,
}: {
  clearanceMm: number;
  protrusionWorldZ: number;
}) {
  const geometry = useMemo(() => {
    const zFront = 0.22;
    const zBack = -1.04;
    const hFront = 0.04;
    const hBack = clamp(0.08 + clearanceMm * 0.095, 0.08, 0.42);

    const shape = new THREE.Shape();
    shape.moveTo(zBack, -hBack * 0.55);
    shape.lineTo(zFront, -hFront * 0.5);
    shape.lineTo(zFront, hFront * 0.5);
    shape.lineTo(zBack, hBack * 0.45);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.26,
      bevelEnabled: false,
      steps: 1,
    });
    // Center extrusion along Z_local, then rotate -90° around Y so shape X maps to world +Z
    geo.translate(0, 0, -0.13);
    geo.rotateY(-Math.PI / 2);
    return geo;
  }, [clearanceMm]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  const yPos = 0.08 - clamp(clearanceMm * MM_TO_WORLD * 0.35, 0, 0.14);
  const zOffset = protrusionWorldZ * 0.35;

  return (
    <group position={[0, yPos, zOffset]}>
      <mesh geometry={geometry} position={[-1.68, 0, 0]} raycast={() => undefined}>
        <meshStandardMaterial
          color="#38BDF8"
          emissive="#0284C7"
          emissiveIntensity={0.45}
          transparent
          opacity={0.42}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh geometry={geometry} position={[1.68, 0, 0]} raycast={() => undefined}>
        <meshStandardMaterial
          color="#38BDF8"
          emissive="#0284C7"
          emissiveIntensity={0.45}
          transparent
          opacity={0.42}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

function DisclusionGapMarker({
  position,
  clearanceMm,
}: {
  position: [number, number, number];
  clearanceMm: number;
}) {
  const height = clamp(0.06 + clearanceMm * 0.085, 0.06, 0.36);
  return (
    <group position={position}>
      <mesh raycast={() => undefined}>
        <cylinderGeometry args={[0.13, 0.13, height, 18]} />
        <meshStandardMaterial
          color="#38BDF8"
          emissive="#0284C7"
          emissiveIntensity={0.42}
          transparent
          opacity={0.38}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

function OcclusionToothMesh({
  entry,
  highlight,
  yOffset = 0,
}: {
  entry: Dental3DToothEntry;
  highlight?: ToothHighlightSpec;
  yOffset?: number;
}) {
  const rotZ =
    entry.archPose.rotZ +
    (INVERTED_MAXILLARY_VARIANT_PATHS.has(entry.glbPath) ? Math.PI : 0);

  return (
    <AnatomicalModel
      url={entry.glbPath}
      position={[entry.archPose.x, entry.archPose.y + yOffset, entry.archPose.z]}
      rotation={[entry.archPose.rotX, entry.archPose.rotY, rotZ]}
      scale={entry.archPose.scale}
      mirrorX={entry.mirrorX}
      normalizeSize={0.82}
      emissiveColor={highlight?.emissiveColor}
      emissiveIntensity={highlight?.emissiveIntensity}
      nonInteractive
    />
  );
}

function SagittalGuidanceGuides({
  input,
  output,
}: {
  input: OcclusionInput;
  output: OcclusionOutput;
}) {
  const cgRad = input.condylarGuidanceDeg * DEG_TO_RAD;
  const igRad = input.incisalGuidanceDeg * DEG_TO_RAD;
  const opRad = input.occlusalPlaneDeg * DEG_TO_RAD;

  const speeTubeGeo = useMemo(() => {
    const sagDrop = input.curveOfSpeeMm * 0.045;
    const pts = [
      new THREE.Vector3(1.56, 0.08, 0.95),
      new THREE.Vector3(1.66, 0.08 - sagDrop * 0.75, 0.35),
      new THREE.Vector3(1.74, 0.08 - sagDrop, -0.25),
      new THREE.Vector3(1.84, 0.08 - sagDrop * 0.3, -0.95),
    ];
    const curve = new THREE.CatmullRomCurve3(pts);
    return new THREE.TubeGeometry(curve, 24, 0.014, 8, false);
  }, [input.curveOfSpeeMm]);

  useEffect(() => {
    return () => {
      speeTubeGeo.dispose();
    };
  }, [speeTubeGeo]);

  // Condylar guidance slope rod positioned near left & right TMJ condyle poles
  // Anterior is +Z, inferior is -Y -> pitching by +cgRad tilts +Z end downward (-Y)
  const condyleTrackLength = 0.72;
  const incisalTrackLength = 0.58;
  const occlusalPlaneLen = 3.2;

  return (
    <group>
      {/* Occlusal plane reference axis */}
      <mesh
        position={[1.76, 0.08, 0.05]}
        rotation={[Math.PI / 2 - opRad, 0, 0]}
        raycast={() => undefined}
      >
        <cylinderGeometry args={[0.008, 0.008, occlusalPlaneLen, 8]} />
        <meshStandardMaterial
          color="#94A3B8"
          transparent
          opacity={0.48}
          depthWrite={false}
        />
      </mesh>

      {/* Curve of Spee reference curve (bilateral) */}
      <mesh geometry={speeTubeGeo} raycast={() => undefined}>
        <meshStandardMaterial
          color="#F59E0B"
          emissive="#D97706"
          emissiveIntensity={0.35}
          transparent
          opacity={0.75}
        />
      </mesh>
      <mesh geometry={speeTubeGeo} scale={[-1, 1, 1]} raycast={() => undefined}>
        <meshStandardMaterial
          color="#F59E0B"
          emissive="#D97706"
          emissiveIntensity={0.35}
          transparent
          opacity={0.75}
        />
      </mesh>

      {/* Bilateral Condylar Guidance Slope Rods */}
      {([-1.85, 1.85] as const).map((cx) => (
        <group key={`cg-rod-${cx}`} position={[cx, 0.76, -1.62]}>
          <mesh rotation={[Math.PI / 2 + cgRad, 0, 0]} raycast={() => undefined}>
            <cylinderGeometry args={[0.014, 0.014, condyleTrackLength, 10]} />
            <meshStandardMaterial
              color="#F59E0B"
              emissive="#F59E0B"
              emissiveIntensity={0.45}
            />
          </mesh>
          <mesh
            position={[
              0,
              -output.condyleOffsetMm.y * MM_TO_WORLD * 0.85,
              output.protrusionMm * MM_TO_WORLD,
            ]}
            raycast={() => undefined}
          >
            <sphereGeometry args={[0.052, 14, 12]} />
            <meshStandardMaterial
              color="#FBBF24"
              emissive="#F59E0B"
              emissiveIntensity={0.65}
            />
          </mesh>
        </group>
      ))}

      {/* Anterior Incisal Guidance Ramp */}
      <group position={[0, 0.07, 1.62]}>
        <mesh rotation={[Math.PI / 2 + igRad, 0, 0]} raycast={() => undefined}>
          <cylinderGeometry args={[0.014, 0.014, incisalTrackLength, 10]} />
          <meshStandardMaterial
            color="#F59E0B"
            emissive="#F59E0B"
            emissiveIntensity={0.45}
          />
        </mesh>
      </group>
    </group>
  );
}

export function Occlusion3DStage({
  plane,
  input,
  output,
  lateralOutput,
  onWebGLError,
}: Occlusion3DStageProps): ReactElement {
  const { t, term } = useT();
  const storeLayers = useSimStore((s) => s.layers);

  const defaultForPlane: CameraPresetId = plane === 'sagittal' ? 'lateral' : 'frontal';
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>(defaultForPlane);
  const [layersOpen, setLayersOpen] = useState(false);
  const [layers, setLayers] = useState<OcclusionLayerState>({
    maxilla: true,
    mandible: true,
    guides: true,
  });

  const popoverRef = useRef<HTMLDivElement>(null);

  // Smoothly adapt camera preset when user switches between Sagittal and Frontal planes
  useEffect(() => {
    setCameraPreset(plane === 'sagittal' ? 'lateral' : 'frontal');
  }, [plane]);

  useEffect(() => {
    if (!layersOpen) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setLayersOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLayersOpen(false);
    };
    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [layersOpen]);

  const { maxillaryTeeth, mandibularTeeth } = useMemo(() => {
    const all = getArch3DEntries('permanent');
    return {
      maxillaryTeeth: all.filter((e) => e.arch === 'maxillary'),
      mandibularTeeth: all.filter((e) => e.arch === 'mandibular'),
    };
  }, []);

  // Compute mandibular assembly transform strictly from solver outputs
  const mandibularTransform = useMemo(() => {
    if (plane === 'sagittal') {
      const dz = output.protrusionMm * MM_TO_WORLD;
      const effectiveLiftMm =
        output.anteriorLiftFulcrumMm > 0
          ? output.anteriorLiftFulcrumMm
          : Math.max(0, -output.posteriorClearanceMm);
      const dyCondyle = -output.condyleOffsetMm.y * MM_TO_WORLD * 0.85;
      const dyIncisor = -(output.incisalOffsetMm.y + effectiveLiftMm) * MM_TO_WORLD * 0.85;
      const christensenDrop = Math.max(0, output.posteriorClearanceMm) * MM_TO_WORLD * 0.42;
      const dyMid = 0.5 * (dyCondyle + dyIncisor) - christensenDrop;
      // Condyle z ≈ -1.65, Incisor z ≈ +1.60 -> span 3.25
      const pitchX = clamp(-Math.atan2(dyIncisor - dyCondyle, 3.25), -0.18, 0.18);

      return {
        position: [0, dyMid, dz] as [number, number, number],
        rotation: [pitchX, 0, 0] as [number, number, number],
      };
    }

    const dx = lateralOutput.mandibleShiftMm * MM_TO_WORLD;
    const dy = -lateralOutput.mandibleDropMm * MM_TO_WORLD * 0.85;
    const dz = lateralOutput.mediotrusiveCondyleOffsetMm.zAnterior * MM_TO_WORLD * 0.22;
    const rotY = clamp(
      -Math.atan2(lateralOutput.mediotrusiveCondyleOffsetMm.zAnterior * MM_TO_WORLD * 0.28, 3.3),
      -0.12,
      0.12,
    );
    const rotZ = clamp(
      -Math.atan2(lateralOutput.mediotrusiveCondyleOffsetMm.y * MM_TO_WORLD * 0.22, 3.3),
      -0.1,
      0.1,
    );

    return {
      position: [dx, dy, dz] as [number, number, number],
      rotation: [0, rotY, rotZ] as [number, number, number],
    };
  }, [plane, output, lateralOutput]);

  // Compute simulated tooth highlights & occlusal contact / interference markers
  const { toothHighlights, contactBeads } = useMemo(() => {
    const highlights = new Map<string, ToothHighlightSpec>();
    const beads: ContactBeadSpec[] = [];

    const setHighlight = (fdis: readonly string[], spec: ToothHighlightSpec) => {
      for (const fdi of fdis) {
        highlights.set(fdi, spec);
      }
    };

    if (plane === 'sagittal') {
      const dz = output.protrusionMm * MM_TO_WORLD;
      const dyMid = mandibularTransform.position[1];

      if (output.hasInterference || output.posteriorClearanceMm < -0.1) {
        setHighlight(['17', '18', '27', '28', '37', '38', '47', '48'], {
          emissiveColor: '#EF4444',
          emissiveIntensity: 0.56,
        });
      } else if (input.protrusionPct <= 1) {
        // Centric ICP rest stops
        setHighlight(['16', '26', '36', '46'], {
          emissiveColor: '#10B981',
          emissiveIntensity: 0.22,
        });
        beads.push(
          { id: 'icp-r', position: [-1.66, 0.08, -0.14], color: '#10B981', radius: 0.055 },
          { id: 'icp-l', position: [1.66, 0.08, -0.14], color: '#10B981', radius: 0.055 },
        );
      } else {
        // Active anterior incisal guidance
        setHighlight(['11', '21', '31', '41'], {
          emissiveColor: '#F59E0B',
          emissiveIntensity: 0.42,
        });
        beads.push(
          {
            id: 'inc-r',
            position: [-0.24, 0.08 + dyMid * 0.45, 1.56 + dz * 0.45],
            color: '#F59E0B',
            radius: 0.065,
          },
          {
            id: 'inc-l',
            position: [0.24, 0.08 + dyMid * 0.45, 1.56 + dz * 0.45],
            color: '#F59E0B',
            radius: 0.065,
          },
        );
      }
    } else {
      // Frontal / Lateral Excursion
      const dx = mandibularTransform.position[0];
      const dy = mandibularTransform.position[1];
      const pattern = lateralOutput.workingContactPattern;

      if (pattern === 'rest') {
        setHighlight(['13', '23', '16', '26', '33', '43', '36', '46'], {
          emissiveColor: '#10B981',
          emissiveIntensity: 0.2,
        });
        beads.push(
          { id: 'lat-rest-13', position: [-1.0, 0.08, 1.18], color: '#10B981', radius: 0.05 },
          { id: 'lat-rest-23', position: [1.0, 0.08, 1.18], color: '#10B981', radius: 0.05 },
          { id: 'lat-rest-16', position: [-1.66, 0.08, -0.14], color: '#10B981', radius: 0.055 },
          { id: 'lat-rest-26', position: [1.66, 0.08, -0.14], color: '#10B981', radius: 0.055 },
        );
      } else if (lateralOutput.hasBalancingInterference) {
        // Non-working (patient left = +X) molar collision lifts working canine
        setHighlight(['26', '27', '36', '37'], {
          emissiveColor: '#EF4444',
          emissiveIntensity: 0.62,
        });
      } else if (pattern === 'canine_guidance') {
        // Working-side canine guidance (13 / 43 at -X)
        setHighlight(['13', '43'], {
          emissiveColor: '#F59E0B',
          emissiveIntensity: 0.5,
        });
        beads.push({
          id: 'lat-canine-13',
          position: [-1.0 + dx * 0.5, 0.08 + dy * 0.5, 1.18],
          color: '#F59E0B',
          radius: 0.075,
        });
      } else {
        // Group Function (or Bilateral Balanced shared lateral contact)
        setHighlight(['13', '14', '15', '16', '43', '44', '45', '46'], {
          emissiveColor: '#F59E0B',
          emissiveIntensity: 0.38,
        });
        beads.push(
          {
            id: 'lat-gf-13',
            position: [-1.0 + dx * 0.5, 0.08 + dy * 0.5, 1.18],
            color: '#F59E0B',
            radius: 0.06,
          },
          {
            id: 'lat-gf-14',
            position: [-1.28 + dx * 0.5, 0.08 + dy * 0.5, 0.79],
            color: '#F59E0B',
            radius: 0.055,
          },
          {
            id: 'lat-gf-15',
            position: [-1.48 + dx * 0.5, 0.08 + dy * 0.5, 0.36],
            color: '#F59E0B',
            radius: 0.055,
          },
          {
            id: 'lat-gf-16',
            position: [-1.66 + dx * 0.5, 0.08 + dy * 0.5, -0.14],
            color: '#F59E0B',
            radius: 0.06,
          },
        );
        if (lateralOutput.hasWorkingInterference) {
          setHighlight(['16', '17', '46', '47'], {
            emissiveColor: '#EF4444',
            emissiveIntensity: 0.56,
          });
        }
      }
    }

    return { toothHighlights: highlights, contactBeads: beads };
  }, [plane, input.protrusionPct, output, lateralOutput, mandibularTransform]);

  const showMaxillaBone = layers.maxilla && storeLayers.bone;
  const showMandibleBone = layers.mandible && storeLayers.bone;
  const showGuides = layers.guides && storeLayers.vectors;

  const isCustomized = !layers.maxilla || !layers.mandible || !layers.guides;

  const toolsOverlay = (
    <div ref={popoverRef} className="relative flex items-center gap-1">
      <button
        type="button"
        aria-expanded={layersOpen}
        aria-haspopup="menu"
        onClick={() => setLayersOpen((v) => !v)}
        className={`relative inline-flex items-center gap-1 h-7 px-2 rounded-[var(--radius-pill)] border text-[10.5px] font-medium transition-colors cursor-pointer whitespace-nowrap backdrop-blur-[2px] ${
          layersOpen || isCustomized
            ? 'border-[var(--accent-amber-bright)] bg-[rgba(245,158,11,0.16)] text-[var(--stage-ink)]'
            : 'border-[var(--stage-border)] bg-[rgba(17,19,24,0.88)] text-[var(--stage-ink-muted)] hover:text-[var(--stage-ink)]'
        }`}
      >
        <Layers size={11} strokeWidth={1.5} />
        <span>{t.shell.viewer3d.toolsLabel}</span>
        {isCustomized && (
          <span
            aria-hidden="true"
            className="w-1.5 h-1.5 rounded-full bg-[var(--accent-amber-bright)]"
          />
        )}
      </button>

      {layersOpen && (
        <div
          role="menu"
          data-stage-popover="true"
          className="absolute right-0 top-full mt-1.5 z-30 w-64 rounded-[var(--radius-md)] border border-[var(--stage-border)] bg-[rgba(17,19,24,0.97)] p-2.5 shadow-xl backdrop-blur-sm"
        >
          <div className="px-1 pb-1 mb-1 border-b border-[var(--stage-border)] text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--stage-ink-muted)]">
            {t.shell.viewer3d.toolsLabel}
          </div>

          <div className="flex flex-col gap-0.5 mb-2">
            {(
              [
                { key: 'maxilla' as const, label: term(t.atlas.viewer3d.layers.maxilla) },
                { key: 'mandible' as const, label: term(t.atlas.viewer3d.layers.mandible) },
                { key: 'guides' as const, label: t.shell.viewport.layers.vectors },
              ]
            ).map((item) => {
              const enabled = layers[item.key];
              return (
                <button
                  key={item.key}
                  type="button"
                  role="menuitemcheckbox"
                  aria-checked={enabled}
                  onClick={() =>
                    setLayers((prev) => ({ ...prev, [item.key]: !prev[item.key] }))
                  }
                  className="flex items-center justify-between gap-2 w-full px-1.5 py-1 rounded-[var(--radius-sm)] text-left text-[11px] text-[var(--stage-ink)] hover:bg-[rgba(245,245,247,0.08)] transition-colors cursor-pointer"
                >
                  <span
                    className={
                      enabled
                        ? 'text-[var(--stage-ink)]'
                        : 'text-[var(--stage-ink-muted)] line-through'
                    }
                  >
                    {item.label}
                  </span>
                  <span
                    className={`inline-flex items-center justify-center w-4 h-4 rounded-[3px] border ${
                      enabled
                        ? 'border-[var(--accent-amber-bright)] bg-[rgba(245,158,11,0.2)] text-[var(--accent-amber-bright)]'
                        : 'border-[var(--stage-border)] text-transparent'
                    }`}
                  >
                    <Check size={10} strokeWidth={2.2} />
                  </span>
                </button>
              );
            })}
          </div>

          {/* Simulated Contact & Clearance Legend */}
          <div className="px-1 pt-1.5 pb-1 border-t border-[var(--stage-border)] text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--stage-ink-muted)]">
            {plane === 'sagittal'
              ? term(t.occlusion.planeSwitch.sagittal)
              : term(t.occlusion.planeSwitch.frontal)}
          </div>
          <div className="flex flex-col gap-1.5 px-1 pt-0.5 text-[11px] text-[var(--stage-ink-muted)]">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#F59E0B] shrink-0" />
              <span className="leading-tight">
                {term(t.occlusion.viewer3d.simulatedContactLegend)}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#38BDF8] shrink-0" />
              <span className="leading-tight">
                {term(t.occlusion.viewer3d.christensenGapLegend)}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#EF4444] shrink-0" />
              <span className="leading-tight">
                {term(t.occlusion.viewer3d.interferenceLegend)}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const showSagittalChristensen =
    showGuides &&
    plane === 'sagittal' &&
    output.posteriorClearanceMm > 0.05 &&
    input.protrusionPct > 1 &&
    !output.hasInterference;

  const showSagittalInterference =
    showGuides &&
    plane === 'sagittal' &&
    (output.hasInterference || output.posteriorClearanceMm < -0.1);

  const showWorkingClearance =
    showGuides &&
    plane === 'frontal' &&
    lateralOutput.lateralExcursionMm > 0.1 &&
    lateralOutput.workingMolarClearanceMm > 0.05 &&
    !lateralOutput.hasWorkingInterference;

  const showBalancingClearance =
    showGuides &&
    plane === 'frontal' &&
    lateralOutput.lateralExcursionMm > 0.1 &&
    lateralOutput.nonWorkingClearanceMm > 0.05 &&
    !lateralOutput.hasBalancingInterference;

  return (
    <Dental3DViewer
      defaultPreset={defaultForPlane}
      presets={OCCLUSION_CAMERA_PRESETS}
      activePreset={cameraPreset}
      onPresetChange={(p) => setCameraPreset(p === 'reset' ? defaultForPlane : p)}
      onWebGLError={onWebGLError}
      toolsOverlay={toolsOverlay}
      simulatedNotice={term(t.occlusion.viewer3d.simulatedContactsNotice)}
    >
      <group>
        {/* Fixed Maxillary Skeletal Context & Upper Permanent Arch */}
        {showMaxillaBone && (
          <AnatomicalModel
            url={JAW_3D_ASSETS.maxilla}
            position={[0, 1.56, -0.04]}
            normalizeSize={5.3}
            opacity={0.44}
            nonInteractive
          />
        )}

        {maxillaryTeeth.map((entry) => (
          <OcclusionToothMesh
            key={entry.fdi}
            entry={entry}
            highlight={toothHighlights.get(entry.fdi)}
          />
        ))}

        {/* Moving Mandibular Assembly (Bone + Lower Permanent Arch) */}
        <group
          position={mandibularTransform.position}
          rotation={mandibularTransform.rotation}
        >
          {showMandibleBone && (
            <AnatomicalModel
              url={JAW_3D_ASSETS.mandible}
              position={[0, -0.46 + MANDIBLE_REST_OFFSET_Y, -0.58]}
              normalizeSize={5.7}
              tintColor="#E5DAC6"
              opacity={0.46}
              nonInteractive
            />
          )}

          {mandibularTeeth.map((entry) => (
            <OcclusionToothMesh
              key={entry.fdi}
              entry={entry}
              yOffset={MANDIBLE_REST_OFFSET_Y}
              highlight={toothHighlights.get(entry.fdi)}
            />
          ))}
        </group>

        {/* Sagittal Guidance Slopes & Christensen's Phenomenon Wedge */}
        {showGuides && plane === 'sagittal' && (
          <SagittalGuidanceGuides input={input} output={output} />
        )}

        {showSagittalChristensen && (
          <ChristensenWedgeMesh
            clearanceMm={output.posteriorClearanceMm}
            protrusionWorldZ={output.protrusionMm * MM_TO_WORLD}
          />
        )}

        {showSagittalInterference && (
          <>
            <PulsingInterferenceBeacon
              position={[
                -1.76,
                0.08 + mandibularTransform.position[1] * 0.45,
                -0.68 + mandibularTransform.position[2] * 0.45,
              ]}
            />
            <PulsingInterferenceBeacon
              position={[
                1.76,
                0.08 + mandibularTransform.position[1] * 0.45,
                -0.68 + mandibularTransform.position[2] * 0.45,
              ]}
            />
          </>
        )}

        {/* Frontal Disclusion Gaps & Balancing/Working Interference Beacons */}
        {showWorkingClearance && (
          <DisclusionGapMarker
            position={[
              -1.66 + mandibularTransform.position[0] * 0.5,
              0.08 + mandibularTransform.position[1] * 0.5,
              -0.14,
            ]}
            clearanceMm={lateralOutput.workingMolarClearanceMm}
          />
        )}

        {showBalancingClearance && (
          <DisclusionGapMarker
            position={[
              1.72 + mandibularTransform.position[0] * 0.5,
              0.08 + mandibularTransform.position[1] * 0.5,
              -0.35,
            ]}
            clearanceMm={lateralOutput.nonWorkingClearanceMm}
          />
        )}

        {showGuides && plane === 'frontal' && lateralOutput.hasBalancingInterference && (
          <>
            <PulsingInterferenceBeacon
              position={[
                1.72 + mandibularTransform.position[0] * 0.5,
                0.08 + mandibularTransform.position[1] * 0.5,
                -0.35,
              ]}
              radius={0.14}
            />
            {lateralOutput.workingCanineGapMm > 0.05 && (
              <DisclusionGapMarker
                position={[
                  -1.0 + mandibularTransform.position[0] * 0.5,
                  0.08 + mandibularTransform.position[1] * 0.5,
                  1.18,
                ]}
                clearanceMm={lateralOutput.workingCanineGapMm}
              />
            )}
          </>
        )}

        {showGuides &&
          plane === 'frontal' &&
          lateralOutput.hasWorkingInterference &&
          !lateralOutput.hasBalancingInterference && (
            <PulsingInterferenceBeacon
              position={[
                -1.68 + mandibularTransform.position[0] * 0.5,
                0.08 + mandibularTransform.position[1] * 0.5,
                -0.2,
              ]}
              radius={0.13}
            />
          )}

        {/* Simulated Occlusal Contact Highlight Beads */}
        {showGuides &&
          contactBeads.map((bead) => (
            <mesh key={bead.id} position={bead.position} raycast={() => undefined}>
              <sphereGeometry args={[bead.radius ?? 0.06, 16, 12]} />
              <meshStandardMaterial
                color={bead.color}
                emissive={bead.color}
                emissiveIntensity={0.85}
                roughness={0.28}
              />
            </mesh>
          ))}
      </group>
    </Dental3DViewer>
  );
}
