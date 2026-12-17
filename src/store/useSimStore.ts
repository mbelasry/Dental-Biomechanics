import { create } from 'zustand';
import type {
  AppView,
  BracketInput,
  DiscState,
  JawInput,
  Locale,
  ModuleId,
  OcclusionInput,
  OcclusionScheme,
  PeriodontalState,
  RenderStyle,
  StageLayers,
  TerminologyMode,
} from '../engine/types';
import type { NomenclatureSystem } from '../anatomy/dentalNomenclature';
import { parseSimUrl, serializeSimUrl } from '../utils/urlSync';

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

function sanitizePerioState(val: unknown, fallback: PeriodontalState): PeriodontalState {
  return val === 'healthy' || val === 'perio' ? val : fallback;
}

function sanitizeDiscState(val: unknown, fallback: DiscState): DiscState {
  return val === 'healthy' || val === 'ddwr' || val === 'closed_lock' ? val : fallback;
}

function sanitizeOcclusionScheme(val: unknown, fallback: OcclusionScheme): OcclusionScheme {
  return val === 'canine_guided' || val === 'group_function' || val === 'bilateral_balanced'
    ? val
    : fallback;
}

function clampBracket(input: BracketInput): BracketInput {
  return {
    forceCN: clamp(finiteOr(input.forceCN, DEFAULT_BRACKET_INPUT.forceCN), 25, 200),
    angleDeg: clamp(finiteOr(input.angleDeg, DEFAULT_BRACKET_INPUT.angleDeg), -45, 45),
    powerArmMm: clamp(finiteOr(input.powerArmMm, DEFAULT_BRACKET_INPUT.powerArmMm), 0, 10),
    counterMomentCNmm: clamp(
      finiteOr(input.counterMomentCNmm, DEFAULT_BRACKET_INPUT.counterMomentCNmm),
      0,
      1500,
    ),
    boneHeightPct: clamp(finiteOr(input.boneHeightPct, DEFAULT_BRACKET_INPUT.boneHeightPct), 40, 100),
    perioState: sanitizePerioState(input.perioState, DEFAULT_BRACKET_INPUT.perioState),
  };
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
  layers: StageLayers;
  nomenclature: NomenclatureSystem;
  selectedToothFdi: string;
  isFullscreen: boolean;
  isChallengeOpen: boolean;
  activeChallengeId: string | null;
  completedChallengeIds: string[];

  bracket: BracketInput;
  activeBracketPresetId: string | null;

  jaw: JawInput;
  activeJawPresetId: string | null;

  occlusion: OcclusionInput;
  activeOcclusionPresetId: string | null;

  setActiveView: (v: AppView) => void;
  setActiveModule: (m: ModuleId) => void;
  setTerminology: (t: TerminologyMode) => void;
  setLocale: (l: Locale) => void;
  setRenderStyle: (s: RenderStyle) => void;
  toggleLayer: (key: keyof StageLayers) => void;
  resetLayers: () => void;
  setNomenclature: (n: NomenclatureSystem) => void;
  setSelectedToothFdi: (fdi: string) => void;
  setIsFullscreen: (v: boolean) => void;
  setChallengeOpen: (v: boolean) => void;
  setActiveChallengeId: (id: string | null) => void;
  markChallengeCompleted: (id: string) => void;

  updateBracket: (patch: Partial<BracketInput>) => void;
  applyBracketPreset: (id: string, input: BracketInput) => void;
  resetBracket: () => void;

  updateJaw: (patch: Partial<JawInput>) => void;
  applyJawPreset: (id: string, input: JawInput) => void;
  resetJaw: () => void;

  updateOcclusion: (patch: Partial<OcclusionInput>) => void;
  applyOcclusionPreset: (id: string, input: OcclusionInput) => void;
  resetOcclusion: () => void;
}

const initialFromUrl =
  typeof window !== 'undefined' ? parseSimUrl(window.location.search) : {};

const PREFS_STORAGE_KEY = 'dental.biomech.prefs.v1';

interface StoredPrefs {
  locale?: Locale;
  terminology?: TerminologyMode;
  renderStyle?: RenderStyle;
  nomenclature?: NomenclatureSystem;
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

const storedPrefs = loadStoredPrefs();
const hasInitialModuleInUrl = Boolean(initialFromUrl.activeModule);

export const useSimStore = create<SimStoreState>((set) => ({
  activeView: hasInitialModuleInUrl ? initialFromUrl.activeModule! : 'home',
  activeModule: initialFromUrl.activeModule ?? 'bracket',
  terminology: initialFromUrl.terminology ?? storedPrefs.terminology ?? 'academic',
  locale: initialFromUrl.locale ?? storedPrefs.locale ?? 'fr',
  renderStyle: storedPrefs.renderStyle ?? 'specimen',
  layers: { ...DEFAULT_STAGE_LAYERS },
  nomenclature: initialFromUrl.nomenclature ?? storedPrefs.nomenclature ?? 'fdi',
  selectedToothFdi: initialFromUrl.selectedToothFdi ?? '11',
  isFullscreen: false,
  isChallengeOpen: false,
  activeChallengeId: null,
  completedChallengeIds: [],

  bracket: initialFromUrl.bracket ? clampBracket(initialFromUrl.bracket) : { ...DEFAULT_BRACKET_INPUT },
  activeBracketPresetId: null,

  jaw: initialFromUrl.jaw ? clampJaw(initialFromUrl.jaw) : { ...DEFAULT_JAW_INPUT },
  activeJawPresetId: null,

  occlusion: initialFromUrl.occlusion
    ? clampOcclusion(initialFromUrl.occlusion)
    : { ...DEFAULT_OCCLUSION_INPUT },
  activeOcclusionPresetId: null,

  setActiveView: (v) =>
    set((state) => ({
      activeView: v,
      activeModule: v === 'home' ? state.activeModule : v,
    })),
  setActiveModule: (m) => set({ activeModule: m, activeView: m }),
  setTerminology: (t) => set({ terminology: t }),
  setLocale: (l) => set({ locale: l }),
  setRenderStyle: (s) => set({ renderStyle: s }),
  toggleLayer: (key) =>
    set((state) => ({
      layers: { ...state.layers, [key]: !state.layers[key] },
    })),
  resetLayers: () => set({ layers: { ...DEFAULT_STAGE_LAYERS } }),
  setNomenclature: (n) => set({ nomenclature: n }),
  setSelectedToothFdi: (fdi) => set({ selectedToothFdi: fdi }),
  setIsFullscreen: (v) => set({ isFullscreen: v }),
  setChallengeOpen: (v) => set({ isChallengeOpen: v }),
  setActiveChallengeId: (id) => set({ activeChallengeId: id }),
  markChallengeCompleted: (id) =>
    set((state) =>
      state.completedChallengeIds.includes(id)
        ? state
        : { completedChallengeIds: [...state.completedChallengeIds, id] },
    ),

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
    set((state) => ({
      occlusion: clampOcclusion({ ...state.occlusion, ...patch }),
      activeOcclusionPresetId: null,
    })),

  applyOcclusionPreset: (id, input) =>
    set({
      occlusion: clampOcclusion(input),
      activeOcclusionPresetId: id,
    }),

  resetOcclusion: () =>
    set({
      occlusion: { ...DEFAULT_OCCLUSION_INPUT },
      activeOcclusionPresetId: null,
    }),
}));

function toSimUrlState(state: SimStoreState) {
  return {
    activeModule: state.activeModule,
    terminology: state.terminology,
    locale: state.locale,
    nomenclature: state.nomenclature,
    selectedToothFdi: state.selectedToothFdi,
    bracket: state.bracket,
    jaw: state.jaw,
    occlusion: state.occlusion,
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
      window.localStorage.setItem(
        PREFS_STORAGE_KEY,
        JSON.stringify({
          locale: state.locale,
          terminology: state.terminology,
          renderStyle: state.renderStyle,
          nomenclature: state.nomenclature,
        }),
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
