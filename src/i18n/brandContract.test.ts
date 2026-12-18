import { describe, expect, it } from 'vitest';
import type { Locale, ModuleId, TerminologyMode } from '../engine/types';
import { BRACKET_DEFAULTS } from '../engine/bracketSolver';
import { JAW_DEFAULTS } from '../engine/jawKinematics';
import { OCCLUSION_DEFAULTS } from '../engine/occlusionSolver';
import { parseSimUrl, serializeSimUrl } from '../utils/urlSync';
import { en, type AppDictionary } from './en';
import { fr } from './fr';

const MODULE_IDS: readonly ModuleId[] = ['bracket', 'jaw', 'occlusion', 'atlas'];
const LOCALES: readonly Locale[] = ['fr', 'en'];
const TERMINOLOGY_MODES: readonly TerminologyMode[] = ['academic', 'patient'];

const EXPECTED_MODULE_NAMES: Record<ModuleId, string> = {
  atlas: 'DentaAtlas',
  bracket: 'OrthoMotion',
  jaw: 'JawMotion',
  occlusion: 'OccluSim',
};

const REQUIRED_LANDING_IMAGE_PATHS: readonly string[] = [
  '/images/landing/hero-dental-arch.jpeg',
  '/images/landing/dentaatlas-preview.jpeg',
  '/images/landing/orthomotion-preview.jpeg',
  '/images/landing/jawmotion-preview.jpeg',
  '/images/landing/occlusim-preview.jpeg',
  '/images/landing/alveolar-bone-preview.jpeg',
  '/images/landing/force-vectors-preview.jpeg',
];

const DICTIONARIES: ReadonlyArray<readonly [Locale, AppDictionary]> = [
  ['fr', fr],
  ['en', en],
];

describe('DentaMotion brand, i18n & URL contracts', () => {
  it.each(DICTIONARIES)(
    'exposes official brand and module display names in %s across Academic and Patient modes',
    (_locale: Locale, dict: AppDictionary) => {
      expect(dict.shell.brand).toBe('DentaMotion');

      for (const id of MODULE_IDS) {
        const expectedName = EXPECTED_MODULE_NAMES[id];
        expect(dict.shell.modules[id].label).toBe(expectedName);
        expect(dict.shell.landing.platform.modules[id].id).toBe(id);
        expect(dict.shell.landing.platform.modules[id].tabLabel).toBe(expectedName);

        for (const mode of TERMINOLOGY_MODES) {
          expect(dict.shell.modules[id].subtitle[mode].trim().length).toBeGreaterThan(0);
          expect(dict.shell.landing.platform.modules[id].title[mode].trim().length).toBeGreaterThan(
            0,
          );
          for (const bullet of dict.shell.landing.platform.modules[id].bullets) {
            expect(bullet[mode].trim().length).toBeGreaterThan(0);
          }
        }
      }
    },
  );

  it.each(DICTIONARIES)(
    'enforces verified brand/capability invariants and all landing image paths in %s',
    (_locale: Locale, dict: AppDictionary) => {
      const bannedStrings: readonly string[] = [
        ['dentamotion', 'ma'].join('.'),
        ['Clinical', 'Precision'].join(' '),
        ['Calibrated', 'for', 'dental', 'education'].join(' '),
        ['lh3', 'googleusercontent', 'com'].join('.'),
        ['02', 'software', 'platform', 'preview'].join('_'),
      ];

      const legacyNames: readonly string[] = [
        ['Bracket', 'Live'].join(' '),
        ['Jaw', 'Live'].join(' '),
        ['Occlusion', 'Live'].join(' '),
        ['Atlas', 'Live'].join(' '),
        ['dental', 'biomech'].join('.'),
      ];

      const serializedLanding = JSON.stringify(dict.shell.landing);
      const serializedDict = JSON.stringify(dict);

      for (const banned of bannedStrings) {
        expect(serializedLanding).not.toContain(banned);
        expect(serializedDict).not.toContain(banned);
      }

      for (const legacy of legacyNames) {
        expect(serializedDict).not.toContain(legacy);
      }

      const referencedImages: string[] = [
        dict.shell.landing.hero.posterImage,
        ...MODULE_IDS.map((id: ModuleId) => dict.shell.landing.platform.modules[id].image),
        ...dict.shell.landing.editorialGrid.cards.map((card) => card.image),
      ];

      for (const imgPath of referencedImages) {
        expect(imgPath).toMatch(/^\/images\/landing\/[a-z0-9-]+\.jpeg$/);
      }

      const uniqueImages = new Set<string>(referencedImages);
      for (const requiredPath of REQUIRED_LANDING_IMAGE_PATHS) {
        expect(uniqueImages.has(requiredPath)).toBe(true);
      }
    },
  );

  it('preserves internal ModuleId values and ?m= URL round-trips across locales and terminologies', () => {
    for (const activeModule of MODULE_IDS) {
      for (const locale of LOCALES) {
        for (const terminology of TERMINOLOGY_MODES) {
          const query = serializeSimUrl({
            activeModule,
            locale,
            terminology,
            bracket: BRACKET_DEFAULTS,
            jaw: JAW_DEFAULTS,
            occlusion: OCCLUSION_DEFAULTS,
            nomenclature: 'fdi',
            selectedToothFdi: '11',
          });
          expect(query).toContain(`m=${activeModule}`);
          const parsed = parseSimUrl(query);
          expect(parsed.activeModule).toBe(activeModule);
          expect(parsed.locale).toBe(locale);
          expect(parsed.terminology).toBe(terminology);
        }
      }
    }
  });
});
