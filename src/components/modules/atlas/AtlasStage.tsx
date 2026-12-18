import { Suspense, lazy, useMemo, type RefObject } from 'react';
import {
  ATLAS_ARCH_LAYOUT,
  ATLAS_PRIMARY_ARCH_LAYOUT,
  ATLAS_PX_PER_MM,
  ATLAS_STAGE_VIEWBOX,
} from '../../../anatomy/atlasGeometry';
import {
  formatToothBadge,
  getToothByFdi,
  type DentitionMode,
  type NomenclatureSystem,
} from '../../../anatomy/dentalNomenclature';
import { useT } from '../../../i18n';
import { useSimStore } from '../../../store/useSimStore';
import { StateSwitch } from '../../controls/StateSwitch';
import { Stage, type StageBookmark } from '../../shell/Stage';
import { AtlasSVG } from './AtlasSVG';

const Atlas3DStage = lazy(() =>
  import('../../three/Atlas3DStage').then((m) => ({ default: m.Atlas3DStage })),
);

interface AtlasStageProps {
  stageRef: RefObject<HTMLDivElement | null>;
}

export function AtlasStage({ stageRef }: AtlasStageProps) {
  const { t, term } = useT();
  const selectedToothFdi = useSimStore((s) => s.selectedToothFdi);
  const setSelectedToothFdi = useSimStore((s) => s.setSelectedToothFdi);
  const dentitionMode = useSimStore((s) => s.dentitionMode);
  const setDentitionMode = useSimStore((s) => s.setDentitionMode);
  const nomenclature = useSimStore((s) => s.nomenclature);
  const setNomenclature = useSimStore((s) => s.setNomenclature);
  const setWebglFallback = useSimStore((s) => s.setWebglFallback);

  const selectedTooth = getToothByFdi(selectedToothFdi);
  const layoutMap = dentitionMode === 'primary' ? ATLAS_PRIMARY_ARCH_LAYOUT : ATLAS_ARCH_LAYOUT;
  const fallbackFdi = dentitionMode === 'primary' ? '51' : '11';
  const selectedLayout = layoutMap[selectedTooth.fdi] ?? layoutMap[fallbackFdi];
  const selectedX = selectedLayout?.x ?? 400;
  const selectedY = selectedLayout?.y ?? 152;

  const bookmarks = useMemo<StageBookmark[]>(
    () => [
      {
        id: 'full',
        label: t.atlas.bookmarks.fullArch,
        targetX: 400,
        targetY: 250,
        zoom: 1.0,
      },
      {
        id: 'upper',
        label: t.atlas.bookmarks.upper,
        targetX: 400,
        targetY: 152,
        zoom: 1.55,
      },
      {
        id: 'lower',
        label: t.atlas.bookmarks.lower,
        targetX: 400,
        targetY: 348,
        zoom: 1.55,
      },
      {
        id: 'selected',
        label: t.atlas.bookmarks.selected,
        targetX: selectedX,
        targetY: selectedY,
        zoom: 2.3,
      },
    ],
    [t.atlas.bookmarks, selectedX, selectedY],
  );

  const nomenclatureOptions: Array<{ value: NomenclatureSystem; label: string }> = [
    { value: 'fdi', label: t.atlas.systems.fdi },
    { value: 'universal', label: t.atlas.systems.universal },
    { value: 'palmer', label: t.atlas.systems.palmer },
  ];

  const dentitionOptions: Array<{ value: DentitionMode; label: string }> = [
    { value: 'permanent', label: term(t.atlas.dentitionOptions.permanent) },
    { value: 'primary', label: term(t.atlas.dentitionOptions.primary) },
  ];

  const stage3dNode = (
    <Suspense
      fallback={
        <div className="w-full h-full flex flex-col items-center justify-center gap-2.5 bg-[#07080A] text-[var(--stage-ink-muted)] px-4">
          <div className="w-5 h-5 rounded-full border-2 border-[var(--stage-border)] border-t-[var(--accent-amber-bright)] animate-spin" />
          <span className="text-[11.5px] font-medium text-center">
            {t.shell.viewer3d.loading}
          </span>
        </div>
      }
    >
      <Atlas3DStage
        selectedFdi={selectedTooth.fdi}
        dentitionMode={dentitionMode}
        nomenclature={nomenclature}
        onSelectTooth={setSelectedToothFdi}
        onWebGLError={() => setWebglFallback(true)}
      />
    </Suspense>
  );

  return (
    <Stage
      stageRef={stageRef}
      viewBoxWidth={ATLAS_STAGE_VIEWBOX.width}
      viewBoxHeight={ATLAS_STAGE_VIEWBOX.height}
      pxPerMm={ATLAS_PX_PER_MM}
      title={t.shell.modules.atlas.label}
      badge={formatToothBadge(selectedTooth, nomenclature)}
      secondaryBadge={
        dentitionMode === 'primary'
          ? term(t.atlas.dentitionOptions.primary)
          : term(t.atlas.dentitionOptions.permanent)
      }
      presets={
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="w-[188px] sm:w-[232px]"
        >
          <StateSwitch
            value={dentitionMode}
            onChange={setDentitionMode}
            options={dentitionOptions}
          />
        </div>
      }
      bookmarks={bookmarks}
      bottomRight={
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="w-[204px] sm:w-[228px]"
        >
          <StateSwitch
            value={nomenclature}
            onChange={setNomenclature}
            options={nomenclatureOptions}
          />
        </div>
      }
      stage3d={stage3dNode}
    >
      <AtlasSVG
        selectedFdi={selectedTooth.fdi}
        dentitionMode={dentitionMode}
        nomenclature={nomenclature}
        onSelectTooth={setSelectedToothFdi}
      />
    </Stage>
  );
}
