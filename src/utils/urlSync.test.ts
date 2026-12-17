import { describe, expect, it } from 'vitest';
import { BRACKET_DEFAULTS } from '../engine/bracketSolver';
import { JAW_DEFAULTS } from '../engine/jawKinematics';
import { OCCLUSION_DEFAULTS } from '../engine/occlusionSolver';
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
});
