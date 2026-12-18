import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type Dispatch,
  type ReactElement,
  type SetStateAction,
} from 'react';
import { useGLTF } from '@react-three/drei';
import type { ThreeEvent } from '@react-three/fiber';
import { Check, Eye, Layers, Scissors } from 'lucide-react';
import * as THREE from 'three';
import {
  BODYPARTS3D_GLB_PATH,
  BODYPARTS3D_METRICS,
  BODYPARTS3D_TOOTH_BY_FDI,
  classifyBodyParts3DMeshName,
  getThirdMolarAnchorPose,
  type BodyParts3DStructureEntry,
} from '../../anatomy/bodyParts3dManifest';
import {
  INVERTED_MAXILLARY_VARIANT_PATHS,
  MOLAR_16_26_VARIANTS,
  getArch3DEntries,
  getTooth3DEntry,
  type Dental3DToothEntry,
  type MolarVariantId,
} from '../../anatomy/dental3dManifest';
import {
  formatToothCode,
  getToothByFdi,
  type DentitionMode,
  type NomenclatureSystem,
} from '../../anatomy/dentalNomenclature';
import type { RenderStyle } from '../../engine/types';
import { useT } from '../../i18n';
import { useSimStore } from '../../store/useSimStore';
import { AnatomicalModel, configureDentalGltfLoader } from './AnatomicalModel';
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
import {
  Nomenclature3DOverlay,
  NomenclatureHoverTooltip,
  NomenclatureModeBar,
  type Nomenclature3DMode,
} from './Nomenclature3DOverlay';
import { SpriteLabel3D } from './SpriteLabel3D';

export interface Atlas3DStageProps {
  selectedFdi: string;
  dentitionMode: DentitionMode;
  nomenclature: NomenclatureSystem;
  onSelectTooth: (fdi: string) => void;
  onWebGLError?: () => void;
}

type Atlas3DViewStyle = 'arch' | 'single';

interface AtlasLayerState {
  maxilla: boolean;
  mandible: boolean;
  gingiva: boolean;
  enamel: boolean;
  dentinPulp: boolean;
}

const THIRD_MOLAR_FDIS = ['18', '28', '38', '48'] as const;
const VARIANT_MOLAR_FDIS = ['16', '26'] as const;
const NOOP_RAYCAST: THREE.Mesh['raycast'] = () => undefined;

const PERMANENT_ARCH_CAMERA_PRESETS: Partial<Record<CameraPresetId, CameraPresetTarget>> = {
  frontal: { position: [0, 0.4, 8.2], target: [0, 0.25, -0.25] },
  lateral: { position: [8.6, 0.5, -0.5], target: [0, 0.35, -0.6] },
  occlusal: { position: [0, 7.6, 0.45], target: [0, 0.1, -0.15] },
  lingual: { position: [0, 0.45, -8.2], target: [0, 0.25, -0.25] },
  reset: { position: [0, 0.4, 8.2], target: [0, 0.25, -0.25] },
};

const PRIMARY_ARCH_CAMERA_PRESETS: Partial<Record<CameraPresetId, CameraPresetTarget>> = {
  frontal: { position: [0, 0.25, 5.4], target: [0, 0, 0.15] },
  lateral: { position: [5.4, 0.25, 0.15], target: [0, 0, 0.15] },
  occlusal: { position: [0, 5.6, 0.35], target: [0, 0, 0.15] },
  lingual: { position: [0, 0.25, -5.4], target: [0, 0, 0.15] },
  reset: { position: [0, 0.25, 5.4], target: [0, 0, 0.15] },
};

const SINGLE_CAMERA_PRESETS: Partial<Record<CameraPresetId, CameraPresetTarget>> = {
  frontal: { position: [0, 0.15, 4.1], target: [0, 0, 0] },
  lateral: { position: [4.1, 0.15, 0], target: [0, 0, 0] },
  occlusal: { position: [0, 4.1, 0.25], target: [0, 0, 0] },
  lingual: { position: [0, 0.15, -4.1], target: [0, 0, 0] },
  reset: { position: [0, 0.15, 4.1], target: [0, 0, 0] },
};

interface ClassifiedBodyPartsMesh {
  mesh: THREE.Mesh;
  entry: BodyParts3DStructureEntry | undefined;
  tissue: DentalTissueType;
  material: THREE.MeshPhysicalMaterial;
}

function resolveTissueType(entry: BodyParts3DStructureEntry | undefined): DentalTissueType {
  if (!entry) return 'corticalBone';
  switch (entry.role) {
    case 'tooth':
      return 'enamel';
    case 'upper_gum':
    case 'lower_gum':
      return 'gingiva';
    case 'right_maxilla':
    case 'left_maxilla':
    case 'mandible':
      return 'corticalBone';
  }
}

interface BodyParts3DArchAssemblyProps {
  selectedFdi: string;
  hoveredFdi: string | null;
  layers: AtlasLayerState;
  ghostBoneActive: boolean;
  molarVariant: MolarVariantId;
  renderStyle: RenderStyle;
  onSelectTooth: (fdi: string) => void;
  onHoverChange: Dispatch<SetStateAction<string | null>>;
}

function BodyParts3DArchAssembly({
  selectedFdi,
  hoveredFdi,
  layers,
  ghostBoneActive,
  molarVariant,
  renderStyle,
  onSelectTooth,
  onHoverChange,
}: BodyParts3DArchAssemblyProps) {
  const gltf = useGLTF(BODYPARTS3D_GLB_PATH, '/draco/', false, configureDentalGltfLoader);

  const { clonedScene, classifiedMeshes, createdMaterials } = useMemo(() => {
    const root = gltf.scene.clone(true);
    root.updateMatrixWorld(true);

    const items: ClassifiedBodyPartsMesh[] = [];
    const mats: THREE.MeshPhysicalMaterial[] = [];

    root.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return;

      const entry =
        classifyBodyParts3DMeshName(obj.name) ??
        (obj.parent ? classifyBodyParts3DMeshName(obj.parent.name) : undefined);

      const tissue = resolveTissueType(entry);
      const material = createDentalMaterial(tissue);
      mats.push(material);
      obj.material = material;

      if (!entry || entry.role !== 'tooth') {
        // Non-interactive anatomical context: never block pointer clicks on teeth
        obj.raycast = NOOP_RAYCAST;
      } else {
        obj.userData.fdi = entry.fdi;
      }

      items.push({ mesh: obj, entry, tissue, material });
    });

    return {
      clonedScene: root,
      classifiedMeshes: items,
      createdMaterials: mats,
    };
  }, [gltf.scene]);

  // Dispose only materials created for this cloned scene (never shared GLTF BufferGeometry)
  useEffect(() => {
    return () => {
      disposeMaterials(createdMaterials);
    };
  }, [createdMaterials]);

  // Reactive PBR updates & visibility toggles
  useEffect(() => {
    for (const { mesh, entry, tissue, material } of classifiedMeshes) {
      if (!entry) {
        mesh.visible = false;
        continue;
      }

      if (entry.role === 'right_maxilla' || entry.role === 'left_maxilla') {
        mesh.visible = layers.maxilla;
        updateDentalMaterial(material, tissue, {
          renderStyle,
          ghosted: ghostBoneActive,
        });
      } else if (entry.role === 'mandible') {
        mesh.visible = layers.mandible;
        updateDentalMaterial(material, tissue, {
          renderStyle,
          ghosted: ghostBoneActive,
        });
      } else if (entry.role === 'upper_gum' || entry.role === 'lower_gum') {
        mesh.visible = layers.gingiva;
        updateDentalMaterial(material, tissue, {
          renderStyle,
          ghosted: ghostBoneActive,
        });
      } else {
        const fdi = entry.fdi;
        const replacedByVariant =
          molarVariant !== 'standard' && (fdi === '16' || fdi === '26');
        mesh.visible = layers.enamel && !replacedByVariant;

        updateDentalMaterial(material, tissue, {
          renderStyle,
          selected: fdi === selectedFdi,
          hovered: fdi === hoveredFdi,
        });
      }
    }
  }, [
    classifiedMeshes,
    ghostBoneActive,
    hoveredFdi,
    layers.enamel,
    layers.gingiva,
    layers.mandible,
    layers.maxilla,
    molarVariant,
    renderStyle,
    selectedFdi,
  ]);

  const handleClick = useCallback(
    (e: ThreeEvent<MouseEvent>) => {
      const fdi = e.object?.userData?.fdi as string | undefined;
      if (!fdi) return;
      e.stopPropagation();
      onSelectTooth(fdi);
    },
    [onSelectTooth],
  );

  const handlePointerOver = useCallback(
    (e: ThreeEvent<PointerEvent>) => {
      const fdi = e.object?.userData?.fdi as string | undefined;
      if (!fdi) return;
      e.stopPropagation();
      onHoverChange(fdi);
    },
    [onHoverChange],
  );

  const handlePointerOut = useCallback(
    (e: ThreeEvent<PointerEvent>) => {
      const fdi = e.object?.userData?.fdi as string | undefined;
      if (!fdi) return;
      e.stopPropagation();
      onHoverChange((prev) => (prev === fdi ? null : prev));
    },
    [onHoverChange],
  );

  return (
    <group
      position={BODYPARTS3D_METRICS.originOffset}
      rotation={BODYPARTS3D_METRICS.alignRotation}
      scale={BODYPARTS3D_METRICS.worldScale}
    >
      <primitive
        object={clonedScene}
        onClick={handleClick}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
      />
    </group>
  );
}

interface ProceduralToothInternalsProps {
  entry: Dental3DToothEntry;
  rootCount: number;
  visible: boolean;
  halfCut: boolean;
  normalizeSize: number;
  renderStyle: RenderStyle;
}

/**
 * Procedural concentric Dentin + Pulp Chamber & Root Canal geometry calibrated to
 * the selected tooth's inspected rawBounds aspect ratio and canonicalFrame.
 */
function ProceduralToothInternals({
  entry,
  rootCount,
  visible,
  halfCut,
  normalizeSize,
  renderStyle,
}: ProceduralToothInternalsProps) {
  const { dentinGeo, pulpGeos, scaleVec } = useMemo(() => {
    const { sizeX, sizeY, sizeZ } = entry.rawBounds;
    const maxDim = Math.max(sizeX, sizeY, sizeZ) || 1;
    const sx = (sizeX / maxDim) * normalizeSize;
    const sy = (sizeY / maxDim) * normalizeSize;
    const sz = (sizeZ / maxDim) * normalizeSize;

    const coronalSign = entry.canonicalFrame.coronalSignY;
    const cejY = entry.canonicalFrame.cejNormalizedY;

    const thetaLength = halfCut ? Math.PI : Math.PI * 2;
    const thetaStart = halfCut ? Math.PI * 0.5 : 0;

    const dentinPts: THREE.Vector2[] = [
      new THREE.Vector2(0.01, -0.45),
      new THREE.Vector2(0.11, -0.34),
      new THREE.Vector2(0.22, -0.14),
      new THREE.Vector2(0.32, 0.04),
      new THREE.Vector2(0.37, 0.22),
      new THREE.Vector2(0.34, 0.36),
      new THREE.Vector2(0.18, 0.42),
      new THREE.Vector2(0.0, 0.43),
    ];
    if (coronalSign === -1) {
      dentinPts.reverse();
      for (const p of dentinPts) p.y = -p.y;
    }
    const dentin = new THREE.LatheGeometry(dentinPts, 28, thetaStart, thetaLength);

    const pulps: THREE.BufferGeometry[] = [];
    const chamberCenterY = coronalSign * Math.max(0.08, Math.abs(cejY) * 0.55 + 0.06);
    const chamber = new THREE.SphereGeometry(0.14, 18, 16);
    chamber.scale(1.0, 1.35, 0.72);
    chamber.translate(0, chamberCenterY, -0.02);
    pulps.push(chamber);

    const canalCount = Math.min(Math.max(rootCount, 1), 3);
    const canalOffsets =
      canalCount === 1 ? [0] : canalCount === 2 ? [-0.11, 0.11] : [-0.13, 0, 0.13];

    for (let i = 0; i < canalOffsets.length; i++) {
      const offsetX = canalOffsets[i] ?? 0;
      const rootApexY = -coronalSign * 0.42;
      const p0 = new THREE.Vector3(offsetX * 0.45, chamberCenterY, -0.02);
      const p1 = new THREE.Vector3(offsetX * 0.88, -coronalSign * 0.18, -0.02);
      const p2 = new THREE.Vector3(offsetX, rootApexY, -0.02);
      const curve = new THREE.CatmullRomCurve3([p0, p1, p2]);
      const canal = new THREE.TubeGeometry(curve, 18, 0.032, 10, false);
      pulps.push(canal);
    }

    return {
      dentinGeo: dentin,
      pulpGeos: pulps,
      scaleVec: [sx, sy, sz] as [number, number, number],
    };
  }, [
    entry.canonicalFrame.cejNormalizedY,
    entry.canonicalFrame.coronalSignY,
    entry.rawBounds,
    halfCut,
    normalizeSize,
    rootCount,
  ]);

  const { dentinMat, pulpMat } = useMemo(
    () => ({
      dentinMat: createDentalMaterial('dentin'),
      pulpMat: createDentalMaterial('pulp'),
    }),
    [],
  );

  useEffect(() => {
    updateDentalMaterial(dentinMat, 'dentin', {
      renderStyle,
      opacity: halfCut ? 0.92 : 0.74,
    });
    updateDentalMaterial(pulpMat, 'pulp', {
      renderStyle,
      emissiveColor: renderStyle === 'specimen' ? '#991B1B' : undefined,
      emissiveIntensity: renderStyle === 'specimen' ? 0.28 : undefined,
    });
  }, [dentinMat, halfCut, pulpMat, renderStyle]);

  useEffect(() => {
    return () => {
      dentinGeo.dispose();
      for (const g of pulpGeos) g.dispose();
    };
  }, [dentinGeo, pulpGeos]);

  useEffect(() => {
    return () => {
      dentinMat.dispose();
      pulpMat.dispose();
    };
  }, [dentinMat, pulpMat]);

  if (!visible) return null;

  const finalScale: [number, number, number] = [
    entry.mirrorX ? -scaleVec[0] : scaleVec[0],
    scaleVec[1],
    scaleVec[2],
  ];

  return (
    <group scale={finalScale}>
      <mesh geometry={dentinGeo} material={dentinMat} raycast={NOOP_RAYCAST} />
      {pulpGeos.map((geo, idx) => (
        <mesh key={idx} geometry={geo} material={pulpMat} raycast={NOOP_RAYCAST} />
      ))}
    </group>
  );
}

export function Atlas3DStage({
  selectedFdi,
  dentitionMode,
  nomenclature,
  onSelectTooth,
  onWebGLError,
}: Atlas3DStageProps): ReactElement {
  const { t, term } = useT();
  const renderStyle = useSimStore((s) => s.renderStyle);
  const globalLayers = useSimStore((s) => s.layers);
  const viewMode = useSimStore((s) => s.viewMode);

  const [viewStyle, setViewStyle] = useState<Atlas3DViewStyle>('arch');
  const [crossSection, setCrossSection] = useState(false);
  const [molarVariant, setMolarVariant] = useState<MolarVariantId>('standard');
  const [layersOpen, setLayersOpen] = useState(false);
  const [hoveredFdi, setHoveredFdi] = useState<string | null>(null);
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>('frontal');
  const [nomenclatureMode, setNomenclatureMode] = useState<Nomenclature3DMode>('full');
  const [ghostBoneActive, setGhostBoneActive] = useState(false);

  const [layers, setLayers] = useState<AtlasLayerState>({
    maxilla: true,
    mandible: true,
    gingiva: true,
    enamel: true,
    dentinPulp: true,
  });

  const popoverRef = useRef<HTMLDivElement>(null);
  const prevSelectedFdiRef = useRef(selectedFdi);

  useEffect(() => {
    document.body.style.cursor = hoveredFdi ? 'pointer' : 'auto';
  }, [hoveredFdi]);

  useEffect(() => {
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, []);

  // Automatically enable ghost-through-bone when a permanent tooth is selected via search/2D chart
  useEffect(() => {
    if (prevSelectedFdiRef.current !== selectedFdi) {
      prevSelectedFdiRef.current = selectedFdi;
      if (dentitionMode === 'permanent' && viewStyle === 'arch') {
        setGhostBoneActive(true);
      }
    }
  }, [dentitionMode, selectedFdi, viewStyle]);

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

  const handleSelectTooth3D = useCallback(
    (fdi: string) => {
      prevSelectedFdiRef.current = fdi;
      onSelectTooth(fdi);
      if (dentitionMode === 'permanent' && viewStyle === 'arch') {
        setGhostBoneActive(true);
      }
    },
    [dentitionMode, onSelectTooth, viewStyle],
  );

  const primaryEntries = useMemo(
    () => (dentitionMode === 'primary' ? getArch3DEntries('primary') : []),
    [dentitionMode],
  );

  const selectedEntry = useMemo(
    () => getTooth3DEntry(selectedFdi, molarVariant),
    [selectedFdi, molarVariant],
  );
  const selectedTooth = getToothByFdi(selectedEntry.fdi);

  // World-space anterior sagittal-coronal cutaway plane (keeps z <= 0 solid when crossSection is active)
  const cutawayPlanes = useMemo(
    () => (crossSection ? [new THREE.Plane(new THREE.Vector3(0, 0, -1), 0.02)] : undefined),
    [crossSection],
  );

  const toggleLayer = (key: keyof AtlasLayerState) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const singleRotZ =
    INVERTED_MAXILLARY_VARIANT_PATHS.has(selectedEntry.glbPath) ? Math.PI : 0;

  const isCustomized =
    viewStyle === 'single' ||
    crossSection ||
    ghostBoneActive ||
    !layers.maxilla ||
    !layers.mandible ||
    !layers.gingiva ||
    !layers.enamel ||
    !layers.dentinPulp ||
    (dentitionMode === 'permanent' && molarVariant !== 'standard');

  const activePresets =
    viewStyle === 'single'
      ? SINGLE_CAMERA_PRESETS
      : dentitionMode === 'primary'
        ? PRIMARY_ARCH_CAMERA_PRESETS
        : PERMANENT_ARCH_CAMERA_PRESETS;

  const toolsOverlay = (
    <div ref={popoverRef} className="relative flex items-center gap-1.5">
      {viewStyle === 'arch' && viewMode !== 'combined' && (
        <div className="hidden lg:flex items-center">
          <NomenclatureModeBar
            mode={nomenclatureMode}
            onModeChange={setNomenclatureMode}
            showGhostBoneToggle={dentitionMode === 'permanent'}
            ghostBoneActive={ghostBoneActive}
            onToggleGhostBone={() => setGhostBoneActive((v) => !v)}
            placement="inline"
          />
        </div>
      )}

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
        <span>{term(t.atlas.viewer3d.layersLabel)}</span>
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
          {/* Arch vs Single Tooth View Switch */}
          <div className="grid grid-cols-2 gap-1 p-0.5 mb-2 rounded-[var(--radius-sm)] border border-[var(--stage-border)] bg-[rgba(7,8,10,0.7)]">
            <button
              type="button"
              onClick={() => {
                setViewStyle('arch');
                setCrossSection(false);
                setCameraPreset('frontal');
              }}
              className={`px-2 py-1 rounded-[3px] text-[10.5px] font-medium transition-colors cursor-pointer ${
                viewStyle === 'arch'
                  ? 'bg-[rgba(245,158,11,0.18)] text-[var(--accent-amber-bright)]'
                  : 'text-[var(--stage-ink-muted)] hover:text-[var(--stage-ink)]'
              }`}
            >
              {term(t.atlas.viewer3d.archMode)}
            </button>
            <button
              type="button"
              onClick={() => {
                setViewStyle('single');
                setCameraPreset('frontal');
              }}
              className={`px-2 py-1 rounded-[3px] text-[10.5px] font-medium transition-colors cursor-pointer ${
                viewStyle === 'single'
                  ? 'bg-[rgba(245,158,11,0.18)] text-[var(--accent-amber-bright)]'
                  : 'text-[var(--stage-ink-muted)] hover:text-[var(--stage-ink)]'
              }`}
            >
              {term(t.atlas.viewer3d.singleMode)}
            </button>
          </div>

          {/* Ghost-Through-Bone Toggle (Permanent Arch) */}
          {dentitionMode === 'permanent' && viewStyle === 'arch' && (
            <button
              type="button"
              onClick={() => setGhostBoneActive((v) => !v)}
              className={`flex items-center justify-between gap-2 w-full px-2 py-1.5 mb-1.5 rounded-[var(--radius-sm)] border text-[11px] font-medium transition-colors cursor-pointer ${
                ghostBoneActive
                  ? 'border-[var(--accent-amber-bright)] bg-[rgba(245,158,11,0.14)] text-[var(--accent-amber-bright)]'
                  : 'border-[var(--stage-border)] bg-transparent text-[var(--stage-ink)] hover:bg-[rgba(245,245,247,0.06)]'
              }`}
            >
              <span className="inline-flex items-center gap-1.5">
                <Eye size={12} strokeWidth={1.5} />
                <span>{term(t.atlas.viewer3d.ghostBoneToggle)}</span>
              </span>
              <span
                className={`inline-flex items-center justify-center w-4 h-4 rounded-[3px] border ${
                  ghostBoneActive
                    ? 'border-[var(--accent-amber-bright)] bg-[rgba(245,158,11,0.2)] text-[var(--accent-amber-bright)]'
                    : 'border-[var(--stage-border)] text-transparent'
                }`}
              >
                <Check size={10} strokeWidth={2.2} />
              </span>
            </button>
          )}

          {/* Procedural Cross-Section Cutaway Toggle */}
          <button
            type="button"
            onClick={() => {
              const next = !crossSection;
              setCrossSection(next);
              if (next && viewStyle !== 'single') {
                setViewStyle('single');
                setCameraPreset('frontal');
              }
            }}
            className={`flex items-center justify-between gap-2 w-full px-2 py-1.5 mb-2 rounded-[var(--radius-sm)] border text-[11px] font-medium transition-colors cursor-pointer ${
              crossSection
                ? 'border-[var(--accent-amber-bright)] bg-[rgba(245,158,11,0.14)] text-[var(--accent-amber-bright)]'
                : 'border-[var(--stage-border)] bg-transparent text-[var(--stage-ink)] hover:bg-[rgba(245,245,247,0.06)]'
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              <Scissors size={12} strokeWidth={1.5} />
              <span>{term(t.atlas.viewer3d.crossSection)}</span>
            </span>
            <span
              className={`inline-flex items-center justify-center w-4 h-4 rounded-[3px] border ${
                crossSection
                  ? 'border-[var(--accent-amber-bright)] bg-[rgba(245,158,11,0.2)] text-[var(--accent-amber-bright)]'
                  : 'border-[var(--stage-border)] text-transparent'
              }`}
            >
              <Check size={10} strokeWidth={2.2} />
            </span>
          </button>

          {/* Anatomical Layers */}
          <div className="px-1 pb-1 mb-1 border-b border-[var(--stage-border)] text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--stage-ink-muted)]">
            {term(t.atlas.viewer3d.layersLabel)}
          </div>
          <div className="flex flex-col gap-0.5 mb-2">
            {(
              ['maxilla', 'mandible', 'gingiva', 'enamel', 'dentinPulp'] as const
            ).map((key) => {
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
                    {term(t.atlas.viewer3d.layers[key])}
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

          {/* 16/26 Maxillary First Molar Variant Selector (Permanent Dentition) */}
          {dentitionMode === 'permanent' && (
            <>
              <div className="px-1 pt-1 pb-1 mb-1 border-t border-[var(--stage-border)] text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--stage-ink-muted)]">
                {term(t.atlas.viewer3d.molarVariantLabel)}
              </div>
              <div className="flex flex-col gap-0.5">
                {(['standard', 'carabelli', 'two_canals'] as const).map((variantId) => {
                  const active = molarVariant === variantId;
                  return (
                    <button
                      key={variantId}
                      type="button"
                      role="menuitemradio"
                      aria-checked={active}
                      onClick={() => {
                        setMolarVariant(variantId);
                        if (selectedEntry.fdi !== '16' && selectedEntry.fdi !== '26') {
                          onSelectTooth('16');
                        }
                      }}
                      className={`flex items-center justify-between gap-2 w-full px-1.5 py-1 rounded-[var(--radius-sm)] text-left text-[11px] transition-colors cursor-pointer ${
                        active
                          ? 'bg-[rgba(245,158,11,0.16)] text-[var(--accent-amber-bright)] font-medium'
                          : 'text-[var(--stage-ink)] hover:bg-[rgba(245,245,247,0.08)]'
                      }`}
                    >
                      <span>{term(t.atlas.viewer3d.variants[variantId])}</span>
                      {active && <Check size={10} strokeWidth={2.2} />}
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );

  const hudOverlay =
    viewStyle === 'arch' ? (
      <>
        {/* Mobile & Tablet compact Nomenclature + Ghost bar cleanly below simulatedNotice */}
        <div
          data-no-pan="true"
          onPointerDown={(e) => e.stopPropagation()}
          onDoubleClick={(e) => e.stopPropagation()}
          className={`${viewMode === 'combined' ? '' : 'lg:hidden '}absolute top-[66px] right-2 sm:top-[72px] sm:right-3 z-10 max-w-[calc(100%-16px)] flex justify-end`}
        >
          <NomenclatureModeBar
            mode={nomenclatureMode}
            onModeChange={setNomenclatureMode}
            showGhostBoneToggle={dentitionMode === 'permanent'}
            ghostBoneActive={ghostBoneActive}
            onToggleGhostBone={() => setGhostBoneActive((v) => !v)}
            placement={viewMode === 'combined' ? 'auto' : 'stacked'}
          />
        </div>

        <NomenclatureHoverTooltip
          hoveredFdi={hoveredFdi}
          nomenclature={nomenclature}
        />
      </>
    ) : null;

  return (
    <Dental3DViewer
      presets={activePresets}
      activePreset={cameraPreset}
      onPresetChange={(p) => setCameraPreset(p === 'reset' ? 'frontal' : p)}
      onWebGLError={onWebGLError}
      toolsOverlay={toolsOverlay}
      hudOverlay={hudOverlay}
      showContactShadows={viewStyle === 'arch' && dentitionMode === 'permanent'}
      contactShadowY={BODYPARTS3D_METRICS.archBounds.min[1] - 0.18}
      onPointerMissed={() => setGhostBoneActive(false)}
      simulatedNotice={
        viewStyle === 'single'
          ? `${formatToothCode(selectedTooth, nomenclature)} · ${
              crossSection
                ? term(t.atlas.viewer3d.crossSection)
                : term(t.atlas.viewer3d.singleMode)
            }`
          : term(t.atlas.viewer3d.selectHint)
      }
    >
      {viewStyle === 'arch' ? (
        <group>
          {dentitionMode === 'permanent' ? (
            <>
              {/* Unified Single-Donor BodyParts3D Permanent Dentition + Gingiva + Maxilla + Mandible */}
              <BodyParts3DArchAssembly
                selectedFdi={selectedEntry.fdi}
                hoveredFdi={hoveredFdi}
                layers={layers}
                ghostBoneActive={ghostBoneActive}
                molarVariant={molarVariant}
                renderStyle={renderStyle}
                onSelectTooth={handleSelectTooth3D}
                onHoverChange={setHoveredFdi}
              />

              {/* Complementary University of Dundee Third Molars (18, 28, 38, 48) */}
              {THIRD_MOLAR_FDIS.map((fdi) => {
                const pose = getThirdMolarAnchorPose(fdi);
                const entry = getTooth3DEntry(fdi);
                return (
                  <AnatomicalModel
                    key={fdi}
                    url={entry.glbPath}
                    position={pose.position}
                    rotation={pose.rotation}
                    scale={pose.scale}
                    mirrorX={pose.mirrorX}
                    normalizeSize={1.0}
                    tissueType="enamel"
                    selected={selectedEntry.fdi === fdi}
                    hovered={hoveredFdi === fdi}
                    visible={layers.enamel}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectTooth3D(fdi);
                    }}
                    onPointerOver={(e) => {
                      e.stopPropagation();
                      setHoveredFdi(fdi);
                    }}
                    onPointerOut={(e) => {
                      e.stopPropagation();
                      setHoveredFdi((prev) => (prev === fdi ? null : prev));
                    }}
                  />
                );
              })}

              {/* Complementary University of Dundee 16/26 Variants (Carabelli / Two Canals) */}
              {molarVariant !== 'standard' &&
                VARIANT_MOLAR_FDIS.map((fdi) => {
                  const bpEntry = BODYPARTS3D_TOOTH_BY_FDI.get(fdi);
                  if (!bpEntry) return null;
                  const variantPath = MOLAR_16_26_VARIANTS[molarVariant];
                  const rotZ = INVERTED_MAXILLARY_VARIANT_PATHS.has(variantPath)
                    ? Math.PI
                    : 0;
                  const longestRaw = Math.max(
                    bpEntry.rawBounds.size[0],
                    bpEntry.rawBounds.size[1],
                    bpEntry.rawBounds.size[2],
                  );
                  const worldHeight = longestRaw * BODYPARTS3D_METRICS.worldScale;

                  return (
                    <AnatomicalModel
                      key={`${fdi}-${molarVariant}`}
                      url={variantPath}
                      position={bpEntry.worldCenter}
                      rotation={[0, 0, rotZ]}
                      mirrorX={fdi === '16'}
                      normalizeSize={worldHeight}
                      tissueType={molarVariant === 'two_canals' ? undefined : 'enamel'}
                      selected={selectedEntry.fdi === fdi}
                      hovered={hoveredFdi === fdi}
                      visible={layers.enamel}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelectTooth3D(fdi);
                      }}
                      onPointerOver={(e) => {
                        e.stopPropagation();
                        setHoveredFdi(fdi);
                      }}
                      onPointerOut={(e) => {
                        e.stopPropagation();
                        setHoveredFdi((prev) => (prev === fdi ? null : prev));
                      }}
                    />
                  );
                })}
            </>
          ) : (
            /* Primary Dentition: All 20 University of Dundee primary teeth (51–85), zero tube gingiva */
            primaryEntries.map((entry) => (
              <AnatomicalModel
                key={entry.fdi}
                url={entry.glbPath}
                position={[entry.archPose.x, entry.archPose.y, entry.archPose.z]}
                rotation={[entry.archPose.rotX, entry.archPose.rotY, entry.archPose.rotZ]}
                scale={entry.archPose.scale}
                mirrorX={entry.mirrorX}
                normalizeSize={0.82}
                tissueType="enamel"
                selected={selectedEntry.fdi === entry.fdi}
                hovered={hoveredFdi === entry.fdi}
                visible={layers.enamel}
                onClick={(e) => {
                  e.stopPropagation();
                  handleSelectTooth3D(entry.fdi);
                }}
                onPointerOver={(e) => {
                  e.stopPropagation();
                  setHoveredFdi(entry.fdi);
                }}
                onPointerOut={(e) => {
                  e.stopPropagation();
                  setHoveredFdi((prev) => (prev === entry.fdi ? null : prev));
                }}
              />
            ))
          )}

          {/* Full 3D Nomenclature Overlay, Quadrants, Midline & Orientation Compass */}
          <Nomenclature3DOverlay
            mode={nomenclatureMode}
            visible={globalLayers.labels}
            dentitionMode={dentitionMode}
            nomenclature={nomenclature}
            selectedFdi={selectedEntry.fdi}
            hoveredFdi={hoveredFdi}
          />
        </group>
      ) : (
        <group>
          {/* Isolated Selected Tooth with PBR Enamel (or preserved Two Canals) */}
          {layers.enamel && (
            <AnatomicalModel
              url={selectedEntry.glbPath}
              rotation={[0, 0, singleRotZ]}
              mirrorX={selectedEntry.mirrorX}
              normalizeSize={2.35}
              tissueType={
                molarVariant === 'two_canals' &&
                (selectedEntry.fdi === '16' || selectedEntry.fdi === '26')
                  ? undefined
                  : 'enamel'
              }
              opacity={
                crossSection
                  ? 0.9
                  : layers.dentinPulp && renderStyle === 'specimen'
                    ? 0.88
                    : 1
              }
              clippingPlanes={cutawayPlanes}
            />
          )}

          {/* Procedural Concentric Dentin & Pulp Chamber / Root Canals */}
          <ProceduralToothInternals
            entry={selectedEntry}
            rootCount={selectedTooth.rootCount}
            visible={layers.dentinPulp && (crossSection || !layers.enamel)}
            halfCut={crossSection}
            normalizeSize={2.28}
            renderStyle={renderStyle}
          />

          {/* Selected Tooth Code Label in Single-Tooth View */}
          {globalLayers.labels && nomenclatureMode !== 'hidden' && (
            <SpriteLabel3D
              position={[0, 1.38, 0]}
              text={formatToothCode(selectedTooth, nomenclature)}
              color="#F59E0B"
              borderColor="#F59E0B"
              bgColor="rgba(17, 19, 24, 0.94)"
              scale={0.24}
            />
          )}
        </group>
      )}
    </Dental3DViewer>
  );
}
