import {
  VALID_ALL_FDI_SET,
  VALID_PRIMARY_FDI_SET,
  type DentitionMode,
  type NomenclatureSystem,
} from '../anatomy/dentalNomenclature';
import {
  BRACKET_APPLIANCE_DEFAULTS,
  BRACKET_DEFAULTS,
  clampBracketInput,
} from '../engine/bracketSolver';
import { JAW_DEFAULTS, clampJawInput } from '../engine/jawKinematics';
import { OCCLUSION_DEFAULTS, clampOcclusionInput } from '../engine/occlusionSolver';
import {
  OCCLUSION_LATERAL_DEFAULTS,
  clampOcclusionLateralInput,
} from '../engine/occlusionLateralSolver';
import type {
  ApplianceMode,
  BracketInput,
  DiscState,
  JawInput,
  Locale,
  ModuleId,
  OcclusionInput,
  OcclusionLateralInput,
  OcclusionPlaneView,
  OcclusionScheme,
  PeriodontalState,
  TerminologyMode,
  ViewMode,
} from '../engine/types';

export interface SimUrlState {
  activeModule: ModuleId;
  terminology: TerminologyMode;
  locale: Locale;
  viewMode?: ViewMode;
  nomenclature?: NomenclatureSystem;
  selectedToothFdi?: string;
  dentitionMode?: DentitionMode;
  bracket: BracketInput;
  jaw: JawInput;
  occlusion: OcclusionInput;
  occlusionPlane?: OcclusionPlaneView;
  occlusionLateral?: OcclusionLateralInput;
}

export interface ParsedSimUrl {
  activeModule?: ModuleId;
  terminology?: TerminologyMode;
  locale?: Locale;
  viewMode?: ViewMode;
  nomenclature?: NomenclatureSystem;
  selectedToothFdi?: string;
  dentitionMode?: DentitionMode;
  bracket?: BracketInput;
  jaw?: JawInput;
  occlusion?: OcclusionInput;
  occlusionPlane?: OcclusionPlaneView;
  occlusionLateral?: OcclusionLateralInput;
}

function parseFiniteParam(params: URLSearchParams, key: string): number | undefined {
  const raw = params.get(key);
  if (raw === null || raw.trim() === '') return undefined;
  const num = Number(raw);
  return Number.isFinite(num) ? num : undefined;
}

function parseBoolParam(params: URLSearchParams, key: string): boolean | undefined {
  const raw = params.get(key);
  if (raw === null) return undefined;
  const normalized = raw.trim().toLowerCase();
  if (normalized === '1' || normalized === 'true') return true;
  if (normalized === '0' || normalized === 'false') return false;
  return undefined;
}

function parseEnumParam<T extends string>(
  params: URLSearchParams,
  key: string,
  allowed: readonly T[],
): T | undefined {
  const raw = params.get(key);
  if (raw === null) return undefined;
  const trimmed = raw.trim();
  return (allowed as readonly string[]).includes(trimmed) ? (trimmed as T) : undefined;
}

function formatNum(value: number, maxDecimals = 2): string {
  const factor = Math.pow(10, maxDecimals);
  const rounded = Math.round(value * factor) / factor;
  return String(Object.is(rounded, -0) ? 0 : rounded);
}

export function serializeSimUrl(state: SimUrlState): string {
  const params = new URLSearchParams();
  params.set('m', state.activeModule);
  params.set('t', state.terminology);
  params.set('l', state.locale);
  if (state.viewMode !== undefined && state.viewMode !== '3d') {
    params.set('vm', state.viewMode);
  }

  if (state.activeModule === 'bracket') {
    const b = clampBracketInput(state.bracket);
    params.set('f', formatNum(b.forceCN, 1));
    params.set('ang', formatNum(b.angleDeg, 1));
    params.set('arm', formatNum(b.powerArmMm, 2));
    params.set('mc', formatNum(b.counterMomentCNmm, 1));
    params.set('bone', formatNum(b.boneHeightPct, 1));
    params.set('perio', b.perioState);
    if (b.applianceMode && b.applianceMode !== 'bracket') {
      params.set('app', b.applianceMode);
    }
    if (b.applianceMode === 'tad') {
      params.set('tx', formatNum(b.tadXMm ?? BRACKET_APPLIANCE_DEFAULTS.tadXMm, 2));
      params.set('ty', formatNum(b.tadYMm ?? BRACKET_APPLIANCE_DEFAULTS.tadYMm, 2));
    } else if (b.applianceMode === 'aligner') {
      const att = b.attachmentEnabled ?? BRACKET_APPLIANCE_DEFAULTS.attachmentEnabled;
      params.set('att', att ? '1' : '0');
    }
    if (state.nomenclature) {
      params.set('nm', state.nomenclature);
    }
    if (state.selectedToothFdi && VALID_ALL_FDI_SET.has(state.selectedToothFdi)) {
      params.set('tooth', state.selectedToothFdi);
    }
  } else if (state.activeModule === 'jaw') {
    const j = clampJawInput(state.jaw);
    params.set('rot', formatNum(j.rotationDeg, 2));
    params.set('tr', formatNum(j.translationMm, 2));
    params.set('cpl', j.coupleTranslation ? '1' : '0');
    params.set('prot', formatNum(j.protrusionMm, 2));
    params.set('em', formatNum(j.masseterPct, 0));
    params.set('et', formatNum(j.temporalisPct, 0));
    params.set('elp', formatNum(j.lateralPterygoidPct, 0));
    params.set('disc', j.discState);
  } else if (state.activeModule === 'atlas') {
    if (state.nomenclature) {
      params.set('nm', state.nomenclature);
    }
    if (state.dentitionMode === 'primary') {
      params.set('dent', 'primary');
    }
    if (state.selectedToothFdi && VALID_ALL_FDI_SET.has(state.selectedToothFdi)) {
      params.set('tooth', state.selectedToothFdi);
    }
  } else {
    const o = clampOcclusionInput(state.occlusion);
    params.set('p', formatNum(o.protrusionPct, 1));
    params.set('cg', formatNum(o.condylarGuidanceDeg, 1));
    params.set('ig', formatNum(o.incisalGuidanceDeg, 1));
    params.set('cs', formatNum(o.curveOfSpeeMm, 2));
    params.set('ch', formatNum(o.cuspInclinationDeg, 1));
    params.set('op', formatNum(o.occlusalPlaneDeg, 1));
    params.set('sch', o.scheme);

    if (state.occlusionPlane === 'frontal') {
      params.set('plane', 'frontal');
    }
    if (state.occlusionLateral) {
      const lat = clampOcclusionLateralInput(state.occlusionLateral);
      const hasNonDefaultLateral =
        state.occlusionPlane === 'frontal' ||
        lat.lateralExcursionMm !== OCCLUSION_LATERAL_DEFAULTS.lateralExcursionMm ||
        lat.canineGuidanceSlopeDeg !== OCCLUSION_LATERAL_DEFAULTS.canineGuidanceSlopeDeg ||
        lat.bennettAngleDeg !== OCCLUSION_LATERAL_DEFAULTS.bennettAngleDeg;
      if (hasNonDefaultLateral) {
        params.set('lex', formatNum(lat.lateralExcursionMm, 2));
        params.set('cgs', formatNum(lat.canineGuidanceSlopeDeg, 1));
        params.set('ben', formatNum(lat.bennettAngleDeg, 1));
      }
    }
  }

  return `?${params.toString()}`;
}

export function parseSimUrl(search: string): ParsedSimUrl {
  const cleanSearch = search.startsWith('?') ? search.slice(1) : search;
  if (!cleanSearch.trim()) return {};

  const params = new URLSearchParams(cleanSearch);
  const result: ParsedSimUrl = {};

  const activeModule = parseEnumParam<ModuleId>(params, 'm', [
    'bracket',
    'jaw',
    'occlusion',
    'atlas',
  ]);
  if (activeModule) result.activeModule = activeModule;

  const terminology = parseEnumParam<TerminologyMode>(params, 't', ['academic', 'patient']);
  if (terminology) result.terminology = terminology;

  const locale = parseEnumParam<Locale>(params, 'l', ['en', 'fr']);
  if (locale) result.locale = locale;

  const viewMode = parseEnumParam<ViewMode>(params, 'vm', ['2d', '3d', 'combined']);
  if (viewMode) result.viewMode = viewMode;

  const nomenclature = parseEnumParam<NomenclatureSystem>(params, 'nm', [
    'fdi',
    'universal',
    'palmer',
  ]);
  if (nomenclature) result.nomenclature = nomenclature;

  const rawTooth = params.get('tooth')?.trim();
  if (rawTooth && VALID_ALL_FDI_SET.has(rawTooth)) {
    result.selectedToothFdi = rawTooth;
  }

  const dentitionMode = parseEnumParam<DentitionMode>(params, 'dent', ['permanent', 'primary']);
  if (dentitionMode) {
    result.dentitionMode = dentitionMode;
  } else if (result.selectedToothFdi && VALID_PRIMARY_FDI_SET.has(result.selectedToothFdi)) {
    result.dentitionMode = 'primary';
  }

  const hasBracketParam = ['f', 'ang', 'arm', 'mc', 'bone', 'perio', 'app', 'tx', 'ty', 'att'].some(
    (k) => params.has(k),
  );
  if (activeModule === 'bracket' || hasBracketParam) {
    const forceCN = parseFiniteParam(params, 'f');
    const angleDeg = parseFiniteParam(params, 'ang');
    const powerArmMm = parseFiniteParam(params, 'arm');
    const counterMomentCNmm = parseFiniteParam(params, 'mc');
    const boneHeightPct = parseFiniteParam(params, 'bone');
    const perioState = parseEnumParam<PeriodontalState>(params, 'perio', ['healthy', 'perio']);
    const applianceMode = parseEnumParam<ApplianceMode>(params, 'app', [
      'bracket',
      'tad',
      'aligner',
    ]);
    const tadXMm = parseFiniteParam(params, 'tx');
    const tadYMm = parseFiniteParam(params, 'ty');
    const attachmentEnabled = parseBoolParam(params, 'att');

    const rawBracket: Partial<BracketInput> = {
      forceCN: forceCN ?? BRACKET_DEFAULTS.forceCN,
      angleDeg: angleDeg ?? BRACKET_DEFAULTS.angleDeg,
      powerArmMm: powerArmMm ?? BRACKET_DEFAULTS.powerArmMm,
      counterMomentCNmm: counterMomentCNmm ?? BRACKET_DEFAULTS.counterMomentCNmm,
      boneHeightPct: boneHeightPct ?? BRACKET_DEFAULTS.boneHeightPct,
      perioState: perioState ?? BRACKET_DEFAULTS.perioState,
    };

    if (applianceMode !== undefined) rawBracket.applianceMode = applianceMode;
    if (tadXMm !== undefined) rawBracket.tadXMm = tadXMm;
    if (tadYMm !== undefined) rawBracket.tadYMm = tadYMm;
    if (attachmentEnabled !== undefined) rawBracket.attachmentEnabled = attachmentEnabled;

    result.bracket = clampBracketInput(rawBracket);
  }

  const hasJawParam = ['rot', 'tr', 'cpl', 'prot', 'em', 'et', 'elp', 'disc'].some((k) =>
    params.has(k),
  );
  if (activeModule === 'jaw' || hasJawParam) {
    const rotationDeg = parseFiniteParam(params, 'rot');
    const translationMm = parseFiniteParam(params, 'tr');
    const coupleTranslation = parseBoolParam(params, 'cpl');
    const protrusionMm = parseFiniteParam(params, 'prot');
    const masseterPct = parseFiniteParam(params, 'em');
    const temporalisPct = parseFiniteParam(params, 'et');
    const lateralPterygoidPct = parseFiniteParam(params, 'elp');
    const discState = parseEnumParam<DiscState>(params, 'disc', [
      'healthy',
      'ddwr',
      'closed_lock',
    ]);

    result.jaw = clampJawInput({
      rotationDeg: rotationDeg ?? JAW_DEFAULTS.rotationDeg,
      translationMm: translationMm ?? JAW_DEFAULTS.translationMm,
      coupleTranslation: coupleTranslation ?? JAW_DEFAULTS.coupleTranslation,
      protrusionMm: protrusionMm ?? JAW_DEFAULTS.protrusionMm,
      masseterPct: masseterPct ?? JAW_DEFAULTS.masseterPct,
      temporalisPct: temporalisPct ?? JAW_DEFAULTS.temporalisPct,
      lateralPterygoidPct: lateralPterygoidPct ?? JAW_DEFAULTS.lateralPterygoidPct,
      discState: discState ?? JAW_DEFAULTS.discState,
    });
  }

  const occlusionPlane = parseEnumParam<OcclusionPlaneView>(params, 'plane', [
    'sagittal',
    'frontal',
  ]);
  if (occlusionPlane) {
    result.occlusionPlane = occlusionPlane;
  }

  const hasOcclusionParam = ['p', 'cg', 'ig', 'cs', 'ch', 'op', 'sch'].some((k) => params.has(k));
  const hasLateralParam = ['lex', 'cgs', 'ben'].some((k) => params.has(k));
  if (
    activeModule === 'occlusion' ||
    hasOcclusionParam ||
    hasLateralParam ||
    occlusionPlane === 'frontal'
  ) {
    const protrusionPct = parseFiniteParam(params, 'p');
    const condylarGuidanceDeg = parseFiniteParam(params, 'cg');
    const incisalGuidanceDeg = parseFiniteParam(params, 'ig');
    const curveOfSpeeMm = parseFiniteParam(params, 'cs');
    const cuspInclinationDeg = parseFiniteParam(params, 'ch');
    const occlusalPlaneDeg = parseFiniteParam(params, 'op');
    const scheme = parseEnumParam<OcclusionScheme>(params, 'sch', [
      'canine_guided',
      'group_function',
      'bilateral_balanced',
    ]);

    const clampedOcc = clampOcclusionInput({
      protrusionPct: protrusionPct ?? OCCLUSION_DEFAULTS.protrusionPct,
      condylarGuidanceDeg: condylarGuidanceDeg ?? OCCLUSION_DEFAULTS.condylarGuidanceDeg,
      incisalGuidanceDeg: incisalGuidanceDeg ?? OCCLUSION_DEFAULTS.incisalGuidanceDeg,
      curveOfSpeeMm: curveOfSpeeMm ?? OCCLUSION_DEFAULTS.curveOfSpeeMm,
      cuspInclinationDeg: cuspInclinationDeg ?? OCCLUSION_DEFAULTS.cuspInclinationDeg,
      occlusalPlaneDeg: occlusalPlaneDeg ?? OCCLUSION_DEFAULTS.occlusalPlaneDeg,
      scheme: scheme ?? OCCLUSION_DEFAULTS.scheme,
    });
    result.occlusion = clampedOcc;

    if (hasLateralParam || occlusionPlane === 'frontal') {
      const lateralExcursionMm = parseFiniteParam(params, 'lex');
      const canineGuidanceSlopeDeg = parseFiniteParam(params, 'cgs');
      const bennettAngleDeg = parseFiniteParam(params, 'ben');

      result.occlusionLateral = clampOcclusionLateralInput({
        lateralExcursionMm: lateralExcursionMm ?? OCCLUSION_LATERAL_DEFAULTS.lateralExcursionMm,
        canineGuidanceSlopeDeg:
          canineGuidanceSlopeDeg ?? OCCLUSION_LATERAL_DEFAULTS.canineGuidanceSlopeDeg,
        bennettAngleDeg: bennettAngleDeg ?? OCCLUSION_LATERAL_DEFAULTS.bennettAngleDeg,
        cuspInclinationDeg: clampedOcc.cuspInclinationDeg,
        condylarGuidanceDeg: clampedOcc.condylarGuidanceDeg,
        scheme: clampedOcc.scheme,
      });
    }
  }

  return result;
}
