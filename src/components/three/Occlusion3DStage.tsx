import { useEffect, useMemo, useRef, useState, type ReactElement } from 'react';
import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { Check, Layers } from 'lucide-react';
import * as THREE from 'three';
import {
  BODYPARTS3D_GLB_PATH,
  BODYPARTS3D_METRICS,
  BODYPARTS3D_TOOTH_BY_FDI,
  classifyBodyParts3DMeshName,
  type BodyParts3DStructureEntry,
} from '../../anatomy/bodyParts3dManifest';
import type {
  OcclusionInput,
  OcclusionLateralInput,
  OcclusionLateralOutput,
  OcclusionOutput,
  OcclusionPlaneView,
} from '../../engine/types';
import { useT } from '../../i18n';
import { useSimStore } from '../../store/useSimStore';
import { configureDentalGltfLoader } from './AnatomicalModel';
import {
  Dental3DViewer,
  type CameraPresetId,
  type CameraPresetTarget,
} from './Dental3DViewer';
import {
  createDentalMaterial,
  disposeMaterials,
  updateDentalMaterial,
  type DentalTissueType,
} from './dentalMaterials';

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

const DEG_TO_RAD = Math.PI / 180;
const MM_TO_WORLD = BODYPARTS3D_METRICS.mmToWorld;
const NOOP_RAYCAST = () => undefined;

const OCCLUSION_CAMERA_PRESETS: Partial<Record<CameraPresetId, CameraPresetTarget>> = {
  frontal: { position: [0, 0.28, 6.2], target: [0, 0.0, 0.1] },
  lateral: { position: [8.6, 0.65, -0.75], target: [0, 0.35, -0.75] },
  occlusal: { position: [0, 6.5, 0.35], target: [0, 0.0, 0.0] },
  lingual: { position: [0, 0.28, -6.4], target: [0, 0.0, 0.0] },
};

interface ToothHighlightSpec {
  emissiveColor: string;
  emissiveIntensity: number;
}

interface ContactHaloSpec {
  id: string;
  position: [number, number, number];
  color: string;
  radius?: number;
}

interface AssemblyMeshRecord {
  mesh: THREE.Mesh;
  entry: BodyParts3DStructureEntry;
  tissue: DentalTissueType;
  isContext: boolean;
  mat: THREE.MeshPhysicalMaterial;
}

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

function getCrownAnchor(fdi: string): [number, number, number] {
  const entry = BODYPARTS3D_TOOTH_BY_FDI.get(fdi);
  return entry?.crownAnchor ?? entry?.worldCenter ?? [0, 0, 0];
}

function transformMandibularPoint(
  pt: readonly [number, number, number],
  position: readonly [number, number, number],
  rotation: readonly [number, number, number],
): [number, number, number] {
  const vec = new THREE.Vector3(pt[0], pt[1], pt[2]);
  vec.applyEuler(new THREE.Euler(rotation[0], rotation[1], rotation[2], 'XYZ'));
  vec.add(new THREE.Vector3(position[0], position[1], position[2]));
  return [vec.x, vec.y, vec.z];
}

function midpoint3(
  a: readonly [number, number, number],
  b: readonly [number, number, number],
): [number, number, number] {
  return [(a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5, (a[2] + b[2]) * 0.5];
}

function resolveMeshStructure(mesh: THREE.Object3D): BodyParts3DStructureEntry | undefined {
  let curr: THREE.Object3D | null = mesh;
  while (curr) {
    if (curr.name) {
      const match = classifyBodyParts3DMeshName(curr.name);
      if (match) return match;
    }
    curr = curr.parent;
  }
  return undefined;
}

function buildAssemblyFromClone(
  scene: THREE.Group,
  arch: 'maxillary' | 'mandibular',
): { root: THREE.Group; records: AssemblyMeshRecord[]; materials: THREE.MeshPhysicalMaterial[] } {
  const root = scene.clone(true);
  root.updateMatrixWorld(true);

  const records: AssemblyMeshRecord[] = [];
  const materials: THREE.MeshPhysicalMaterial[] = [];

  root.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    obj.raycast = NOOP_RAYCAST;

    const entry = resolveMeshStructure(obj);
    if (!entry) {
      obj.visible = false;
      return;
    }

    let tissue: DentalTissueType | null = null;
    let isContext = false;

    if (arch === 'maxillary') {
      if (entry.role === 'tooth' && entry.arch === 'maxillary') {
        tissue = 'enamel';
      } else if (entry.role === 'right_maxilla' || entry.role === 'left_maxilla') {
        tissue = 'corticalBone';
        isContext = true;
      } else if (entry.role === 'upper_gum') {
        tissue = 'gingiva';
        isContext = true;
      }
    } else {
      if (entry.role === 'tooth' && entry.arch === 'mandibular') {
        tissue = 'enamel';
      } else if (entry.role === 'mandible') {
        tissue = 'corticalBone';
        isContext = true;
      } else if (entry.role === 'lower_gum') {
        tissue = 'gingiva';
        isContext = true;
      }
    }

    if (!tissue) {
      obj.visible = false;
      return;
    }

    const mat = createDentalMaterial(tissue, {
      opacity: isContext ? (tissue === 'gingiva' ? 0.56 : 0.44) : 1,
    });
    obj.material = mat;
    obj.visible = true;
    materials.push(mat);
    records.push({ mesh: obj, entry, tissue, isContext, mat });
  });

  return { root, records, materials };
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
      <mesh ref={coreRef} raycast={NOOP_RAYCAST}>
        <sphereGeometry args={[radius * 0.48, 18, 14]} />
        <meshStandardMaterial
          color="#EF4444"
          emissive="#EF4444"
          emissiveIntensity={1.15}
          roughness={0.28}
        />
      </mesh>
      <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]} raycast={NOOP_RAYCAST}>
        <torusGeometry args={[radius, radius * 0.16, 12, 28]} />
        <meshStandardMaterial
          color="#FCA5A5"
          emissive="#EF4444"
          emissiveIntensity={0.85}
          transparent
          opacity={0.82}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

function SimulatedContactHalo({
  position,
  color,
  radius = 0.085,
}: {
  position: [number, number, number];
  color: string;
  radius?: number;
}) {
  return (
    <group position={position}>
      <mesh raycast={NOOP_RAYCAST}>
        <sphereGeometry args={[radius * 0.44, 16, 12]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.95}
          roughness={0.25}
        />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} raycast={NOOP_RAYCAST}>
        <torusGeometry args={[radius, radius * 0.15, 10, 24]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.75}
          transparent
          opacity={0.62}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

function ChristensenWedgeMesh({
  clearanceMm,
  protrusionWorldZ,
  mandibleMidY,
}: {
  clearanceMm: number;
  protrusionWorldZ: number;
  mandibleMidY: number;
}) {
  const c15 = getCrownAnchor('15');
  const c16 = getCrownAnchor('16');
  const c17 = getCrownAnchor('17');
  const c46 = getCrownAnchor('46');
  const zFront = c15[2] + 0.16;
  const zBack = c17[2] - 0.14;

  const geometry = useMemo(() => {
    const hFront = 0.036;
    const hBack = clamp(0.07 + clearanceMm * MM_TO_WORLD * 1.4, 0.07, 0.42);

    const shape = new THREE.Shape();
    shape.moveTo(zBack, -hBack * 0.55);
    shape.lineTo(zFront, -hFront * 0.5);
    shape.lineTo(zFront, hFront * 0.5);
    shape.lineTo(zBack, hBack * 0.45);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.24,
      bevelEnabled: false,
      steps: 1,
    });
    // Center extrusion along Z_local, then rotate -90° around Y so shape X maps to world +Z
    geo.translate(0, 0, -0.12);
    geo.rotateY(-Math.PI / 2);
    return geo;
  }, [zFront, zBack, clearanceMm]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  const xPos = Math.abs(c16[0] + c46[0]) * 0.5;
  const yBase = (c16[1] + c46[1]) * 0.5 + mandibleMidY * 0.45;
  const zOffset = protrusionWorldZ * 0.35;

  return (
    <group position={[0, yBase, zOffset]}>
      <mesh geometry={geometry} position={[-xPos, 0, 0]} raycast={NOOP_RAYCAST}>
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
      <mesh geometry={geometry} position={[xPos, 0, 0]} raycast={NOOP_RAYCAST}>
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
  const height = clamp(0.06 + clearanceMm * MM_TO_WORLD * 1.35, 0.06, 0.36);
  return (
    <group position={position}>
      <mesh raycast={NOOP_RAYCAST}>
        <cylinderGeometry args={[0.12, 0.12, height, 18]} />
        <meshStandardMaterial
          color="#38BDF8"
          emissive="#0284C7"
          emissiveIntensity={0.42}
          transparent
          opacity={0.4}
          depthWrite={false}
        />
      </mesh>
    </group>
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

  const { condylePivot, condyleHalfWidth, upperIncisorWorld } = BODYPARTS3D_METRICS;

  const speeTubeGeo = useMemo(() => {
    const sagDrop = input.curveOfSpeeMm * MM_TO_WORLD * 0.85;
    const c33 = getCrownAnchor('33');
    const c34 = getCrownAnchor('34');
    const c35 = getCrownAnchor('35');
    const c36 = getCrownAnchor('36');
    const c37 = getCrownAnchor('37');

    const pts = [
      new THREE.Vector3(c33[0] + 0.1, c33[1] + 0.05, c33[2]),
      new THREE.Vector3(c34[0] + 0.11, c34[1] + 0.04 - sagDrop * 0.65, c34[2]),
      new THREE.Vector3(c35[0] + 0.12, c35[1] + 0.03 - sagDrop, c35[2]),
      new THREE.Vector3(c36[0] + 0.12, c36[1] + 0.04 - sagDrop * 0.65, c36[2]),
      new THREE.Vector3(c37[0] + 0.1, c37[1] + 0.06 - sagDrop * 0.15, c37[2]),
    ];
    const curve = new THREE.CatmullRomCurve3(pts);
    return new THREE.TubeGeometry(curve, 28, 0.015, 8, false);
  }, [input.curveOfSpeeMm]);

  useEffect(() => {
    return () => {
      speeTubeGeo.dispose();
    };
  }, [speeTubeGeo]);

  const c26 = getCrownAnchor('26');
  const c27 = getCrownAnchor('27');
  const occlusalMidZ = (upperIncisorWorld[2] + c27[2]) * 0.5;
  const occlusalMidY = (upperIncisorWorld[1] + c26[1]) * 0.5;
  const occlusalPlaneLen = Math.max(2.4, upperIncisorWorld[2] - c27[2] + 0.45);
  const occlusalLateralX = c26[0] + 0.24;

  const condyleTrackLength = 0.85;
  const incisalTrackLength = 0.56;

  return (
    <group>
      {/* Occlusal plane reference axis */}
      <mesh
        position={[occlusalLateralX, occlusalMidY, occlusalMidZ]}
        rotation={[Math.PI / 2 - opRad, 0, 0]}
        raycast={NOOP_RAYCAST}
      >
        <cylinderGeometry args={[0.008, 0.008, occlusalPlaneLen, 8]} />
        <meshStandardMaterial
          color="#94A3B8"
          transparent
          opacity={0.5}
          depthWrite={false}
        />
      </mesh>

      {/* Curve of Spee reference curve (bilateral along mandibular buccal cusps) */}
      <mesh geometry={speeTubeGeo} raycast={NOOP_RAYCAST}>
        <meshStandardMaterial
          color="#F59E0B"
          emissive="#D97706"
          emissiveIntensity={0.35}
          transparent
          opacity={0.78}
        />
      </mesh>
      <mesh geometry={speeTubeGeo} scale={[-1, 1, 1]} raycast={NOOP_RAYCAST}>
        <meshStandardMaterial
          color="#F59E0B"
          emissive="#D97706"
          emissiveIntensity={0.35}
          transparent
          opacity={0.78}
        />
      </mesh>

      {/* Bilateral Condylar Guidance Slope Rods anchored at exact BodyParts3D condyle poles */}
      {([-condyleHalfWidth, condyleHalfWidth] as const).map((cx) => (
        <group
          key={`cg-rod-${cx}`}
          position={[cx, condylePivot[1], condylePivot[2]]}
        >
          <mesh rotation={[Math.PI / 2 + cgRad, 0, 0]} raycast={NOOP_RAYCAST}>
            <cylinderGeometry args={[0.016, 0.016, condyleTrackLength, 10]} />
            <meshStandardMaterial
              color="#F59E0B"
              emissive="#F59E0B"
              emissiveIntensity={0.45}
            />
          </mesh>
          <mesh
            position={[
              0,
              -output.condyleOffsetMm.y * MM_TO_WORLD,
              output.protrusionMm * MM_TO_WORLD,
            ]}
            raycast={NOOP_RAYCAST}
          >
            <sphereGeometry args={[0.056, 14, 12]} />
            <meshStandardMaterial
              color="#FBBF24"
              emissive="#F59E0B"
              emissiveIntensity={0.68}
            />
          </mesh>
        </group>
      ))}

      {/* Anterior Incisal Guidance Ramp anchored at upper central incisor edge */}
      <group position={upperIncisorWorld}>
        <mesh rotation={[Math.PI / 2 + igRad, 0, 0]} raycast={NOOP_RAYCAST}>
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
  const renderStyle = useSimStore((s) => s.renderStyle);

  const gltf = useGLTF(BODYPARTS3D_GLB_PATH, '/draco/', false, configureDentalGltfLoader);

  const defaultForPlane: CameraPresetId = plane === 'sagittal' ? 'lateral' : 'frontal';
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>(defaultForPlane);
  const [layersOpen, setLayersOpen] = useState(false);
  const [layers, setLayers] = useState<OcclusionLayerState>({
    maxilla: true,
    mandible: true,
    guides: true,
  });

  const popoverRef = useRef<HTMLDivElement>(null);

  // Clone single-donor BodyParts3D GLB once for fixed upper assembly and once for moving lower assembly
  const { upperAssembly, lowerAssembly } = useMemo(() => {
    const upper = buildAssemblyFromClone(gltf.scene, 'maxillary');
    const lower = buildAssemblyFromClone(gltf.scene, 'mandibular');
    return { upperAssembly: upper, lowerAssembly: lower };
  }, [gltf.scene]);

  // Deterministically dispose cloned MeshPhysicalMaterials on unmount (never dispose shared BufferGeometry)
  useEffect(() => {
    return () => {
      disposeMaterials(upperAssembly.materials);
      disposeMaterials(lowerAssembly.materials);
    };
  }, [upperAssembly, lowerAssembly]);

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

  // Compute mandibular assembly transform strictly from solver outputs & calibrated BodyParts3D metrics.
  // At 0% protrusion (sagittal) or 0 mm lateral excursion (frontal), offset is [0, 0, 0] and rotation is [0, 0, 0]
  // -> authentic donor ICP intercuspation.
  const mandibularTransform = useMemo(() => {
    const { upperIncisorWorld, condyleHalfWidth } = BODYPARTS3D_METRICS;
    const mol26Z = getCrownAnchor('26')[2];
    const apSpan = Math.max(0.5, upperIncisorWorld[2] - mol26Z);

    if (plane === 'sagittal') {
      if (output.protrusionMm <= 0) {
        return {
          position: [0, 0, 0] as [number, number, number],
          rotation: [0, 0, 0] as [number, number, number],
        };
      }

      const dz = output.protrusionMm * MM_TO_WORLD;
      const effectiveLiftMm =
        output.anteriorLiftFulcrumMm > 0
          ? output.anteriorLiftFulcrumMm
          : Math.max(0, -output.posteriorClearanceMm);

      const dyIncisor = -(output.incisalOffsetMm.y + effectiveLiftMm) * MM_TO_WORLD;
      const hasSagittalInterference =
        output.hasInterference || output.posteriorClearanceMm < -0.1;

      const dyMolar = hasSagittalInterference
        ? Math.max(-output.condyleOffsetMm.y * MM_TO_WORLD * 0.2, -0.015)
        : -(0.55 * output.condyleOffsetMm.y + 0.45 * output.incisalOffsetMm.y) * MM_TO_WORLD -
          Math.max(0, output.posteriorClearanceMm) * MM_TO_WORLD * 0.35;

      const pitchX = clamp(-Math.atan2(dyIncisor - dyMolar, apSpan), -0.2, 0.2);
      const dyOrigin = dyMolar + mol26Z * Math.sin(pitchX);

      return {
        position: [0, dyOrigin, dz] as [number, number, number],
        rotation: [pitchX, 0, 0] as [number, number, number],
      };
    }

    if (lateralOutput.lateralExcursionMm <= 0) {
      return {
        position: [0, 0, 0] as [number, number, number],
        rotation: [0, 0, 0] as [number, number, number],
      };
    }

    const intercondylarSpan = Math.max(1, condyleHalfWidth * 2);
    const dx = lateralOutput.mandibleShiftMm * MM_TO_WORLD;
    const dy = -lateralOutput.mandibleDropMm * MM_TO_WORLD;
    const dz = lateralOutput.mediotrusiveCondyleOffsetMm.zAnterior * MM_TO_WORLD * 0.25;
    const rotY = clamp(
      -Math.atan2(
        lateralOutput.mediotrusiveCondyleOffsetMm.zAnterior * MM_TO_WORLD * 0.45,
        intercondylarSpan,
      ),
      -0.12,
      0.12,
    );
    const rotZ = clamp(
      -Math.atan2(
        lateralOutput.mediotrusiveCondyleOffsetMm.y * MM_TO_WORLD * 0.35,
        intercondylarSpan,
      ),
      -0.1,
      0.1,
    );

    return {
      position: [dx, dy, dz] as [number, number, number],
      rotation: [0, rotY, rotZ] as [number, number, number],
    };
  }, [plane, output, lateralOutput]);

  // Compute simulated tooth highlights & occlusal contact halos anchored directly on crownAnchor coordinates
  const { toothHighlights, contactHalos } = useMemo(() => {
    const highlights = new Map<string, ToothHighlightSpec>();
    const halos: ContactHaloSpec[] = [];

    const setHighlight = (fdis: readonly string[], spec: ToothHighlightSpec) => {
      for (const fdi of fdis) {
        highlights.set(fdi, spec);
      }
    };

    const contactMidpoint = (upperFdi: string, lowerFdi: string): [number, number, number] => {
      const upperPt = getCrownAnchor(upperFdi);
      const lowerPt = transformMandibularPoint(
        getCrownAnchor(lowerFdi),
        mandibularTransform.position,
        mandibularTransform.rotation,
      );
      return midpoint3(upperPt, lowerPt);
    };

    if (plane === 'sagittal') {
      if (output.hasInterference || output.posteriorClearanceMm < -0.1) {
        setHighlight(['17', '27', '37', '47'], {
          emissiveColor: '#EF4444',
          emissiveIntensity: 0.58,
        });
      } else if (input.protrusionPct <= 1) {
        // Centric ICP rest stops
        setHighlight(['16', '26', '36', '46'], {
          emissiveColor: '#38BDF8',
          emissiveIntensity: 0.24,
        });
        halos.push(
          { id: 'icp-r', position: contactMidpoint('16', '46'), color: '#38BDF8', radius: 0.08 },
          { id: 'icp-l', position: contactMidpoint('26', '36'), color: '#38BDF8', radius: 0.08 },
        );
      } else {
        // Active anterior incisal guidance
        setHighlight(['11', '21', '31', '41'], {
          emissiveColor: '#F59E0B',
          emissiveIntensity: 0.46,
        });
        halos.push(
          { id: 'inc-r', position: contactMidpoint('11', '41'), color: '#F59E0B', radius: 0.085 },
          { id: 'inc-l', position: contactMidpoint('21', '31'), color: '#F59E0B', radius: 0.085 },
        );
      }
    } else {
      const pattern = lateralOutput.workingContactPattern;

      if (pattern === 'rest') {
        setHighlight(['13', '23', '16', '26', '33', '43', '36', '46'], {
          emissiveColor: '#38BDF8',
          emissiveIntensity: 0.24,
        });
        halos.push(
          { id: 'lat-rest-13', position: contactMidpoint('13', '43'), color: '#38BDF8', radius: 0.07 },
          { id: 'lat-rest-23', position: contactMidpoint('23', '33'), color: '#38BDF8', radius: 0.07 },
          { id: 'lat-rest-16', position: contactMidpoint('16', '46'), color: '#38BDF8', radius: 0.08 },
          { id: 'lat-rest-26', position: contactMidpoint('26', '36'), color: '#38BDF8', radius: 0.08 },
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
          emissiveIntensity: 0.52,
        });
        halos.push({
          id: 'lat-canine-13',
          position: contactMidpoint('13', '43'),
          color: '#F59E0B',
          radius: 0.095,
        });
      } else {
        // Group Function / Bilateral Balanced shared lateral contact
        setHighlight(['14', '15', '16', '44', '45', '46'], {
          emissiveColor: '#38BDF8',
          emissiveIntensity: 0.36,
        });
        setHighlight(['13', '43'], {
          emissiveColor: '#F59E0B',
          emissiveIntensity: 0.44,
        });
        halos.push(
          { id: 'lat-gf-13', position: contactMidpoint('13', '43'), color: '#F59E0B', radius: 0.085 },
          { id: 'lat-gf-14', position: contactMidpoint('14', '44'), color: '#38BDF8', radius: 0.075 },
          { id: 'lat-gf-15', position: contactMidpoint('15', '45'), color: '#38BDF8', radius: 0.075 },
          { id: 'lat-gf-16', position: contactMidpoint('16', '46'), color: '#38BDF8', radius: 0.085 },
        );
        if (lateralOutput.hasWorkingInterference) {
          setHighlight(['16', '17', '46', '47'], {
            emissiveColor: '#EF4444',
            emissiveIntensity: 0.58,
          });
        }
      }
    }

    return { toothHighlights: highlights, contactHalos: halos };
  }, [plane, input.protrusionPct, output, lateralOutput, mandibularTransform]);

  const showMaxillaContext = layers.maxilla && storeLayers.bone;
  const showMandibleContext = layers.mandible && storeLayers.bone;
  const showGuides = layers.guides && storeLayers.vectors;

  // Apply PBR materials, visibility, renderStyle & tooth highlights whenever relevant state changes
  useEffect(() => {
    for (const rec of upperAssembly.records) {
      rec.mesh.visible = rec.isContext ? showMaxillaContext : true;
      const highlight = rec.entry.fdi ? toothHighlights.get(rec.entry.fdi) : undefined;
      updateDentalMaterial(rec.mat, rec.tissue, {
        renderStyle,
        selected: Boolean(highlight),
        opacity: rec.isContext ? (rec.tissue === 'gingiva' ? 0.56 : 0.44) : 1,
        emissiveColor: highlight?.emissiveColor,
        emissiveIntensity: highlight?.emissiveIntensity,
      });
    }

    for (const rec of lowerAssembly.records) {
      rec.mesh.visible = rec.isContext ? showMandibleContext : true;
      const highlight = rec.entry.fdi ? toothHighlights.get(rec.entry.fdi) : undefined;
      updateDentalMaterial(rec.mat, rec.tissue, {
        renderStyle,
        selected: Boolean(highlight),
        opacity: rec.isContext ? (rec.tissue === 'gingiva' ? 0.56 : 0.44) : 1,
        emissiveColor: highlight?.emissiveColor,
        emissiveIntensity: highlight?.emissiveIntensity,
      });
    }
  }, [
    upperAssembly,
    lowerAssembly,
    showMaxillaContext,
    showMandibleContext,
    renderStyle,
    toothHighlights,
  ]);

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

  const workingMolarGapPos = midpoint3(
    getCrownAnchor('16'),
    transformMandibularPoint(
      getCrownAnchor('46'),
      mandibularTransform.position,
      mandibularTransform.rotation,
    ),
  );
  const balancingMolarGapPos = midpoint3(
    getCrownAnchor('26'),
    transformMandibularPoint(
      getCrownAnchor('36'),
      mandibularTransform.position,
      mandibularTransform.rotation,
    ),
  );
  const workingCanineGapPos = midpoint3(
    getCrownAnchor('13'),
    transformMandibularPoint(
      getCrownAnchor('43'),
      mandibularTransform.position,
      mandibularTransform.rotation,
    ),
  );
  const sagittalRightInterferencePos = midpoint3(
    getCrownAnchor('17'),
    transformMandibularPoint(
      getCrownAnchor('47'),
      mandibularTransform.position,
      mandibularTransform.rotation,
    ),
  );
  const sagittalLeftInterferencePos = midpoint3(
    getCrownAnchor('27'),
    transformMandibularPoint(
      getCrownAnchor('37'),
      mandibularTransform.position,
      mandibularTransform.rotation,
    ),
  );

  return (
    <Dental3DViewer
      defaultPreset={defaultForPlane}
      presets={OCCLUSION_CAMERA_PRESETS}
      activePreset={cameraPreset}
      onPresetChange={(p) => setCameraPreset(p === 'reset' ? defaultForPlane : p)}
      onWebGLError={onWebGLError}
      toolsOverlay={toolsOverlay}
      simulatedNotice={term(t.occlusion.viewer3d.simulatedContactsNotice)}
      showContactShadows={false}
    >
      <group>
        {/* Fixed Maxillary Assembly (Teeth 11-17, 21-27 + optional Maxilla/Upper Gum context) */}
        <group
          position={BODYPARTS3D_METRICS.originOffset}
          rotation={BODYPARTS3D_METRICS.alignRotation}
          scale={BODYPARTS3D_METRICS.worldScale}
        >
          <primitive object={upperAssembly.root} />
        </group>

        {/* Moving Mandibular Assembly (True ICP at [0,0,0] / [0,0,0]) */}
        <group
          position={mandibularTransform.position}
          rotation={mandibularTransform.rotation}
        >
          <group
            position={BODYPARTS3D_METRICS.originOffset}
            rotation={BODYPARTS3D_METRICS.alignRotation}
            scale={BODYPARTS3D_METRICS.worldScale}
          >
            <primitive object={lowerAssembly.root} />
          </group>
        </group>

        {/* Sagittal Guidance Slopes & Christensen's Phenomenon Wedge */}
        {showGuides && plane === 'sagittal' && (
          <SagittalGuidanceGuides input={input} output={output} />
        )}

        {showSagittalChristensen && (
          <ChristensenWedgeMesh
            clearanceMm={output.posteriorClearanceMm}
            protrusionWorldZ={output.protrusionMm * MM_TO_WORLD}
            mandibleMidY={mandibularTransform.position[1]}
          />
        )}

        {showSagittalInterference && (
          <>
            <PulsingInterferenceBeacon position={sagittalRightInterferencePos} />
            <PulsingInterferenceBeacon position={sagittalLeftInterferencePos} />
          </>
        )}

        {/* Frontal Disclusion Gaps & Balancing/Working Interference Beacons */}
        {showWorkingClearance && (
          <DisclusionGapMarker
            position={workingMolarGapPos}
            clearanceMm={lateralOutput.workingMolarClearanceMm}
          />
        )}

        {showBalancingClearance && (
          <DisclusionGapMarker
            position={balancingMolarGapPos}
            clearanceMm={lateralOutput.nonWorkingClearanceMm}
          />
        )}

        {showGuides && plane === 'frontal' && lateralOutput.hasBalancingInterference && (
          <>
            <PulsingInterferenceBeacon position={balancingMolarGapPos} radius={0.14} />
            {lateralOutput.workingCanineGapMm > 0.05 && (
              <DisclusionGapMarker
                position={workingCanineGapPos}
                clearanceMm={lateralOutput.workingCanineGapMm}
              />
            )}
          </>
        )}

        {showGuides &&
          plane === 'frontal' &&
          lateralOutput.hasWorkingInterference &&
          !lateralOutput.hasBalancingInterference && (
            <PulsingInterferenceBeacon position={workingMolarGapPos} radius={0.13} />
          )}

        {/* Glowing Simulated Occlusal Contact Halos anchored on crownAnchor cusps */}
        {showGuides &&
          contactHalos.map((halo) => (
            <SimulatedContactHalo
              key={halo.id}
              position={halo.position}
              color={halo.color}
              radius={halo.radius}
            />
          ))}
      </group>
    </Dental3DViewer>
  );
}
