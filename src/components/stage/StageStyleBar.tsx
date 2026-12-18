import { useEffect, useRef, useState, type RefObject } from 'react';
import { Check, ChevronDown, Layers, RotateCcw } from 'lucide-react';
import type { RenderStyle, StageLayers, ViewMode } from '../../engine/types';
import { useT } from '../../i18n';
import { useSimStore } from '../../store/useSimStore';
import { FullscreenToggle } from '../shell/FullscreenToggle';

const STYLE_KEYS: readonly RenderStyle[] = ['specimen', 'radiograph', 'blueprint', 'focus'];
const VIEW_MODES: readonly ViewMode[] = ['3d', '2d', 'combined'];
const LAYER_KEYS: readonly (keyof StageLayers)[] = [
  'labels',
  'bone',
  'softTissue',
  'vectors',
  'grid',
];

export function StageStyleBar({
  stageRef,
  has3d = false,
}: {
  stageRef?: RefObject<HTMLDivElement | null>;
  has3d?: boolean;
}) {
  const renderStyle = useSimStore((s) => s.renderStyle);
  const viewMode = useSimStore((s) => s.viewMode);
  const webglFallback = useSimStore((s) => s.webglFallback);
  const layers = useSimStore((s) => s.layers);
  const setRenderStyle = useSimStore((s) => s.setRenderStyle);
  const setViewMode = useSimStore((s) => s.setViewMode);
  const toggleLayer = useSimStore((s) => s.toggleLayer);
  const resetLayers = useSimStore((s) => s.resetLayers);

  const { t } = useT();
  const [layersOpen, setLayersOpen] = useState(false);
  const [styleMenuOpen, setStyleMenuOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const hasHiddenLayer = LAYER_KEYS.some((key) => !layers[key]);

  useEffect(() => {
    if (!layersOpen && !styleMenuOpen) return;

    const handlePointerDown = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setLayersOpen(false);
        setStyleMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLayersOpen(false);
        setStyleMenuOpen(false);
      }
    };

    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [layersOpen, styleMenuOpen]);

  return (
    <div
      ref={containerRef}
      data-no-pan="true"
      onPointerDown={(e) => e.stopPropagation()}
      onDoubleClick={(e) => e.stopPropagation()}
      className="relative flex items-center justify-end gap-1"
    >
      {/* Mobile (< sm): Compact row (h-7) with ViewMode + active style dropdown + icon-only Layers trigger */}
      <div className="flex sm:hidden items-center gap-1 h-7">
        {has3d && (
          <div
            role="group"
            aria-label={t.shell.viewport.viewModes.label}
            className="inline-flex items-center h-7 rounded-[var(--radius-pill)] border border-[var(--stage-border)] bg-[rgba(17,19,24,0.88)] p-0.5 backdrop-blur-[2px]"
          >
            {VIEW_MODES.map((mode) => {
              const active = viewMode === mode;
              const disabled = webglFallback && (mode === '3d' || mode === 'combined');
              return (
                <button
                  key={mode}
                  type="button"
                  data-no-pan="true"
                  data-view-mode={mode}
                  aria-pressed={active}
                  disabled={disabled}
                  title={
                    disabled
                      ? t.shell.viewport.viewModes.webglUnavailable
                      : t.shell.viewport.viewModes.modes[mode]
                  }
                  onClick={() => setViewMode(mode)}
                  className={`px-1.5 h-full rounded-[var(--radius-pill)] text-[10px] font-medium transition-colors whitespace-nowrap ${
                    disabled
                      ? 'opacity-40 cursor-not-allowed text-[var(--stage-ink-muted)] border border-transparent'
                      : active
                        ? 'bg-[rgba(245,158,11,0.18)] text-[var(--accent-amber-bright)] border border-[rgba(245,158,11,0.45)] cursor-pointer'
                        : 'border border-transparent text-[var(--stage-ink-muted)] hover:text-[var(--stage-ink)] cursor-pointer'
                  }`}
                >
                  {t.shell.viewport.viewModes.shortModes[mode]}
                </button>
              );
            })}
          </div>
        )}

        <button
          type="button"
          data-no-pan="true"
          aria-expanded={styleMenuOpen}
          aria-haspopup="menu"
          aria-label={t.shell.viewport.styleLabel}
          onClick={() => {
            setLayersOpen(false);
            setStyleMenuOpen((prev) => !prev);
          }}
          className={`inline-flex items-center gap-1 h-7 px-2 rounded-[var(--radius-pill)] border text-[10.5px] font-medium transition-colors cursor-pointer whitespace-nowrap backdrop-blur-[2px] ${
            styleMenuOpen || renderStyle !== 'specimen'
              ? 'border-[rgba(245,158,11,0.45)] bg-[rgba(17,19,24,0.88)] text-[var(--accent-amber-bright)]'
              : 'border-[var(--stage-border)] bg-[rgba(17,19,24,0.88)] text-[var(--stage-ink)]'
          }`}
        >
          <span>{t.shell.viewport.styles[renderStyle]}</span>
          <ChevronDown size={11} strokeWidth={1.75} className="opacity-80" />
        </button>

        <button
          type="button"
          data-no-pan="true"
          aria-expanded={layersOpen}
          aria-haspopup="menu"
          aria-label={t.shell.viewport.layersLabel}
          title={t.shell.viewport.layersLabel}
          onClick={() => {
            setStyleMenuOpen(false);
            setLayersOpen((prev) => !prev);
          }}
          className={`relative inline-flex items-center justify-center w-7 h-7 rounded-[var(--radius-pill)] border transition-colors cursor-pointer backdrop-blur-[2px] ${
            layersOpen || hasHiddenLayer
              ? 'border-[var(--accent-amber-bright)] bg-[rgba(245,158,11,0.16)] text-[var(--stage-ink)]'
              : 'border-[var(--stage-border)] bg-[rgba(17,19,24,0.88)] text-[var(--stage-ink-muted)] hover:text-[var(--stage-ink)]'
          }`}
        >
          <Layers size={12} strokeWidth={1.5} />
          {hasHiddenLayer && (
            <span
              aria-hidden="true"
              className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-[var(--accent-amber-bright)]"
            />
          )}
        </button>

        {stageRef && <FullscreenToggle stageRef={stageRef} variant="stage" />}
      </div>

      {/* Desktop (>= sm): ViewMode Switch + 4 Visual Style Pills + Layers Button */}
      <div className="hidden sm:flex items-center gap-1 flex-wrap justify-end">
        {has3d && (
          <div
            role="group"
            aria-label={t.shell.viewport.viewModes.label}
            className="inline-flex items-center rounded-[var(--radius-pill)] border border-[var(--stage-border)] bg-[rgba(17,19,24,0.88)] p-0.5 backdrop-blur-[2px]"
          >
            {VIEW_MODES.map((mode) => {
              const active = viewMode === mode;
              const disabled = webglFallback && (mode === '3d' || mode === 'combined');
              return (
                <button
                  key={mode}
                  type="button"
                  data-no-pan="true"
                  data-view-mode={mode}
                  aria-pressed={active}
                  disabled={disabled}
                  title={
                    disabled
                      ? t.shell.viewport.viewModes.webglUnavailable
                      : t.shell.viewport.viewModes.modes[mode]
                  }
                  onClick={() => setViewMode(mode)}
                  className={`px-2 py-0.5 rounded-[var(--radius-pill)] text-[11px] font-medium transition-colors whitespace-nowrap ${
                    disabled
                      ? 'opacity-40 cursor-not-allowed text-[var(--stage-ink-muted)] border border-transparent'
                      : active
                        ? 'bg-[rgba(245,158,11,0.18)] text-[var(--accent-amber-bright)] border border-[rgba(245,158,11,0.45)] cursor-pointer'
                        : 'border border-transparent text-[var(--stage-ink-muted)] hover:text-[var(--stage-ink)] cursor-pointer'
                  }`}
                >
                  {t.shell.viewport.viewModes.modes[mode]}
                </button>
              );
            })}
          </div>
        )}

        <div
          role="group"
          aria-label={t.shell.viewport.styleLabel}
          className="inline-flex items-center rounded-[var(--radius-pill)] border border-[var(--stage-border)] bg-[rgba(17,19,24,0.86)] p-0.5 backdrop-blur-[2px]"
        >
          {STYLE_KEYS.map((key) => {
            const active = renderStyle === key;
            return (
              <button
                key={key}
                type="button"
                data-no-pan="true"
                data-style-option={key}
                aria-pressed={active}
                onClick={() => setRenderStyle(key)}
                className={`px-2 py-0.5 rounded-[var(--radius-pill)] text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[rgba(245,158,11,0.18)] text-[var(--accent-amber-bright)] border border-[rgba(245,158,11,0.45)]'
                    : 'border border-transparent text-[var(--stage-ink-muted)] hover:text-[var(--stage-ink)]'
                }`}
              >
                {t.shell.viewport.styles[key]}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          data-no-pan="true"
          aria-expanded={layersOpen}
          aria-haspopup="menu"
          aria-label={t.shell.viewport.layersLabel}
          title={t.shell.viewport.layersLabel}
          onClick={() => {
            setStyleMenuOpen(false);
            setLayersOpen((prev) => !prev);
          }}
          className={`relative inline-flex items-center gap-1 px-2 py-0.5 rounded-[var(--radius-pill)] border text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap backdrop-blur-[2px] ${
            layersOpen || hasHiddenLayer
              ? 'border-[var(--accent-amber-bright)] bg-[rgba(245,158,11,0.16)] text-[var(--stage-ink)]'
              : 'border-[var(--stage-border)] bg-[rgba(17,19,24,0.86)] text-[var(--stage-ink-muted)] hover:text-[var(--stage-ink)] hover:border-[rgba(245,245,247,0.3)]'
          }`}
        >
          <Layers size={12} strokeWidth={1.5} />
          <span>{t.shell.viewport.layersLabel}</span>
          {hasHiddenLayer && (
            <span
              aria-hidden="true"
              className="w-1.5 h-1.5 rounded-full bg-[var(--accent-amber-bright)]"
            />
          )}
        </button>

        {stageRef && <FullscreenToggle stageRef={stageRef} variant="stage" />}
      </div>

      {/* Mobile (< sm) Style Dropdown Popover */}
      {styleMenuOpen && (
        <div
          role="menu"
          data-no-pan="true"
          data-stage-popover="true"
          aria-label={t.shell.viewport.styleLabel}
          className="sm:hidden absolute right-0 top-full mt-1.5 z-30 w-40 rounded-[var(--radius-md)] border border-[var(--stage-border)] bg-[rgba(17,19,24,0.96)] p-1.5 shadow-xl backdrop-blur-sm"
        >
          <div className="px-1.5 pb-1 mb-1 border-b border-[var(--stage-border)] text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--stage-ink-muted)]">
            {t.shell.viewport.styleLabel}
          </div>
          <div className="flex flex-col gap-0.5">
            {STYLE_KEYS.map((key) => {
              const active = renderStyle === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="menuitemradio"
                  aria-checked={active}
                  data-no-pan="true"
                  data-style-option={key}
                  onClick={() => {
                    setRenderStyle(key);
                    setStyleMenuOpen(false);
                  }}
                  className={`flex items-center justify-between gap-2 w-full px-2 py-1.5 rounded-[var(--radius-sm)] text-left text-[11.5px] transition-colors cursor-pointer ${
                    active
                      ? 'bg-[rgba(245,158,11,0.16)] text-[var(--accent-amber-bright)] font-medium'
                      : 'text-[var(--stage-ink)] hover:bg-[rgba(245,245,247,0.08)]'
                  }`}
                >
                  <span>{t.shell.viewport.styles[key]}</span>
                  {active && <Check size={11} strokeWidth={2.2} />}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Layers Popover */}
      {layersOpen && (
        <div
          role="menu"
          data-no-pan="true"
          data-stage-popover="true"
          aria-label={t.shell.viewport.layersLabel}
          className="absolute right-0 top-full mt-1.5 z-30 w-52 rounded-[var(--radius-md)] border border-[var(--stage-border)] bg-[rgba(17,19,24,0.96)] p-2 shadow-xl backdrop-blur-sm"
        >
          <div className="flex items-center justify-between px-1.5 pb-1.5 mb-1 border-b border-[var(--stage-border)]">
            <span className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[var(--stage-ink-muted)]">
              {t.shell.viewport.layersLabel}
            </span>
            <button
              type="button"
              data-no-pan="true"
              onClick={resetLayers}
              disabled={!hasHiddenLayer}
              className={`inline-flex items-center gap-1 text-[10.5px] font-medium transition-colors ${
                hasHiddenLayer
                  ? 'text-[var(--accent-amber-bright)] hover:text-[var(--stage-ink)] cursor-pointer'
                  : 'text-[var(--stage-ink-muted)] opacity-45 cursor-default'
              }`}
            >
              <RotateCcw size={10} strokeWidth={1.5} />
              <span>{t.shell.viewport.layers.reset}</span>
            </button>
          </div>

          <div className="flex flex-col gap-0.5">
            {LAYER_KEYS.map((key) => {
              const enabled = layers[key];
              return (
                <button
                  key={key}
                  type="button"
                  role="menuitemcheckbox"
                  aria-checked={enabled}
                  data-no-pan="true"
                  data-layer-toggle={key}
                  onClick={() => toggleLayer(key)}
                  className="flex items-center justify-between gap-2 w-full px-1.5 py-1.5 rounded-[var(--radius-sm)] text-left text-[11.5px] text-[var(--stage-ink)] hover:bg-[rgba(245,245,247,0.08)] transition-colors cursor-pointer"
                >
                  <span className={enabled ? 'text-[var(--stage-ink)]' : 'text-[var(--stage-ink-muted)] line-through'}>
                    {t.shell.viewport.layers[key]}
                  </span>
                  <span
                    className={`inline-flex items-center justify-center w-4 h-4 rounded-[3px] border transition-colors ${
                      enabled
                        ? 'border-[var(--accent-amber-bright)] bg-[rgba(245,158,11,0.2)] text-[var(--accent-amber-bright)]'
                        : 'border-[var(--stage-border)] bg-transparent text-transparent'
                    }`}
                  >
                    <Check size={11} strokeWidth={2.2} />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
