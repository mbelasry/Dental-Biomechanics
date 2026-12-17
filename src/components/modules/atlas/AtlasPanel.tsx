import { useMemo, useState } from 'react';
import { ArrowUpRight, Search, X } from 'lucide-react';
import { buildToothMorphologySvg } from '../../../anatomy/atlasGeometry';
import {
  PERMANENT_TEETH,
  formatToothBadge,
  getToothByFdi,
  type NomenclatureSystem,
} from '../../../anatomy/dentalNomenclature';
import { useT } from '../../../i18n';
import { useSimStore } from '../../../store/useSimStore';
import { ReadoutTile } from '../../controls/ReadoutTile';
import { StateSwitch } from '../../controls/StateSwitch';
import { ClinicalPearlDrawer } from '../../pedagogy/ClinicalPearlDrawer';
import { Dock } from '../../shell/Dock';

export function AtlasPanel() {
  const { t, term, locale, terminology } = useT();
  const selectedToothFdi = useSimStore((s) => s.selectedToothFdi);
  const nomenclature = useSimStore((s) => s.nomenclature);
  const setNomenclature = useSimStore((s) => s.setNomenclature);
  const setSelectedToothFdi = useSimStore((s) => s.setSelectedToothFdi);
  const setActiveModule = useSimStore((s) => s.setActiveModule);

  const [searchQuery, setSearchQuery] = useState('');

  const tooth = getToothByFdi(selectedToothFdi);
  const morph = useMemo(() => buildToothMorphologySvg(tooth), [tooth]);

  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const normalizedNoHash = q.startsWith('#') ? q.slice(1) : q;
    return PERMANENT_TEETH.filter((item) => {
      return (
        item.fdi.includes(normalizedNoHash) ||
        String(item.universal) === normalizedNoHash ||
        `#${item.universal}`.includes(q) ||
        item.palmer.toLowerCase().includes(q) ||
        item.name[locale][terminology].toLowerCase().includes(q) ||
        item.name.en.academic.toLowerCase().includes(q) ||
        item.name.fr.academic.toLowerCase().includes(q) ||
        item.latinName.toLowerCase().includes(q)
      );
    }).slice(0, 6);
  }, [locale, searchQuery, terminology]);

  const nomenclatureOptions: Array<{ value: NomenclatureSystem; label: string }> = [
    { value: 'fdi', label: t.atlas.systems.fdi },
    { value: 'universal', label: t.atlas.systems.universal },
    { value: 'palmer', label: t.atlas.systems.palmer },
  ];

  const nomenclatureCards: Array<{
    key: NomenclatureSystem;
    label: string;
    value: string;
  }> = [
    { key: 'fdi', label: t.atlas.inspector.fdi, value: tooth.fdi },
    { key: 'universal', label: t.atlas.inspector.universal, value: `#${tooth.universal}` },
    { key: 'palmer', label: t.atlas.inspector.palmer, value: tooth.palmer },
  ];

  const handleSimulateInBracket = () => {
    setSelectedToothFdi(tooth.fdi);
    setActiveModule('bracket');
  };

  return (
    <Dock>
      {/* Quick Tooth Search */}
      <div className="relative">
        <div className="relative flex items-center">
          <Search
            size={13}
            strokeWidth={1.5}
            className="absolute left-2.5 text-[var(--ink-muted)] pointer-events-none"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && searchMatches.length > 0) {
                setSelectedToothFdi(searchMatches[0]!.fdi);
                setSearchQuery('');
              } else if (e.key === 'Escape') {
                setSearchQuery('');
              }
            }}
            placeholder={term(t.atlas.searchPlaceholder)}
            aria-label={term(t.atlas.searchPlaceholder)}
            className="w-full h-8 pl-8 pr-7 rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-page)] text-[12px] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--accent-primary)]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label={t.shell.actions.close}
              className="absolute right-2 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
            >
              <X size={13} strokeWidth={1.5} />
            </button>
          )}
        </div>

        {searchQuery.trim().length > 0 && (
          <div className="mt-1 rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-md overflow-hidden">
            {searchMatches.length === 0 ? (
              <div className="px-3 py-2 text-[11.5px] text-[var(--ink-muted)]">
                {t.atlas.noSearchResults}
              </div>
            ) : (
              searchMatches.map((match) => (
                <button
                  key={match.fdi}
                  type="button"
                  onClick={() => {
                    setSelectedToothFdi(match.fdi);
                    setSearchQuery('');
                  }}
                  className="w-full px-3 py-1.5 text-left flex items-center justify-between gap-2 text-[12px] hover:bg-[var(--bg-page)] transition-colors cursor-pointer border-b last:border-b-0 border-[var(--border-hairline)]"
                >
                  <span className="text-[var(--ink-primary)] truncate">
                    {match.name[locale][terminology]}
                  </span>
                  <span className="font-mono tabular text-[11px] font-medium text-[var(--accent-primary)] shrink-0">
                    {formatToothBadge(match, nomenclature)}
                  </span>
                </button>
              ))
            )}
          </div>
        )}
      </div>

      {/* Numbering System Switch */}
      <StateSwitch
        label={term(t.atlas.nomenclatureLabel)}
        value={nomenclature}
        onChange={setNomenclature}
        options={nomenclatureOptions}
      />

      {/* Selected Tooth Header */}
      <div className="rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3.5 py-3 flex flex-col gap-1">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10.5px] font-medium uppercase tracking-[0.05em] text-[var(--ink-muted)]">
            {term(t.atlas.inspector.selectedTooth)}
          </span>
          <span className="inline-flex items-center px-2 py-0.5 rounded-[var(--radius-pill)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[10.5px] font-medium text-[var(--ink-secondary)]">
            {term(t.atlas.inspector.classLabels[tooth.toothClass])}
          </span>
        </div>

        <h2 className="font-display text-[19px] font-semibold tracking-[-0.015em] text-[var(--ink-primary)] leading-snug m-0">
          {tooth.name[locale][terminology]}
        </h2>

        <p
          className="m-0 text-[12px] italic text-[var(--ink-secondary)]"
          title={term(t.atlas.inspector.latinLabel)}
        >
          {tooth.latinName}
        </p>
      </div>

      {/* 3-Column Simultaneous Nomenclature Readout */}
      <div className="grid grid-cols-3 gap-2">
        {nomenclatureCards.map((item) => {
          const isActive = nomenclature === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setNomenclature(item.key)}
              className={`rounded-[var(--radius-md)] border px-2.5 py-2 text-left transition-colors cursor-pointer ${
                isActive
                  ? 'border-[var(--accent-primary)] bg-[var(--bg-surface)]'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-page)] hover:border-[var(--border-strong)]'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-[10px] font-medium text-[var(--ink-secondary)] truncate">
                  {item.label}
                </span>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="w-1.5 h-1.5 rounded-full bg-[var(--accent-primary)] shrink-0"
                  />
                )}
              </div>
              <div className="mt-1 font-mono tabular text-[17px] font-semibold text-[var(--ink-primary)] leading-tight">
                {item.value}
              </div>
            </button>
          );
        })}
      </div>

      {/* Root & Canal Morphology Mini-Specimen Card */}
      <div className="rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-page)] p-3 flex items-center gap-3">
        <div className="w-[104px] h-[118px] shrink-0 rounded-[var(--radius-sm)] border border-[var(--stage-border)] stage-grid-bg overflow-hidden flex items-center justify-center">
          <svg
            viewBox={morph.viewBox}
            className="w-full h-full"
            aria-label={term(t.atlas.inspector.rootAnatomyTitle)}
          >
            {/* Alveolar bone housing */}
            <path
              d={morph.bonePath}
              fill="var(--anat-bone-trabecular)"
              fillOpacity="0.3"
            />
            <line
              x1="14"
              y1={morph.crestY}
              x2="126"
              y2={morph.crestY}
              stroke="var(--anat-bone-cortical)"
              strokeOpacity="0.55"
              strokeWidth="0.9"
            />

            {/* CEJ datum */}
            <line
              x1="22"
              y1={morph.cejY}
              x2="118"
              y2={morph.cejY}
              stroke="rgba(245, 245, 247, 0.22)"
              strokeWidth="0.75"
              strokeDasharray="2.5 2.5"
            />

            {/* Root Dentin */}
            <path
              d={morph.dentinPath}
              fill="var(--anat-dentin)"
              fillOpacity="0.88"
              stroke="rgba(243, 239, 230, 0.55)"
              strokeWidth="0.8"
            />

            {/* Enamel Crown */}
            <path
              d={morph.enamelPath}
              fill="var(--anat-enamel)"
              fillOpacity="0.95"
              stroke="rgba(255, 255, 255, 0.72)"
              strokeWidth="0.9"
            />

            {/* Pulp Chamber & Root Canals */}
            <path
              d={morph.pulpPath}
              fill="var(--anat-pulp)"
              fillOpacity="0.78"
              stroke="rgba(201, 106, 99, 0.9)"
              strokeWidth="0.6"
            />
          </svg>
        </div>

        <div className="flex-1 min-w-0 flex flex-col gap-2">
          <span className="text-[11px] font-medium uppercase tracking-[0.04em] text-[var(--ink-secondary)]">
            {term(t.atlas.inspector.rootAnatomyTitle)}
          </span>

          <div className="grid grid-cols-2 gap-1.5">
            <div className="rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-1.5">
              <div className="text-[10px] text-[var(--ink-secondary)] truncate">
                {term(t.atlas.inspector.roots)}
              </div>
              <div className="font-mono tabular text-[15px] font-semibold text-[var(--ink-primary)]">
                {tooth.rootCount}
              </div>
            </div>
            <div className="rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-1.5">
              <div className="text-[10px] text-[var(--ink-secondary)] truncate">
                {term(t.atlas.inspector.canals)}
              </div>
              <div className="font-mono tabular text-[15px] font-semibold text-[var(--ink-primary)]">
                {tooth.typicalCanals}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Dimension & Eruption Spec Tiles */}
      <div className="grid grid-cols-2 gap-2.5">
        <ReadoutTile
          label={term(t.atlas.inspector.crownLength)}
          value={tooth.crownLengthMm.toFixed(1)}
          unit="mm"
          status="neutral"
        />
        <ReadoutTile
          label={term(t.atlas.inspector.rootLength)}
          value={tooth.rootLengthMm.toFixed(1)}
          unit="mm"
          status="neutral"
        />
        <div className="col-span-2">
          <ReadoutTile
            label={term(t.atlas.inspector.eruption)}
            value={tooth.eruptionYears}
            unit={t.atlas.inspector.yearsSuffix}
            status="optimal"
          />
        </div>
      </div>

      {/* Clinical Function Note */}
      <ClinicalPearlDrawer title={term(t.atlas.inspector.functionLabel)}>
        <p className="m-0">{tooth.functionNote[locale][terminology]}</p>
      </ClinicalPearlDrawer>

      {/* Simulate in Bracket Live Action (all 32 teeth) */}
      <button
        type="button"
        onClick={handleSimulateInBracket}
        className="w-full flex items-center justify-center gap-2 rounded-[var(--radius-md)] border border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[var(--bg-surface)] hover:bg-[#23262E] px-3.5 py-2.5 text-[12.5px] font-medium transition-colors cursor-pointer"
      >
        <span>{term(t.atlas.inspector.simulateInBracket)}</span>
        <ArrowUpRight size={15} strokeWidth={1.5} />
      </button>
    </Dock>
  );
}
