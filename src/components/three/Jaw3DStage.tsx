import { useEffect, useMemo, useRef, useState, type ReactElement } from 'react';
import { Line, useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { Check, Layers } from 'lucide-react';
import * as THREE from 'three';
import {
  BODYPARTS3D_GLB_PATH,
  BODYPARTS3D_METRICS,
  classifyBodyParts3DMeshName,
} from '../../anatomy/bodyParts3dManifest';
import { getEminenceYMm } from '../../engine/jawKinematics';
import type { JawInput, JawOutput } from '../../engine/types';
import { useT } from '../../i18n';
import { useSimStore } from '../../store/useSimStore';
import { configureDentalGltfLoader } from './AnatomicalModel';
import {
  createDentalMaterial,
  disposeMaterials,
  updateDentalMaterial,
  type DentalTissueType,
} from './dentalMaterials';
import {
  Dental3DViewer,
  type CameraPresetId,
  type CameraPresetTarget,
} from './Dental3DViewer';
import { SpriteLabel3D } from './SpriteLabel3D';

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

interface ClonedMeshMaterialEntry {
  mat: THREE.MeshPhysicalMaterial;
  tissue: DentalTissueType;
}

const NOOP_RAYCAST = () => undefined;

const CONDYLE_PIVOT = BODYPARTS3D_METRICS.condylePivot;
const CONDYLE_HALF_WIDTH = BODYPARTS3D_METRICS.condyleHalfWidth;
const MM_TO_WORLD = BODYPARTS3D_METRICS.mmToWorld;
const UPPER_INCISOR_WORLD = BODYPARTS3D_METRICS.upperIncisorWorld;
const LOWER_INCISOR_LOCAL: [number, number, number] = [
  BODYPARTS3D_METRICS.lowerIncisorWorld[0] - CONDYLE_PIVOT[0],
  BODYPARTS3D_METRICS.lowerIncisorWorld[1] - CONDYLE_PIVOT[1],
  BODYPARTS3D_METRICS.lowerIncisorWorld[2] - CONDYLE_PIVOT[2],
];

const JAW_CAMERA_PRESETS: Partial<Record<CameraPresetId, CameraPresetTarget>> = {
  lateral: { position: [13.0, 1.25, -0.95], target: [0, 0.75, -0.95] },
  frontal: { position: [0, 1.1, 11.8], target: [0, 0.85, -0.95] },
  occlusal: { position: [0, 13.2, -0.4], target: [0, 0.6, -0.95] },
  lingual: { position: [0, 1.1, -13.6], target: [0, 0.85, -0.95] },
  reset: { position: [13.0, 1.25, -0.95], target: [0, 0.75, -0.95] },
};

function getEminenceSlopeDyDt(tMm: number): number {
  if (tMm <= 0 || tMm >= 13) return 0;
  return 7.5 * 0.5 * (Math.PI / 13) * Math.sin((Math.PI * tMm) / 13);
}

function getEminenceTiltDeg(tMm: number): number {
  const clamped = Math.max(0, Math.min(15, tMm));
  return -(Math.atan2(getEminenceSlopeDyDt(clamped), 1) * 180) / Math.PI;
}

function buildAssemblyFromScene(
  sourceScene: THREE.Object3D,
  assembly: 'upper' | 'lower',
): {
  root: THREE.Object3D;
  materials: ClonedMeshMaterialEntry[];
} {
  const root = sourceScene.clone(true);
  root.updateMatrixWorld(true);
  const materials: ClonedMeshMaterialEntry[] = [];

  root.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    obj.raycast = NOOP_RAYCAST;

    const entry = classifyBodyParts3DMeshName(obj.name);
    if (!entry) {
      obj.visible = false;
      return;
    }

    let tissue: DentalTissueType | null = null;
    if (assembly === 'upper') {
      if (entry.role === 'right_maxilla' || entry.role === 'left_maxilla') {
        tissue = 'corticalBone';
      } else if (entry.role === 'upper_gum') {
        tissue = 'gingiva';
      } else if (entry.role === 'tooth' && entry.arch === 'maxillary') {
        tissue = 'enamel';
      }
    } else {
      if (entry.role === 'mandible') {
        tissue = 'corticalBone';
      } else if (entry.role === 'lower_gum') {
        tissue = 'gingiva';
      } else if (entry.role === 'tooth' && entry.arch === 'mandibular') {
        tissue = 'enamel';
      }
    }

    if (!tissue) {
      obj.visible = false;
      return;
    }

    obj.visible = true;
    if (Array.isArray(obj.material)) {
      obj.material = obj.material.map(() => {
        const subMat = createDentalMaterial(tissue);
        materials.push({ mat: subMat, tissue });
        return subMat;
      });
    } else {
      const mat = createDentalMaterial(tissue);
      materials.push({ mat, tissue });
      obj.material = mat;
    }
  });

  return { root, materials };
}

function buildBiconcaveDiscGeometry(): THREE.BufferGeometry {
  const s = MM_TO_WORLD;
  const shape = new THREE.Shape();
  // Biconcave sagittal profile in (z_anterior, y_superior) around condyle center
  shape.moveTo(5.8 * s, 2.9 * s);
  shape.quadraticCurveTo(3.8 * s, 6.2 * s, 0, 5.3 * s);
  shape.quadraticCurveTo(-4.4 * s, 6.5 * s, -6.2 * s, 3.8 * s);
  shape.quadraticCurveTo(-3.6 * s, 3.6 * s, 0, 4.2 * s);
  shape.quadraticCurveTo(3.6 * s, 3.4 * s, 5.8 * s, 2.9 * s);

  const depth = 7.4 * s;
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSize: 0.35 * s,
    bevelThickness: 0.35 * s,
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
    const y = CONDYLE_PIVOT[1] - getEminenceYMm(Math.max(0, t)) * MM_TO_WORLD;
    const z = CONDYLE_PIVOT[2] + t * MM_TO_WORLD;
    pts.push(new THREE.Vector3(x, y, z));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  return new THREE.TubeGeometry(curve, 48, 0.35 * MM_TO_WORLD, 10, false);
}

function buildEminenceRoofPoints(sideSign: -1 | 1): [number, number, number][] {
  const x = sideSign * CONDYLE_HALF_WIDTH;
  const clearanceMm = 6.6;
  const pts: [number, number, number][] = [];

  for (let t = -6; t < 0; t += 1) {
    const postDrop = t < -2 ? Math.pow((-2 - t) / 4, 1.4) * 5.0 : 0;
    const yMm = clearanceMm - postDrop;
    pts.push([x, CONDYLE_PIVOT[1] + yMm * MM_TO_WORLD, CONDYLE_PIVOT[2] + t * MM_TO_WORLD]);
  }

  for (let t = 0; t <= 15.5; t += 0.5) {
    const yEm = getEminenceYMm(t);
    const dyDt = getEminenceSlopeDyDt(t);
    const normLen = Math.hypot(dyDt, 1) || 1;
    // Normal pointing superior-anteriorly away from condyle
    const nz = dyDt / normLen;
    const ny = 1 / normLen;
    const yWorld = CONDYLE_PIVOT[1] + (-yEm + ny * clearanceMm) * MM_TO_WORLD;
    const zWorld = CONDYLE_PIVOT[2] + (t + nz * clearanceMm) * MM_TO_WORLD;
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
    <mesh ref={meshRef} position={[0, 4.8 * MM_TO_WORLD, 0]} rotation={[0, Math.PI / 2, 0]}>
      <torusGeometry args={[6.8 * MM_TO_WORLD, 0.36 * MM_TO_WORLD, 12, 32]} />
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
  const renderStyle = useSimStore((s) => s.renderStyle);
  const showLabels = useSimStore((s) => s.layers.labels);

  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>('lateral');
  const [layersOpen, setLayersOpen] = useState(false);
  const [layers, setLayers] = useState<JawLayerState>({
    maxilla: true,
    mandible: true,
    disc: true,
    path: true,
  });

  const popoverRef = useRef<HTMLDivElement>(null);

  const gltf = useGLTF(BODYPARTS3D_GLB_PATH, '/draco/', false, configureDentalGltfLoader);

  // Clone BodyParts3D single-donor GLTF scene into fixed upper & articulated lower assemblies
  const { upperScene, lowerScene, assemblyMaterials } = useMemo(() => {
    const upper = buildAssemblyFromScene(gltf.scene, 'upper');
    const lower = buildAssemblyFromScene(gltf.scene, 'lower');
    return {
      upperScene: upper.root,
      lowerScene: lower.root,
      assemblyMaterials: [...upper.materials, ...lower.materials],
    };
  }, [gltf.scene]);

  // Calibrated PBR material for bilateral articular discs
  const discMaterial = useMemo(
    () =>
      createDentalMaterial('articularDisc', {
        renderStyle,
        discState: input.discState,
        isDiscRecaptured: output.isDiscRecaptured,
        isClickZone: output.isClickZone,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  // Dispose only cloned/created materials (never shared BufferGeometry from useGLTF cache)
  useEffect(() => {
    return () => {
      disposeMaterials(assemblyMaterials.map((item) => item.mat));
    };
  }, [assemblyMaterials]);

  useEffect(() => {
    return () => {
      discMaterial.dispose();
    };
  }, [discMaterial]);

  // Sync anatomical assembly materials with RenderStyle
  useEffect(() => {
    for (const item of assemblyMaterials) {
      updateDentalMaterial(item.mat, item.tissue, { renderStyle });
    }
  }, [assemblyMaterials, renderStyle]);

  // Sync articular disc material with discState, recapture/click status, and RenderStyle
  useEffect(() => {
    updateDentalMaterial(discMaterial, 'articularDisc', {
      renderStyle,
      discState: input.discState,
      isDiscRecaptured: output.isDiscRecaptured,
      isClickZone: output.isClickZone,
    });
  }, [
    discMaterial,
    renderStyle,
    input.discState,
    output.isDiscRecaptured,
    output.isClickZone,
  ]);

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

  // Procedural TMJ overlay geometries with deterministic disposal on unmount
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
  const condyleWorldY = CONDYLE_PIVOT[1] - output.condylePosMm.y * MM_TO_WORLD;
  const condyleWorldZ = CONDYLE_PIVOT[2] - output.condylePosMm.x * MM_TO_WORLD;
  const openingRad = (output.effectiveRotationDeg * Math.PI) / 180;

  const tTotal = Math.max(0, -output.condylePosMm.x);
  const slopeTiltDeg = getEminenceTiltDeg(tTotal) * 0.65;
  const totalDiscDeg = slopeTiltDeg + output.discAngleDeg;
  const discTiltRad = -(totalDiscDeg * Math.PI) / 180;

  // Live rotated lower incisor world coordinates for 3D interincisal opening gap caliper
  const lowerIncisorWorld: [number, number, number] = [
    BODYPARTS3D_METRICS.lowerIncisorWorld[0],
    condyleWorldY +
      LOWER_INCISOR_LOCAL[1] * Math.cos(openingRad) -
      LOWER_INCISOR_LOCAL[2] * Math.sin(openingRad),
    condyleWorldZ +
      LOWER_INCISOR_LOCAL[1] * Math.sin(openingRad) +
      LOWER_INCISOR_LOCAL[2] * Math.cos(openingRad),
  ];

  // Anatomical 3D label positions placed on the primary lateral (+X) viewing side
  const labelSideX = CONDYLE_HALF_WIDTH + 0.16;
  const condyleLabelPos: [number, number, number] = [
    labelSideX,
    condyleWorldY - 0.34,
    condyleWorldZ - 0.2,
  ];
  const discLabelPos: [number, number, number] = [
    labelSideX,
    condyleWorldY + 0.44,
    condyleWorldZ + 0.04,
  ];
  const eminenceLabelPos: [number, number, number] = [
    labelSideX,
    CONDYLE_PIVOT[1] + 0.74,
    CONDYLE_PIVOT[2] + 0.72,
  ];

  const discLabelColor =
    input.discState === 'closed_lock' || output.isLocked
      ? '#F87171'
      : input.discState === 'ddwr' && !output.isDiscRecaptured
        ? '#FBBF24'
        : '#7DD3FC';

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
      showContactShadows={false}
    >
      <group>
        {/* 1. Fixed Upper Assembly (Maxilla, Upper Gum & Maxillary Teeth 11–17, 21–27) */}
        <group
          visible={layers.maxilla}
          position={BODYPARTS3D_METRICS.originOffset}
          rotation={BODYPARTS3D_METRICS.alignRotation}
          scale={BODYPARTS3D_METRICS.worldScale}
        >
          <primitive object={upperScene} />
        </group>

        {/* 2. Articulated Lower Assembly Rigged Around Exact Bilateral Condylar Hinge Pivot */}
        <group
          visible={layers.mandible}
          position={[0, condyleWorldY, condyleWorldZ]}
          rotation={[openingRad, 0, 0]}
        >
          <group position={[0, -CONDYLE_PIVOT[1], -CONDYLE_PIVOT[2]]}>
            <group
              position={BODYPARTS3D_METRICS.originOffset}
              rotation={BODYPARTS3D_METRICS.alignRotation}
              scale={BODYPARTS3D_METRICS.worldScale}
            >
              <primitive object={lowerScene} />
            </group>
          </group>
        </group>

        {/* 3. Bilateral Procedural Biconcave Articular Discs */}
        {layers.disc && (
          <group position={[0, condyleWorldY, condyleWorldZ]}>
            {([-1, 1] as const).map((sideSign) => (
              <group
                key={sideSign}
                position={[sideSign * CONDYLE_HALF_WIDTH, 0, 0]}
                rotation={[discTiltRad, 0, 0]}
              >
                <mesh
                  geometry={discGeo}
                  material={discMaterial}
                  raycast={NOOP_RAYCAST}
                />
                <ClickPulseRing visible={output.isClickZone} />
              </group>
            ))}
          </group>
        )}

        {/* 4. Bilateral Condylar Trajectory Curve, Eminence Roof & Opening Caliper */}
        {layers.path && (
          <group>
            {/* Condylar glide trajectory tubes */}
            <mesh geometry={rightPathGeo} raycast={NOOP_RAYCAST}>
              <meshStandardMaterial
                color="#F59E0B"
                emissive="#D97706"
                emissiveIntensity={0.45}
                transparent
                opacity={0.8}
              />
            </mesh>
            <mesh geometry={leftPathGeo} raycast={NOOP_RAYCAST}>
              <meshStandardMaterial
                color="#F59E0B"
                emissive="#D97706"
                emissiveIntensity={0.45}
                transparent
                opacity={0.8}
              />
            </mesh>

            {/* Glenoid fossa / articular eminence cortical contour lines */}
            <Line
              points={rightRoofPts}
              color="#CBD5E1"
              lineWidth={1.6}
              transparent
              opacity={0.55}
            />
            <Line
              points={leftRoofPts}
              color="#CBD5E1"
              lineWidth={1.6}
              transparent
              opacity={0.55}
            />

            {/* Rest CR/ICP & Live Condylar Center Markers */}
            {([-1, 1] as const).map((sideSign) => {
              const x = sideSign * CONDYLE_HALF_WIDTH;
              return (
                <group key={sideSign}>
                  <mesh position={[x, CONDYLE_PIVOT[1], CONDYLE_PIVOT[2]]} raycast={NOOP_RAYCAST}>
                    <sphereGeometry args={[0.06, 14, 14]} />
                    <meshBasicMaterial color="#94A3B8" transparent opacity={0.68} />
                  </mesh>
                  <mesh position={[x, condyleWorldY, condyleWorldZ]} raycast={NOOP_RAYCAST}>
                    <sphereGeometry args={[0.09, 16, 16]} />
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
                  dashSize={0.09}
                  gapSize={0.05}
                />
                <mesh position={UPPER_INCISOR_WORLD} raycast={NOOP_RAYCAST}>
                  <sphereGeometry args={[0.05, 12, 12]} />
                  <meshBasicMaterial color="#FBBF24" />
                </mesh>
                <mesh position={lowerIncisorWorld} raycast={NOOP_RAYCAST}>
                  <sphereGeometry args={[0.05, 12, 12]} />
                  <meshBasicMaterial color="#FBBF24" />
                </mesh>
              </group>
            )}
          </group>
        )}

        {/* 5. 3D Anatomical Labels on Viewing Side */}
        {showLabels && (
          <group>
            {(layers.mandible || layers.path) && (
              <SpriteLabel3D
                position={condyleLabelPos}
                text={term(t.jaw.viewer3d.labels.condyle)}
                color="#FBBF24"
                borderColor="#F59E0B"
                scale={0.38}
              />
            )}
            {layers.disc && (
              <SpriteLabel3D
                position={discLabelPos}
                text={term(t.jaw.viewer3d.labels.disc)}
                color={discLabelColor}
                borderColor={discLabelColor}
                scale={0.38}
              />
            )}
            {layers.path && (
              <SpriteLabel3D
                position={eminenceLabelPos}
                text={term(t.jaw.viewer3d.labels.eminence)}
                color="#CBD5E1"
                borderColor="#64748B"
                scale={0.38}
              />
            )}
          </group>
        )}
      </group>
    </Dental3DViewer>
  );
}
