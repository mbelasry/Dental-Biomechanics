import { describe, expect, it } from 'vitest';
import { BRACKET_DEFAULTS } from '../engine/bracketSolver';
import { JAW_DEFAULTS } from '../engine/jawKinematics';
import { OCCLUSION_DEFAULTS } from '../engine/occlusionSolver';
import { OCCLUSION_LATERAL_DEFAULTS } from '../engine/occlusionLateralSolver';
import { parseSimUrl, serializeSimUrl, type SimUrlState } from './urlSync';

function makeBaseState(overrides?: Partial<SimUrlState>): SimUrlState {
  return {
    activeModule: 'bracket',
    terminology: 'academic',
    locale: 'en',
    bracket: { ...BRACKET_DEFAULTS },
    jaw: { ...JAW_DEFAULTS },
    occlusion: { ...OCCLUSION_DEFAULTS },
    ...overrides,
  };
}

describe('urlSync', () => {
  it('G1: roundtrips bracket state cleanly', () => {
    const state = makeBaseState({
      activeModule: 'bracket',
      terminology: 'patient',
      locale: 'fr',
      bracket: {
        forceCN: 135,
        angleDeg: -15,
        powerArmMm: 6.5,
        counterMomentCNmm: 420,
        boneHeightPct: 60,
        perioState: 'perio',
      },
    });
    const query = serializeSimUrl(state);
    const parsed = parseSimUrl(query);

    expect(parsed.activeModule).toBe('bracket');
    expect(parsed.terminology).toBe('patient');
    expect(parsed.locale).toBe('fr');
    expect(parsed.bracket).toEqual(state.bracket);
  });

  it('G1: roundtrips jaw state cleanly', () => {
    const state = makeBaseState({
      activeModule: 'jaw',
      terminology: 'academic',
      locale: 'en',
      jaw: {
        rotationDeg: 22.5,
        translationMm: 8.5,
        coupleTranslation: false,
        protrusionMm: 2.5,
        masseterPct: 45,
        temporalisPct: 30,
        lateralPterygoidPct: 75,
        discState: 'ddwr',
      },
    });
    const query = serializeSimUrl(state);
    const parsed = parseSimUrl(query);

    expect(parsed.activeModule).toBe('jaw');
    expect(parsed.jaw).toEqual(state.jaw);
  });

  it('G1: roundtrips occlusion state cleanly', () => {
    const state = makeBaseState({
      activeModule: 'occlusion',
      terminology: 'academic',
      locale: 'fr',
      occlusion: {
        protrusionPct: 85,
        condylarGuidanceDeg: 40,
        incisalGuidanceDeg: 35,
        curveOfSpeeMm: 2.2,
        cuspInclinationDeg: 18,
        occlusalPlaneDeg: -2,
        scheme: 'bilateral_balanced',
      },
    });
    const query = serializeSimUrl(state);
    const parsed = parseSimUrl(query);

    expect(parsed.activeModule).toBe('occlusion');
    expect(parsed.locale).toBe('fr');
    expect(parsed.occlusion).toEqual(state.occlusion);
  });

  it('G2: ignores empty string numeric params instead of coercing "" to 0', () => {
    const parsed = parseSimUrl('?m=bracket&f=&ang=&arm=&mc=&bone=&perio=');
    expect(parsed.activeModule).toBe('bracket');
    expect(parsed.bracket).toEqual(BRACKET_DEFAULTS);

    const parsedSpaces = parseSimUrl('?m=jaw&rot=%20%20&prot=&cpl=&disc=');
    expect(parsedSpaces.activeModule).toBe('jaw');
    expect(parsedSpaces.jaw).toEqual(JAW_DEFAULTS);
  });

  it('G2: handles malformed, NaN, Infinity, invalid enum, and out-of-range params without crashing', () => {
    const parsed = parseSimUrl(
      '?m=unknown&t=robot&l=es&f=NaN&ang=Infinity&bone=-500&mc=99999&perio=broken',
    );
    expect(parsed.activeModule).toBeUndefined();
    expect(parsed.terminology).toBeUndefined();
    expect(parsed.locale).toBeUndefined();
    expect(parsed.bracket).toEqual({
      forceCN: BRACKET_DEFAULTS.forceCN,
      angleDeg: BRACKET_DEFAULTS.angleDeg,
      powerArmMm: BRACKET_DEFAULTS.powerArmMm,
      counterMomentCNmm: 1500,
      boneHeightPct: 40,
      perioState: 'healthy',
    });

    const occParsed = parseSimUrl('?m=occlusion&p=999&cg=-10&ig=NaN&cs=50&sch=invalid');
    expect(occParsed.activeModule).toBe('occlusion');
    expect(occParsed.occlusion).toEqual({
      protrusionPct: 100,
      condylarGuidanceDeg: 20,
      incisalGuidanceDeg: OCCLUSION_DEFAULTS.incisalGuidanceDeg,
      curveOfSpeeMm: 4,
      cuspInclinationDeg: OCCLUSION_DEFAULTS.cuspInclinationDeg,
      occlusalPlaneDeg: OCCLUSION_DEFAULTS.occlusalPlaneDeg,
      scheme: 'canine_guided',
    });
  });

  it('roundtrips atlas module with nomenclature and selected tooth FDI', () => {
    const state = makeBaseState({
      activeModule: 'atlas',
      terminology: 'patient',
      locale: 'fr',
      nomenclature: 'universal',
      selectedToothFdi: '36',
    });
    const query = serializeSimUrl(state);
    const parsed = parseSimUrl(query);

    expect(parsed.activeModule).toBe('atlas');
    expect(parsed.terminology).toBe('patient');
    expect(parsed.locale).toBe('fr');
    expect(parsed.nomenclature).toBe('universal');
    expect(parsed.selectedToothFdi).toBe('36');
  });

  it('roundtrips nomenclature and selected tooth FDI for bracket module', () => {
    const state = makeBaseState({
      activeModule: 'bracket',
      nomenclature: 'palmer',
      selectedToothFdi: '13',
    });
    const query = serializeSimUrl(state);
    const parsed = parseSimUrl(query);

    expect(parsed.activeModule).toBe('bracket');
    expect(parsed.nomenclature).toBe('palmer');
    expect(parsed.selectedToothFdi).toBe('13');
    expect(parsed.bracket).toEqual(state.bracket);
  });

  it('rejects invalid or empty tooth FDI codes without falling back to 11', () => {
    const invalidTooth = parseSimUrl('?m=atlas&nm=universal&tooth=99');
    expect(invalidTooth.activeModule).toBe('atlas');
    expect(invalidTooth.nomenclature).toBe('universal');
    expect(invalidTooth.selectedToothFdi).toBeUndefined();

    const emptyTooth = parseSimUrl('?m=atlas&tooth=');
    expect(emptyTooth.selectedToothFdi).toBeUndefined();

    const whitespaceTooth = parseSimUrl('?m=bracket&tooth=%20%20&nm=invalid');
    expect(whitespaceTooth.selectedToothFdi).toBeUndefined();
    expect(whitespaceTooth.nomenclature).toBeUndefined();

    const bogusAll = parseSimUrl('?m=invalid&nm=bogus&tooth=19');
    expect(bogusAll.activeModule).toBeUndefined();
    expect(bogusAll.nomenclature).toBeUndefined();
    expect(bogusAll.selectedToothFdi).toBeUndefined();

    const decimalTooth = parseSimUrl('?m=atlas&tooth=11.0');
    expect(decimalTooth.selectedToothFdi).toBeUndefined();
  });

  it('omits invalid selectedToothFdi when serializing atlas or bracket URLs', () => {
    const query = serializeSimUrl(
      makeBaseState({
        activeModule: 'atlas',
        nomenclature: 'fdi',
        selectedToothFdi: '99',
      }),
    );
    expect(query).not.toContain('tooth=');
    const parsed = parseSimUrl(query);
    expect(parsed.activeModule).toBe('atlas');
    expect(parsed.selectedToothFdi).toBeUndefined();
  });

  it('V3: roundtrips bracket TAD and Aligner appliance modes and omits defaults for standard bracket', () => {
    const defaultBracketQuery = serializeSimUrl(
      makeBaseState({
        activeModule: 'bracket',
        bracket: {
          ...BRACKET_DEFAULTS,
          applianceMode: 'bracket',
          tadXMm: 6.4,
          tadYMm: 6.5,
          attachmentEnabled: true,
        },
      }),
    );
    expect(defaultBracketQuery).not.toContain('app=');
    expect(defaultBracketQuery).not.toContain('tx=');
    expect(defaultBracketQuery).not.toContain('ty=');
    expect(defaultBracketQuery).not.toContain('att=');

    const tadState = makeBaseState({
      activeModule: 'bracket',
      bracket: {
        ...BRACKET_DEFAULTS,
        forceCN: 120,
        powerArmMm: 8,
        applianceMode: 'tad',
        tadXMm: 7.25,
        tadYMm: 9.8,
      },
    });
    const tadQuery = serializeSimUrl(tadState);
    expect(tadQuery).toContain('app=tad');
    expect(tadQuery).toContain('tx=7.25');
    expect(tadQuery).toContain('ty=9.8');
    expect(tadQuery).not.toContain('att=');
    const parsedTad = parseSimUrl(tadQuery);
    expect(parsedTad.bracket).toEqual({
      ...BRACKET_DEFAULTS,
      forceCN: 120,
      powerArmMm: 8,
      applianceMode: 'tad',
      tadXMm: 7.25,
      tadYMm: 9.8,
    });

    const alignerState = makeBaseState({
      activeModule: 'bracket',
      bracket: {
        ...BRACKET_DEFAULTS,
        counterMomentCNmm: 1100,
        applianceMode: 'aligner',
        attachmentEnabled: false,
      },
    });
    const alignerQuery = serializeSimUrl(alignerState);
    expect(alignerQuery).toContain('app=aligner');
    expect(alignerQuery).toContain('att=0');
    expect(alignerQuery).not.toContain('tx=');
    expect(alignerQuery).not.toContain('ty=');
    const parsedAligner = parseSimUrl(alignerQuery);
    expect(parsedAligner.bracket).toEqual({
      ...BRACKET_DEFAULTS,
      counterMomentCNmm: 1100,
      applianceMode: 'aligner',
      attachmentEnabled: false,
    });
  });

  it('V3: roundtrips atlas primary dentition mode and infers primary dentition when dent is omitted', () => {
    const query55 = serializeSimUrl(
      makeBaseState({
        activeModule: 'atlas',
        nomenclature: 'universal',
        dentitionMode: 'primary',
        selectedToothFdi: '55',
      }),
    );
    expect(query55).toContain('dent=primary');
    expect(query55).toContain('tooth=55');
    const parsed55 = parseSimUrl(query55);
    expect(parsed55.activeModule).toBe('atlas');
    expect(parsed55.dentitionMode).toBe('primary');
    expect(parsed55.selectedToothFdi).toBe('55');

    const query81 = serializeSimUrl(
      makeBaseState({
        activeModule: 'atlas',
        nomenclature: 'palmer',
        dentitionMode: 'primary',
        selectedToothFdi: '81',
      }),
    );
    const parsed81 = parseSimUrl(query81);
    expect(parsed81.dentitionMode).toBe('primary');
    expect(parsed81.selectedToothFdi).toBe('81');
    expect(parsed81.nomenclature).toBe('palmer');

    const inferredPrimary = parseSimUrl('?m=atlas&tooth=55');
    expect(inferredPrimary.selectedToothFdi).toBe('55');
    expect(inferredPrimary.dentitionMode).toBe('primary');
  });

  it('V3: roundtrips occlusion frontal lateral state and omits lateral params for default sagittal plane', () => {
    const defaultSagittalQuery = serializeSimUrl(
      makeBaseState({
        activeModule: 'occlusion',
        occlusionPlane: 'sagittal',
        occlusionLateral: { ...OCCLUSION_LATERAL_DEFAULTS },
      }),
    );
    expect(defaultSagittalQuery).not.toContain('plane=');
    expect(defaultSagittalQuery).not.toContain('lex=');
    expect(defaultSagittalQuery).not.toContain('cgs=');
    expect(defaultSagittalQuery).not.toContain('ben=');

    const frontalState = makeBaseState({
      activeModule: 'occlusion',
      occlusion: {
        ...OCCLUSION_DEFAULTS,
        condylarGuidanceDeg: 28,
        cuspInclinationDeg: 31,
        scheme: 'group_function',
      },
      occlusionPlane: 'frontal',
      occlusionLateral: {
        lateralExcursionMm: 3.75,
        canineGuidanceSlopeDeg: 36,
        bennettAngleDeg: 22,
        cuspInclinationDeg: 31,
        condylarGuidanceDeg: 28,
        scheme: 'group_function',
      },
    });
    const frontalQuery = serializeSimUrl(frontalState);
    expect(frontalQuery).toContain('plane=frontal');
    expect(frontalQuery).toContain('lex=3.75');
    expect(frontalQuery).toContain('cgs=36');
    expect(frontalQuery).toContain('ben=22');

    const parsedFrontal = parseSimUrl(frontalQuery);
    expect(parsedFrontal.activeModule).toBe('occlusion');
    expect(parsedFrontal.occlusionPlane).toBe('frontal');
    expect(parsedFrontal.occlusionLateral).toEqual(frontalState.occlusionLateral);
  });

  it('V4: roundtrips viewMode vm=2d and vm=combined, and omits vm when 3d', () => {
    const queryDefault3d = serializeSimUrl(
      makeBaseState({
        activeModule: 'atlas',
        viewMode: '3d',
      }),
    );
    expect(queryDefault3d).not.toContain('vm=');
    expect(parseSimUrl(queryDefault3d).viewMode).toBeUndefined();

    const query2d = serializeSimUrl(
      makeBaseState({
        activeModule: 'bracket',
        viewMode: '2d',
      }),
    );
    expect(query2d).toContain('vm=2d');
    expect(parseSimUrl(query2d).viewMode).toBe('2d');

    const queryCombined = serializeSimUrl(
      makeBaseState({
        activeModule: 'jaw',
        viewMode: 'combined',
      }),
    );
    expect(queryCombined).toContain('vm=combined');
    expect(parseSimUrl(queryCombined).viewMode).toBe('combined');

    expect(parseSimUrl('?m=atlas&vm=3d').viewMode).toBe('3d');
    expect(parseSimUrl('?m=atlas&vm=vr').viewMode).toBeUndefined();
    expect(parseSimUrl('?m=atlas&vm=').viewMode).toBeUndefined();
  });
});
