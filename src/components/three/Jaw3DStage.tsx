import { useEffect, useMemo, useRef, useState, type ReactElement } from 'react';
import { Line } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { Check, Layers } from 'lucide-react';
import * as THREE from 'three';
import { JAW_3D_ASSETS } from '../../anatomy/dental3dManifest';
import { getEminenceYMm } from '../../engine/jawKinematics';
import type { JawInput, JawOutput } from '../../engine/types';
import { useT } from '../../i18n';
import { AnatomicalModel } from './AnatomicalModel';
import {
  Dental3DViewer,
  type CameraPresetId,
  type CameraPresetTarget,
} from './Dental3DViewer';

export interface Jaw3DStageProps {
  input: JawInput;
  output: JawOutput;
  onWebGLError?: () => void;
}

interface JawLayerState {
  maxilla: boolean;
  mandible: boolean;
  disc: boolean;
  path: boolean;
}

/**
 * Calibrated millimeter-to-world conversion derived from inspected GLB bounds:
 * - mandible.glb: maxDim = 112.247 mm -> normalizeSize = 4.041 world units
 * - maxilla_and_palatine.glb: maxDim = 9.593 cm (95.93 mm) -> normalizeSize = 3.453 world units
 */
const MM_TO_WORLD = 0.036;
const MANDIBLE_NORMALIZE_SIZE = 112.247 * MM_TO_WORLD;
const MAXILLA_NORMALIZE_SIZE = 95.93 * MM_TO_WORLD;

/** Rigid alignment correcting CT-scan roll/yaw/pitch of mandible.glb so both condyles share Y/Z */
const MANDIBLE_ALIGN_ROTATION: [number, number, number] = [-0.2, -0.105, 0.085];

/** Offset placing the aligned bilateral condylar midpoint exactly at pivot origin [0, 0, 0] */
const MANDIBLE_PIVOT_OFFSET: [number, number, number] = [
  2.21 * MM_TO_WORLD,
  -40.48 * MM_TO_WORLD,
  35.41 * MM_TO_WORLD,
];

/** Bilateral condylar half-width in world units (~48.37 mm from midline) */
const CONDYLE_HALF_WIDTH = 48.37 * MM_TO_WORLD;

/** Resting bilateral condylar hinge pivot in world coordinates */
const CONDYLE_REST_Y = 0.72;
const CONDYLE_REST_Z = -1.25;

/** Fixed cranium/maxilla world placement aligning upper incisors in natural overjet/overbite */
const MAXILLA_POSITION: [number, number, number] = [0.014, 0.226, 0.379];

/** Local offset of lower incisal tip relative to condylar pivot origin (world units) */
const LOWER_INCISOR_LOCAL: [number, number, number] = [
  (-5.14 + 2.21) * MM_TO_WORLD,
  (-13.41 - 40.48) * MM_TO_WORLD,
  (38.38 + 35.41) * MM_TO_WORLD,
];

/** World position of upper central incisal edge */
const UPPER_INCISOR_WORLD: [number, number, number] = [-0.08, -1.14, 1.46];

const JAW_CAMERA_PRESETS: Partial<Record<CameraPresetId, CameraPresetTarget>> = {
  lateral: { position: [6.5, 0.25, 0.15], target: [0, -0.35, 0.1] },
  frontal: { position: [0, 0.15, 6.7], target: [0, -0.35, 0.1] },
  occlusal: { position: [0, 6.8, 0.45], target: [0, -0.25, 0.1] },
  lingual: { position: [0, 0.35, -6.7], target: [0, -0.3, 0.05] },
  reset: { position: [6.5, 0.25, 0.15], target: [0, -0.35, 0.1] },
};

function getEminenceSlopeDyDt(tMm: number): number {
  if (tMm <= 0 || tMm >= 13) return 0;
  return 7.5 * 0.5 * (Math.PI / 13) * Math.sin((Math.PI * tMm) / 13);
}

function getEminenceTiltDeg(tMm: number): number {
  const clamped = Math.max(0, Math.min(15, tMm));
  return -(Math.atan2(getEminenceSlopeDyDt(clamped), 1) * 180) / Math.PI;
}

function getDiscColor(discState: JawInput['discState'], output: JawOutput): {
  color: string;
  emissive: string;
  emissiveIntensity: number;
} {
  if (discState === 'closed_lock' || output.isLocked) {
    return { color: '#EF4444', emissive: '#991B1B', emissiveIntensity: 0.42 };
  }
  if (discState === 'ddwr' && !output.isDiscRecaptured) {
    return {
      color: '#F59E0B',
      emissive: '#B45309',
      emissiveIntensity: output.isClickZone ? 0.65 : 0.36,
    };
  }
  return { color: '#7DD3FC', emissive: '#0284C7', emissiveIntensity: 0.26 };
}

function buildBiconcaveDiscGeometry(): THREE.BufferGeometry {
  const s = MM_TO_WORLD;
  const shape = new THREE.Shape();
  // Biconcave sagittal profile in (z_anterior, y_superior) around condyle center
  shape.moveTo(5.8 * s, 3.1 * s);
  shape.quadraticCurveTo(3.8 * s, 6.5 * s, 0, 5.6 * s);
  shape.quadraticCurveTo(-4.4 * s, 6.8 * s, -6.2 * s, 4.1 * s);
  shape.quadraticCurveTo(-3.6 * s, 3.9 * s, 0, 4.5 * s);
  shape.quadraticCurveTo(3.6 * s, 3.7 * s, 5.8 * s, 3.1 * s);

  const depth = 0.28;
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSize: 0.014,
    bevelThickness: 0.014,
    bevelSegments: 3,
    curveSegments: 16,
  });
  geo.translate(0, 0, -depth / 2);
  geo.rotateY(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

function buildCondylePathTubeGeometry(sideSign: -1 | 1): THREE.TubeGeometry {
  const x = sideSign * CONDYLE_HALF_WIDTH;
  const pts: THREE.Vector3[] = [];
  for (let t = -1; t <= 15; t += 0.5) {
    const y = CONDYLE_REST_Y - getEminenceYMm(Math.max(0, t)) * MM_TO_WORLD;
    const z = CONDYLE_REST_Z + t * MM_TO_WORLD;
    pts.push(new THREE.Vector3(x, y, z));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  return new THREE.TubeGeometry(curve, 48, 0.015, 10, false);
}

function buildEminenceRoofPoints(sideSign: -1 | 1): [number, number, number][] {
  const x = sideSign * CONDYLE_HALF_WIDTH;
  const clearanceMm = 6.9;
  const pts: [number, number, number][] = [];

  for (let t = -6; t < 0; t += 1) {
    const postDrop = t < -2 ? Math.pow((-2 - t) / 4, 1.4) * 5.2 : 0;
    const yMm = clearanceMm - postDrop;
    pts.push([x, CONDYLE_REST_Y + yMm * MM_TO_WORLD, CONDYLE_REST_Z + t * MM_TO_WORLD]);
  }

  for (let t = 0; t <= 15.5; t += 0.5) {
    const yEm = getEminenceYMm(t);
    const dyDt = getEminenceSlopeDyDt(t);
    const normLen = Math.hypot(dyDt, 1) || 1;
    // Normal pointing superior-anteriorly away from condyle
    const nz = dyDt / normLen;
    const ny = 1 / normLen;
    const yWorld = CONDYLE_REST_Y + (-yEm + ny * clearanceMm) * MM_TO_WORLD;
    const zWorld = CONDYLE_REST_Z + (t + nz * clearanceMm) * MM_TO_WORLD;
    pts.push([x, yWorld, zWorld]);
  }

  return pts;
}

function ClickPulseRing({ visible }: { visible: boolean }) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (!visible || !meshRef.current) return;
    const phase = (clock.getElapsedTime() * 1.6) % 1;
    const scale = 0.9 + phase * 0.95;
    meshRef.current.scale.set(scale, scale, scale);
    const mat = meshRef.current.material;
    if (mat instanceof THREE.MeshBasicMaterial) {
      mat.opacity = (1 - phase) * 0.78;
    }
  });

  if (!visible) return null;

  return (
    <mesh ref={meshRef} position={[0, 5.0 * MM_TO_WORLD, 0]} rotation={[0, Math.PI / 2, 0]}>
      <torusGeometry args={[0.26, 0.014, 12, 32]} />
      <meshBasicMaterial color="#FBBF24" transparent opacity={0.75} depthWrite={false} />
    </mesh>
  );
}

export function Jaw3DStage({
  input,
  output,
  onWebGLError,
}: Jaw3DStageProps): ReactElement {
  const { t, term } = useT();
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>('lateral');
  const [layersOpen, setLayersOpen] = useState(false);
  const [layers, setLayers] = useState<JawLayerState>({
    maxilla: true,
    mandible: true,
    disc: true,
    path: true,
  });

  const popoverRef = useRef<HTMLDivElement>(null);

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

  // Procedural geometries with deterministic disposal on unmount
  const { discGeo, rightPathGeo, leftPathGeo, rightRoofPts, leftRoofPts } = useMemo(() => {
    return {
      discGeo: buildBiconcaveDiscGeometry(),
      rightPathGeo: buildCondylePathTubeGeometry(-1),
      leftPathGeo: buildCondylePathTubeGeometry(1),
      rightRoofPts: buildEminenceRoofPoints(-1),
      leftRoofPts: buildEminenceRoofPoints(1),
    };
  }, []);

  useEffect(() => {
    return () => {
      discGeo.dispose();
      rightPathGeo.dispose();
      leftPathGeo.dispose();
    };
  }, [discGeo, rightPathGeo, leftPathGeo]);

  // Kinematic transforms strictly derived from jawKinematics.ts output
  const condyleWorldY = CONDYLE_REST_Y - output.condylePosMm.y * MM_TO_WORLD;
  const condyleWorldZ = CONDYLE_REST_Z - output.condylePosMm.x * MM_TO_WORLD;
  const openingRad = (output.effectiveRotationDeg * Math.PI) / 180;

  const tTotal = Math.max(0, -output.condylePosMm.x);
  const slopeTiltDeg = getEminenceTiltDeg(tTotal) * 0.65;
  const totalDiscDeg = slopeTiltDeg + output.discAngleDeg;
  const discTiltRad = -(totalDiscDeg * Math.PI) / 180;

  const discStyle = getDiscColor(input.discState, output);

  // Compute live rotated lower incisor world coordinates for 3D opening gap caliper
  const lowerIncisorWorld: [number, number, number] = [
    LOWER_INCISOR_LOCAL[0],
    condyleWorldY +
      LOWER_INCISOR_LOCAL[1] * Math.cos(openingRad) -
      LOWER_INCISOR_LOCAL[2] * Math.sin(openingRad),
    condyleWorldZ +
      LOWER_INCISOR_LOCAL[1] * Math.sin(openingRad) +
      LOWER_INCISOR_LOCAL[2] * Math.cos(openingRad),
  ];

  const toggleLayer = (key: keyof JawLayerState) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const isCustomized =
    !layers.maxilla || !layers.mandible || !layers.disc || !layers.path;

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
          className="absolute right-0 top-full mt-1.5 z-30 w-56 rounded-[var(--radius-md)] border border-[var(--stage-border)] bg-[rgba(17,19,24,0.97)] p-2 shadow-xl backdrop-blur-sm"
        >
          <div className="px-1 pb-1 mb-1 border-b border-[var(--stage-border)] text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--stage-ink-muted)]">
            {t.shell.viewer3d.toolsLabel}
          </div>
          <div className="flex flex-col gap-0.5">
            {(
              [
                ['maxilla', t.jaw.viewer3d.maxillaLayer],
                ['mandible', t.jaw.viewer3d.mandibleLayer],
                ['disc', t.jaw.viewer3d.discLayer],
                ['path', t.jaw.viewer3d.pathLayer],
              ] as const
            ).map(([key, labelTerm]) => {
              const enabled = layers[key];
              return (
                <button
                  key={key}
                  type="button"
                  role="menuitemcheckbox"
                  aria-checked={enabled}
                  onClick={() => toggleLayer(key)}
                  className="flex items-center justify-between gap-2 w-full px-1.5 py-1 rounded-[var(--radius-sm)] text-left text-[11px] text-[var(--stage-ink)] hover:bg-[rgba(245,245,247,0.08)] transition-colors cursor-pointer"
                >
                  <span
                    className={
                      enabled
                        ? 'text-[var(--stage-ink)]'
                        : 'text-[var(--stage-ink-muted)] line-through'
                    }
                  >
                    {term(labelTerm)}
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
        </div>
      )}
    </div>
  );

  return (
    <Dental3DViewer
      defaultPreset="lateral"
      presets={JAW_CAMERA_PRESETS}
      activePreset={cameraPreset}
      onPresetChange={(p) => setCameraPreset(p === 'reset' ? 'lateral' : p)}
      onWebGLError={onWebGLError}
      toolsOverlay={toolsOverlay}
      simulatedNotice={term(t.jaw.viewer3d.simulatedNotice)}
    >
      <group>
        {/* 1. Fixed Upper Cranium / Maxilla */}
        {layers.maxilla && (
          <AnatomicalModel
            url={JAW_3D_ASSETS.maxilla}
            position={MAXILLA_POSITION}
            normalizeSize={MAXILLA_NORMALIZE_SIZE}
            opacity={0.92}
            nonInteractive
          />
        )}

        {/* 2. Articulated Mandible Rigged Around Bilateral Condylar Hinge Pivot */}
        {layers.mandible && (
          <group position={[0, condyleWorldY, condyleWorldZ]} rotation={[openingRad, 0, 0]}>
            <AnatomicalModel
              url={JAW_3D_ASSETS.mandible}
              position={MANDIBLE_PIVOT_OFFSET}
              rotation={MANDIBLE_ALIGN_ROTATION}
              normalizeSize={MANDIBLE_NORMALIZE_SIZE}
              tintColor="#E5DAC6"
              nonInteractive
            />
          </group>
        )}

        {/* 3. Bilateral Procedural Articular Discs */}
        {layers.disc && (
          <group position={[0, condyleWorldY, condyleWorldZ]}>
            {([-1, 1] as const).map((sideSign) => (
              <group
                key={sideSign}
                position={[sideSign * CONDYLE_HALF_WIDTH, 0, 0]}
                rotation={[discTiltRad, 0, 0]}
              >
                <mesh geometry={discGeo} raycast={() => undefined}>
                  <meshStandardMaterial
                    color={discStyle.color}
                    emissive={discStyle.emissive}
                    emissiveIntensity={discStyle.emissiveIntensity}
                    roughness={0.35}
                    metalness={0.08}
                    transparent
                    opacity={0.86}
                  />
                </mesh>
                <ClickPulseRing visible={output.isClickZone} />
              </group>
            ))}
          </group>
        )}

        {/* 4. Bilateral Condylar Trajectory Curve, Eminence Roof & Opening Caliper */}
        {layers.path && (
          <group>
            {/* Condylar glide trajectory tubes */}
            <mesh geometry={rightPathGeo} raycast={() => undefined}>
              <meshStandardMaterial
                color="#F59E0B"
                emissive="#D97706"
                emissiveIntensity={0.45}
                transparent
                opacity={0.78}
              />
            </mesh>
            <mesh geometry={leftPathGeo} raycast={() => undefined}>
              <meshStandardMaterial
                color="#F59E0B"
                emissive="#D97706"
                emissiveIntensity={0.45}
                transparent
                opacity={0.78}
              />
            </mesh>

            {/* Glenoid fossa / articular eminence cortical contour lines */}
            <Line
              points={rightRoofPts}
              color="#CBD5E1"
              lineWidth={1.6}
              transparent
              opacity={0.5}
            />
            <Line
              points={leftRoofPts}
              color="#CBD5E1"
              lineWidth={1.6}
              transparent
              opacity={0.5}
            />

            {/* Rest CR/ICP & Live Condylar Center Markers */}
            {([-1, 1] as const).map((sideSign) => {
              const x = sideSign * CONDYLE_HALF_WIDTH;
              return (
                <group key={sideSign}>
                  <mesh position={[x, CONDYLE_REST_Y, CONDYLE_REST_Z]}>
                    <sphereGeometry args={[0.042, 14, 14]} />
                    <meshBasicMaterial color="#94A3B8" transparent opacity={0.65} />
                  </mesh>
                  <mesh position={[x, condyleWorldY, condyleWorldZ]}>
                    <sphereGeometry args={[0.062, 16, 16]} />
                    <meshStandardMaterial
                      color="#FBBF24"
                      emissive="#F59E0B"
                      emissiveIntensity={0.7}
                    />
                  </mesh>
                </group>
              );
            })}

            {/* 3D Interincisal Opening Gap Caliper */}
            {output.interincisalOpeningMm > 1.5 && (
              <group>
                <Line
                  points={[UPPER_INCISOR_WORLD, lowerIncisorWorld]}
                  color="#FBBF24"
                  lineWidth={1.8}
                  dashed
                  dashSize={0.07}
                  gapSize={0.04}
                />
                <mesh position={UPPER_INCISOR_WORLD}>
                  <sphereGeometry args={[0.036, 12, 12]} />
                  <meshBasicMaterial color="#FBBF24" />
                </mesh>
                <mesh position={lowerIncisorWorld}>
                  <sphereGeometry args={[0.036, 12, 12]} />
                  <meshBasicMaterial color="#FBBF24" />
                </mesh>
              </group>
            )}
          </group>
        )}
      </group>
    </Dental3DViewer>
  );
}
