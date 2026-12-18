import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');

const REQUIRED_LANDING_IMAGES = [
  'hero-dental-arch.jpeg',
  'dentaatlas-preview.jpeg',
  'orthomotion-preview.jpeg',
  'jawmotion-preview.jpeg',
  'occlusim-preview.jpeg',
  'alveolar-bone-preview.jpeg',
  'force-vectors-preview.jpeg',
];

function walkEntries(dir, out = []) {
  for (const entry of fs.readdirSync(dir)) {
    const fullPath = path.join(dir, entry);
    const st = fs.statSync(fullPath);
    out.push({ name: entry, fullPath, isDirectory: st.isDirectory(), size: st.size });
    if (st.isDirectory()) {
      walkEntries(fullPath, out);
    }
  }
  return out;
}

describe('DentaMotion brand assets & repository hygiene', () => {
  it('ships all 7 curated landing images (> 0 bytes), excludes legacy preview asset, and ships license/3D files', () => {
    const landingDir = path.join(repoRoot, 'public', 'images', 'landing');
    expect(fs.existsSync(landingDir)).toBe(true);

    const landingFiles = fs.readdirSync(landingDir);
    for (const filename of REQUIRED_LANDING_IMAGES) {
      expect(landingFiles).toContain(filename);
      const stat = fs.statSync(path.join(landingDir, filename));
      expect(stat.size).toBeGreaterThan(0);
    }

    const removedPreviewName = ['02', 'software', 'platform', 'preview'].join('_');
    const publicEntries = walkEntries(path.join(repoRoot, 'public'));
    for (const entry of publicEntries) {
      expect(entry.name, `Legacy preview asset found at ${entry.fullPath}`).not.toContain(
        removedPreviewName,
      );
    }

    const assetCreditsPath = path.join(repoRoot, 'public', 'licenses', 'ASSET_CREDITS.md');
    expect(fs.existsSync(assetCreditsPath)).toBe(true);
    expect(fs.statSync(assetCreditsPath).size).toBeGreaterThan(0);

    const bodyPartsTeethPath = path.join(repoRoot, 'public', 'models', 'bodyparts3d', 'teeth.glb');
    expect(fs.existsSync(bodyPartsTeethPath)).toBe(true);
    expect(fs.statSync(bodyPartsTeethPath).size).toBeGreaterThan(0);
  });

  it('contains zero banned URLs, unregistered domain, unverified claims, or removed specimen component in index.html and src/', () => {
    const bannedStrings = [
      ['lh3', 'googleusercontent', 'com'].join('.'),
      ['dentamotion', 'ma'].join('.'),
      ['Clinical', 'Precision'].join(' '),
      ['Calibrated', 'for', 'dental', 'education'].join(' '),
      ['02', 'software', 'platform', 'preview'].join('_'),
      ['Specimen', 'Preview', 'Svg'].join(''),
    ];

    const srcFiles = walkEntries(path.join(repoRoot, 'src'))
      .filter((entry) => !entry.isDirectory && /\.(ts|tsx|css|html|js|mjs)$/i.test(entry.name))
      .map((entry) => entry.fullPath);

    const filesToScan = [path.join(repoRoot, 'index.html'), ...srcFiles];

    for (const filePath of filesToScan) {
      const content = fs.readFileSync(filePath, 'utf8');
      for (const banned of bannedStrings) {
        expect(content, `Unexpected banned string "${banned}" in ${filePath}`).not.toContain(
          banned,
        );
      }
    }
  });

  it('contains zero legacy user-facing names or storage prefixes in src/i18n/ and src/utils/exportSvgPng.ts', () => {
    const legacyStrings = [
      ['Bracket', 'Live'].join(' '),
      ['Jaw', 'Live'].join(' '),
      ['Occlusion', 'Live'].join(' '),
      ['Atlas', 'Live'].join(' '),
      ['dental', 'biomech'].join('.'),
    ];

    const i18nFiles = walkEntries(path.join(repoRoot, 'src', 'i18n'))
      .filter((entry) => !entry.isDirectory && /\.(ts|tsx)$/i.test(entry.name))
      .map((entry) => entry.fullPath);

    const exportFile = path.join(repoRoot, 'src', 'utils', 'exportSvgPng.ts');

    for (const filePath of [...i18nFiles, exportFile]) {
      const content = fs.readFileSync(filePath, 'utf8');
      for (const legacy of legacyStrings) {
        expect(content, `Unexpected legacy string "${legacy}" in ${filePath}`).not.toContain(
          legacy,
        );
      }
    }
  });

  it('uses DentaMotion branding and dentamotion- filename prefixes in PNG export and Share QR modal', () => {
    const exportSource = fs.readFileSync(
      path.join(repoRoot, 'src', 'utils', 'exportSvgPng.ts'),
      'utf8',
    );
    expect(exportSource).toContain("'DentaMotion'");
    expect(exportSource).toContain('dentamotion-${options.moduleId}.png');

    const shareQrSource = fs.readFileSync(
      path.join(repoRoot, 'src', 'components', 'shell', 'ShareQrModal.tsx'),
      'utf8',
    );
    expect(shareQrSource).toContain('dentamotion-${activeModule}-qr.svg');
  });
});
