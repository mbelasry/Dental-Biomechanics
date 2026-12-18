import * as THREE from 'three';
import type { DiscState, RenderStyle } from '../../engine/types';

export type DentalTissueType =
  | 'enamel'
  | 'gingiva'
  | 'corticalBone'
  | 'trabecularBone'
  | 'dentin'
  | 'pulp'
  | 'stainlessSteel'
  | 'titanium'
  | 'alignerResin'
  | 'articularDisc';

export interface DentalMaterialOptions {
  renderStyle?: RenderStyle; // 'specimen' | 'radiograph' | 'blueprint' | 'focus'
  selected?: boolean;
  hovered?: boolean;
  ghosted?: boolean; // true -> ~0.18 opacity, transparent, depthWrite: false
  ghostOpacity?: number; // default 0.18
  opacity?: number; // explicit override 0..1
  tintColor?: string;
  emissiveColor?: string;
  emissiveIntensity?: number;
  wireframe?: boolean;
  xray?: boolean;
  clippingPlanes?: THREE.Plane[];
  discState?: DiscState; // for 'articularDisc'
  isDiscRecaptured?: boolean;
  isClickZone?: boolean;
}

export interface DentalPbrPreset {
  color: string;
  roughness: number;
  metalness: number;
  clearcoat?: number;
  clearcoatRoughness?: number;
  ior?: number;
  envMapIntensity?: number;
  sheen?: number;
  sheenColor?: string;
  emissive?: string;
  emissiveIntensity?: number;
  transparent?: boolean;
  opacity?: number;
  depthWrite?: boolean;
}

export const DENTAL_PBR_PRESETS: Record<DentalTissueType, DentalPbrPreset> = {
  enamel: {
    color: '#F5F1E8',
    roughness: 0.16,
    metalness: 0.0,
    clearcoat: 0.9,
    clearcoatRoughness: 0.12,
    ior: 1.54,
    envMapIntensity: 1.15,
    sheen: 0.12,
    sheenColor: '#EAE0CC',
  },
  gingiva: {
    color: '#D9837D',
    roughness: 0.28,
    metalness: 0.0,
    clearcoat: 0.65,
    clearcoatRoughness: 0.22,
    ior: 1.4,
    envMapIntensity: 1.05,
  },
  corticalBone: {
    color: '#DDD4C4',
    roughness: 0.72,
    metalness: 0.02,
    clearcoat: 0.06,
    clearcoatRoughness: 0.6,
    envMapIntensity: 0.85,
  },
  trabecularBone: {
    color: '#B59B78',
    roughness: 0.84,
    metalness: 0.02,
    envMapIntensity: 0.7,
  },
  dentin: {
    color: '#E4D2A8',
    roughness: 0.48,
    metalness: 0.0,
    clearcoat: 0.1,
    clearcoatRoughness: 0.45,
    envMapIntensity: 0.85,
  },
  pulp: {
    color: '#C85A53',
    roughness: 0.35,
    metalness: 0.02,
    emissive: '#7F1D1D',
    emissiveIntensity: 0.2,
    envMapIntensity: 0.9,
  },
  stainlessSteel: {
    color: '#E5E7EB',
    metalness: 0.92,
    roughness: 0.18,
    clearcoat: 0.25,
    clearcoatRoughness: 0.15,
    envMapIntensity: 1.35,
  },
  titanium: {
    color: '#B8C4CE',
    metalness: 0.88,
    roughness: 0.25,
    envMapIntensity: 1.25,
  },
  alignerResin: {
    color: '#BAE6FD',
    roughness: 0.12,
    metalness: 0.0,
    clearcoat: 0.95,
    clearcoatRoughness: 0.08,
    ior: 1.49,
    transparent: true,
    opacity: 0.32,
    depthWrite: false,
    envMapIntensity: 1.4,
  },
  articularDisc: {
    color: '#7DD3FC',
    roughness: 0.24,
    metalness: 0.02,
    clearcoat: 0.75,
    clearcoatRoughness: 0.18,
    transparent: true,
    opacity: 0.84,
    depthWrite: false,
    emissive: '#0284C7',
    emissiveIntensity: 0.24,
    envMapIntensity: 1.1,
  },
};

function resolveDiscVisuals(opts: DentalMaterialOptions): {
  color: string;
  emissive: string;
  emissiveIntensity: number;
} {
  if (opts.discState === 'closed_lock') {
    return {
      color: '#EF4444',
      emissive: '#991B1B',
      emissiveIntensity: 0.42,
    };
  }
  if (opts.discState === 'ddwr' && !opts.isDiscRecaptured) {
    return {
      color: '#F59E0B',
      emissive: '#B45309',
      emissiveIntensity: opts.isClickZone ? 0.65 : 0.34,
    };
  }
  return {
    color: '#7DD3FC',
    emissive: '#0284C7',
    emissiveIntensity: 0.24,
  };
}

export function createDentalMaterial(
  tissue: DentalTissueType,
  opts: DentalMaterialOptions = {},
): THREE.MeshPhysicalMaterial {
  const mat = new THREE.MeshPhysicalMaterial({
    side: THREE.DoubleSide,
  });
  updateDentalMaterial(mat, tissue, opts);
  return mat;
}

export function updateDentalMaterial(
  mat: THREE.MeshPhysicalMaterial,
  tissue: DentalTissueType,
  opts: DentalMaterialOptions = {},
): void {
  const preset = DENTAL_PBR_PRESETS[tissue];
  const renderStyle = opts.renderStyle ?? 'specimen';
  const isRadiograph = renderStyle === 'radiograph' || Boolean(opts.xray);
  const isBlueprint = renderStyle === 'blueprint' || Boolean(opts.wireframe);
  const isFocus = renderStyle === 'focus';

  const baseOpacity = preset.opacity ?? 1;
  const baseTransparent = Boolean(preset.transparent);
  const baseDepthWrite = preset.depthWrite ?? !baseTransparent;
  const explicitOpacity = opts.opacity ?? 1;

  // 1. Reset calibrated baseline
  mat.side = THREE.DoubleSide;
  mat.color.set(opts.tintColor ?? preset.color);
  mat.roughness = preset.roughness;
  mat.metalness = preset.metalness;
  mat.clearcoat = preset.clearcoat ?? 0;
  mat.clearcoatRoughness = preset.clearcoatRoughness ?? 0.2;
  mat.ior = preset.ior ?? 1.5;
  mat.envMapIntensity = preset.envMapIntensity ?? 1.0;
  mat.sheen = preset.sheen ?? 0;
  mat.sheenColor.set(preset.sheenColor ?? '#FFFFFF');
  mat.wireframe = false;

  if (tissue === 'articularDisc') {
    const discVisual = resolveDiscVisuals(opts);
    mat.color.set(opts.tintColor ?? discVisual.color);
    mat.emissive.set(discVisual.emissive);
    mat.emissiveIntensity = discVisual.emissiveIntensity;
  } else {
    mat.emissive.set(preset.emissive ?? '#000000');
    mat.emissiveIntensity = preset.emissiveIntensity ?? 0;
  }

  mat.transparent = baseTransparent;
  mat.opacity = baseOpacity;
  mat.depthWrite = baseDepthWrite;

  // 2. RenderStyle adaptation
  if (isBlueprint) {
    mat.wireframe = true;
    mat.color.set('#BAE6FD');
    mat.emissive.set('#38BDF8');
    mat.emissiveIntensity = 0.22;
    mat.clearcoat = 0;
    mat.sheen = 0;
    if (opts.ghosted) {
      mat.transparent = true;
      mat.opacity = opts.ghostOpacity ?? 0.18;
      mat.depthWrite = false;
    } else if (explicitOpacity < 0.999) {
      mat.transparent = true;
      mat.opacity = baseOpacity * explicitOpacity;
      mat.depthWrite = mat.opacity >= 0.98;
    }
  } else if (isRadiograph) {
    const lum = mat.color.r * 0.299 + mat.color.g * 0.587 + mat.color.b * 0.114;
    const boosted = Math.min(1, lum * 0.65 + 0.38);
    mat.color.setRGB(boosted * 0.88, boosted * 0.94, boosted);
    mat.transparent = true;
    const targetOp = opts.ghosted
      ? Math.min(opts.ghostOpacity ?? 0.18, 0.22)
      : Math.min(baseOpacity, 0.46) * explicitOpacity;
    mat.opacity = targetOp;
    mat.depthWrite = false;
    mat.clearcoat = 0;
    mat.sheen = 0;
    mat.emissive.set('#94A3B8');
    mat.emissiveIntensity = 0.14;
  } else if (isFocus) {
    const targetOp = opts.ghosted
      ? (opts.ghostOpacity ?? 0.18)
      : Math.min(baseOpacity, opts.selected ? 0.92 : 0.34) * explicitOpacity;
    if (targetOp < 0.99) {
      mat.transparent = true;
      mat.opacity = targetOp;
      mat.depthWrite = false;
    }
  } else if (opts.ghosted) {
    mat.transparent = true;
    mat.opacity = (opts.ghostOpacity ?? 0.18) * explicitOpacity;
    mat.depthWrite = false;
  } else if (explicitOpacity < 0.999) {
    mat.transparent = true;
    mat.opacity = baseOpacity * explicitOpacity;
    mat.depthWrite = mat.opacity >= 0.98;
  }

  if (opts.wireframe) {
    mat.wireframe = true;
  }

  // 3. Selection / hover / explicit emissive accent
  if (opts.emissiveColor) {
    mat.emissive.set(opts.emissiveColor);
    mat.emissiveIntensity = opts.emissiveIntensity ?? 0.35;
  } else if (opts.selected) {
    mat.emissive.set('#F59E0B');
    mat.emissiveIntensity = opts.hovered ? 0.52 : 0.4;
  } else if (opts.hovered) {
    mat.emissive.set('#FBBF24');
    mat.emissiveIntensity = 0.22;
  }

  // 4. World-space clipping planes
  const planes = opts.clippingPlanes && opts.clippingPlanes.length > 0 ? opts.clippingPlanes : null;
  mat.clippingPlanes = planes;
  mat.clipShadows = Boolean(planes);
  mat.needsUpdate = true;
}

export function disposeMaterials(mats: Iterable<THREE.Material>): void {
  for (const m of mats) {
    m.dispose();
  }
}
