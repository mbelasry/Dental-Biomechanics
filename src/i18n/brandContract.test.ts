import { describe, expect, it } from 'vitest';
import type { Locale, ModuleId, TerminologyMode } from '../engine/types';
import { BRACKET_DEFAULTS } from '../engine/bracketSolver';
import { JAW_DEFAULTS } from '../engine/jawKinematics';
import { OCCLUSION_DEFAULTS } from '../engine/occlusionSolver';
import { parseSimUrl, serializeSimUrl } from '../utils/urlSync';
import { en } from './en';
import { fr } from './fr';

interface MinimalNodeFs {
  existsSync(p: string): boolean;
  readdirSync(p: string): string[];
  readFileSync(p: string, enc: 'utf8'): string;
  statSync(p: string): { isDirectory(): boolean; size: number };
}

interface MinimalNodePath {
  dirname(p: string): string;
  join(...paths: string[]): string;
  resolve(...paths: string[]): string;
}

interface MinimalNodeUrl {
  fileURLToPath(url: string): string;
}

async function importBuiltin<T>(name: string): Promise<T> {
  return (await import(/* @vite-ignore */ `node:${name}`)) as unknown as T;
}

async function loadNodeHelpers() {
  const fsMod = await importBuiltin<MinimalNodeFs>('fs');
  const pathMod = await importBuiltin<MinimalNodePath>('path');
  const urlMod = await importBuiltin<MinimalNodeUrl>('url');
  const currentDir = pathMod.dirname(urlMod.fileURLToPath(import.meta.url));
  const repoRoot = pathMod.resolve(currentDir, '../..');
  return { fs: fsMod, path: pathMod, repoRoot };
}

const EXPECTED_MODULE_NAMES: Record<ModuleId, string> = {
  atlas: 'DentaAtlas',
  bracket: 'OrthoMotion',
  jaw: 'JawMotion',
  occlusion: 'OccluSim',
};

const REQUIRED_LANDING_IMAGES = [
  'hero-dental-arch.jpeg',
  'dentaatlas-preview.jpeg',
  'orthomotion-preview.jpeg',
  'jawmotion-preview.jpeg',
  'occlusim-preview.jpeg',
  'alveolar-bone-preview.jpeg',
  'force-vectors-preview.jpeg',
] as const;

function walkFiles(
  fs: MinimalNodeFs,
  path: MinimalNodePath,
  dir: string,
  out: string[] = [],
): string[] {
  for (const entry of fs.readdirSync(dir)) {
    if (entry === 'brandContract.test.ts') continue;
    const fullPath = path.join(dir, entry);
    const st = fs.statSync(fullPath);
    if (st.isDirectory()) {
      walkFiles(fs, path, fullPath, out);
    } else if (/\.(ts|tsx|css|html)$/i.test(entry)) {
      out.push(fullPath);
    }
  }
  return out;
}

describe('DentaMotion brand, asset & URL contracts', () => {
  it.each([
    ['fr', fr],
    ['en', en],
  ] as const)(
    'exposes official brand and module display names in %s across Academic and Patient modes',
    (_locale, dict) => {
      expect(dict.shell.brand).toBe('DentaMotion');

      const modes: TerminologyMode[] = ['academic', 'patient'];
      for (const id of Object.keys(EXPECTED_MODULE_NAMES) as ModuleId[]) {
        const expectedName = EXPECTED_MODULE_NAMES[id];
        expect(dict.shell.modules[id].label).toBe(expectedName);
        expect(dict.shell.landing.platform.modules[id].id).toBe(id);
        expect(dict.shell.landing.platform.modules[id].tabLabel).toBe(expectedName);

        for (const mode of modes) {
          expect(dict.shell.modules[id].subtitle[mode].trim().length).toBeGreaterThan(0);
          expect(dict.shell.landing.platform.modules[id].title[mode].trim().length).toBeGreaterThan(0);
        }
      }
    },
  );

  it('ships all 7 curated landing images and excludes 02_software_platform_preview', async () => {
    const { fs, path, repoRoot } = await loadNodeHelpers();
    const landingDir = path.join(repoRoot, 'public', 'images', 'landing');
    expect(fs.existsSync(landingDir)).toBe(true);

    const files = fs.readdirSync(landingDir);
    for (const filename of REQUIRED_LANDING_IMAGES) {
      expect(files).toContain(filename);
      expect(fs.statSync(path.join(landingDir, filename)).size).toBeGreaterThan(0);
    }
    expect(files.some((name: string) => name.includes('02_software_platform_preview'))).toBe(false);
    expect(fs.existsSync(path.join(repoRoot, 'public', '02_software_platform_preview'))).toBe(false);
  });

  it('contains zero banned remote URLs, unregistered domain, or unverified claims in index.html and src/', async () => {
    const { fs, path, repoRoot } = await loadNodeHelpers();
    const bannedStrings = [
      ['lh3', 'googleusercontent', 'com'].join('.'),
      ['dentamotion', 'ma'].join('.'),
      ['Clinical', 'Precision'].join(' '),
      ['Calibrated', 'for', 'dental', 'education'].join(' '),
      ['02_software_platform_preview'].join(''),
    ];

    const filesToScan = [
      path.join(repoRoot, 'index.html'),
      ...walkFiles(fs, path, path.join(repoRoot, 'src')),
    ];

    for (const filePath of filesToScan) {
      const content = fs.readFileSync(filePath, 'utf8');
      for (const banned of bannedStrings) {
        expect(content, `Unexpected banned string "${banned}" in ${filePath}`).not.toContain(
          banned,
        );
      }
    }
  });

  it('preserves internal ModuleId values and ?m= URL round-trips across locales and terminologies', () => {
    const modules: ModuleId[] = ['bracket', 'jaw', 'occlusion', 'atlas'];
    const locales: Locale[] = ['fr', 'en'];
    const terminologies: TerminologyMode[] = ['academic', 'patient'];

    for (const activeModule of modules) {
      for (const locale of locales) {
        for (const terminology of terminologies) {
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
