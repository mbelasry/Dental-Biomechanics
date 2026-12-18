import { useEffect, useMemo, useRef, useState, type ReactElement } from 'react';
import { Check, Layers, Scissors } from 'lucide-react';
import * as THREE from 'three';
import {
  formatToothCode,
  getToothByFdi,
  type DentitionMode,
  type NomenclatureSystem,
} from '../../anatomy/dentalNomenclature';
import {
  INVERTED_MAXILLARY_VARIANT_PATHS,
  JAW_3D_ASSETS,
  getArch3DEntries,
  getTooth3DEntry,
  type Dental3DToothEntry,
  type MolarVariantId,
} from '../../anatomy/dental3dManifest';
import { useT } from '../../i18n';
import { useSimStore } from '../../store/useSimStore';
import { AnatomicalModel } from './AnatomicalModel';
import {
  Dental3DViewer,
  type CameraPresetId,
  type CameraPresetTarget,
} from './Dental3DViewer';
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

const ARCH_CAMERA_PRESETS: Partial<Record<CameraPresetId, CameraPresetTarget>> = {
  frontal: { position: [0, 0.35, 6.2], target: [0, 0, 0.1] },
  lateral: { position: [6.0, 0.35, 0.1], target: [0, 0, 0.1] },
  occlusal: { position: [0, 6.4, 0.35], target: [0, 0, 0.1] },
  lingual: { position: [0, 0.35, -6.0], target: [0, 0, 0.1] },
  reset: { position: [0, 0.35, 6.2], target: [0, 0, 0.1] },
};

const SINGLE_CAMERA_PRESETS: Partial<Record<CameraPresetId, CameraPresetTarget>> = {
  frontal: { position: [0, 0.15, 4.1], target: [0, 0, 0] },
  lateral: { position: [4.1, 0.15, 0], target: [0, 0, 0] },
  occlusal: { position: [0, 4.1, 0.25], target: [0, 0, 0] },
  lingual: { position: [0, 0.15, -4.1], target: [0, 0, 0] },
  reset: { position: [0, 0.15, 4.1], target: [0, 0, 0] },
};

function buildGingivaTubeGeometry(
  entries: readonly Dental3DToothEntry[],
  arch: 'maxillary' | 'mandibular',
): THREE.TubeGeometry | null {
  const archTeeth = entries.filter((e) => e.arch === arch);
  if (archTeeth.length < 4) return null;

  const rightSide = archTeeth
    .filter((e) => e.side === 'right')
    .sort((a, b) => b.position - a.position);
  const leftSide = archTeeth
    .filter((e) => e.side === 'left')
    .sort((a, b) => a.position - b.position);

  const ordered = [...rightSide, ...leftSide];
  const yOffset = arch === 'maxillary' ? 0.16 : -0.16;

  const points = ordered.map(
    (e) => new THREE.Vector3(e.archPose.x, e.archPose.y + yOffset, e.archPose.z),
  );
  const curve = new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.45);
  return new THREE.TubeGeometry(curve, 64, 0.22, 16, false);
}

interface ProceduralGingivaProps {
  entries: readonly Dental3DToothEntry[];
  visible: boolean;
}

function ProceduralGingiva({ entries, visible }: ProceduralGingivaProps) {
  const { upperGeo, lowerGeo } = useMemo(() => {
    return {
      upperGeo: buildGingivaTubeGeometry(entries, 'maxillary'),
      lowerGeo: buildGingivaTubeGeometry(entries, 'mandibular'),
    };
  }, [entries]);

  useEffect(() => {
    return () => {
      upperGeo?.dispose();
      lowerGeo?.dispose();
    };
  }, [upperGeo, lowerGeo]);

  if (!visible) return null;

  return (
    <group>
      {upperGeo && (
        <mesh geometry={upperGeo} raycast={() => undefined}>
          <meshStandardMaterial
            color="#D4847E"
            roughness={0.55}
            metalness={0.05}
            transparent
            opacity={0.34}
            depthWrite={false}
          />
        </mesh>
      )}
      {lowerGeo && (
        <mesh geometry={lowerGeo} raycast={() => undefined}>
          <meshStandardMaterial
            color="#D4847E"
            roughness={0.55}
            metalness={0.05}
            transparent
            opacity={0.34}
            depthWrite={false}
          />
        </mesh>
      )}
    </group>
  );
}

interface ProceduralToothInternalsProps {
  entry: Dental3DToothEntry;
  rootCount: number;
  visible: boolean;
  halfCut: boolean;
  normalizeSize: number;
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
}: ProceduralToothInternalsProps) {
  const { dentinGeo, pulpGeos, scaleVec } = useMemo(() => {
    const { sizeX, sizeY, sizeZ } = entry.rawBounds;
    const maxDim = Math.max(sizeX, sizeY, sizeZ) || 1;
    const sx = (sizeX / maxDim) * normalizeSize;
    const sy = (sizeY / maxDim) * normalizeSize;
    const sz = (sizeZ / maxDim) * normalizeSize;

    const coronalSign = entry.canonicalFrame.coronalSignY; // -1 max (crown down), +1 mand (crown up)
    const cejY = entry.canonicalFrame.cejNormalizedY;

    // Lathe profile in normalized [-0.5 .. +0.5] Y space (generated upright, flipped by coronalSign)
    const thetaLength = halfCut ? Math.PI : Math.PI * 2;
    const thetaStart = halfCut ? Math.PI * 0.5 : 0;

    // Dentin outer silhouette (slightly inside enamel crown, tapered along root)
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

    // Pulp chamber + canals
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

  useEffect(() => {
    return () => {
      dentinGeo.dispose();
      for (const g of pulpGeos) g.dispose();
    };
  }, [dentinGeo, pulpGeos]);

  if (!visible) return null;

  const finalScale: [number, number, number] = [
    entry.mirrorX ? -scaleVec[0] : scaleVec[0],
    scaleVec[1],
    scaleVec[2],
  ];

  return (
    <group scale={finalScale}>
      <mesh geometry={dentinGeo} raycast={() => undefined}>
        <meshStandardMaterial
          color="#DFD5C3"
          roughness={0.62}
          metalness={0.04}
          side={THREE.DoubleSide}
          transparent
          opacity={halfCut ? 0.92 : 0.72}
        />
      </mesh>
      {pulpGeos.map((geo, idx) => (
        <mesh key={idx} geometry={geo} raycast={() => undefined}>
          <meshStandardMaterial
            color="#C96A63"
            emissive="#991B1B"
            emissiveIntensity={0.28}
            roughness={0.42}
            metalness={0.05}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </group>
  );
}

interface SelectableArchToothProps {
  entry: Dental3DToothEntry;
  selected: boolean;
  hovered: boolean;
  enamelVisible: boolean;
  nomenclature: NomenclatureSystem;
  onSelect: (fdi: string) => void;
  onHoverChange: (fdi: string | null) => void;
}

function SelectableArchTooth({
  entry,
  selected,
  hovered,
  enamelVisible,
  nomenclature,
  onSelect,
  onHoverChange,
}: SelectableArchToothProps) {
  const tooth = getToothByFdi(entry.fdi);
  const rotZ =
    entry.archPose.rotZ +
    (INVERTED_MAXILLARY_VARIANT_PATHS.has(entry.glbPath) ? Math.PI : 0);

  return (
    <group position={[entry.archPose.x, entry.archPose.y, entry.archPose.z]}>
      <AnatomicalModel
        url={entry.glbPath}
        rotation={[entry.archPose.rotX, entry.archPose.rotY, rotZ]}
        scale={entry.archPose.scale}
        mirrorX={entry.mirrorX}
        normalizeSize={0.82}
        selected={selected}
        hovered={hovered}
        visible={enamelVisible}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(entry.fdi);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          onHoverChange(entry.fdi);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          onHoverChange(null);
          document.body.style.cursor = 'auto';
        }}
      />

      {selected && (
        <SpriteLabel3D
          position={[0, entry.arch === 'maxillary' ? -0.52 : 0.52, 0.15]}
          text={formatToothCode(tooth, nomenclature)}
          color="#F59E0B"
          borderColor="#F59E0B"
          bgColor="rgba(17, 19, 24, 0.92)"
          scale={0.28}
        />
      )}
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

  const [viewStyle, setViewStyle] = useState<Atlas3DViewStyle>('arch');
  const [crossSection, setCrossSection] = useState(false);
  const [molarVariant, setMolarVariant] = useState<MolarVariantId>('standard');
  const [layersOpen, setLayersOpen] = useState(false);
  const [hoveredFdi, setHoveredFdi] = useState<string | null>(null);
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>('frontal');

  const [layers, setLayers] = useState<AtlasLayerState>({
    maxilla: false,
    mandible: false,
    gingiva: true,
    enamel: true,
    dentinPulp: true,
  });

  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, []);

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

  const archEntries = useMemo(() => {
    const base = getArch3DEntries(dentitionMode);
    if (dentitionMode !== 'permanent' || molarVariant === 'standard') {
      return base;
    }
    return base.map((entry) =>
      entry.fdi === '16' || entry.fdi === '26'
        ? getTooth3DEntry(entry.fdi, molarVariant)
        : entry,
    );
  }, [dentitionMode, molarVariant]);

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
    layers.maxilla ||
    layers.mandible ||
    !layers.gingiva ||
    !layers.enamel ||
    !layers.dentinPulp ||
    (dentitionMode === 'permanent' && molarVariant !== 'standard');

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

  return (
    <Dental3DViewer
      presets={viewStyle === 'single' ? SINGLE_CAMERA_PRESETS : ARCH_CAMERA_PRESETS}
      activePreset={cameraPreset}
      onPresetChange={(p) => setCameraPreset(p === 'reset' ? 'frontal' : p)}
      onWebGLError={onWebGLError}
      toolsOverlay={toolsOverlay}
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
          {/* Optional Maxilla & Palatine GLB Skeletal Context */}
          {layers.maxilla && (
            <AnatomicalModel
              url={JAW_3D_ASSETS.maxilla}
              position={[0, 1.56, -0.04]}
              normalizeSize={5.3}
              opacity={0.44}
              nonInteractive
            />
          )}

          {/* Optional NIH 3D Mandible Bone Context (tinted from raw dark grey to cortical bone) */}
          {layers.mandible && (
            <AnatomicalModel
              url={JAW_3D_ASSETS.mandible}
              position={[0, -0.46, -0.58]}
              normalizeSize={5.7}
              tintColor="#E5DAC6"
              opacity={0.46}
              nonInteractive
            />
          )}

          {/* Procedural Gingiva Arch Collar */}
          <ProceduralGingiva entries={archEntries} visible={layers.gingiva} />

          {/* All 32 Permanent or 20 Primary Selectable 3D Teeth */}
          {archEntries.map((entry) => (
            <SelectableArchTooth
              key={entry.fdi}
              entry={entry}
              selected={entry.fdi === selectedEntry.fdi}
              hovered={entry.fdi === hoveredFdi}
              enamelVisible={layers.enamel}
              nomenclature={nomenclature}
              onSelect={onSelectTooth}
              onHoverChange={setHoveredFdi}
            />
          ))}
        </group>
      ) : (
        <group>
          {/* Isolated Selected Tooth */}
          {layers.enamel && (
            <AnatomicalModel
              url={selectedEntry.glbPath}
              rotation={[0, 0, singleRotZ]}
              mirrorX={selectedEntry.mirrorX}
              normalizeSize={2.35}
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
          />
        </group>
      )}
    </Dental3DViewer>
  );
}
