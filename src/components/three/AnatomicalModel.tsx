import { useEffect, useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import type { ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { useSimStore } from '../../store/useSimStore';
import {
  createDentalMaterial,
  updateDentalMaterial,
  type DentalTissueType,
} from './dentalMaterials';

useGLTF.setDecoderPath('/draco/');

type GltfExtendLoader = NonNullable<Parameters<typeof useGLTF>[3]>;
export type DentalGltfLoader = Parameters<GltfExtendLoader>[0];

export function configureDentalGltfLoader(loader: DentalGltfLoader): void {
  loader.setMeshoptDecoder(MeshoptDecoder);
}

export interface AnatomicalModelProps {
  url: string;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number | [number, number, number];
  mirrorX?: boolean;
  /** Normalize longest Box3 side to this world size before applying scale (default 1.0) */
  normalizeSize?: number;
  selected?: boolean;
  hovered?: boolean;
  opacity?: number;
  tintColor?: string;
  emissiveColor?: string;
  emissiveIntensity?: number;
  wireframe?: boolean;
  xray?: boolean;
  visible?: boolean;
  /** Optional world-space clipping planes for cross-section / alveolar bone cutaways */
  clippingPlanes?: THREE.Plane[];
  /** Disable raycast interception (useful for translucent anatomical context layers) */
  nonInteractive?: boolean;
  /** Optional calibrated PBR tissue upgrade for opaque single-material meshes */
  tissueType?: DentalTissueType;
  /** Fade mesh to translucent ghost (~18% opacity) when bone/gum ghosting is active */
  ghosted?: boolean;
  onClick?: (e: ThreeEvent<MouseEvent>) => void;
  onPointerOver?: (e: ThreeEvent<PointerEvent>) => void;
  onPointerOut?: (e: ThreeEvent<PointerEvent>) => void;
}

interface ClonedMaterialRecord {
  mat: THREE.Material;
  physicalTissue: DentalTissueType | null;
  baseColor: THREE.Color | null;
  baseEmissive: THREE.Color | null;
  baseEmissiveIntensity: number;
  baseOpacity: number;
  baseTransparent: boolean;
  baseWireframe: boolean;
  baseDepthWrite: boolean;
  baseAlphaTest: number;
}

const NOOP_RAYCAST = () => undefined;

function isDistinctCanalOrTransparentMaterial(src: THREE.Material): boolean {
  if (src.transparent || (typeof src.opacity === 'number' && src.opacity < 0.98)) {
    return true;
  }
  const std = src as THREE.MeshStandardMaterial;
  if ('color' in std && std.color instanceof THREE.Color) {
    const hsl = { h: 0, s: 0, l: 0 };
    std.color.getHSL(hsl);
    // Preserve vivid non-ivory hues (e.g., red root-canal sub-meshes in two_canals)
    if (hsl.s > 0.45 && std.color.r > std.color.g + 0.15) {
      return true;
    }
  }
  return false;
}

function cloneSingleMaterial(
  src: THREE.Material,
  tissueType?: DentalTissueType,
): ClonedMaterialRecord {
  if (tissueType && !isDistinctCanalOrTransparentMaterial(src)) {
    const physical = createDentalMaterial(tissueType);
    return {
      mat: physical,
      physicalTissue: tissueType,
      baseColor: physical.color.clone(),
      baseEmissive: physical.emissive.clone(),
      baseEmissiveIntensity: physical.emissiveIntensity,
      baseOpacity: physical.opacity,
      baseTransparent: physical.transparent,
      baseWireframe: physical.wireframe,
      baseDepthWrite: physical.depthWrite,
      baseAlphaTest: physical.alphaTest,
    };
  }

  const cloned = src.clone();
  cloned.side = THREE.DoubleSide;

  const std = cloned as THREE.MeshStandardMaterial;
  const hasColor = 'color' in std && std.color instanceof THREE.Color;
  const hasEmissive = 'emissive' in std && std.emissive instanceof THREE.Color;
  const hasWireframe = 'wireframe' in std && typeof std.wireframe === 'boolean';

  return {
    mat: cloned,
    physicalTissue: null,
    baseColor: hasColor ? std.color.clone() : null,
    baseEmissive: hasEmissive ? std.emissive.clone() : null,
    baseEmissiveIntensity:
      'emissiveIntensity' in std && typeof std.emissiveIntensity === 'number'
        ? std.emissiveIntensity
        : 0,
    baseOpacity: typeof cloned.opacity === 'number' ? cloned.opacity : 1,
    baseTransparent: Boolean(cloned.transparent),
    baseWireframe: hasWireframe ? std.wireframe : false,
    baseDepthWrite: typeof cloned.depthWrite === 'boolean' ? cloned.depthWrite : true,
    baseAlphaTest: typeof cloned.alphaTest === 'number' ? cloned.alphaTest : 0,
  };
}

export function AnatomicalModel({
  url,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  mirrorX = false,
  normalizeSize = 1.0,
  selected = false,
  hovered = false,
  opacity = 1,
  tintColor,
  emissiveColor,
  emissiveIntensity,
  wireframe = false,
  xray = false,
  visible = true,
  clippingPlanes,
  nonInteractive = false,
  tissueType,
  ghosted = false,
  onClick,
  onPointerOver,
  onPointerOut,
}: AnatomicalModelProps) {
  const renderStyle = useSimStore((s) => s.renderStyle);
  const gltf = useGLTF(url, '/draco/', false, configureDentalGltfLoader);

  const { cloned, clonedMaterials, center, maxDim, meshList } = useMemo(() => {
    const root = gltf.scene.clone(true);
    root.updateMatrixWorld(true);

    const materials: ClonedMaterialRecord[] = [];
    const meshes: Array<{ mesh: THREE.Mesh; origRaycast: THREE.Mesh['raycast'] }> = [];

    root.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        meshes.push({ mesh: obj, origRaycast: obj.raycast });
        const srcMat = obj.material;
        if (Array.isArray(srcMat)) {
          const nextMats = srcMat.map((m) => {
            const rec = cloneSingleMaterial(m, tissueType);
            materials.push(rec);
            return rec.mat;
          });
          obj.material = nextMats;
        } else if (srcMat) {
          const rec = cloneSingleMaterial(srcMat, tissueType);
          materials.push(rec);
          obj.material = rec.mat;
        }
      }
    });

    const box = new THREE.Box3().setFromObject(root);
    const sizeVec = new THREE.Vector3();
    const centerVec = new THREE.Vector3();
    box.getSize(sizeVec);
    box.getCenter(centerVec);

    const longest = Math.max(sizeVec.x, sizeVec.y, sizeVec.z);

    return {
      cloned: root,
      clonedMaterials: materials,
      center: centerVec,
      maxDim: longest > 1e-6 ? longest : 1,
      meshList: meshes,
    };
  }, [gltf.scene, tissueType]);

  // Dispose ONLY cloned materials — never dispose shared BufferGeometry from useGLTF cache
  useEffect(() => {
    return () => {
      for (const record of clonedMaterials) {
        record.mat.dispose();
      }
    };
  }, [clonedMaterials]);

  // Toggle raycast interception for non-interactive context meshes
  useEffect(() => {
    for (const item of meshList) {
      item.mesh.raycast = nonInteractive ? NOOP_RAYCAST : item.origRaycast;
    }
  }, [meshList, nonInteractive]);

  // Apply RenderStyle, tint, selection, hover, opacity, wireframe, xray & clipping planes
  useEffect(() => {
    const isRadiograph = renderStyle === 'radiograph' || xray;
    const isBlueprint = renderStyle === 'blueprint' || wireframe;
    const isFocus = renderStyle === 'focus';

    for (const rec of clonedMaterials) {
      if (rec.physicalTissue && rec.mat instanceof THREE.MeshPhysicalMaterial) {
        updateDentalMaterial(rec.mat, rec.physicalTissue, {
          renderStyle,
          selected,
          hovered,
          ghosted,
          opacity,
          tintColor,
          emissiveColor,
          emissiveIntensity,
          wireframe,
          xray,
          clippingPlanes,
        });
        continue;
      }

      const mat = rec.mat;
      const std = mat as THREE.MeshStandardMaterial;

      // 1. Reset to cloned baseline
      mat.side = THREE.DoubleSide;
      mat.opacity = rec.baseOpacity;
      mat.transparent = rec.baseTransparent;
      mat.depthWrite = rec.baseDepthWrite;
      mat.alphaTest = rec.baseAlphaTest;

      if (rec.baseColor && 'color' in std && std.color instanceof THREE.Color) {
        std.color.copy(rec.baseColor);
      }
      if (rec.baseEmissive && 'emissive' in std && std.emissive instanceof THREE.Color) {
        std.emissive.copy(rec.baseEmissive);
      }
      if ('emissiveIntensity' in std) {
        std.emissiveIntensity = rec.baseEmissiveIntensity;
      }
      if ('wireframe' in std) {
        std.wireframe = rec.baseWireframe;
      }

      // 2. Optional cortical/specimen tint
      if (tintColor && 'color' in std && std.color instanceof THREE.Color) {
        std.color.set(tintColor);
      }

      // 3. RenderStyle visual adaptation
      if (isBlueprint) {
        if ('wireframe' in std) {
          std.wireframe = true;
        }
        if ('color' in std && std.color instanceof THREE.Color) {
          std.color.set('#BAE6FD');
        }
        if ('emissive' in std && std.emissive instanceof THREE.Color) {
          std.emissive.set('#38BDF8');
          std.emissiveIntensity = 0.2;
        }
      } else if (isRadiograph) {
        if ('color' in std && std.color instanceof THREE.Color) {
          const lum = std.color.r * 0.299 + std.color.g * 0.587 + std.color.b * 0.114;
          const boosted = Math.min(1, lum * 0.65 + 0.38);
          std.color.setRGB(boosted * 0.88, boosted * 0.94, boosted);
        }
        mat.transparent = true;
        mat.opacity = Math.min(rec.baseOpacity, 0.46) * opacity;
        mat.depthWrite = false;
        if ('emissive' in std && std.emissive instanceof THREE.Color) {
          std.emissive.set('#94A3B8');
          std.emissiveIntensity = 0.14;
        }
      } else if (isFocus) {
        const focusOpacity = selected ? 0.9 : 0.32;
        const targetOpacity = Math.min(rec.baseOpacity, focusOpacity) * opacity;
        if (targetOpacity < 0.99) {
          mat.transparent = true;
          mat.opacity = targetOpacity;
          mat.depthWrite = false;
        }
      }

      // 4. Explicit opacity or ghosted override (if not already lowered by radiograph/focus)
      if (!isRadiograph && !isFocus && (ghosted || opacity < 0.999)) {
        const effOpacity = ghosted ? Math.min(opacity, 0.18) : opacity;
        mat.transparent = true;
        mat.opacity = rec.baseOpacity * effOpacity;
        mat.depthWrite = mat.opacity >= 0.98;
      }

      // 5. Explicit wireframe override
      if (wireframe && 'wireframe' in std) {
        std.wireframe = true;
      }

      // 6. Selection / hover / explicit emissive accent
      if ('emissive' in std && std.emissive instanceof THREE.Color) {
        if (emissiveColor) {
          std.emissive.set(emissiveColor);
          std.emissiveIntensity = emissiveIntensity ?? 0.35;
        } else if (selected) {
          std.emissive.set('#F59E0B');
          std.emissiveIntensity = hovered ? 0.52 : 0.4;
        } else if (hovered) {
          std.emissive.set('#FBBF24');
          std.emissiveIntensity = 0.22;
        }
      }

      // 7. World-space clipping planes (for cross-section & alveolar bone cutaways)
      mat.clippingPlanes = clippingPlanes && clippingPlanes.length > 0 ? clippingPlanes : null;
      mat.clipShadows = Boolean(clippingPlanes && clippingPlanes.length > 0);
      mat.needsUpdate = true;
    }
  }, [
    clonedMaterials,
    renderStyle,
    tintColor,
    opacity,
    wireframe,
    xray,
    selected,
    hovered,
    emissiveColor,
    emissiveIntensity,
    clippingPlanes,
    ghosted,
  ]);

  const normScale = normalizeSize / maxDim;
  const [sx, sy, sz] = Array.isArray(scale) ? scale : [scale, scale, scale];
  const outerScale: [number, number, number] = [mirrorX ? -sx : sx, sy, sz];

  return (
    <group position={position} rotation={rotation} scale={outerScale} visible={visible}>
      <group scale={normScale}>
        <primitive
          object={cloned}
          position={[-center.x, -center.y, -center.z]}
          onClick={nonInteractive ? undefined : onClick}
          onPointerOver={nonInteractive ? undefined : onPointerOver}
          onPointerOut={nonInteractive ? undefined : onPointerOut}
        />
      </group>
    </group>
  );
}
