import { useMemo, type ReactElement } from 'react';
import { Line } from '@react-three/drei';
import { Eye, EyeOff } from 'lucide-react';
import {
  BODYPARTS3D_METRICS,
  BODYPARTS3D_TOOTH_BY_FDI,
  getThirdMolarAnchorPose,
} from '../../anatomy/bodyParts3dManifest';
import { getArch3DEntries } from '../../anatomy/dental3dManifest';
import {
  formatToothBadge,
  formatToothCode,
  getToothByFdi,
  type DentitionMode,
  type NomenclatureSystem,
  type ToothArch,
  type ToothRecord,
} from '../../anatomy/dentalNomenclature';
import { useT } from '../../i18n';
import { useSimStore } from '../../store/useSimStore';
import { SpriteLabel3D } from './SpriteLabel3D';

export type Nomenclature3DMode = 'selection' | 'full' | 'hidden';

export interface Nomenclature3DOverlayProps {
  mode: Nomenclature3DMode;
  visible: boolean;
  dentitionMode: DentitionMode;
  nomenclature: NomenclatureSystem;
  selectedFdi: string;
  hoveredFdi?: string | null;
}

interface ToothLabelAnchor {
  fdi: string;
  tooth: ToothRecord;
  arch: ToothArch;
  position: [number, number, number];
  crownAnchor?: [number, number, number];
}

const THIRD_MOLAR_FDIS = ['18', '28', '38', '48'] as const;

function computePermanentAnchors(): ToothLabelAnchor[] {
  const anchors: ToothLabelAnchor[] = [];

  for (const [fdi, entry] of BODYPARTS3D_TOOTH_BY_FDI.entries()) {
    const tooth = getToothByFdi(fdi);
    const base = entry.labelAnchor ?? entry.crownAnchor ?? entry.worldCenter;
    const crown = entry.crownAnchor ?? entry.worldCenter;
    let [x, y, z] = base;

    const pos = tooth.position;
    const signX = entry.side === 'right' ? -1 : 1;

    if (pos <= 3) {
      // Stagger anterior pills vertically & labially so zero pills overlap in FDI, Universal, or Palmer
      if (entry.arch === 'mandibular') {
        if (pos === 1) {
          y -= 0.16;
          z += 0.08;
        } else if (pos === 2) {
          y += 0.06;
          x += signX * 0.01;
        } else if (pos === 3) {
          y -= 0.08;
          x += signX * 0.02;
        }
      } else if (entry.arch === 'maxillary') {
        if (pos === 1) {
          y += 0.1;
          z += 0.05;
        } else if (pos === 2) {
          y -= 0.02;
          x += signX * 0.03;
        } else if (pos === 3) {
          y += 0.03;
        }
      }
    } else if (entry.arch === 'maxillary') {
      // Diagonal outward + ascending staircase fan-out away from occlusal plane (14..17, 24..27)
      x += signX * (pos - 3) * 0.22;
      y += 0.14 + (pos - 4) * 0.18;
    } else {
      // Diagonal outward + descending staircase fan-out away from Curve of Spee (34..37, 44..47)
      x += signX * (0.26 + (pos - 4) * 0.22);
      y = Math.min(y, -0.28) - (0.34 + (pos - 4) * 0.36);
    }

    anchors.push({
      fdi,
      tooth,
      arch: tooth.arch,
      position: [x, y, z],
      ...(pos >= 4 ? { crownAnchor: crown } : {}),
    });
  }

  for (const fdi of THIRD_MOLAR_FDIS) {
    const pose = getThirdMolarAnchorPose(fdi);
    const tooth = getToothByFdi(fdi);
    const isUpper = fdi === '18' || fdi === '28';
    const isRight = fdi === '18' || fdi === '48';
    const signX = isRight ? -1 : 1;
    const adjacentFdi = fdi === '18' ? '17' : fdi === '28' ? '27' : fdi === '38' ? '37' : '47';
    const adjacent = BODYPARTS3D_TOOTH_BY_FDI.get(adjacentFdi);
    const adjBase = adjacent?.labelAnchor ?? adjacent?.crownAnchor ?? pose.position;

    const crownAnchor: [number, number, number] = [
      pose.position[0],
      pose.position[1] + (isUpper ? -0.42 : 0.32),
      pose.position[2],
    ];

    const fannedX = adjBase[0] + signX * (4 * 0.22 + 0.34);
    const fannedY = isUpper
      ? adjBase[1] + 0.14 + 4 * 0.18 + 0.22
      : -0.28 - (0.34 + 4 * 0.36 + 0.1);

    anchors.push({
      fdi,
      tooth,
      arch: tooth.arch,
      position: [fannedX, fannedY, pose.position[2]],
      crownAnchor,
    });
  }

  return anchors;
}

function computePrimaryAnchors(): ToothLabelAnchor[] {
  const entries = getArch3DEntries('primary');
  return entries.map((entry) => {
    const tooth = getToothByFdi(entry.fdi);
    const nx = entry.mirrorX
      ? -entry.canonicalFrame.labialNormal[0]
      : entry.canonicalFrame.labialNormal[0];
    const nz = entry.canonicalFrame.labialNormal[2];
    const signX = entry.side === 'right' ? -1 : 1;

    let x = entry.archPose.x + nx * 0.28;
    let y = entry.archPose.y + (entry.arch === 'maxillary' ? -0.26 : 0.26);
    let z = entry.archPose.z + nz * 0.28;

    // Stagger crowded mandibular primary incisors (71/81 vs 72/82)
    if (entry.arch === 'mandibular') {
      if (entry.position === 1) {
        y -= 0.14;
        z += 0.07;
      } else if (entry.position === 2) {
        y += 0.03;
        x += signX * 0.07;
      }
    } else if (entry.position === 1) {
      y += 0.09;
      z += 0.04;
    }

    return {
      fdi: entry.fdi,
      tooth,
      arch: entry.arch,
      position: [x, y, z],
    };
  });
}

export function Nomenclature3DOverlay({
  mode,
  visible,
  dentitionMode,
  nomenclature,
  selectedFdi,
  hoveredFdi = null,
}: Nomenclature3DOverlayProps): ReactElement | null {
  const { t, term } = useT();

  const anchors = useMemo(
    () => (dentitionMode === 'primary' ? computePrimaryAnchors() : computePermanentAnchors()),
    [dentitionMode],
  );

  if (!visible || mode === 'hidden') return null;

  const isPrimary = dentitionMode === 'primary';
  const compassY = isPrimary ? -1.28 : BODYPARTS3D_METRICS.archBounds.min[1] - 0.56;
  const midlineZ = isPrimary ? 1.62 : 1.94;
  const lateralX = isPrimary ? 1.9 : 2.38;

  const quadrantMarkers: Array<{ id: string; text: string; pos: [number, number, number] }> = isPrimary
    ? [
        { id: 'q5', text: t.atlas.viewer3d.quadrantsShort.q5, pos: [-1.88, 0.72, -0.35] },
        { id: 'q6', text: t.atlas.viewer3d.quadrantsShort.q6, pos: [1.88, 0.72, -0.35] },
        { id: 'q7', text: t.atlas.viewer3d.quadrantsShort.q7, pos: [1.88, -0.72, -0.35] },
        { id: 'q8', text: t.atlas.viewer3d.quadrantsShort.q8, pos: [-1.88, -0.72, -0.35] },
      ]
    : [
        { id: 'q1', text: t.atlas.viewer3d.quadrantsShort.q1, pos: [-2.62, 1.9, -1.15] },
        { id: 'q2', text: t.atlas.viewer3d.quadrantsShort.q2, pos: [2.62, 1.9, -1.15] },
        { id: 'q3', text: t.atlas.viewer3d.quadrantsShort.q3, pos: [2.68, -2.28, -1.1] },
        { id: 'q4', text: t.atlas.viewer3d.quadrantsShort.q4, pos: [-2.68, -2.28, -1.1] },
      ];

  const activeAnchors =
    mode === 'selection'
      ? anchors.filter((a) => a.fdi === selectedFdi)
      : anchors;

  const buccalText = term(t.atlas.viewer3d.compass.buccal);
  const lingualText = term(t.atlas.viewer3d.compass.lingual);
  const mesialText = `→ ${term(t.atlas.viewer3d.compass.mesial)}`;
  const distalText = `${term(t.atlas.viewer3d.compass.distal)} →`;
  const rightText = term(t.atlas.viewer3d.compass.right);
  const leftText = term(t.atlas.viewer3d.compass.left);
  const midlineText = `M · ${term(t.atlas.viewer3d.midlineLabel)}`;

  return (
    <group name="nomenclature-3d-overlay">
      {/* Posterior hairline leader lines from crownAnchor to fanned pill in Full Arch mode */}
      {mode === 'full' &&
        activeAnchors.map((anchor) => {
          if (!anchor.crownAnchor || anchor.tooth.position < 4) return null;
          const isSelected = anchor.fdi === selectedFdi;
          const isHovered = anchor.fdi === hoveredFdi && !isSelected;
          return (
            <Line
              key={`leader-${anchor.fdi}`}
              points={[anchor.crownAnchor, anchor.position]}
              color={isSelected ? '#F59E0B' : isHovered ? '#FDE68A' : '#94A3B8'}
              lineWidth={1}
              transparent
              opacity={isSelected || isHovered ? 0.72 : 0.35}
            />
          );
        })}

      {/* Tooth code SpriteLabel3D pills */}
      {activeAnchors.map((anchor) => {
        const isSelected = anchor.fdi === selectedFdi;
        const isHovered = anchor.fdi === hoveredFdi && !isSelected;

        const scale =
          mode === 'selection'
            ? 0.25
            : isSelected
              ? 0.21
              : isHovered
                ? 0.185
                : 0.16;

        const color = isSelected
          ? '#F59E0B'
          : isHovered
            ? '#FDE68A'
            : '#F5F5F7';

        const borderColor = isSelected
          ? '#F59E0B'
          : isHovered
            ? '#FBBF24'
            : anchor.arch === 'maxillary'
              ? 'rgba(245, 245, 247, 0.36)'
              : 'rgba(148, 163, 184, 0.38)';

        const bgColor = isSelected
          ? 'rgba(17, 19, 24, 0.96)'
          : 'rgba(17, 19, 24, 0.86)';

        return (
          <SpriteLabel3D
            key={anchor.fdi}
            position={anchor.position}
            text={formatToothCode(anchor.tooth, nomenclature)}
            color={color}
            borderColor={borderColor}
            bgColor={bgColor}
            scale={scale}
          />
        );
      })}

      {/* Quadrant Corner Badges (Q1-Q4 / Q5-Q8) */}
      {quadrantMarkers.map((q) => (
        <SpriteLabel3D
          key={q.id}
          position={q.pos}
          text={q.text}
          color="#CBD5E1"
          borderColor="rgba(148, 163, 184, 0.45)"
          bgColor="rgba(11, 13, 18, 0.84)"
          scale={0.18}
        />
      ))}

      {/* Midline Vertical Hairline & Label (Full Arch mode) */}
      {mode === 'full' && (
        <group>
          <Line
            points={[
              [0, isPrimary ? -0.68 : -0.8, midlineZ],
              [0, isPrimary ? 0.52 : 0.56, midlineZ],
            ]}
            color="#F59E0B"
            lineWidth={1.2}
            transparent
            opacity={0.58}
            dashed
            dashSize={0.08}
            gapSize={0.05}
          />
          <SpriteLabel3D
            position={[0, isPrimary ? 0.65 : 0.72, midlineZ]}
            text={midlineText}
            color="#FBBF24"
            borderColor="rgba(245, 158, 11, 0.55)"
            bgColor="rgba(17, 19, 24, 0.9)"
            scale={0.155}
          />
        </group>
      )}

      {/* 3D Clinical Orientation Compass */}
      <group>
        {/* Patient Right / Left lateral arch markers */}
        <SpriteLabel3D
          position={[-lateralX, 0.14, 0.25]}
          text={rightText}
          color="#38BDF8"
          borderColor="rgba(56, 189, 248, 0.5)"
          bgColor="rgba(11, 13, 18, 0.86)"
          scale={0.175}
        />
        <SpriteLabel3D
          position={[lateralX, 0.14, 0.25]}
          text={leftText}
          color="#38BDF8"
          borderColor="rgba(56, 189, 248, 0.5)"
          bgColor="rgba(11, 13, 18, 0.86)"
          scale={0.175}
        />

        {/* Orthogonal anatomical orientation cross below arch */}
        <Line
          points={[
            [0, compassY, -0.62],
            [0, compassY, 0.72],
          ]}
          color="#7DD3FC"
          lineWidth={1.15}
          transparent
          opacity={0.45}
        />
        <Line
          points={[
            [-0.68, compassY, 0.05],
            [0.68, compassY, 0.05],
          ]}
          color="#94A3B8"
          lineWidth={1.15}
          transparent
          opacity={0.45}
        />

        <SpriteLabel3D
          position={[0, compassY, 0.96]}
          text={buccalText}
          color="#7DD3FC"
          borderColor="rgba(56, 189, 248, 0.45)"
          bgColor="rgba(11, 13, 18, 0.88)"
          scale={0.145}
        />
        <SpriteLabel3D
          position={[0, compassY, -0.84]}
          text={lingualText}
          color="#CBD5E1"
          borderColor="rgba(148, 163, 184, 0.4)"
          bgColor="rgba(11, 13, 18, 0.88)"
          scale={0.145}
        />
        <SpriteLabel3D
          position={[-0.95, compassY, 0.05]}
          text={mesialText}
          color="#E2E8F0"
          borderColor="rgba(148, 163, 184, 0.4)"
          bgColor="rgba(11, 13, 18, 0.88)"
          scale={0.14}
        />
        <SpriteLabel3D
          position={[0.95, compassY, 0.05]}
          text={distalText}
          color="#E2E8F0"
          borderColor="rgba(148, 163, 184, 0.4)"
          bgColor="rgba(11, 13, 18, 0.88)"
          scale={0.14}
        />
      </group>
    </group>
  );
}

export interface NomenclatureModeBarProps {
  mode: Nomenclature3DMode;
  onModeChange: (mode: Nomenclature3DMode) => void;
  showGhostBoneToggle?: boolean;
  ghostBoneActive?: boolean;
  onToggleGhostBone?: () => void;
  placement?: 'auto' | 'inline' | 'stacked';
}

const MODE_ORDER: readonly Nomenclature3DMode[] = ['selection', 'full', 'hidden'];

export function NomenclatureModeBar({
  mode,
  onModeChange,
  showGhostBoneToggle = false,
  ghostBoneActive = false,
  onToggleGhostBone,
  placement = 'auto',
}: NomenclatureModeBarProps): ReactElement {
  const { t, term } = useT();
  const viewMode = useSimStore((s) => s.viewMode);

  const placementClass =
    placement === 'inline'
      ? viewMode === 'combined'
        ? 'hidden xl:inline-flex'
        : 'hidden lg:inline-flex'
      : placement === 'stacked'
        ? viewMode === 'combined'
          ? 'inline-flex xl:hidden'
          : 'inline-flex lg:hidden'
        : 'inline-flex';

  const compactSplit = viewMode === 'combined';

  return (
    <div
      className={`${placementClass} flex-wrap items-center justify-end gap-0.5 sm:gap-1`}
    >
      <div
        role="group"
        aria-label={term(t.atlas.viewer3d.nomenclatureModeLabel)}
        className={`inline-flex items-center gap-0.5 px-0.5 lg:px-1 rounded-[var(--radius-pill)] border border-[var(--stage-border)] bg-[rgba(17,19,24,0.88)] backdrop-blur-[2px] ${
          compactSplit ? 'h-6 xl:h-7' : 'h-6 lg:h-7'
        }`}
      >
        {MODE_ORDER.map((m) => {
          const active = mode === m;
          return (
            <button
              key={m}
              type="button"
              data-nomenclature-mode={m}
              aria-pressed={active}
              onClick={() => onModeChange(m)}
              className={`inline-flex items-center rounded-[var(--radius-pill)] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                compactSplit
                  ? 'h-[18px] xl:h-5 px-1.5 xl:px-2 text-[9.5px] xl:text-[10.5px]'
                  : 'h-[18px] lg:h-5 px-1.5 lg:px-2 text-[9.5px] lg:text-[10.5px]'
              } ${
                active
                  ? 'bg-[rgba(245,158,11,0.18)] text-[var(--accent-amber-bright)] border border-[rgba(245,158,11,0.45)]'
                  : 'border border-transparent text-[var(--stage-ink-muted)] hover:text-[var(--stage-ink)]'
              }`}
            >
              {term(t.atlas.viewer3d.nomenclatureModes[m])}
            </button>
          );
        })}
      </div>

      {showGhostBoneToggle && onToggleGhostBone && (
        <button
          type="button"
          data-ghost-bone-toggle="true"
          aria-pressed={ghostBoneActive}
          onClick={onToggleGhostBone}
          title={term(t.atlas.viewer3d.ghostBoneToggle)}
          className={`inline-flex items-center gap-1 rounded-[var(--radius-pill)] border font-medium whitespace-nowrap transition-colors cursor-pointer backdrop-blur-[2px] ${
            compactSplit
              ? 'h-6 xl:h-7 px-1.5 xl:px-2 text-[9.5px] xl:text-[10.5px]'
              : 'h-6 lg:h-7 px-1.5 lg:px-2 text-[9.5px] lg:text-[10.5px]'
          } ${
            ghostBoneActive
              ? 'border-[var(--accent-amber-bright)] bg-[rgba(245,158,11,0.18)] text-[var(--accent-amber-bright)]'
              : 'border-[var(--stage-border)] bg-[rgba(17,19,24,0.88)] text-[var(--stage-ink-muted)] hover:text-[var(--stage-ink)]'
          }`}
        >
          {ghostBoneActive ? (
            <Eye size={11} strokeWidth={1.6} />
          ) : (
            <EyeOff size={11} strokeWidth={1.6} />
          )}
          <span>{term(t.atlas.viewer3d.ghostBoneToggle)}</span>
        </button>
      )}
    </div>
  );
}

export interface NomenclatureHoverTooltipProps {
  hoveredFdi: string | null;
  nomenclature: NomenclatureSystem;
}

export function NomenclatureHoverTooltip({
  hoveredFdi,
  nomenclature,
}: NomenclatureHoverTooltipProps): ReactElement | null {
  const { t, term, locale, terminology } = useT();

  if (!hoveredFdi) return null;

  const tooth = getToothByFdi(hoveredFdi);
  const badge = formatToothBadge(tooth, nomenclature);
  const name = tooth.name[locale][terminology];
  const rootWord =
    tooth.rootCount === 1
      ? term(t.atlas.viewer3d.tooltipRoots.singular)
      : term(t.atlas.viewer3d.tooltipRoots.plural);

  return (
    <div
      data-no-pan="true"
      className="pointer-events-none absolute bottom-14 left-2 sm:bottom-12 sm:left-3 z-10 max-w-[156px] sm:max-w-[290px]"
    >
      <div className="inline-flex flex-wrap items-center gap-x-2 gap-y-0.5 px-2.5 py-1.5 rounded-[var(--radius-md)] border border-[rgba(245,158,11,0.45)] bg-[rgba(17,19,24,0.94)] shadow-lg backdrop-blur-sm">
        <span className="font-mono tabular text-[11px] font-semibold text-[var(--accent-amber-bright)]">
          {badge}
        </span>
        <span className="text-[11px] font-medium text-[var(--stage-ink)] truncate max-w-[138px] sm:max-w-[200px]">
          {name}
        </span>
        <span className="font-mono tabular text-[10px] text-[var(--stage-ink-muted)]">
          · {tooth.rootCount} {rootWord}
        </span>
      </div>
    </div>
  );
}
