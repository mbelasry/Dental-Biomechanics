import { create } from 'zustand';
import type {
  AppView,
  BracketInput,
  DiscState,
  JawInput,
  Locale,
  ModuleId,
  OcclusionInput,
  OcclusionLateralInput,
  OcclusionPlaneView,
  OcclusionScheme,
  RenderStyle,
  StageLayers,
  TerminologyMode,
  ViewMode,
} from '../engine/types';
import { clampBracketInput } from '../engine/bracketSolver';
import {
  OCCLUSION_LATERAL_DEFAULTS,
  clampOcclusionLateralInput,
} from '../engine/occlusionLateralSolver';
import { EXAM_STORAGE_KEY, type ExamProgressState } from '../engine/examCases';
import {
  VALID_PERMANENT_FDI_SET,
  VALID_PRIMARY_FDI_SET,
  type DentitionMode,
  type NomenclatureSystem,
} from '../anatomy/dentalNomenclature';
import { parseSimUrl, serializeSimUrl, type SimUrlState } from '../utils/urlSync';
import { isWebGLAvailable } from '../utils/webgl';

function finiteOr(val: number | undefined, fallback: number): number {
  return typeof val === 'number' && Number.isFinite(val) ? val : fallback;
}

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

export const DEFAULT_BRACKET_INPUT: BracketInput = {
  forceCN: 100,
  angleDeg: 0,
  powerArmMm: 0,
  counterMomentCNmm: 0,
  boneHeightPct: 100,
  perioState: 'healthy',
};

export const DEFAULT_JAW_INPUT: JawInput = {
  rotationDeg: 0,
  translationMm: 0,
  coupleTranslation: true,
  protrusionMm: 0,
  masseterPct: 20,
  temporalisPct: 15,
  lateralPterygoidPct: 10,
  discState: 'healthy',
};

export const DEFAULT_OCCLUSION_INPUT: OcclusionInput = {
  protrusionPct: 50,
  condylarGuidanceDeg: 30,
  incisalGuidanceDeg: 20,
  curveOfSpeeMm: 1.5,
  cuspInclinationDeg: 20,
  occlusalPlaneDeg: 8,
  scheme: 'canine_guided',
};

export const DEFAULT_OCCLUSION_LATERAL_INPUT: OcclusionLateralInput = {
  ...OCCLUSION_LATERAL_DEFAULTS,
};

function sanitizeDiscState(val: unknown, fallback: DiscState): DiscState {
  return val === 'healthy' || val === 'ddwr' || val === 'closed_lock' ? val : fallback;
}

function sanitizeOcclusionScheme(val: unknown, fallback: OcclusionScheme): OcclusionScheme {
  return val === 'canine_guided' || val === 'group_function' || val === 'bilateral_balanced'
    ? val
    : fallback;
}

function clampBracket(input: BracketInput): BracketInput {
  return clampBracketInput(input);
}

function clampJaw(input: JawInput): JawInput {
  return {
    rotationDeg: clamp(finiteOr(input.rotationDeg, DEFAULT_JAW_INPUT.rotationDeg), 0, 34),
    translationMm: clamp(finiteOr(input.translationMm, DEFAULT_JAW_INPUT.translationMm), 0, 15),
    coupleTranslation:
      typeof input.coupleTranslation === 'boolean'
        ? input.coupleTranslation
        : DEFAULT_JAW_INPUT.coupleTranslation,
    protrusionMm: clamp(finiteOr(input.protrusionMm, DEFAULT_JAW_INPUT.protrusionMm), -1, 8),
    masseterPct: clamp(finiteOr(input.masseterPct, DEFAULT_JAW_INPUT.masseterPct), 0, 100),
    temporalisPct: clamp(finiteOr(input.temporalisPct, DEFAULT_JAW_INPUT.temporalisPct), 0, 100),
    lateralPterygoidPct: clamp(
      finiteOr(input.lateralPterygoidPct, DEFAULT_JAW_INPUT.lateralPterygoidPct),
      0,
      100,
    ),
    discState: sanitizeDiscState(input.discState, DEFAULT_JAW_INPUT.discState),
  };
}

function clampOcclusion(input: OcclusionInput): OcclusionInput {
  return {
    protrusionPct: clamp(finiteOr(input.protrusionPct, DEFAULT_OCCLUSION_INPUT.protrusionPct), 0, 100),
    condylarGuidanceDeg: clamp(
      finiteOr(input.condylarGuidanceDeg, DEFAULT_OCCLUSION_INPUT.condylarGuidanceDeg),
      20,
      50,
    ),
    incisalGuidanceDeg: clamp(
      finiteOr(input.incisalGuidanceDeg, DEFAULT_OCCLUSION_INPUT.incisalGuidanceDeg),
      0,
      45,
    ),
    curveOfSpeeMm: clamp(finiteOr(input.curveOfSpeeMm, DEFAULT_OCCLUSION_INPUT.curveOfSpeeMm), 0, 4),
    cuspInclinationDeg: clamp(
      finiteOr(input.cuspInclinationDeg, DEFAULT_OCCLUSION_INPUT.cuspInclinationDeg),
      0,
      33,
    ),
    occlusalPlaneDeg: clamp(
      finiteOr(input.occlusalPlaneDeg, DEFAULT_OCCLUSION_INPUT.occlusalPlaneDeg),
      -5,
      15,
    ),
    scheme: sanitizeOcclusionScheme(input.scheme, DEFAULT_OCCLUSION_INPUT.scheme),
  };
}

export const DEFAULT_STAGE_LAYERS: StageLayers = {
  labels: true,
  bone: true,
  softTissue: true,
  vectors: true,
  grid: true,
};

interface SimStoreState {
  activeView: AppView;
  activeModule: ModuleId;
  terminology: TerminologyMode;
  locale: Locale;
  renderStyle: RenderStyle;
  viewMode: ViewMode;
  webglFallback: boolean;
  layers: StageLayers;
  nomenclature: NomenclatureSystem;
  selectedToothFdi: string;
  dentitionMode: DentitionMode;
  isFullscreen: boolean;
  isChallengeOpen: boolean;
  activeChallengeId: string | null;
  completedChallengeIds: string[];

  // F8 Exam Mode
  challengeTab: 'quick' | 'exam';
  activeExamCaseId: string | null;
  completedExamCaseIds: string[];
  examStreak: number;
  examBestStreak: number;
  examScore: number;

  bracket: BracketInput;
  activeBracketPresetId: string | null;
  pinnedBracket: BracketInput | null;

  jaw: JawInput;
  activeJawPresetId: string | null;
  pinnedJaw: JawInput | null;

  occlusion: OcclusionInput;
  activeOcclusionPresetId: string | null;
  occlusionPlane: OcclusionPlaneView;
  occlusionLateral: OcclusionLateralInput;
  pinnedOcclusion: OcclusionInput | null;
  pinnedOcclusionLateral: OcclusionLateralInput | null;

  setActiveView: (v: AppView) => void;
  setActiveModule: (m: ModuleId) => void;
  setTerminology: (t: TerminologyMode) => void;
  setLocale: (l: Locale) => void;
  setRenderStyle: (s: RenderStyle) => void;
  setViewMode: (mode: ViewMode) => void;
  setWebglFallback: (fallback: boolean) => void;
  toggleLayer: (key: keyof StageLayers) => void;
  resetLayers: () => void;
  setNomenclature: (n: NomenclatureSystem) => void;
  setSelectedToothFdi: (fdi: string) => void;
  setDentitionMode: (mode: DentitionMode) => void;
  setIsFullscreen: (v: boolean) => void;
  setChallengeOpen: (v: boolean) => void;
  setActiveChallengeId: (id: string | null) => void;
  markChallengeCompleted: (id: string) => void;

  setChallengeTab: (tab: 'quick' | 'exam') => void;
  setActiveExamCaseId: (id: string | null) => void;
  recordExamCasePass: (id: string, points?: number) => void;
  resetExamProgress: () => void;

  updateBracket: (patch: Partial<BracketInput>) => void;
  applyBracketPreset: (id: string, input: BracketInput) => void;
  resetBracket: () => void;

  updateJaw: (patch: Partial<JawInput>) => void;
  applyJawPreset: (id: string, input: JawInput) => void;
  resetJaw: () => void;

  updateOcclusion: (patch: Partial<OcclusionInput>) => void;
  applyOcclusionPreset: (id: string, input: OcclusionInput) => void;
  resetOcclusion: () => void;
  setOcclusionPlane: (plane: OcclusionPlaneView) => void;
  updateOcclusionLateral: (patch: Partial<OcclusionLateralInput>) => void;
  resetOcclusionLateral: () => void;

  pinModuleRef: (module: 'bracket' | 'jaw' | 'occlusion') => void;
  clearModuleRef: (module: 'bracket' | 'jaw' | 'occlusion') => void;
}

const initialFromUrl =
  typeof window !== 'undefined' ? parseSimUrl(window.location.search) : {};

const PREFS_STORAGE_KEY = 'dental.biomech.prefs.v1';

interface StoredPrefs {
  locale?: Locale;
  terminology?: TerminologyMode;
  renderStyle?: RenderStyle;
  nomenclature?: NomenclatureSystem;
  viewMode?: ViewMode;
}

function loadStoredPrefs(): StoredPrefs {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as StoredPrefs;
  } catch {
    return {};
  }
}

function loadExamProgress(): ExamProgressState {
  const empty: ExamProgressState = {
    completedCaseIds: [],
    streak: 0,
    bestStreak: 0,
    score: 0,
  };
  if (typeof window === 'undefined') return empty;
  try {
    const raw = window.localStorage.getItem(EXAM_STORAGE_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw) as Partial<ExamProgressState>;
    const completedCaseIds = Array.isArray(parsed.completedCaseIds)
      ? Array.from(new Set(parsed.completedCaseIds.filter((x): x is string => typeof x === 'string')))
      : [];
    const streak =
      typeof parsed.streak === 'number' && Number.isFinite(parsed.streak) && parsed.streak >= 0
        ? Math.floor(parsed.streak)
        : 0;
    const bestStreak =
      typeof parsed.bestStreak === 'number' &&
      Number.isFinite(parsed.bestStreak) &&
      parsed.bestStreak >= 0
        ? Math.floor(parsed.bestStreak)
        : streak;
    const score =
      typeof parsed.score === 'number' && Number.isFinite(parsed.score) && parsed.score >= 0
        ? Math.floor(parsed.score)
        : 0;
    return {
      completedCaseIds,
      streak,
      bestStreak: Math.max(bestStreak, streak),
      score,
    };
  } catch {
    return empty;
  }
}

const storedPrefs = loadStoredPrefs();
const storedExamProgress = loadExamProgress();
const hasInitialModuleInUrl = Boolean(initialFromUrl.activeModule);
const initialWebglOk = isWebGLAvailable();
const safeStoredViewMode: ViewMode | undefined =
  storedPrefs.viewMode === '2d' ||
  storedPrefs.viewMode === '3d' ||
  storedPrefs.viewMode === 'combined'
    ? storedPrefs.viewMode
    : undefined;

const initialDentitionMode: DentitionMode =
  initialFromUrl.dentitionMode ??
  (initialFromUrl.selectedToothFdi && VALID_PRIMARY_FDI_SET.has(initialFromUrl.selectedToothFdi)
    ? 'primary'
    : 'permanent');

const initialSelectedToothFdi =
  initialFromUrl.selectedToothFdi ?? (initialDentitionMode === 'primary' ? '51' : '11');

const initialOcclusion: OcclusionInput = initialFromUrl.occlusion
  ? clampOcclusion(initialFromUrl.occlusion)
  : { ...DEFAULT_OCCLUSION_INPUT };

const initialOcclusionLateral: OcclusionLateralInput = initialFromUrl.occlusionLateral
  ? clampOcclusionLateralInput({
      ...initialFromUrl.occlusionLateral,
      ...(initialFromUrl.occlusion
        ? {
            scheme: initialOcclusion.scheme,
            cuspInclinationDeg: initialOcclusion.cuspInclinationDeg,
            condylarGuidanceDeg: initialOcclusion.condylarGuidanceDeg,
          }
        : {}),
    })
  : clampOcclusionLateralInput({
      ...DEFAULT_OCCLUSION_LATERAL_INPUT,
      scheme: initialOcclusion.scheme,
      cuspInclinationDeg: initialOcclusion.cuspInclinationDeg,
      condylarGuidanceDeg: initialOcclusion.condylarGuidanceDeg,
    });

export const useSimStore = create<SimStoreState>((set) => ({
  activeView: hasInitialModuleInUrl ? initialFromUrl.activeModule! : 'home',
  activeModule: initialFromUrl.activeModule ?? 'bracket',
  terminology: initialFromUrl.terminology ?? storedPrefs.terminology ?? 'academic',
  locale: initialFromUrl.locale ?? storedPrefs.locale ?? 'fr',
  renderStyle: storedPrefs.renderStyle ?? 'specimen',
  viewMode: initialWebglOk ? (initialFromUrl.viewMode ?? safeStoredViewMode ?? '3d') : '2d',
  webglFallback: !initialWebglOk,
  layers: { ...DEFAULT_STAGE_LAYERS },
  nomenclature: initialFromUrl.nomenclature ?? storedPrefs.nomenclature ?? 'fdi',
  selectedToothFdi: initialSelectedToothFdi,
  dentitionMode: initialDentitionMode,
  isFullscreen: false,
  isChallengeOpen: false,
  activeChallengeId: null,
  completedChallengeIds: [],

  challengeTab: 'quick',
  activeExamCaseId: null,
  completedExamCaseIds: storedExamProgress.completedCaseIds,
  examStreak: storedExamProgress.streak,
  examBestStreak: storedExamProgress.bestStreak,
  examScore: storedExamProgress.score,

  bracket: initialFromUrl.bracket ? clampBracket(initialFromUrl.bracket) : { ...DEFAULT_BRACKET_INPUT },
  activeBracketPresetId: null,
  pinnedBracket: null,

  jaw: initialFromUrl.jaw ? clampJaw(initialFromUrl.jaw) : { ...DEFAULT_JAW_INPUT },
  activeJawPresetId: null,
  pinnedJaw: null,

  occlusion: initialOcclusion,
  activeOcclusionPresetId: null,
  occlusionPlane: initialFromUrl.occlusionPlane ?? 'sagittal',
  occlusionLateral: initialOcclusionLateral,
  pinnedOcclusion: null,
  pinnedOcclusionLateral: null,

  setActiveView: (v) =>
    set((state) => ({
      activeView: v,
      activeModule: v === 'home' ? state.activeModule : v,
    })),
  setActiveModule: (m) => set({ activeModule: m, activeView: m }),
  setTerminology: (t) => set({ terminology: t }),
  setLocale: (l) => set({ locale: l }),
  setRenderStyle: (s) => set({ renderStyle: s }),
  setViewMode: (mode) =>
    set((state) => {
      if ((mode === '3d' || mode === 'combined') && state.webglFallback && !isWebGLAvailable()) {
        return state;
      }
      const nextWebglFallback =
        mode === '3d' || mode === 'combined' ? false : state.webglFallback;
      if (typeof window !== 'undefined') {
        try {
          const existing = loadStoredPrefs();
          window.localStorage.setItem(
            PREFS_STORAGE_KEY,
            JSON.stringify({
              ...existing,
              viewMode: mode,
            }),
          );
        } catch {
          // Ignore storage failures
        }
      }
      return {
        viewMode: mode,
        webglFallback: nextWebglFallback,
      };
    }),
  setWebglFallback: (fallback) =>
    set((state) => ({
      webglFallback: fallback,
      viewMode: fallback ? '2d' : state.viewMode,
    })),
  toggleLayer: (key) =>
    set((state) => ({
      layers: { ...state.layers, [key]: !state.layers[key] },
    })),
  resetLayers: () => set({ layers: { ...DEFAULT_STAGE_LAYERS } }),
  setNomenclature: (n) => set({ nomenclature: n }),
  setSelectedToothFdi: (fdi) => set({ selectedToothFdi: fdi }),
  setDentitionMode: (mode) =>
    set((state) => {
      let nextFdi = state.selectedToothFdi;
      if (mode === 'primary' && !VALID_PRIMARY_FDI_SET.has(nextFdi)) {
        nextFdi = '51';
      } else if (mode === 'permanent' && !VALID_PERMANENT_FDI_SET.has(nextFdi)) {
        nextFdi = '11';
      }
      return {
        dentitionMode: mode,
        selectedToothFdi: nextFdi,
      };
    }),
  setIsFullscreen: (v) => set({ isFullscreen: v }),
  setChallengeOpen: (v) => set({ isChallengeOpen: v }),
  setActiveChallengeId: (id) => set({ activeChallengeId: id }),
  markChallengeCompleted: (id) =>
    set((state) =>
      state.completedChallengeIds.includes(id)
        ? state
        : { completedChallengeIds: [...state.completedChallengeIds, id] },
    ),

  setChallengeTab: (tab) => set({ challengeTab: tab }),
  setActiveExamCaseId: (id) => set({ activeExamCaseId: id }),
  recordExamCasePass: (id, points = 100) =>
    set((state) => {
      if (state.completedExamCaseIds.includes(id)) {
        return state;
      }
      const nextStreak = state.examStreak + 1;
      return {
        completedExamCaseIds: [...state.completedExamCaseIds, id],
        examStreak: nextStreak,
        examBestStreak: Math.max(state.examBestStreak, nextStreak),
        examScore: state.examScore + points,
      };
    }),
  resetExamProgress: () =>
    set({
      completedExamCaseIds: [],
      examStreak: 0,
      examBestStreak: 0,
      examScore: 0,
    }),

  updateBracket: (patch) =>
    set((state) => {
      const next: BracketInput = { ...state.bracket, ...patch };
      if (
        patch.perioState !== undefined &&
        patch.perioState !== state.bracket.perioState &&
        patch.boneHeightPct === undefined
      ) {
        next.boneHeightPct = patch.perioState === 'perio' ? 55 : 100;
      }
      return {
        bracket: clampBracket(next),
        activeBracketPresetId: null,
      };
    }),

  applyBracketPreset: (id, input) =>
    set({
      bracket: clampBracket(input),
      activeBracketPresetId: id,
    }),

  resetBracket: () =>
    set({
      bracket: { ...DEFAULT_BRACKET_INPUT },
      activeBracketPresetId: null,
    }),

  updateJaw: (patch) =>
    set((state) => ({
      jaw: clampJaw({ ...state.jaw, ...patch }),
      activeJawPresetId: null,
    })),

  applyJawPreset: (id, input) =>
    set({
      jaw: clampJaw(input),
      activeJawPresetId: id,
    }),

  resetJaw: () =>
    set({
      jaw: { ...DEFAULT_JAW_INPUT },
      activeJawPresetId: null,
    }),

  updateOcclusion: (patch) =>
    set((state) => {
      const nextOcclusion = clampOcclusion({ ...state.occlusion, ...patch });
      const nextLateral = clampOcclusionLateralInput({
        ...state.occlusionLateral,
        scheme: nextOcclusion.scheme,
        cuspInclinationDeg: nextOcclusion.cuspInclinationDeg,
        condylarGuidanceDeg: nextOcclusion.condylarGuidanceDeg,
      });
      return {
        occlusion: nextOcclusion,
        occlusionLateral: nextLateral,
        activeOcclusionPresetId: null,
      };
    }),

  applyOcclusionPreset: (id, input) =>
    set((state) => {
      const nextOcclusion = clampOcclusion(input);
      const nextLateral = clampOcclusionLateralInput({
        ...state.occlusionLateral,
        scheme: nextOcclusion.scheme,
        cuspInclinationDeg: nextOcclusion.cuspInclinationDeg,
        condylarGuidanceDeg: nextOcclusion.condylarGuidanceDeg,
      });
      return {
        occlusion: nextOcclusion,
        occlusionLateral: nextLateral,
        activeOcclusionPresetId: id,
      };
    }),

  resetOcclusion: () =>
    set((state) => {
      const nextOcclusion = { ...DEFAULT_OCCLUSION_INPUT };
      const nextLateral = clampOcclusionLateralInput({
        ...state.occlusionLateral,
        scheme: nextOcclusion.scheme,
        cuspInclinationDeg: nextOcclusion.cuspInclinationDeg,
        condylarGuidanceDeg: nextOcclusion.condylarGuidanceDeg,
      });
      return {
        occlusion: nextOcclusion,
        occlusionLateral: nextLateral,
        activeOcclusionPresetId: null,
      };
    }),

  setOcclusionPlane: (plane) => set({ occlusionPlane: plane }),

  updateOcclusionLateral: (patch) =>
    set((state) => {
      const nextLateral = clampOcclusionLateralInput({
        ...state.occlusionLateral,
        ...patch,
      });
      const nextOcclusion = clampOcclusion({
        ...state.occlusion,
        scheme: nextLateral.scheme,
        cuspInclinationDeg: nextLateral.cuspInclinationDeg,
        condylarGuidanceDeg: nextLateral.condylarGuidanceDeg,
      });
      return {
        occlusionLateral: nextLateral,
        occlusion: nextOcclusion,
        activeOcclusionPresetId: null,
      };
    }),

  resetOcclusionLateral: () =>
    set((state) => {
      const nextLateral = { ...DEFAULT_OCCLUSION_LATERAL_INPUT };
      const nextOcclusion = clampOcclusion({
        ...state.occlusion,
        scheme: nextLateral.scheme,
        cuspInclinationDeg: nextLateral.cuspInclinationDeg,
        condylarGuidanceDeg: nextLateral.condylarGuidanceDeg,
      });
      return {
        occlusionLateral: nextLateral,
        occlusion: nextOcclusion,
        activeOcclusionPresetId: null,
      };
    }),

  pinModuleRef: (module) =>
    set((state) => {
      if (module === 'bracket') {
        return { pinnedBracket: { ...state.bracket } };
      }
      if (module === 'jaw') {
        return { pinnedJaw: { ...state.jaw } };
      }
      return {
        pinnedOcclusion: { ...state.occlusion },
        pinnedOcclusionLateral: { ...state.occlusionLateral },
      };
    }),

  clearModuleRef: (module) =>
    set(() => {
      if (module === 'bracket') {
        return { pinnedBracket: null };
      }
      if (module === 'jaw') {
        return { pinnedJaw: null };
      }
      return {
        pinnedOcclusion: null,
        pinnedOcclusionLateral: null,
      };
    }),
}));

function toSimUrlState(state: SimStoreState): SimUrlState {
  return {
    activeModule: state.activeModule,
    terminology: state.terminology,
    locale: state.locale,
    viewMode: state.viewMode,
    nomenclature: state.nomenclature,
    selectedToothFdi: state.selectedToothFdi,
    dentitionMode: state.dentitionMode,
    bracket: state.bracket,
    jaw: state.jaw,
    occlusion: state.occlusion,
    occlusionPlane: state.occlusionPlane,
    occlusionLateral: state.occlusionLateral,
  };
}

if (typeof window !== 'undefined') {
  document.documentElement.lang = useSimStore.getState().locale;
  let urlSyncTimer: number | undefined;
  let lastSerialized =
    useSimStore.getState().activeView === 'home'
      ? ''
      : serializeSimUrl(toSimUrlState(useSimStore.getState()));

  useSimStore.subscribe((state) => {
    if (document.documentElement.lang !== state.locale) {
      document.documentElement.lang = state.locale;
    }
    try {
      const existingPrefs = loadStoredPrefs();
      window.localStorage.setItem(
        PREFS_STORAGE_KEY,
        JSON.stringify({
          locale: state.locale,
          terminology: state.terminology,
          renderStyle: state.renderStyle,
          nomenclature: state.nomenclature,
          ...(existingPrefs.viewMode !== undefined ? { viewMode: existingPrefs.viewMode } : {}),
        }),
      );
      window.localStorage.setItem(
        EXAM_STORAGE_KEY,
        JSON.stringify({
          completedCaseIds: state.completedExamCaseIds,
          streak: state.examStreak,
          bestStreak: state.examBestStreak,
          score: state.examScore,
        } satisfies ExamProgressState),
      );
    } catch {
      // Ignore storage failures
    }
    const nextSerialized = state.activeView === 'home' ? '' : serializeSimUrl(toSimUrlState(state));
    if (nextSerialized === lastSerialized) return;
    lastSerialized = nextSerialized;

    if (urlSyncTimer !== undefined) {
      window.clearTimeout(urlSyncTimer);
    }
    urlSyncTimer = window.setTimeout(() => {
      const nextUrl = `${window.location.pathname}${nextSerialized}${window.location.hash}`;
      window.history.replaceState(null, '', nextUrl);
    }, 200);
  });
}
