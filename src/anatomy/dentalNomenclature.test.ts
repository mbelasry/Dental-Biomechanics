import { describe, expect, it } from 'vitest';
import {
  PERMANENT_TEETH,
  formatToothBadge,
  formatToothCode,
  getBracketRepresentativeFdi,
  getToothByFdi,
  getToothByUniversal,
} from './dentalNomenclature';

describe('dentalNomenclature', () => {
  it('contains all 32 unique permanent teeth across FDI, Universal, and Palmer systems', () => {
    expect(PERMANENT_TEETH).toHaveLength(32);

    const fdiSet = new Set(PERMANENT_TEETH.map((t) => t.fdi));
    const uniSet = new Set(PERMANENT_TEETH.map((t) => t.universal));
    const palmerSet = new Set(PERMANENT_TEETH.map((t) => t.palmer));

    expect(fdiSet.size).toBe(32);
    expect(uniSet.size).toBe(32);
    expect(palmerSet.size).toBe(32);
  });

  it('maps landmark clinical teeth accurately across FDI, Universal, and Palmer', () => {
    // Maxillary Right Central Incisor
    const t11 = getToothByFdi('11');
    expect(t11.universal).toBe(8);
    expect(t11.palmer).toBe('1┘');
    expect(t11.arch).toBe('maxillary');
    expect(t11.side).toBe('right');
    expect(formatToothCode(t11, 'fdi')).toBe('11');
    expect(formatToothCode(t11, 'universal')).toBe('#8');
    expect(formatToothCode(t11, 'palmer')).toBe('1┘');
    expect(formatToothBadge(t11, 'universal')).toBe('ADA #8');

    // Maxillary Right Third Molar = Universal #1
    const t18 = getToothByFdi('18');
    expect(t18.universal).toBe(1);
    expect(t18.palmer).toBe('8┘');

    // Maxillary Left Third Molar = Universal #16
    const t28 = getToothByFdi('28');
    expect(t28.universal).toBe(16);
    expect(t28.palmer).toBe('└8');

    // Mandibular Left Third Molar = Universal #17
    const t38 = getToothByFdi('38');
    expect(t38.universal).toBe(17);
    expect(t38.palmer).toBe('┌8');

    // Mandibular Left First Molar = Universal #19
    const t36 = getToothByFdi('36');
    expect(t36.universal).toBe(19);
    expect(t36.palmer).toBe('┌6');
    expect(t36.rootCount).toBe(2);

    // Mandibular Right Third Molar = Universal #32
    const t48 = getToothByFdi('48');
    expect(t48.universal).toBe(32);
    expect(t48.palmer).toBe('8┐');
    expect(getToothByUniversal(32)?.fdi).toBe('48');
  });

  it('falls back safely to FDI 11 on unknown codes', () => {
    expect(getToothByFdi('99').fdi).toBe('11');
  });

  it('normalizes bracket representative FDI codes and falls back to 11', () => {
    expect(getBracketRepresentativeFdi('11')).toBe('11');
    expect(getBracketRepresentativeFdi('21')).toBe('11');
    expect(getBracketRepresentativeFdi('12')).toBe('12');
    expect(getBracketRepresentativeFdi('22')).toBe('12');
    expect(getBracketRepresentativeFdi('13')).toBe('13');
    expect(getBracketRepresentativeFdi('23')).toBe('13');
    expect(getBracketRepresentativeFdi('14')).toBe('14');
    expect(getBracketRepresentativeFdi('24')).toBe('14');
    expect(getBracketRepresentativeFdi('46')).toBe('11');
    expect(getBracketRepresentativeFdi('99')).toBe('11');
    expect(getBracketRepresentativeFdi('')).toBe('11');
  });

  it('validates all 32 FDI codes, exact Universal #1..#32 mapping, Palmer symbols, and bilingual metadata', () => {
    const expectedFdis = [
      '18', '17', '16', '15', '14', '13', '12', '11',
      '21', '22', '23', '24', '25', '26', '27', '28',
      '48', '47', '46', '45', '44', '43', '42', '41',
      '31', '32', '33', '34', '35', '36', '37', '38',
    ];
    expect(PERMANENT_TEETH.map((t) => t.fdi)).toEqual(expectedFdis);

    // Universal numbering 1..32 is strictly contiguous and unique
    const universals = PERMANENT_TEETH.map((t) => t.universal).sort((a, b) => a - b);
    expect(universals).toEqual(Array.from({ length: 32 }, (_, i) => i + 1));

    for (const tooth of PERMANENT_TEETH) {
      expect(getToothByFdi(tooth.fdi).fdi).toBe(tooth.fdi);
      expect(getToothByUniversal(tooth.universal)?.fdi).toBe(tooth.fdi);
      expect(formatToothCode(tooth, 'fdi')).toBe(tooth.fdi);
      expect(formatToothCode(tooth, 'universal')).toBe(`#${tooth.universal}`);
      expect(formatToothCode(tooth, 'palmer')).toBe(tooth.palmer);

      // Palmer quadrant bracket orientation check
      if (tooth.quadrant === 1) expect(tooth.palmer).toBe(`${tooth.position}┘`);
      if (tooth.quadrant === 2) expect(tooth.palmer).toBe(`└${tooth.position}`);
      if (tooth.quadrant === 3) expect(tooth.palmer).toBe(`┌${tooth.position}`);
      if (tooth.quadrant === 4) expect(tooth.palmer).toBe(`${tooth.position}┐`);

      // Bilingual & dual-terminology completeness
      expect(tooth.latinName.length).toBeGreaterThan(5);
      expect(tooth.name.en.academic.length).toBeGreaterThan(3);
      expect(tooth.name.en.patient.length).toBeGreaterThan(3);
      expect(tooth.name.fr.academic.length).toBeGreaterThan(3);
      expect(tooth.name.fr.patient.length).toBeGreaterThan(3);
      expect(tooth.functionNote.en.academic.length).toBeGreaterThan(10);
      expect(tooth.functionNote.en.patient.length).toBeGreaterThan(10);
      expect(tooth.functionNote.fr.academic.length).toBeGreaterThan(10);
      expect(tooth.functionNote.fr.patient.length).toBeGreaterThan(10);
      expect(tooth.crownLengthMm).toBeGreaterThan(0);
      expect(tooth.rootLengthMm).toBeGreaterThan(0);
      expect(tooth.rootCount).toBeGreaterThanOrEqual(1);

      // Only maxillary 1..4 are bracket-compatible
      const expectedCompat = tooth.arch === 'maxillary' && tooth.position <= 4;
      expect(tooth.bracketCompatible).toBe(expectedCompat);
    }

    // Invalid / boundary code checks
    for (const badFdi of ['', '00', '10', '19', '29', '39', '49', '51', 'abc']) {
      expect(getToothByFdi(badFdi).fdi).toBe('11');
    }
    for (const badUni of [-1, 0, 33, 100, Number.NaN]) {
      expect(getToothByUniversal(badUni)).toBeUndefined();
    }
  });
});
