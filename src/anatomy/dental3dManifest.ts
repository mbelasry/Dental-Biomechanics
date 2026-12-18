import {
  ALL_TEETH,
  type DentitionMode,
  type ToothArch,
  type ToothRecord,
  type ToothSide,
} from './dentalNomenclature';

export type MolarVariantId = 'standard' | 'carabelli' | 'two_canals';

export interface ArchPose3D {
  /** World-space horseshoe coordinates */
  x: number;
  y: number;
  z: number;
  /** Euler rotation in radians [rx, ry, rz] orienting crown/occlusal & buccal faces */
  rotX: number;
  rotY: number;
  rotZ: number;
  /** Uniform display scale factor calibrated from GLB Box3 inspection */
  scale: number;
}

export interface ToothCanonicalFrame {
  /** Normalized Y coordinate of CEJ in unit-normalized Box3 space [-0.5 .. +0.5] */
  cejNormalizedY: number;
  /** Coronal direction along Y after canonical orientation (+1 = crown up, -1 = crown down) */
  coronalSignY: 1 | -1;
  /**
   * Unit normal [x, y, z] pointing toward the labial/buccal face in pre-mirror GLB-local space.
   * For contralateral right-side teeth (`mirrorX: true`), negating `x` gives the world-space normal.
   */
  labialNormal: [number, number, number];
  /** Root-to-total-height fraction derived from tooth specs & inspected bounds */
  rootHeightFraction: number;
}

export interface Dental3DToothEntry {
  fdi: string; // all 52: '11'..'48', '51'..'85'
  dentition: DentitionMode;
  arch: ToothArch;
  side: ToothSide;
  position: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  glbPath: string; // e.g. '/models/atlas/individual-teeth/maxillary_left_central_incisor.glb'
  /** True when GLB must be mirrored along X for contralateral quadrant */
  mirrorX: boolean;
  /** Approximate inspected GLB bounding extents (raw units) for deterministic scaling */
  rawBounds: { sizeX: number; sizeY: number; sizeZ: number };
  canonicalFrame: ToothCanonicalFrame;
  archPose: ArchPose3D;
}

export const JAW_3D_ASSETS = {
  maxilla: '/models/atlas/maxilla/maxilla_and_palatine.glb',
  mandible: '/models/atlas/mandible/mandible.glb',
} as const;

export const MOLAR_16_26_VARIANTS: Record<MolarVariantId, string> = {
  standard: '/models/atlas/individual-teeth/maxillary_first_molar.glb',
  carabelli: '/models/atlas/individual-teeth/maxillary_first_molar_with_cusp_of_carabelli.glb',
  two_canals: '/models/atlas/individual-teeth/maxillary_first_molar_with_two_root_canals.glb',
};

/**
 * Inspected GLB orientation notes for Wave 2/3 renderers:
 * The two maxillary first-molar variant GLBs (`carabelli` and `two_canals`) carry a 180° Z flip
 * in their source Sketchfab root node (`crown +Y, root -Y` vs `crown -Y, root +Y` in `maxillary_first_molar.glb`).
 * Viewers rendering those variants in maxillary arch orientation should apply `rotZ = Math.PI`.
 */
export const INVERTED_MAXILLARY_VARIANT_PATHS: ReadonlySet<string> = new Set([
  MOLAR_16_26_VARIANTS.carabelli,
  MOLAR_16_26_VARIANTS.two_canals,
]);

interface RawGlbSpec {
  glbPath: string;
  rawBounds: { sizeX: number; sizeY: number; sizeZ: number };
  /** Yaw correction in radians if source Node[0] deviates from arch alignment */
  localRotYCorrection?: number;
}

const PERMANENT_MAXILLARY_SPECS: Record<1 | 2 | 3 | 4 | 5 | 6 | 7 | 8, RawGlbSpec> = {
  1: {
    glbPath: '/models/atlas/individual-teeth/maxillary_left_central_incisor.glb',
    rawBounds: { sizeX: 0.318, sizeY: 0.872, sizeZ: 0.362 },
  },
  2: {
    glbPath: '/models/atlas/individual-teeth/maxillary_lateral_incisor.glb',
    rawBounds: { sizeX: 0.31, sizeY: 0.882, sizeZ: 0.348 },
  },
  3: {
    glbPath: '/models/atlas/individual-teeth/maxillary_canine.glb',
    rawBounds: { sizeX: 0.278, sizeY: 0.915, sizeZ: 0.375 },
  },
  4: {
    glbPath: '/models/atlas/individual-teeth/maxillary_first_premolar.glb',
    rawBounds: { sizeX: 0.394, sizeY: 0.86, sizeZ: 0.312 },
  },
  5: {
    glbPath: '/models/atlas/individual-teeth/maxillary_second_premolar.glb',
    rawBounds: { sizeX: 0.395, sizeY: 0.854, sizeZ: 0.331 },
  },
  6: {
    glbPath: '/models/atlas/individual-teeth/maxillary_first_molar.glb',
    rawBounds: { sizeX: 0.451, sizeY: 0.777, sizeZ: 0.43 },
  },
  7: {
    glbPath: '/models/atlas/individual-teeth/maxillary_second_molar.glb',
    rawBounds: { sizeX: 0.928, sizeY: 1.58, sizeZ: 0.851 },
  },
  8: {
    glbPath: '/models/atlas/individual-teeth/maxillary_third_molar.glb',
    rawBounds: { sizeX: 1.045, sizeY: 1.704, sizeZ: 1.214 },
  },
};

const PERMANENT_MANDIBULAR_SPECS: Record<1 | 2 | 3 | 4 | 5 | 6 | 7 | 8, RawGlbSpec> = {
  1: {
    glbPath: '/models/atlas/individual-teeth/mandibular_left_central_incisor.glb',
    rawBounds: { sizeX: 0.238, sizeY: 0.889, sizeZ: 0.38 },
  },
  2: {
    glbPath: '/models/atlas/individual-teeth/mandibular_left_lateral_incisor.glb',
    rawBounds: { sizeX: 0.239, sizeY: 0.885, sizeZ: 0.394 },
  },
  3: {
    glbPath: '/models/atlas/individual-teeth/mandibular_left_canine.glb',
    rawBounds: { sizeX: 0.263, sizeY: 0.901, sizeZ: 0.335 },
  },
  4: {
    glbPath: '/models/atlas/individual-teeth/mandibular_first_premolar.glb',
    rawBounds: { sizeX: 0.339, sizeY: 0.878, sizeZ: 0.331 },
  },
  5: {
    glbPath: '/models/atlas/individual-teeth/mandibular_left_second_premolar.glb',
    rawBounds: { sizeX: 0.754, sizeY: 1.918, sizeZ: 0.679 },
  },
  6: {
    glbPath: '/models/atlas/individual-teeth/mandibular_first_molar.glb',
    rawBounds: { sizeX: 1.346, sizeY: 1.974, sizeZ: 1.65 },
  },
  7: {
    glbPath: '/models/atlas/individual-teeth/mandibular_second_molar.glb',
    rawBounds: { sizeX: 0.961, sizeY: 1.77, sizeZ: 0.957 },
  },
  8: {
    glbPath: '/models/atlas/individual-teeth/mandibular_third_molar.glb',
    rawBounds: { sizeX: 1.179, sizeY: 1.632, sizeZ: 1.423 },
  },
};

const PRIMARY_MAXILLARY_SPECS: Record<1 | 2 | 3 | 4 | 5, RawGlbSpec> = {
  1: {
    glbPath: '/models/atlas/primary-teeth/primary_upper_left_central_incisor_fdi_61.glb',
    rawBounds: { sizeX: 3.644, sizeY: 7.355, sizeZ: 3.263 },
  },
  2: {
    glbPath: '/models/atlas/primary-teeth/primary_upper_left_lateral_incisor_fdi_62.glb',
    rawBounds: { sizeX: 2.789, sizeY: 6.553, sizeZ: 2.84 },
  },
  3: {
    glbPath: '/models/atlas/primary-teeth/primary_upper_left_canine_fdi_63.glb',
    rawBounds: { sizeX: 4.366, sizeY: 10.473, sizeZ: 4.285 },
  },
  4: {
    glbPath: '/models/atlas/primary-teeth/primary_upper_left_first_molar_fdi_64.glb',
    rawBounds: { sizeX: 7.764, sizeY: 8.973, sizeZ: 7.634 },
  },
  5: {
    glbPath: '/models/atlas/primary-teeth/primary_upper_left_second_molar_fdi_65.glb',
    rawBounds: { sizeX: 8.833, sizeY: 9.866, sizeZ: 9.482 },
  },
};

const PRIMARY_MANDIBULAR_SPECS: Record<1 | 2 | 3 | 4 | 5, RawGlbSpec> = {
  1: {
    glbPath: '/models/atlas/primary-teeth/primary_lower_left_central_incisor_fdi_71.glb',
    rawBounds: { sizeX: 2.168, sizeY: 6.044, sizeZ: 2.171 },
  },
  2: {
    glbPath: '/models/atlas/primary-teeth/primary_lower_left_lateral_incisor_fdi_72.glb',
    rawBounds: { sizeX: 2.507, sizeY: 6.288, sizeZ: 2.24 },
  },
  3: {
    glbPath: '/models/atlas/primary-teeth/primary_lower_left_canine_fdi_73.glb',
    rawBounds: { sizeX: 2.907, sizeY: 7.312, sizeZ: 2.859 },
  },
  4: {
    glbPath: '/models/atlas/primary-teeth/primary_lower_left_first_molar_fdi_74.glb',
    rawBounds: { sizeX: 6.772, sizeY: 7.983, sizeZ: 6.262 },
  },
  5: {
    glbPath: '/models/atlas/primary-teeth/primary_lower_left_second_molar_fdi_75.glb',
    rawBounds: { sizeX: 8.056, sizeY: 9.527, sizeZ: 8.819 },
    // Inspected Node[0] yaw is +147.1 deg vs ~-52 deg on 61..74; -3.48 rad restores posterior alignment
    localRotYCorrection: -3.48,
  },
};

// Left-quadrant horseshoe coordinates (maxillary; mandibular applies slight lingual/anterior overjet offset)
const PERMANENT_HORSESHOE_LEFT: Record<
  1 | 2 | 3 | 4 | 5 | 6 | 7 | 8,
  { x: number; z: number; speeY: number; nx: number; nz: number }
> = {
  1: { x: 0.24, z: 1.65, speeY: 0.0, nx: 0.14, nz: 0.99 },
  2: { x: 0.64, z: 1.5, speeY: 0.02, nx: 0.36, nz: 0.93 },
  3: { x: 1.02, z: 1.22, speeY: -0.02, nx: 0.64, nz: 0.77 },
  4: { x: 1.3, z: 0.82, speeY: 0.03, nx: 0.9, nz: 0.44 },
  5: { x: 1.5, z: 0.38, speeY: 0.05, nx: 0.95, nz: 0.31 },
  6: { x: 1.68, z: -0.14, speeY: 0.04, nx: 0.98, nz: 0.2 },
  7: { x: 1.82, z: -0.74, speeY: 0.09, nx: 0.99, nz: 0.14 },
  8: { x: 1.9, z: -1.34, speeY: 0.16, nx: 1.0, nz: 0.0 },
};

const PRIMARY_HORSESHOE_LEFT: Record<
  1 | 2 | 3 | 4 | 5,
  { x: number; z: number; speeY: number; nx: number; nz: number }
> = {
  1: { x: 0.21, z: 1.26, speeY: 0.0, nx: 0.16, nz: 0.99 },
  2: { x: 0.56, z: 1.12, speeY: 0.02, nx: 0.42, nz: 0.91 },
  3: { x: 0.9, z: 0.84, speeY: -0.01, nx: 0.71, nz: 0.7 },
  4: { x: 1.16, z: 0.36, speeY: 0.02, nx: 0.92, nz: 0.39 },
  5: { x: 1.36, z: -0.24, speeY: 0.05, nx: 0.98, nz: 0.2 },
};

function round4(n: number): number {
  return Math.round(n * 10000) / 10000;
}

function normalizeVec3(x: number, y: number, z: number): [number, number, number] {
  const len = Math.hypot(x, y, z) || 1;
  return [round4(x / len), round4(y / len), round4(z / len)];
}

function getRawSpec(tooth: ToothRecord): RawGlbSpec {
  if (tooth.dentition === 'permanent') {
    return tooth.arch === 'maxillary'
      ? PERMANENT_MAXILLARY_SPECS[tooth.position]
      : PERMANENT_MANDIBULAR_SPECS[tooth.position];
  }
  const pos = tooth.position as 1 | 2 | 3 | 4 | 5;
  return tooth.arch === 'maxillary'
    ? PRIMARY_MAXILLARY_SPECS[pos]
    : PRIMARY_MANDIBULAR_SPECS[pos];
}

function buildToothEntry(tooth: ToothRecord): Dental3DToothEntry {
  const spec = getRawSpec(tooth);
  const mirrorX = tooth.side === 'right';
  const coronalSignY: 1 | -1 = tooth.arch === 'maxillary' ? -1 : 1;

  const totalMm = tooth.crownLengthMm + tooth.rootLengthMm;
  const rootHeightFraction = round4(tooth.rootLengthMm / totalMm);
  // In normalized Box3 [-0.5 .. +0.5]:
  // maxillary crown at -0.5 -> CEJ at 0.5 - rootHeightFraction
  // mandibular crown at +0.5 -> CEJ at rootHeightFraction - 0.5
  const cejNormalizedY = round4(
    coronalSignY === -1 ? 0.5 - rootHeightFraction : rootHeightFraction - 0.5,
  );

  const archPoint =
    tooth.dentition === 'permanent'
      ? PERMANENT_HORSESHOE_LEFT[tooth.position]
      : PRIMARY_HORSESHOE_LEFT[tooth.position as 1 | 2 | 3 | 4 | 5];

  const isMand = tooth.arch === 'mandibular';
  // Slight overjet/overbite offset so upper arch frames the lower arch physiologically
  const archInset = isMand ? 0.93 : 1.0;
  const xMag = round4(archPoint.x * archInset);
  const zPos = round4(isMand ? archPoint.z * 0.94 - 0.04 : archPoint.z);
  const baseY = tooth.dentition === 'permanent' ? (isMand ? -0.58 : 0.58) : isMand ? -0.46 : 0.46;
  const yPos = round4(baseY + (isMand ? -archPoint.speeY * 0.5 : archPoint.speeY));

  const referenceHeightMm = tooth.dentition === 'permanent' ? 21.8 : 16.5;
  const baseScale = tooth.dentition === 'permanent' ? 1.0 : 0.78;
  const scale = round4(baseScale * (totalMm / referenceHeightMm));

  const rotYBase = spec.localRotYCorrection ?? 0;
  const rotY = round4(mirrorX ? -rotYBase : rotYBase);

  return {
    fdi: tooth.fdi,
    dentition: tooth.dentition,
    arch: tooth.arch,
    side: tooth.side,
    position: tooth.position,
    glbPath: spec.glbPath,
    mirrorX,
    rawBounds: { ...spec.rawBounds },
    canonicalFrame: {
      cejNormalizedY,
      coronalSignY,
      labialNormal: normalizeVec3(archPoint.nx, 0, archPoint.nz),
      rootHeightFraction,
    },
    archPose: {
      x: mirrorX ? -xMag : xMag,
      y: yPos,
      z: zPos,
      rotX: 0,
      rotY,
      rotZ: 0,
      scale,
    },
  };
}

const MANIFEST_ENTRIES: Dental3DToothEntry[] = ALL_TEETH.map(buildToothEntry);

export const DENTAL_3D_MANIFEST: ReadonlyMap<string, Dental3DToothEntry> = new Map(
  MANIFEST_ENTRIES.map((entry) => [entry.fdi, entry]),
);

const FALLBACK_ENTRY: Dental3DToothEntry = DENTAL_3D_MANIFEST.get('11')!;

export function getTooth3DEntry(
  fdi: string,
  molarVariant: MolarVariantId = 'standard',
): Dental3DToothEntry {
  const base = DENTAL_3D_MANIFEST.get(fdi) ?? FALLBACK_ENTRY;
  if ((base.fdi === '16' || base.fdi === '26') && molarVariant !== 'standard') {
    return {
      ...base,
      glbPath: MOLAR_16_26_VARIANTS[molarVariant],
    };
  }
  return base;
}

const PERMANENT_ARCH_ENTRIES: readonly Dental3DToothEntry[] = MANIFEST_ENTRIES.filter(
  (e) => e.dentition === 'permanent',
);
const PRIMARY_ARCH_ENTRIES: readonly Dental3DToothEntry[] = MANIFEST_ENTRIES.filter(
  (e) => e.dentition === 'primary',
);

export function getArch3DEntries(dentition: DentitionMode): readonly Dental3DToothEntry[] {
  return dentition === 'primary' ? PRIMARY_ARCH_ENTRIES : PERMANENT_ARCH_ENTRIES;
}

export function getAll3DAssetPaths(): readonly string[] {
  const unique = new Set<string>([
    JAW_3D_ASSETS.maxilla,
    JAW_3D_ASSETS.mandible,
    ...MANIFEST_ENTRIES.map((e) => e.glbPath),
    ...Object.values(MOLAR_16_26_VARIANTS),
  ]);
  return Array.from(unique);
}
