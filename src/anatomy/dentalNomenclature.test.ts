import { describe, expect, it } from 'vitest';
import {
  ALL_TEETH,
  PERMANENT_TEETH,
  PRIMARY_TEETH,
  VALID_ALL_FDI_SET,
  VALID_PERMANENT_FDI_SET,
  VALID_PRIMARY_FDI_SET,
  formatToothBadge,
  formatToothCode,
  getBracketRepresentativeFdi,
  getTeethByDentition,
  getToothByFdi,
  getToothByUniversal,
  searchTeeth,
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

  it('contains all 20 unique primary teeth and 52 total teeth across all systems', () => {
    expect(PRIMARY_TEETH).toHaveLength(20);
    expect(ALL_TEETH).toHaveLength(52);
    expect(VALID_PERMANENT_FDI_SET.size).toBe(32);
    expect(VALID_PRIMARY_FDI_SET.size).toBe(20);
    expect(VALID_ALL_FDI_SET.size).toBe(52);

    expect(getTeethByDentition('permanent')).toHaveLength(32);
    expect(getTeethByDentition('primary')).toHaveLength(20);

    const primaryFdiSet = new Set(PRIMARY_TEETH.map((t) => t.fdi));
    const primaryUniSet = new Set(PRIMARY_TEETH.map((t) => t.universal));
    const primaryPalmerSet = new Set(PRIMARY_TEETH.map((t) => t.palmer));

    expect(primaryFdiSet.size).toBe(20);
    expect(primaryUniSet.size).toBe(20);
    expect(primaryPalmerSet.size).toBe(20);
  });

  it('maps landmark permanent teeth accurately across FDI, Universal, and Palmer', () => {
    // Maxillary Right Central Incisor
    const t11 = getToothByFdi('11');
    expect(t11.dentition).toBe('permanent');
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
    expect(t36.cuspCount).toBe(5);

    // Mandibular Right Third Molar = Universal #32
    const t48 = getToothByFdi('48');
    expect(t48.universal).toBe(32);
    expect(t48.palmer).toBe('8┐');
    expect(getToothByUniversal(32)?.fdi).toBe('48');
  });

  it('maps all 20 primary teeth across FDI (51-85), Universal (A-T), and Palmer (A-E)', () => {
    const expectedFdis = [
      '55', '54', '53', '52', '51',
      '61', '62', '63', '64', '65',
      '85', '84', '83', '82', '81',
      '71', '72', '73', '74', '75',
    ];
    expect(PRIMARY_TEETH.map((t) => t.fdi)).toEqual(expectedFdis);

    // Exact Universal A..T mapping
    const expectedPairs: Array<[string, string, string]> = [
      ['55', 'A', 'E┘'],
      ['54', 'B', 'D┘'],
      ['53', 'C', 'C┘'],
      ['52', 'D', 'B┘'],
      ['51', 'E', 'A┘'],
      ['61', 'F', '└A'],
      ['62', 'G', '└B'],
      ['63', 'H', '└C'],
      ['64', 'I', '└D'],
      ['65', 'J', '└E'],
      ['75', 'K', '┌E'],
      ['74', 'L', '┌D'],
      ['73', 'M', '┌C'],
      ['72', 'N', '┌B'],
      ['71', 'O', '┌A'],
      ['81', 'P', 'A┐'],
      ['82', 'Q', 'B┐'],
      ['83', 'R', 'C┐'],
      ['84', 'S', 'D┐'],
      ['85', 'T', 'E┐'],
    ];

    for (const [fdi, uni, palmer] of expectedPairs) {
      const tooth = getToothByFdi(fdi);
      expect(tooth.dentition).toBe('primary');
      expect(tooth.fdi).toBe(fdi);
      expect(tooth.universal).toBe(uni);
      expect(tooth.palmer).toBe(palmer);
      expect(getToothByUniversal(uni)?.fdi).toBe(fdi);
      expect(getToothByUniversal(uni.toLowerCase())?.fdi).toBe(fdi);
      expect(formatToothCode(tooth, 'fdi')).toBe(fdi);
      expect(formatToothCode(tooth, 'universal')).toBe(uni);
      expect(formatToothCode(tooth, 'palmer')).toBe(palmer);
      expect(formatToothBadge(tooth, 'universal')).toBe(`ADA ${uni}`);
    }

    // Primary dentition has no premolars: position 4 and 5 are molars
    expect(getToothByFdi('54').toothClass).toBe('molar');
    expect(getToothByFdi('55').toothClass).toBe('molar');
    expect(getToothByFdi('74').toothClass).toBe('molar');
    expect(getToothByFdi('75').toothClass).toBe('molar');
  });

  it('falls back safely to FDI 11 on unknown codes', () => {
    expect(getToothByFdi('99').fdi).toBe('11');
  });

  it('normalizes bracket representative FDI codes for both permanent and primary teeth', () => {
    expect(getBracketRepresentativeFdi('11')).toBe('11');
    expect(getBracketRepresentativeFdi('21')).toBe('11');
    expect(getBracketRepresentativeFdi('12')).toBe('12');
    expect(getBracketRepresentativeFdi('22')).toBe('12');
    expect(getBracketRepresentativeFdi('13')).toBe('13');
    expect(getBracketRepresentativeFdi('23')).toBe('13');
    expect(getBracketRepresentativeFdi('14')).toBe('14');
    expect(getBracketRepresentativeFdi('24')).toBe('14');
    expect(getBracketRepresentativeFdi('46')).toBe('16');
    expect(getBracketRepresentativeFdi('18')).toBe('16');
    expect(getBracketRepresentativeFdi('51')).toBe('11');
    expect(getBracketRepresentativeFdi('62')).toBe('12');
    expect(getBracketRepresentativeFdi('73')).toBe('13');
    expect(getBracketRepresentativeFdi('84')).toBe('14');
    expect(getBracketRepresentativeFdi('55')).toBe('14');
    expect(getBracketRepresentativeFdi('99')).toBe('11');
    expect(getBracketRepresentativeFdi('')).toBe('11');
  });

  it('validates all 52 teeth metadata, cusp/ridge/fossa counts, and invalid boundary checks', () => {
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

    for (const tooth of ALL_TEETH) {
      expect(getToothByFdi(tooth.fdi).fdi).toBe(tooth.fdi);
      expect(getToothByUniversal(tooth.universal)?.fdi).toBe(tooth.fdi);
      expect(formatToothCode(tooth, 'fdi')).toBe(tooth.fdi);
      expect(formatToothCode(tooth, 'palmer')).toBe(tooth.palmer);

      if (tooth.dentition === 'permanent') {
        expect(formatToothCode(tooth, 'universal')).toBe(`#${tooth.universal}`);
        if (tooth.quadrant === 1) expect(tooth.palmer).toBe(`${tooth.position}┘`);
        if (tooth.quadrant === 2) expect(tooth.palmer).toBe(`└${tooth.position}`);
        if (tooth.quadrant === 3) expect(tooth.palmer).toBe(`┌${tooth.position}`);
        if (tooth.quadrant === 4) expect(tooth.palmer).toBe(`${tooth.position}┐`);
        expect(tooth.bracketCompatible).toBe(true);
      } else {
        expect(formatToothCode(tooth, 'universal')).toBe(String(tooth.universal));
        const letter = ['A', 'B', 'C', 'D', 'E'][tooth.position - 1];
        if (tooth.quadrant === 5) expect(tooth.palmer).toBe(`${letter}┘`);
        if (tooth.quadrant === 6) expect(tooth.palmer).toBe(`└${letter}`);
        if (tooth.quadrant === 7) expect(tooth.palmer).toBe(`┌${letter}`);
        if (tooth.quadrant === 8) expect(tooth.palmer).toBe(`${letter}┐`);
      }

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

      // Occlusal cusp/ridge/fossa metadata
      expect(tooth.cuspCount).toBeGreaterThanOrEqual(0);
      expect(tooth.cuspNames.en).toHaveLength(tooth.cuspCount);
      expect(tooth.cuspNames.fr).toHaveLength(tooth.cuspCount);
      expect(tooth.occlusalRidges.en.length).toBeGreaterThanOrEqual(2);
      expect(tooth.occlusalRidges.fr.length).toBeGreaterThanOrEqual(2);
      expect(tooth.fossaCount).toBeGreaterThanOrEqual(1);
    }

    // Invalid / boundary code checks ('51' replaced by '56'/'59' since '51' is a valid primary tooth)
    for (const badFdi of ['', '00', '10', '19', '29', '39', '49', '56', '59', '66', '78', '89', 'abc']) {
      expect(getToothByFdi(badFdi).fdi).toBe('11');
    }
    for (const badUni of [-1, 0, 33, 100, Number.NaN, '', 'Z', 'AA']) {
      expect(getToothByUniversal(badUni)).toBeUndefined();
    }
  });

  it('searches across permanent and primary teeth by FDI, Universal, Palmer, and EN/FR deciduous keywords', () => {
    expect(searchTeeth('', 'all', 'en', 'academic')).toEqual([]);

    const byFdi55 = searchTeeth('55', 'all', 'en', 'academic');
    expect(byFdi55[0]?.fdi).toBe('55');

    const byUniA = searchTeeth('A', 'all', 'en', 'academic');
    expect(byUniA[0]?.fdi).toBe('55');

    const byUni19 = searchTeeth('#19', 'all', 'en', 'academic');
    expect(byUni19[0]?.fdi).toBe('36');

    const byPalmer = searchTeeth('┌E', 'all', 'fr', 'academic');
    expect(byPalmer[0]?.fdi).toBe('75');

    for (const kw of ['lait', 'temporaire', 'lactéale', 'baby', 'primary', 'deciduous']) {
      const results = searchTeeth(kw, 'all', 'fr', 'patient');
      expect(results.length).toBeGreaterThanOrEqual(20);
      expect(results.every((t) => t.dentition === 'primary')).toBe(true);
    }

    // Dentition scoping works
    expect(searchTeeth('55', 'permanent', 'en', 'academic')).toHaveLength(0);
    expect(searchTeeth('16', 'primary', 'en', 'academic')).toHaveLength(0);
  });
});
