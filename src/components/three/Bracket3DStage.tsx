import { useEffect, useMemo, useRef, useState, type ReactElement } from 'react';
import { Line } from '@react-three/drei';
import { Check, Layers } from 'lucide-react';
import * as THREE from 'three';
import {
  BRACKET_APPLIANCE_DEFAULTS,
  getBracketToothSpec,
} from '../../engine/bracketSolver';
import type { BracketInput, BracketOutput, RenderStyle } from '../../engine/types';
import {
  INVERTED_MAXILLARY_VARIANT_PATHS,
  getTooth3DEntry,
} from '../../anatomy/dental3dManifest';
import {
  getBracketToothGeometrySpec,
  getRootLabialXMm,
} from '../../anatomy/toothGeometry';
import { useT } from '../../i18n';
import { useSimStore } from '../../store/useSimStore';
import { AnatomicalModel } from './AnatomicalModel';
import {
  Dental3DViewer,
  type CameraPresetId,
  type CameraPresetTarget,
} from './Dental3DViewer';
import {
  createDentalMaterial,
  disposeMaterials,
  updateDentalMaterial,
} from './dentalMaterials';
import { SpriteLabel3D } from './SpriteLabel3D';

export interface Bracket3DStageProps {
  input: BracketInput;
  output: BracketOutput;
  toothFdi: string;
  onWebGLError?: () => void;
}

interface BracketLayerState {
  appliance: boolean;
  bone: boolean;
  gingiva: boolean;
  pdl: boolean;
  vectors: boolean;
  preview: boolean;
}

const TOOTH_NORMALIZE_SIZE = 2.45;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function buildCameraPresets(
  coronalSignY: 1 | -1,
): Partial<Record<CameraPresetId, CameraPresetTarget>> {
  const occlusalY = coronalSignY === -1 ? -4.55 : 4.55;
  const lateralPose: CameraPresetTarget = {
    position: [4.45, 0.04, 1.05],
    target: [0, 0.04, -0.04],
  };

  return {
    frontal: { position: [0.85, -0.14 * coronalSignY * -1, 4.35], target: [0, 0, 0] },
    lateral: lateralPose,
    occlusal: { position: [0.15, occlusalY, 0.72], target: [0, -0.22 * -coronalSignY, 0] },
    lingual: { position: [-0.85, 0.14, -4.45], target: [0, 0.06, -0.1] },
    reset: lateralPose,
  };
}

interface Arrow3DProps {
  start: [number, number, number];
  end: [number, number, number];
  color: string;
  shaftRadius?: number;
  headLength?: number;
  headRadius?: number;
  opacity?: number;
}

function Arrow3D({
  start,
  end,
  color,
  shaftRadius = 0.019,
  headLength = 0.14,
  headRadius = 0.052,
  opacity = 1,
}: Arrow3DProps) {
  const { shaftPos, shaftLen, headPos, quaternion, valid } = useMemo(() => {
    const s = new THREE.Vector3(...start);
    const e = new THREE.Vector3(...end);
    const delta = e.clone().sub(s);
    const totalLen = delta.length();
    if (totalLen < 0.04) {
      return {
        shaftPos: [0, 0, 0] as [number, number, number],
        shaftLen: 0,
        headPos: [0, 0, 0] as [number, number, number],
        quaternion: new THREE.Quaternion(),
        valid: false,
      };
    }

    const dir = delta.normalize();
    const effHeadLen = Math.min(headLength, totalLen * 0.45);
    const sLen = Math.max(0.01, totalLen - effHeadLen);
    const sMid = s.clone().addScaledVector(dir, sLen * 0.5);
    const hMid = e.clone().addScaledVector(dir, -effHeadLen * 0.5);
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);

    return {
      shaftPos: [sMid.x, sMid.y, sMid.z] as [number, number, number],
      shaftLen: sLen,
      headPos: [hMid.x, hMid.y, hMid.z] as [number, number, number],
      quaternion: quat,
      valid: true,
    };
  }, [start, end, headLength]);

  if (!valid) return null;

  const isTransparent = opacity < 0.99;

  return (
    <group>
      <mesh position={shaftPos} quaternion={quaternion} raycast={() => undefined}>
        <cylinderGeometry args={[shaftRadius, shaftRadius, shaftLen, 12]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.28}
          roughness={0.32}
          metalness={0.18}
          transparent={isTransparent}
          opacity={opacity}
        />
      </mesh>
      <mesh position={headPos} quaternion={quaternion} raycast={() => undefined}>
        <coneGeometry args={[headRadius, headLength, 16]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.34}
          roughness={0.28}
          metalness={0.18}
          transparent={isTransparent}
          opacity={opacity}
        />
      </mesh>
    </group>
  );
}

interface MomentArc3DProps {
  center: [number, number, number];
  radius: number;
  arcRad: number;
  directionSign: 1 | -1;
  color: string;
  opacity?: number;
}

/**
 * Curved 3D moment arc in the sagittal Y-Z plane around `center`.
 * When `directionSign > 0`, arrow points along +angle (crown palatally / apex labially for maxillary).
 */
function MomentArc3D({
  center,
  radius,
  arcRad,
  directionSign,
  color,
  opacity = 0.92,
}: MomentArc3DProps) {
  const { tubeGeo, conePos, coneQuat } = useMemo(() => {
    const startAngle = -arcRad * 0.5;
    const endAngle = arcRad * 0.5;
    const segs = 24;
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= segs; i++) {
      const a = startAngle + (i / segs) * (endAngle - startAngle);
      // Sagittal Y-Z arc centered around -Z/+Y quadrant facing the labial/lateral view
      pts.push(new THREE.Vector3(0, Math.sin(a) * radius, -Math.cos(a) * radius));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const geo = new THREE.TubeGeometry(curve, 24, 0.013, 8, false);

    const tipAngle = directionSign > 0 ? endAngle : startAngle;
    const tipPt = new THREE.Vector3(0, Math.sin(tipAngle) * radius, -Math.cos(tipAngle) * radius);
    const tangent = new THREE.Vector3(
      0,
      Math.cos(tipAngle) * directionSign,
      Math.sin(tipAngle) * directionSign,
    ).normalize();
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), tangent);

    return {
      tubeGeo: geo,
      conePos: [tipPt.x, tipPt.y, tipPt.z] as [number, number, number],
      coneQuat: quat,
    };
  }, [arcRad, directionSign, radius]);

  useEffect(() => {
    return () => {
      tubeGeo.dispose();
    };
  }, [tubeGeo]);

  return (
    <group position={center}>
      <mesh geometry={tubeGeo} raycast={() => undefined}>
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.32}
          roughness={0.3}
          transparent={opacity < 0.99}
          opacity={opacity}
        />
      </mesh>
      <mesh position={conePos} quaternion={coneQuat} raycast={() => undefined}>
        <coneGeometry args={[0.036, 0.095, 14]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.38}
          roughness={0.28}
          transparent={opacity < 0.99}
          opacity={opacity}
        />
      </mesh>
    </group>
  );
}

interface ProceduralBracketApplianceProps {
  bracketY3D: number;
  bracketZ3D: number;
  hookY3D: number;
  hookZ3D: number;
  powerArmMm: number;
  mesiodistalHalf3D: number;
  apicalSignY: number;
  renderStyle: RenderStyle;
}

function ProceduralBracketAppliance({
  bracketY3D,
  bracketZ3D,
  hookY3D,
  hookZ3D,
  powerArmMm,
  mesiodistalHalf3D,
  apicalSignY,
  renderStyle,
}: ProceduralBracketApplianceProps) {
  const materials = useMemo(
    () => ({
      steel: createDentalMaterial('stainlessSteel', { renderStyle }),
      pad: createDentalMaterial('stainlessSteel', {
        renderStyle,
        tintColor: '#CBD5E1',
      }),
      slot: createDentalMaterial('stainlessSteel', {
        renderStyle,
        tintColor: '#1E293B',
      }),
      ligature: createDentalMaterial('stainlessSteel', {
        renderStyle,
        tintColor: '#94A3B8',
      }),
      eyelet: createDentalMaterial('stainlessSteel', {
        renderStyle,
        tintColor: '#F59E0B',
        emissiveColor: '#F59E0B',
        emissiveIntensity: 0.25,
      }),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  useEffect(() => {
    updateDentalMaterial(materials.steel, 'stainlessSteel', { renderStyle });
    updateDentalMaterial(materials.pad, 'stainlessSteel', {
      renderStyle,
      tintColor: '#CBD5E1',
    });
    updateDentalMaterial(materials.slot, 'stainlessSteel', {
      renderStyle,
      tintColor: '#1E293B',
    });
    updateDentalMaterial(materials.ligature, 'stainlessSteel', {
      renderStyle,
      tintColor: '#94A3B8',
    });
    updateDentalMaterial(materials.eyelet, 'stainlessSteel', {
      renderStyle,
      tintColor: '#F59E0B',
      emissiveColor: '#F59E0B',
      emissiveIntensity: 0.25,
    });
  }, [materials, renderStyle]);

  useEffect(() => {
    return () => {
      disposeMaterials(Object.values(materials));
    };
  }, [materials]);

  const archwireGeo = useMemo(() => {
    const spanX = mesiodistalHalf3D + 0.42;
    const zWire = bracketZ3D + 0.028;
    const pts = [
      new THREE.Vector3(-spanX, bracketY3D, zWire - 0.16),
      new THREE.Vector3(-spanX * 0.52, bracketY3D, zWire - 0.04),
      new THREE.Vector3(0, bracketY3D, zWire),
      new THREE.Vector3(spanX * 0.52, bracketY3D, zWire - 0.04),
      new THREE.Vector3(spanX, bracketY3D, zWire - 0.16),
    ];
    const curve = new THREE.CatmullRomCurve3(pts);
    return new THREE.TubeGeometry(curve, 32, 0.014, 10, false);
  }, [bracketY3D, bracketZ3D, mesiodistalHalf3D]);

  useEffect(() => {
    return () => {
      archwireGeo.dispose();
    };
  }, [archwireGeo]);

  const showPowerArm = powerArmMm > 0.05;
  const armLen = Math.abs(hookY3D - bracketY3D);
  const armMidY = (bracketY3D + hookY3D) * 0.5;
  const armMidZ = bracketZ3D + 0.036;

  return (
    <group>
      {/* Twin-slot stainless steel orthodontic bracket */}
      <group position={[0, bracketY3D, bracketZ3D]}>
        {/* Bonding pad */}
        <mesh position={[0, 0, 0.008]} material={materials.pad} raycast={() => undefined}>
          <boxGeometry args={[0.17, 0.145, 0.018]} />
        </mesh>
        {/* Four tie-wings */}
        {(
          [
            [-0.048, 0.038],
            [0.048, 0.038],
            [-0.048, -0.038],
            [0.048, -0.038],
          ] as const
        ).map(([wx, wy], idx) => (
          <mesh key={idx} position={[wx, wy, 0.028]} material={materials.steel} raycast={() => undefined}>
            <boxGeometry args={[0.046, 0.052, 0.034]} />
          </mesh>
        ))}
        {/* Horizontal archwire slot channel */}
        <mesh position={[0, 0, 0.024]} material={materials.slot} raycast={() => undefined}>
          <boxGeometry args={[0.175, 0.024, 0.026]} />
        </mesh>
        {/* Elastomeric ligature tie around tie-wings */}
        <mesh position={[0, 0, 0.034]} material={materials.ligature} raycast={() => undefined}>
          <torusGeometry args={[0.068, 0.009, 8, 24]} />
        </mesh>
      </group>

      {/* Labial stainless steel archwire */}
      <mesh geometry={archwireGeo} material={materials.steel} raycast={() => undefined} />

      {/* Optional apical power-arm lever hook */}
      {showPowerArm && (
        <group>
          <mesh position={[0, armMidY, armMidZ]} material={materials.steel} raycast={() => undefined}>
            <cylinderGeometry args={[0.013, 0.013, Math.max(0.02, armLen), 12]} />
          </mesh>
          <mesh
            position={[0, hookY3D + apicalSignY * 0.01, hookZ3D]}
            rotation={[0, Math.PI / 2, 0]}
            material={materials.eyelet}
            raycast={() => undefined}
          >
            <torusGeometry args={[0.032, 0.01, 10, 20]} />
          </mesh>
        </group>
      )}
    </group>
  );
}

interface ProceduralTadMiniscrewProps {
  tadPos: [number, number, number];
  hookPos: [number, number, number];
  renderStyle: RenderStyle;
}

function ProceduralTadMiniscrew({ tadPos, hookPos, renderStyle }: ProceduralTadMiniscrewProps) {
  const materials = useMemo(
    () => ({
      titanium: createDentalMaterial('titanium', { renderStyle }),
      collar: createDentalMaterial('titanium', {
        renderStyle,
        tintColor: '#94A3B8',
      }),
      eyelet: createDentalMaterial('titanium', {
        renderStyle,
        tintColor: '#F59E0B',
        emissiveColor: '#F59E0B',
        emissiveIntensity: 0.22,
      }),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  useEffect(() => {
    updateDentalMaterial(materials.titanium, 'titanium', { renderStyle });
    updateDentalMaterial(materials.collar, 'titanium', {
      renderStyle,
      tintColor: '#94A3B8',
    });
    updateDentalMaterial(materials.eyelet, 'titanium', {
      renderStyle,
      tintColor: '#F59E0B',
      emissiveColor: '#F59E0B',
      emissiveIntensity: 0.22,
    });
  }, [materials, renderStyle]);

  useEffect(() => {
    return () => {
      disposeMaterials(Object.values(materials));
    };
  }, [materials]);

  const screwQuat = useMemo(() => {
    // Orient miniscrew axis from palatal mucosa (+Z/-Z) entering palatally into bone
    const h = new THREE.Vector3(...hookPos);
    const t = new THREE.Vector3(...tadPos);
    const axis = t.clone().sub(h).normalize();
    return new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), axis);
  }, [hookPos, tadPos]);

  return (
    <group>
      {/* Cortical TAD miniscrew */}
      <group position={tadPos} quaternion={screwQuat}>
        {/* Threaded conical shaft entering palatal cortical bone */}
        <mesh position={[0, 0.14, 0]} material={materials.titanium} raycast={() => undefined}>
          <cylinderGeometry args={[0.014, 0.034, 0.36, 16]} />
        </mesh>
        {([-0.01, 0.05, 0.11, 0.17, 0.23] as const).map((ty, idx) => (
          <mesh
            key={idx}
            position={[0, ty, 0]}
            rotation={[Math.PI / 2, 0, 0]}
            material={materials.titanium}
            raycast={() => undefined}
          >
            <torusGeometry args={[0.032 - idx * 0.003, 0.007, 8, 16]} />
          </mesh>
        ))}
        {/* Transmucosal collar */}
        <mesh position={[0, -0.055, 0]} material={materials.collar} raycast={() => undefined}>
          <cylinderGeometry args={[0.044, 0.036, 0.045, 16]} />
        </mesh>
        {/* Hexagonal head + traction eyelet */}
        <mesh position={[0, -0.1, 0]} material={materials.titanium} raycast={() => undefined}>
          <cylinderGeometry args={[0.052, 0.052, 0.055, 6]} />
        </mesh>
        <mesh
          position={[0, -0.135, 0]}
          rotation={[0, Math.PI / 2, 0]}
          material={materials.eyelet}
          raycast={() => undefined}
        >
          <torusGeometry args={[0.028, 0.009, 8, 18]} />
        </mesh>
      </group>

      {/* Elastic traction guide from crown hook to cortical TAD anchor */}
      <Line
        points={[hookPos, tadPos]}
        color="#FBBF24"
        lineWidth={1.6}
        dashed
        dashSize={0.07}
        gapSize={0.045}
        transparent
        opacity={0.75}
      />
    </group>
  );
}

interface AlveolarBoneCutawayProps {
  crestY3D: number;
  baseY3D: number;
  healthyCrestY3D: number;
  labialBoneZ: number;
  palatalBoneZ: number;
  mesiodistalHalf3D: number;
  showHealthyGhost: boolean;
  renderStyle: RenderStyle;
}

function AlveolarBoneCutaway({
  crestY3D,
  baseY3D,
  healthyCrestY3D,
  labialBoneZ,
  palatalBoneZ,
  mesiodistalHalf3D,
  showHealthyGhost,
  renderStyle,
}: AlveolarBoneCutawayProps) {
  const materials = useMemo(
    () => ({
      trabecular: createDentalMaterial('trabecularBone', {
        renderStyle,
        opacity: 0.36,
      }),
      cortical: createDentalMaterial('corticalBone', {
        renderStyle,
        opacity: 0.48,
      }),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  useEffect(() => {
    updateDentalMaterial(materials.trabecular, 'trabecularBone', {
      renderStyle,
      opacity: 0.36,
    });
    updateDentalMaterial(materials.cortical, 'corticalBone', {
      renderStyle,
      opacity: 0.48,
    });
  }, [materials, renderStyle]);

  useEffect(() => {
    return () => {
      disposeMaterials(Object.values(materials));
    };
  }, [materials]);

  const minY = Math.min(crestY3D, baseY3D);
  const maxY = Math.max(crestY3D, baseY3D);
  const boneH = Math.max(0.08, maxY - minY);
  const boneMidY = (minY + maxY) * 0.5;
  const depthZ = Math.max(0.4, Math.abs(labialBoneZ - palatalBoneZ));
  const midZ = (labialBoneZ + palatalBoneZ) * 0.5;
  const halfWidthX = mesiodistalHalf3D + 0.16;

  // Sagittal cutaway: rear (-X) trabecular + cortical block leaves +X viewing face open
  const rearDepthX = halfWidthX * 0.92;
  const rearCenterX = -rearDepthX * 0.5 - 0.04;

  return (
    <group>
      {/* Rear sagittal cutaway trabecular core */}
      <mesh
        position={[rearCenterX, boneMidY, midZ]}
        material={materials.trabecular}
        raycast={() => undefined}
      >
        <boxGeometry args={[rearDepthX, boneH, depthZ]} />
      </mesh>

      {/* Labial cortical plate cutaway */}
      <mesh
        position={[rearCenterX, boneMidY, labialBoneZ]}
        material={materials.cortical}
        raycast={() => undefined}
      >
        <boxGeometry args={[rearDepthX + 0.02, boneH, 0.065]} />
      </mesh>

      {/* Palatal / Lingual cortical plate cutaway */}
      <mesh
        position={[rearCenterX, boneMidY, palatalBoneZ]}
        material={materials.cortical}
        raycast={() => undefined}
      >
        <boxGeometry args={[rearDepthX + 0.02, boneH, 0.065]} />
      </mesh>

      {/* Active alveolar crest level rim */}
      <Line
        points={[
          [-halfWidthX, crestY3D, labialBoneZ + 0.03],
          [-halfWidthX, crestY3D, palatalBoneZ - 0.03],
          [0.06, crestY3D, palatalBoneZ - 0.03],
          [0.06, crestY3D, labialBoneZ + 0.03],
          [-halfWidthX, crestY3D, labialBoneZ + 0.03],
        ]}
        color="#D6C4A8"
        lineWidth={1.2}
        transparent
        opacity={0.6}
      />

      {/* Healthy crest ghost reference when alveolar bone loss is active */}
      {showHealthyGhost && (
        <Line
          points={[
            [-halfWidthX, healthyCrestY3D, labialBoneZ + 0.04],
            [0.08, healthyCrestY3D, labialBoneZ + 0.04],
            [0.08, healthyCrestY3D, palatalBoneZ - 0.04],
            [-halfWidthX, healthyCrestY3D, palatalBoneZ - 0.04],
            [-halfWidthX, healthyCrestY3D, labialBoneZ + 0.04],
          ]}
          color="#F59E0B"
          lineWidth={1.2}
          dashed
          dashSize={0.08}
          gapSize={0.05}
          transparent
          opacity={0.55}
        />
      )}
    </group>
  );
}

interface ProceduralGingivaCuffProps {
  crestY3D: number;
  alveolarCrestYMm: number;
  rootLengthMm: number;
  coronalSignY: 1 | -1;
  apicalSignY: number;
  mmToWorld: number;
  repFdi: string;
  labialBoneZ: number;
  palatalBoneZ: number;
  mesiodistalHalf3D: number;
  renderStyle: RenderStyle;
}

function ProceduralGingivaCuff({
  crestY3D,
  alveolarCrestYMm,
  rootLengthMm,
  coronalSignY,
  apicalSignY,
  mmToWorld,
  repFdi,
  labialBoneZ,
  palatalBoneZ,
  mesiodistalHalf3D,
  renderStyle,
}: ProceduralGingivaCuffProps) {
  const gingivaMat = useMemo(
    () =>
      createDentalMaterial('gingiva', {
        renderStyle,
        opacity: 0.86,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  useEffect(() => {
    updateDentalMaterial(gingivaMat, 'gingiva', {
      renderStyle,
      opacity: 0.86,
    });
  }, [gingivaMat, renderStyle]);

  useEffect(() => {
    return () => {
      gingivaMat.dispose();
    };
  }, [gingivaMat]);

  const halfWidthX = mesiodistalHalf3D + 0.16;
  const rearDepthX = halfWidthX * 0.92;
  const cutPlaneX = -0.04;

  const { labialGeo, palatalGeo, rearBridgePos, rearBridgeSize } = useMemo(() => {
    const crestMmClamped = clamp(alveolarCrestYMm, 0, rootLengthMm);
    const innerNeckZ = Math.max(
      0.08,
      Math.abs(getRootLabialXMm(crestMmClamped, repFdi)) * mmToWorld + 0.015,
    );

    const marginY = crestY3D + coronalSignY * (1.85 * mmToWorld);
    const shoulderY = crestY3D + coronalSignY * (0.45 * mmToWorld);
    const apicalSkirtY = crestY3D + apicalSignY * (0.72 * mmToWorld);
    const innerBaseY = crestY3D + apicalSignY * (0.35 * mmToWorld);
    const sulcusBaseY = crestY3D + coronalSignY * (0.15 * mmToWorld);

    const extrudeOpts: THREE.ExtrudeGeometryOptions = {
      depth: rearDepthX,
      bevelEnabled: true,
      bevelSize: 0.018,
      bevelThickness: 0.018,
      bevelSegments: 3,
      curveSegments: 12,
    };

    const zOutLabial = Math.max(innerNeckZ + 0.12, labialBoneZ + 0.045);
    const zMidLabial = (innerNeckZ + zOutLabial) * 0.52;
    const labialShape = new THREE.Shape();
    labialShape.moveTo(innerNeckZ, marginY);
    labialShape.quadraticCurveTo(zMidLabial, shoulderY, zOutLabial, crestY3D);
    labialShape.lineTo(zOutLabial + 0.012, apicalSkirtY);
    labialShape.lineTo(innerNeckZ + 0.02, innerBaseY);
    labialShape.lineTo(innerNeckZ, sulcusBaseY);
    labialShape.closePath();

    const zInPalatal = -innerNeckZ;
    const zOutPalatal = Math.min(zInPalatal - 0.12, palatalBoneZ - 0.045);
    const zMidPalatal = (zInPalatal + zOutPalatal) * 0.52;
    const palatalShape = new THREE.Shape();
    palatalShape.moveTo(zInPalatal, marginY);
    palatalShape.quadraticCurveTo(zMidPalatal, shoulderY, zOutPalatal, crestY3D);
    palatalShape.lineTo(zOutPalatal - 0.012, apicalSkirtY);
    palatalShape.lineTo(zInPalatal - 0.02, innerBaseY);
    palatalShape.lineTo(zInPalatal, sulcusBaseY);
    palatalShape.closePath();

    const lGeo = new THREE.ExtrudeGeometry(labialShape, extrudeOpts);
    const pGeo = new THREE.ExtrudeGeometry(palatalShape, extrudeOpts);

    const bridgeDepthZ = Math.max(0.42, zOutLabial - zOutPalatal);
    const bridgeCenterZ = (zOutLabial + zOutPalatal) * 0.5;
    const bridgeHeightY = Math.max(0.08, Math.abs(marginY - apicalSkirtY) * 0.78);
    const bridgeCenterY = (crestY3D + apicalSkirtY) * 0.5 + coronalSignY * (0.25 * mmToWorld);
    const bridgeThicknessX = 0.085;
    const bridgeCenterX = cutPlaneX - rearDepthX + bridgeThicknessX * 0.45;

    return {
      labialGeo: lGeo,
      palatalGeo: pGeo,
      rearBridgePos: [bridgeCenterX, bridgeCenterY, bridgeCenterZ] as [number, number, number],
      rearBridgeSize: [bridgeThicknessX, bridgeHeightY, bridgeDepthZ] as [number, number, number],
    };
  }, [
    alveolarCrestYMm,
    apicalSignY,
    coronalSignY,
    crestY3D,
    cutPlaneX,
    labialBoneZ,
    mmToWorld,
    palatalBoneZ,
    rearDepthX,
    repFdi,
    rootLengthMm,
  ]);

  useEffect(() => {
    return () => {
      labialGeo.dispose();
      palatalGeo.dispose();
    };
  }, [labialGeo, palatalGeo]);

  return (
    <group>
      <mesh
        position={[cutPlaneX, 0, 0]}
        rotation={[0, -Math.PI / 2, 0]}
        geometry={labialGeo}
        material={gingivaMat}
        raycast={() => undefined}
      />
      <mesh
        position={[cutPlaneX, 0, 0]}
        rotation={[0, -Math.PI / 2, 0]}
        geometry={palatalGeo}
        material={gingivaMat}
        raycast={() => undefined}
      />
      <mesh position={rearBridgePos} material={gingivaMat} raycast={() => undefined}>
        <boxGeometry args={rearBridgeSize} />
      </mesh>
    </group>
  );
}

interface PdlStressCollar3DProps {
  output: BracketOutput;
  repFdi: string;
  mmToWorld: number;
  yMmTo3D: (yMm: number) => number;
}

function PdlStressCollar3D({
  output,
  repFdi,
  mmToWorld,
  yMmTo3D,
}: PdlStressCollar3DProps) {
  const segments = useMemo(() => {
    const profile = output.pdlProfile;
    if (profile.length < 2) return [];

    const items: Array<{
      id: string;
      midY3D: number;
      height3D: number;
      rTop: number;
      rBot: number;
      labialColor: string;
      labialOpacity: number;
      lingualColor: string;
      lingualOpacity: number;
    }> = [];

    for (let i = 0; i < profile.length - 1; i++) {
      const a = profile[i]!;
      const b = profile[i + 1]!;
      const yA3D = yMmTo3D(a.yMm);
      const yB3D = yMmTo3D(b.yMm);
      const midY3D = (yA3D + yB3D) * 0.5;
      const height3D = Math.max(0.015, Math.abs(yB3D - yA3D) * 1.03);

      const rA = Math.max(0.055, Math.abs(getRootLabialXMm(a.yMm, repFdi)) * mmToWorld + 0.035);
      const rB = Math.max(0.055, Math.abs(getRootLabialXMm(b.yMm, repFdi)) * mmToWorld + 0.035);
      const rTop = yB3D >= yA3D ? rB : rA;
      const rBot = yB3D >= yA3D ? rA : rB;

      const labStress = (a.labialStress + b.labialStress) * 0.5;
      const lingStress = (a.lingualStress + b.lingualStress) * 0.5;

      const labIntensity = Math.min(1, Math.abs(labStress) / 140);
      const lingIntensity = Math.min(1, Math.abs(lingStress) / 140);

      items.push({
        id: `pdl3d-${i}`,
        midY3D,
        height3D,
        rTop,
        rBot,
        labialColor: labStress >= 0 ? '#E85D4A' : '#38BDF8',
        labialOpacity: 0.24 + labIntensity * 0.64,
        lingualColor: lingStress >= 0 ? '#E85D4A' : '#38BDF8',
        lingualOpacity: 0.24 + lingIntensity * 0.64,
      });
    }

    return items;
  }, [mmToWorld, output.pdlProfile, repFdi, yMmTo3D]);

  return (
    <group>
      {segments.map((seg) => (
        <group key={seg.id} position={[0, seg.midY3D, 0]}>
          {/* Labial (+Z) PDL half-collar */}
          <mesh raycast={() => undefined}>
            <cylinderGeometry
              args={[seg.rTop, seg.rBot, seg.height3D, 16, 1, true, -Math.PI / 2, Math.PI]}
            />
            <meshStandardMaterial
              color={seg.labialColor}
              emissive={seg.labialColor}
              emissiveIntensity={0.28}
              roughness={0.45}
              transparent
              opacity={seg.labialOpacity}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>

          {/* Palatal/Lingual (-Z) PDL half-collar */}
          <mesh raycast={() => undefined}>
            <cylinderGeometry
              args={[seg.rTop, seg.rBot, seg.height3D, 16, 1, true, Math.PI / 2, Math.PI]}
            />
            <meshStandardMaterial
              color={seg.lingualColor}
              emissive={seg.lingualColor}
              emissiveIntensity={0.28}
              roughness={0.45}
              transparent
              opacity={seg.lingualOpacity}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function Bracket3DStage({
  input,
  output,
  toothFdi,
  onWebGLError,
}: Bracket3DStageProps): ReactElement {
  const { t, term } = useT();
  const globalLayers = useSimStore((s) => s.layers);
  const renderStyle = useSimStore((s) => s.renderStyle);

  const [layersOpen, setLayersOpen] = useState(false);
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>('lateral');
  const [layers, setLayers] = useState<BracketLayerState>({
    appliance: true,
    bone: true,
    gingiva: true,
    pdl: true,
    vectors: true,
    preview: true,
  });

  const attachmentMat = useMemo(
    () =>
      createDentalMaterial('enamel', {
        renderStyle,
        tintColor: '#EFE6D5',
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  useEffect(() => {
    updateDentalMaterial(attachmentMat, 'enamel', {
      renderStyle,
      tintColor: '#EFE6D5',
    });
  }, [attachmentMat, renderStyle]);

  useEffect(() => {
    return () => {
      attachmentMat.dispose();
    };
  }, [attachmentMat]);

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

  const solverSpec = getBracketToothSpec(toothFdi);
  const repFdi = solverSpec.fdi;
  const geomSpec = getBracketToothGeometrySpec(repFdi);
  const entry = useMemo(() => getTooth3DEntry(toothFdi), [toothFdi]);

  const totalMm = solverSpec.crownHeightMm + solverSpec.rootLengthMm;
  const maxRawDim =
    Math.max(entry.rawBounds.sizeX, entry.rawBounds.sizeY, entry.rawBounds.sizeZ) || 1;
  const toothHeight3D = (entry.rawBounds.sizeY / maxRawDim) * TOOTH_NORMALIZE_SIZE;
  const mmToWorld = toothHeight3D / totalMm;
  const cejY3D = entry.canonicalFrame.cejNormalizedY * toothHeight3D;
  const coronalSignY = entry.canonicalFrame.coronalSignY;
  const apicalSignY = -coronalSignY;

  const yMmTo3D = useMemo(
    () => (yMm: number) => cejY3D + apicalSignY * yMm * mmToWorld,
    [apicalSignY, cejY3D, mmToWorld],
  );
  const xMmToZ3D = useMemo(() => (xMm: number) => -xMm * mmToWorld, [mmToWorld]);

  const [nx, , nz] = entry.canonicalFrame.labialNormal;
  const mx = entry.mirrorX ? -nx : nx;
  const yawRad = Math.atan2(-mx, nz);
  const baseRotZ = INVERTED_MAXILLARY_VARIANT_PATHS.has(entry.glbPath) ? Math.PI : 0;

  const hx = (entry.rawBounds.sizeX / maxRawDim) * TOOTH_NORMALIZE_SIZE * 0.5;
  const hz = (entry.rawBounds.sizeZ / maxRawDim) * TOOTH_NORMALIZE_SIZE * 0.5;
  const mesiodistalHalf3D = Math.abs(nz) * hx + Math.abs(mx) * hz;

  const cResY3D = yMmTo3D(output.cResYMm);
  const healthyCResY3D = yMmTo3D(solverSpec.healthyCResYMm);
  const crestY3D = yMmTo3D(output.alveolarCrestYMm);
  const healthyCrestY3D = yMmTo3D(solverSpec.healthyCrestYMm);
  const boneBaseY3D = yMmTo3D(solverSpec.rootLengthMm + 2.1);

  const showPreview = layers.preview;
  const dispTranslationZ = showPreview ? -output.previewTranslationMm * mmToWorld : 0;
  const dispRotationX = showPreview
    ? apicalSignY * THREE.MathUtils.degToRad(output.previewDisplacementDeg)
    : 0;

  const transformPoint3D = (yLocal: number, zLocal: number): [number, number, number] => {
    const dy = yLocal - cResY3D;
    const dz = zLocal;
    const cosA = Math.cos(dispRotationX);
    const sinA = Math.sin(dispRotationX);
    const yRot = dy * cosA - dz * sinA;
    const zRot = dy * sinA + dz * cosA;
    return [0, cResY3D + yRot, dispTranslationZ + zRot];
  };

  const bracketY3D = yMmTo3D(geomSpec.bracketYMm);
  const bracketZ3D = xMmToZ3D(geomSpec.bracketXMm) + 0.015;
  const hookY3D = yMmTo3D(geomSpec.bracketYMm + input.powerArmMm);
  const hookZ3D = bracketZ3D + 0.042;

  const worldBracketPos = transformPoint3D(bracketY3D, bracketZ3D + 0.03);
  const worldHookPos = transformPoint3D(hookY3D, hookZ3D);

  // Cortical TAD coordinates (stationary in palatal bone)
  const tadXMm = clamp(input.tadXMm ?? BRACKET_APPLIANCE_DEFAULTS.tadXMm, 3.5, 9.5);
  const tadYMm = clamp(input.tadYMm ?? BRACKET_APPLIANCE_DEFAULTS.tadYMm, 1.5, 13.0);
  const tadPos: [number, number, number] = [0, yMmTo3D(tadYMm), xMmToZ3D(tadXMm)];

  // Force vector 3D orientation & length
  const effRad = THREE.MathUtils.degToRad(output.effectiveAngleDeg);
  const forceDirY = apicalSignY * -Math.sin(effRad);
  const forceDirZ = -Math.cos(effRad);
  const arrowLen3D = 0.48 + ((output.effectiveForceCN - 25) / 175) * 0.72;

  let forceStart: [number, number, number];
  let forceEnd: [number, number, number];
  if (output.applianceMode === 'tad') {
    const dx = tadPos[0] - worldHookPos[0];
    const dy = tadPos[1] - worldHookPos[1];
    const dz = tadPos[2] - worldHookPos[2];
    const tadDist3D = Math.max(0.15, Math.hypot(dx, dy, dz));
    const ux = dx / tadDist3D;
    const uy = dy / tadDist3D;
    const uz = dz / tadDist3D;
    const len = Math.min(arrowLen3D, Math.max(0.22, tadDist3D - 0.14));
    forceStart = [
      worldHookPos[0] + ux * 0.04,
      worldHookPos[1] + uy * 0.04,
      worldHookPos[2] + uz * 0.04,
    ];
    forceEnd = [
      worldHookPos[0] + ux * (0.04 + len),
      worldHookPos[1] + uy * (0.04 + len),
      worldHookPos[2] + uz * (0.04 + len),
    ];
  } else {
    forceEnd = [
      worldHookPos[0],
      worldHookPos[1] - forceDirY * 0.05,
      worldHookPos[2] - forceDirZ * 0.05,
    ];
    forceStart = [
      worldHookPos[0],
      worldHookPos[1] - forceDirY * (arrowLen3D + 0.05),
      worldHookPos[2] - forceDirZ * (arrowLen3D + 0.05),
    ];
  }

  // Dynamic world-space clipping plane for the thermoformed clear aligner shell along the rotated CEJ
  const alignerClipPlanes = useMemo(() => {
    const cejPointLocalY = cejY3D + 0.03 * apicalSignY;
    const dy = cejPointLocalY - cResY3D;
    const cosA = Math.cos(dispRotationX);
    const sinA = Math.sin(dispRotationX);
    const pWorld = new THREE.Vector3(0, cResY3D + dy * cosA, dispTranslationZ + dy * sinA);
    const nWorld = new THREE.Vector3(0, coronalSignY, 0)
      .applyAxisAngle(new THREE.Vector3(1, 0, 0), dispRotationX)
      .normalize();
    return [new THREE.Plane().setFromNormalAndCoplanarPoint(nWorld, pWorld)];
  }, [apicalSignY, cResY3D, cejY3D, coronalSignY, dispRotationX, dispTranslationZ]);

  const cRotMaxMm = solverSpec.rootLengthMm + 2.5;
  const cRotFinite = output.cRotYMm !== null && Number.isFinite(output.cRotYMm);
  const cRotClampedMm =
    cRotFinite && output.cRotYMm !== null ? clamp(output.cRotYMm, -12.0, cRotMaxMm) : null;
  const cRotY3D = cRotClampedMm !== null ? yMmTo3D(cRotClampedMm) : null;
  const cRotBaseLabel = term(t.bracket.viewer3d.labels.cRot);
  const cRotLabelText = useMemo(() => {
    if (output.cRotYMm === null || !Number.isFinite(output.cRotYMm)) return '';
    if (output.cRotYMm > cRotMaxMm) {
      return `${apicalSignY > 0 ? '↑' : '↓'} ${cRotBaseLabel}`;
    }
    if (output.cRotYMm < -12.0) {
      return `${apicalSignY > 0 ? '↓' : '↑'} ${cRotBaseLabel}`;
    }
    return cRotBaseLabel;
  }, [apicalSignY, cRotBaseLabel, cRotMaxMm, output.cRotYMm]);

  const showRestGhost =
    showPreview &&
    (Math.abs(output.previewDisplacementDeg) > 0.25 || output.previewTranslationMm > 0.06);

  const showBone = layers.bone && globalLayers.bone;
  const showGingiva = layers.gingiva && globalLayers.softTissue;
  const showPdl = layers.pdl && globalLayers.vectors;
  const showVectors = layers.vectors && globalLayers.vectors;
  const showLabels = globalLayers.labels && layers.vectors;

  const netMomentAbs = Math.abs(output.netMomentCNmm);
  const showNetMomentArc = netMomentAbs >= 15;
  const netMomentArcRad = clamp(0.7 + (netMomentAbs / 1200) * 1.65, 0.7, 2.35);
  const netMomentSign: 1 | -1 =
    (output.netMomentCNmm >= 0 ? 1 : -1) * apicalSignY >= 0 ? 1 : -1;

  const cameraPresets = useMemo(() => buildCameraPresets(coronalSignY), [coronalSignY]);

  const toggleLayer = (key: keyof BracketLayerState) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const isCustomized =
    !layers.appliance ||
    !layers.bone ||
    !layers.gingiva ||
    !layers.pdl ||
    !layers.vectors ||
    !layers.preview;

  const attachmentEnabled =
    typeof input.attachmentEnabled === 'boolean'
      ? input.attachmentEnabled
      : BRACKET_APPLIANCE_DEFAULTS.attachmentEnabled;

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
          className="absolute right-0 top-full mt-1.5 z-30 w-60 rounded-[var(--radius-md)] border border-[var(--stage-border)] bg-[rgba(17,19,24,0.97)] p-2 shadow-xl backdrop-blur-sm"
        >
          <div className="px-1 pb-1 mb-1 border-b border-[var(--stage-border)] text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--stage-ink-muted)]">
            {t.shell.viewer3d.toolsLabel}
          </div>
          <div className="flex flex-col gap-0.5">
            {(
              [
                ['appliance', term(t.bracket.viewer3d.applianceLayer)],
                ['bone', term(t.bracket.viewer3d.boneLayer)],
                ['gingiva', term(t.bracket.viewer3d.gingivaLayer)],
                ['pdl', term(t.bracket.viewer3d.pdlLayer)],
                ['vectors', term(t.bracket.viewer3d.vectorsLayer)],
                ['preview', term(t.bracket.viewer3d.togglePreview)],
              ] as const
            ).map(([key, label]) => {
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
                    {label}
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

  const labialBoneZ = xMmToZ3D(geomSpec.labialOuterBoneXMm);
  const palatalBoneZ = xMmToZ3D(geomSpec.lingualOuterBoneXMm);
  const momentArcColor = output.netMomentCNmm >= 0 ? '#FBBF24' : '#38BDF8';
  const momentLabelPos: [number, number, number] = [
    0.16,
    cResY3D + 0.34 * apicalSignY,
    -0.54,
  ];
  const cResLabelLocalPos: [number, number, number] = [
    0.56,
    0,
    Math.max(0.68, labialBoneZ * 0.78),
  ];
  const cRotLabelLocalPos: [number, number, number] = [
    -0.64,
    0,
    Math.min(-0.82, palatalBoneZ * 0.92),
  ];
  const forceLabelPos: [number, number, number] =
    output.applianceMode === 'tad'
      ? [
          forceEnd[0] + 0.28,
          forceEnd[1] + 0.22 * coronalSignY,
          forceEnd[2] - 0.14,
        ]
      : [
          forceEnd[0] + 0.24,
          forceEnd[1] + 0.22 * coronalSignY,
          forceEnd[2] + 0.26,
        ];

  return (
    <Dental3DViewer
      defaultPreset="lateral"
      presets={cameraPresets}
      activePreset={cameraPreset}
      onPresetChange={(p) => setCameraPreset(p === 'reset' ? 'lateral' : p)}
      onWebGLError={onWebGLError}
      toolsOverlay={toolsOverlay}
      simulatedNotice={term(t.bracket.viewer3d.simulatedNotice)}
      showContactShadows={false}
    >
      <group>
        {/* Translucent Alveolar Bone Cutaway Block (scales dynamically with boneHeightPct) */}
        {showBone && (
          <AlveolarBoneCutaway
            crestY3D={crestY3D}
            baseY3D={boneBaseY3D}
            healthyCrestY3D={healthyCrestY3D}
            labialBoneZ={labialBoneZ}
            palatalBoneZ={palatalBoneZ}
            mesiodistalHalf3D={mesiodistalHalf3D}
            showHealthyGhost={input.boneHeightPct < 98}
            renderStyle={renderStyle}
          />
        )}

        {/* Contoured Cervical Gingival Collar/Cuff at Alveolar Crest / CEJ Transition */}
        {showGingiva && (
          <ProceduralGingivaCuff
            crestY3D={crestY3D}
            alveolarCrestYMm={output.alveolarCrestYMm}
            rootLengthMm={solverSpec.rootLengthMm}
            coronalSignY={coronalSignY}
            apicalSignY={apicalSignY}
            mmToWorld={mmToWorld}
            repFdi={repFdi}
            labialBoneZ={labialBoneZ}
            palatalBoneZ={palatalBoneZ}
            mesiodistalHalf3D={mesiodistalHalf3D}
            renderStyle={renderStyle}
          />
        )}

        {/* Rest-position Ghost Tooth when illustrative movement preview is displaced */}
        {showRestGhost && (
          <AnatomicalModel
            url={entry.glbPath}
            rotation={[0, yawRad, baseRotZ]}
            mirrorX={entry.mirrorX}
            normalizeSize={TOOTH_NORMALIZE_SIZE}
            tissueType="enamel"
            tintColor="#94A3B8"
            opacity={0.2}
            xray
            nonInteractive
          />
        )}

        {/* Displaced Tooth + Coronal Appliance pivoting around C_res */}
        <group position={[0, cResY3D, dispTranslationZ]} rotation={[dispRotationX, 0, 0]}>
          <group position={[0, -cResY3D, 0]}>
            <AnatomicalModel
              url={entry.glbPath}
              rotation={[0, yawRad, baseRotZ]}
              mirrorX={entry.mirrorX}
              normalizeSize={TOOTH_NORMALIZE_SIZE}
              tissueType="enamel"
              opacity={showPdl ? 0.9 : 1}
              nonInteractive
            />

            {/* Procedural Coronal Appliance: Bracket / Power-Arm or Clear Aligner */}
            {layers.appliance &&
              (output.applianceMode === 'aligner' ? (
                <group>
                  <AnatomicalModel
                    url={entry.glbPath}
                    rotation={[0, yawRad, baseRotZ]}
                    mirrorX={entry.mirrorX}
                    normalizeSize={TOOTH_NORMALIZE_SIZE * 1.075}
                    tissueType="alignerResin"
                    clippingPlanes={alignerClipPlanes}
                    nonInteractive
                  />
                  {attachmentEnabled && (
                    <mesh
                      position={[0, bracketY3D, bracketZ3D + 0.014]}
                      rotation={[0.14, 0, 0]}
                      material={attachmentMat}
                      raycast={() => undefined}
                    >
                      <boxGeometry args={[0.13, 0.19, 0.052]} />
                    </mesh>
                  )}
                </group>
              ) : (
                <ProceduralBracketAppliance
                  bracketY3D={bracketY3D}
                  bracketZ3D={bracketZ3D}
                  hookY3D={hookY3D}
                  hookZ3D={hookZ3D}
                  powerArmMm={input.powerArmMm}
                  mesiodistalHalf3D={mesiodistalHalf3D}
                  apicalSignY={apicalSignY}
                  renderStyle={renderStyle}
                />
              ))}
          </group>
        </group>

        {/* Stationary Cortical TAD Miniscrew (in palatal alveolar bone) */}
        {layers.appliance && output.applianceMode === 'tad' && (
          <ProceduralTadMiniscrew
            tadPos={tadPos}
            hookPos={worldHookPos}
            renderStyle={renderStyle}
          />
        )}

        {/* PDL Compression (#E85D4A) / Tension (#38BDF8) Stress Collar */}
        {showPdl && (
          <PdlStressCollar3D
            output={output}
            repFdi={repFdi}
            mmToWorld={mmToWorld}
            yMmTo3D={yMmTo3D}
          />
        )}

        {/* 3D Biomechanical Vectors, Moment Arc, C_res & C_rot */}
        {showVectors && (
          <group>
            {/* Force Vector F Arrow (amber) */}
            <Arrow3D start={forceStart} end={forceEnd} color="#F59E0B" />

            {showLabels && (
              <group>
                <Line
                  points={[forceEnd, forceLabelPos]}
                  color="#F59E0B"
                  lineWidth={1}
                  transparent
                  opacity={0.55}
                />
                <SpriteLabel3D
                  position={forceLabelPos}
                  text={term(t.bracket.viewer3d.labels.force)}
                  color="#F59E0B"
                  borderColor="rgba(245, 158, 11, 0.65)"
                  bgColor="rgba(17, 19, 24, 0.92)"
                  scale={0.22}
                />
              </group>
            )}

            {/* Net Moment Arc M at C_res (from output.netMomentCNmm) */}
            {showNetMomentArc && (
              <group>
                <MomentArc3D
                  center={[0, cResY3D, 0]}
                  radius={0.36}
                  arcRad={netMomentArcRad}
                  directionSign={netMomentSign}
                  color={momentArcColor}
                />
                {showLabels && (
                  <group>
                    <Line
                      points={[
                        [0, cResY3D + 0.2 * apicalSignY, -0.31],
                        momentLabelPos,
                      ]}
                      color={momentArcColor}
                      lineWidth={1}
                      transparent
                      opacity={0.55}
                    />
                    <SpriteLabel3D
                      position={momentLabelPos}
                      text={term(t.bracket.viewer3d.labels.moment)}
                      color={momentArcColor}
                      borderColor={
                        output.netMomentCNmm >= 0
                          ? 'rgba(251, 191, 36, 0.65)'
                          : 'rgba(56, 189, 248, 0.65)'
                      }
                      bgColor="rgba(17, 19, 24, 0.92)"
                      scale={0.22}
                    />
                  </group>
                )}
              </group>
            )}

            {/* Applied Counter-Moment Couple Arc at Bracket (when counterMomentCNmm > 0) */}
            {input.counterMomentCNmm > 0 && (
              <MomentArc3D
                center={worldBracketPos}
                radius={0.18}
                arcRad={clamp(0.75 + (input.counterMomentCNmm / 1500) * 1.4, 0.75, 2.15)}
                directionSign={apicalSignY >= 0 ? -1 : 1}
                color="#38BDF8"
                opacity={0.45 + Math.min(0.55, input.counterMomentCNmm / 1500)}
              />
            )}

            {/* C_res Shift Guide from Healthy Reference */}
            {output.cResShiftFromHealthyMm > 0.15 && (
              <group>
                <mesh position={[0, healthyCResY3D, 0]} raycast={() => undefined}>
                  <sphereGeometry args={[0.036, 12, 12]} />
                  <meshStandardMaterial color="#9BA1AE" transparent opacity={0.55} />
                </mesh>
                <Line
                  points={[
                    [0, healthyCResY3D, 0],
                    [0, cResY3D, 0],
                  ]}
                  color="#F59E0B"
                  lineWidth={1.3}
                  dashed
                  dashSize={0.05}
                  gapSize={0.03}
                  transparent
                  opacity={0.75}
                />
              </group>
            )}

            {/* Center of Resistance (C_res) — Amber Sphere & Mesiodistal Axis */}
            <group position={[0, cResY3D, 0]}>
              <mesh raycast={() => undefined}>
                <sphereGeometry args={[0.068, 20, 20]} />
                <meshStandardMaterial
                  color="#F59E0B"
                  emissive="#F59E0B"
                  emissiveIntensity={0.48}
                  roughness={0.25}
                />
              </mesh>
              <mesh rotation={[0, 0, Math.PI / 2]} raycast={() => undefined}>
                <cylinderGeometry args={[0.008, 0.008, 1.05, 8]} />
                <meshStandardMaterial
                  color="#F59E0B"
                  emissive="#F59E0B"
                  emissiveIntensity={0.25}
                  transparent
                  opacity={0.78}
                />
              </mesh>
              {showLabels && (
                <group>
                  <Line
                    points={[[0.46, 0, 0], cResLabelLocalPos]}
                    color="#F59E0B"
                    lineWidth={1}
                    transparent
                    opacity={0.55}
                  />
                  <SpriteLabel3D
                    position={cResLabelLocalPos}
                    text={term(t.bracket.viewer3d.labels.cRes)}
                    color="#F59E0B"
                    borderColor="rgba(245, 158, 11, 0.65)"
                    bgColor="rgba(17, 19, 24, 0.92)"
                    scale={0.22}
                  />
                </group>
              )}
            </group>

            {/* Center of Rotation (C_rot) — Cyan Sphere & Rotation Axis */}
            {cRotY3D !== null && (
              <group position={[0, cRotY3D, 0]}>
                <mesh raycast={() => undefined}>
                  <sphereGeometry args={[0.056, 20, 20]} />
                  <meshStandardMaterial
                    color="#38BDF8"
                    emissive="#38BDF8"
                    emissiveIntensity={0.48}
                    roughness={0.25}
                  />
                </mesh>
                <mesh rotation={[0, 0, Math.PI / 2]} raycast={() => undefined}>
                  <cylinderGeometry args={[0.009, 0.009, 1.25, 8]} />
                  <meshStandardMaterial
                    color="#38BDF8"
                    emissive="#38BDF8"
                    emissiveIntensity={0.28}
                    transparent
                    opacity={0.82}
                  />
                </mesh>
                {showLabels && (
                  <group>
                    <Line
                      points={[[-0.56, 0, 0], cRotLabelLocalPos]}
                      color="#38BDF8"
                      lineWidth={1}
                      transparent
                      opacity={0.55}
                    />
                    <SpriteLabel3D
                      position={cRotLabelLocalPos}
                      text={cRotLabelText}
                      color="#38BDF8"
                      borderColor="rgba(56, 189, 248, 0.65)"
                      bgColor="rgba(17, 19, 24, 0.92)"
                      scale={0.22}
                    />
                  </group>
                )}
              </group>
            )}
          </group>
        )}
      </group>
    </Dental3DViewer>
  );
}

export default Bracket3DStage;
