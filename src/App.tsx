import { useCallback, useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import {
  formatToothBadge,
  formatToothCode,
  getBracketRepresentativeFdi,
  getToothByFdi,
} from './anatomy/dentalNomenclature';
import { solveBracket } from './engine/bracketSolver';
import { solveJaw } from './engine/jawKinematics';
import { solveOcclusion } from './engine/occlusionSolver';
import { solveLateralOcclusion } from './engine/occlusionLateralSolver';
import { useT } from './i18n';
import { useSimStore } from './store/useSimStore';
import { serializeSimUrl } from './utils/urlSync';
import { exportActiveStagePng, type ExportStagePngOptions } from './utils/exportSvgPng';
import { Header } from './components/shell/Header';
import { ShareQrModal } from './components/shell/ShareQrModal';
import { ShortcutsModal } from './components/shell/ShortcutsModal';
import { DisclaimerFooter } from './components/shell/DisclaimerFooter';
import { ChallengeBanner } from './components/pedagogy/ChallengeBanner';
import { HomeView } from './components/home/HomeView';
import { BracketModule } from './components/modules/bracket/BracketModule';
import { JawModule } from './components/modules/jaw/JawModule';
import { OcclusionModule } from './components/modules/occlusion/OcclusionModule';
import { AtlasModule } from './components/modules/atlas/AtlasModule';

async function copyTextWithFallback(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  if (typeof document === 'undefined') return false;
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function App() {
  const activeView = useSimStore((s) => s.activeView);
  const activeModule = useSimStore((s) => s.activeModule);
  const isChallengeOpen = useSimStore((s) => s.isChallengeOpen);
  const stageRef = useRef<HTMLDivElement>(null);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const toastTimerRef = useRef<number | undefined>(undefined);
  const { t, term } = useT();

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current !== undefined) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2400);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== undefined) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const handleCopyLink = useCallback(async () => {
    const state = useSimStore.getState();
    const query = serializeSimUrl(state);
    const relativeUrl = `${window.location.pathname}${query}${window.location.hash}`;
    window.history.replaceState(null, '', relativeUrl);
    const fullUrl = `${window.location.origin}${relativeUrl}`;
    await copyTextWithFallback(fullUrl);
    showToast(t.shell.actions.toastCopied);
  }, [showToast, t.shell.actions.toastCopied]);

  const handleExportPng = useCallback(async () => {
    const state = useSimStore.getState();
    let payload: ExportStagePngOptions;

    if (state.activeModule === 'bracket') {
      const repFdi = getBracketRepresentativeFdi(state.selectedToothFdi);
      const repTooth = getToothByFdi(repFdi);
      const out = solveBracket(state.bracket, repFdi);
      const shiftStr = `${out.cResShiftFromHealthyMm >= 0.005 ? '+' : ''}${out.cResShiftFromHealthyMm.toFixed(2)} mm`;
      payload = {
        moduleId: 'bracket',
        title: term(t.bracket.title),
        badge: `${term(t.bracket.badge)} · ${formatToothBadge(repTooth, state.nomenclature)}`,
        renderStyle: state.renderStyle,
        showGrid: state.layers.grid,
        readouts: [
          {
            label: term(t.bracket.readouts.mfRatio),
            value: `${out.effectiveMFRatioMm.toFixed(1)} mm`,
          },
          {
            label: term(t.bracket.readouts.movementType),
            value: term(t.bracket.shortMovements[out.movementType]),
          },
          {
            label: term(t.bracket.readouts.cResShift),
            value: shiftStr,
          },
          {
            label: term(t.bracket.readouts.peakStress),
            value: `${Math.round(out.peakCompressiveStress)} cN/cm²`,
          },
        ],
      };
    } else if (state.activeModule === 'jaw') {
      const out = solveJaw(state.jaw);
      const discLabel =
        state.jaw.discState === 'closed_lock' || out.isLocked
          ? term(t.jaw.discStatusBadges.locked)
          : state.jaw.discState === 'ddwr'
            ? out.isClickZone
              ? term(t.jaw.discStatusBadges.click)
              : out.isDiscRecaptured
                ? term(t.jaw.discStatusBadges.recaptured)
                : term(t.jaw.discStatusBadges.displaced)
            : term(t.jaw.discStatusBadges.healthy);

      payload = {
        moduleId: 'jaw',
        title: term(t.jaw.title),
        badge: term(t.jaw.badge),
        renderStyle: state.renderStyle,
        showGrid: state.layers.grid,
        readouts: [
          {
            label: term(t.jaw.readouts.opening),
            value: `${out.interincisalOpeningMm.toFixed(1)} mm`,
          },
          {
            label: term(t.jaw.readouts.hingeShare),
            value: `${Math.round(out.hingePct)}/${Math.round(out.slidePct)} %`,
          },
          {
            label: term(t.jaw.readouts.discStatus),
            value: discLabel,
          },
          {
            label: term(t.jaw.readouts.posseltPhase),
            value: term(t.jaw.phaseLabels[out.phaseLabel]),
          },
        ],
      };
    } else if (state.activeModule === 'atlas') {
      const tooth = getToothByFdi(state.selectedToothFdi);
      payload = {
        moduleId: 'atlas',
        title: term(t.atlas.title),
        badge: `${formatToothBadge(tooth, state.nomenclature)} · ${tooth.name[state.locale][state.terminology]}`,
        renderStyle: state.renderStyle,
        showGrid: state.layers.grid,
        readouts: [
          {
            label: 'FDI',
            value: tooth.fdi,
          },
          {
            label: 'Universal (ADA)',
            value: formatToothCode(tooth, 'universal'),
          },
          {
            label: 'Palmer',
            value: tooth.palmer,
          },
          {
            label: 'Crown / Root',
            value: `${tooth.crownLengthMm.toFixed(1)} / ${tooth.rootLengthMm.toFixed(1)} mm`,
          },
        ],
      };
    } else if (state.occlusionPlane === 'frontal') {
      const out = solveLateralOcclusion(state.occlusionLateral);
      const workingStr = `${out.workingMolarClearanceMm >= 0 ? '+' : ''}${out.workingMolarClearanceMm.toFixed(2)} mm`;
      const balancingStr = `${out.nonWorkingClearanceMm >= 0 ? '+' : ''}${out.nonWorkingClearanceMm.toFixed(2)} mm`;
      const collisionStr =
        out.balancingCollisionDepthMm > 0
          ? `-${out.balancingCollisionDepthMm.toFixed(2)} mm`
          : '0.00 mm';

      payload = {
        moduleId: 'occlusion',
        title: term(t.occlusion.title),
        badge: term(t.occlusion.badgeFrontal),
        renderStyle: state.renderStyle,
        showGrid: state.layers.grid,
        readouts: [
          {
            label: term(t.occlusion.readouts.workingClearance),
            value: workingStr,
          },
          {
            label: term(t.occlusion.readouts.balancingClearance),
            value: balancingStr,
          },
          {
            label: term(t.occlusion.readouts.workingPattern),
            value: term(t.occlusion.lateralPatterns[out.workingContactPattern]),
          },
          {
            label: term(t.occlusion.readouts.balancingDepth),
            value: collisionStr,
          },
        ],
      };
    } else {
      const out = solveOcclusion(state.occlusion);
      const clearanceStr = `${out.posteriorClearanceMm >= 0 ? '+' : ''}${out.posteriorClearanceMm.toFixed(2)} mm`;
      const deltaStr = `${out.hanauDeltaDeg >= 0 ? '+' : ''}${out.hanauDeltaDeg.toFixed(1)}°`;
      const liftStr =
        out.anteriorLiftFulcrumMm > 0 ? `+${out.anteriorLiftFulcrumMm.toFixed(2)} mm` : '0.00 mm';

      const schemeStatusValue = (() => {
        if (state.occlusion.protrusionPct <= 10 && out.balanceStatus === 'optimal') {
          return term(t.occlusion.statusLabels.optimalRest);
        }
        if (out.balanceStatus === 'interference') {
          return term(t.occlusion.statusLabels.interference);
        }
        if (out.balanceStatus === 'optimal') {
          if (state.occlusion.scheme === 'canine_guided') {
            return term(t.occlusion.statusLabels.optimalCanine);
          }
          if (state.occlusion.scheme === 'group_function') {
            return term(t.occlusion.statusLabels.optimalGroup);
          }
          return term(t.occlusion.statusLabels.optimalBalanced);
        }
        if (state.occlusion.scheme === 'canine_guided') {
          return term(t.occlusion.statusLabels.canineSuboptimal);
        }
        if (state.occlusion.scheme === 'group_function') {
          return out.posteriorClearanceMm < 0.2
            ? term(t.occlusion.statusLabels.groupLow)
            : term(t.occlusion.statusLabels.groupHigh);
        }
        return term(t.occlusion.statusLabels.balancedGap);
      })();

      payload = {
        moduleId: 'occlusion',
        title: term(t.occlusion.title),
        badge: term(t.occlusion.badge),
        renderStyle: state.renderStyle,
        showGrid: state.layers.grid,
        readouts: [
          {
            label: term(t.occlusion.readouts.clearance),
            value: clearanceStr,
          },
          {
            label: term(t.occlusion.readouts.hanauDelta),
            value: deltaStr,
          },
          {
            label: term(t.occlusion.readouts.balanceStatus),
            value: schemeStatusValue,
          },
          {
            label: term(t.occlusion.readouts.interferenceLift),
            value: liftStr,
          },
        ],
      };
    }

    const ok = await exportActiveStagePng(payload);
    if (ok) {
      showToast(t.shell.actions.toastExported);
    }
  }, [showToast, t, term]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const store = useSimStore.getState();

      if (e.key === '?') {
        e.preventDefault();
        setShortcutsOpen((prev) => !prev);
        return;
      }
      if (e.key === '1') {
        store.setActiveModule('bracket');
        return;
      }
      if (e.key === '2') {
        store.setActiveModule('jaw');
        return;
      }
      if (e.key === '3') {
        store.setActiveModule('occlusion');
        return;
      }
      if (e.key === '4') {
        store.setActiveModule('atlas');
        return;
      }
      if (e.key.toLowerCase() === 'h') {
        store.setActiveView('home');
        return;
      }

      if (store.activeView === 'home') return;

      if (e.key === '0') {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent('dental:viewport-command', { detail: { type: 'reset' } }));
      } else if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent('dental:viewport-command', { detail: { type: 'zoomIn' } }));
      } else if (e.key === '-' || e.key === '_') {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent('dental:viewport-command', { detail: { type: 'zoomOut' } }));
      } else if (e.key.toLowerCase() === 'f') {
        e.preventDefault();
        if (document.fullscreenElement) {
          void document.exitFullscreen().catch(() => {});
        } else if (stageRef.current) {
          void stageRef.current.requestFullscreen().catch(() => {});
        }
      } else if (e.key.toLowerCase() === 'r') {
        e.preventDefault();
        if (store.activeModule === 'bracket') store.resetBracket();
        else if (store.activeModule === 'jaw') store.resetJaw();
        else if (store.activeModule === 'occlusion') {
          store.resetOcclusion();
          store.resetOcclusionLateral();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const bannerNode = isChallengeOpen ? <ChallengeBanner /> : undefined;

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-page)] text-[var(--ink-primary)]">
      <Header
        stageRef={stageRef}
        onCopyLink={handleCopyLink}
        onOpenQr={() => setQrOpen(true)}
        onExportPng={handleExportPng}
        onOpenShortcuts={() => setShortcutsOpen(true)}
      />

      <div className="flex-1 min-h-0">
        {activeView === 'home' ? (
          <HomeView />
        ) : (
          <>
            {activeModule === 'bracket' && (
              <BracketModule stageRef={stageRef} banner={bannerNode} />
            )}
            {activeModule === 'jaw' && <JawModule stageRef={stageRef} banner={bannerNode} />}
            {activeModule === 'occlusion' && (
              <OcclusionModule stageRef={stageRef} banner={bannerNode} />
            )}
            {activeModule === 'atlas' && <AtlasModule stageRef={stageRef} banner={bannerNode} />}
          </>
        )}
      </div>

      <DisclaimerFooter />

      <ShortcutsModal open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />
      <ShareQrModal open={qrOpen} onClose={() => setQrOpen(false)} />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          data-testid="app-toast"
          className="fixed bottom-12 left-1/2 -translate-x-1/2 z-50 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-pill)] border border-[var(--stage-border)] bg-[var(--ink-primary)] text-[var(--stage-ink)] text-[12px] font-medium shadow-md pointer-events-none"
        >
          <Check size={13} strokeWidth={2} className="text-[var(--status-optimal)]" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}

export default App;
