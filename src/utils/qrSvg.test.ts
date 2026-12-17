import { describe, expect, it } from 'vitest';
import { generateQrCode, type QrEccLevel } from './qrSvg';

/**
 * Independent ISO/IEC 18004 QR matrix verifier & decoder for test validation.
 * Reconstructs function masks, reads format & version BCH words, unmasks zigzag
 * codewords, verifies GF(256) Reed-Solomon syndromes === 0 on every block,
 * and decodes UTF-8 Byte-mode payload back to the original string.
 */
const ALIGNMENT_CENTERS: Record<number, readonly number[]> = {
  1: [],
  2: [6, 18],
  3: [6, 22],
  4: [6, 26],
  5: [6, 30],
  6: [6, 34],
  7: [6, 22, 38],
  8: [6, 24, 42],
  9: [6, 26, 46],
  10: [6, 28, 50],
  11: [6, 30, 54],
  12: [6, 32, 58],
  13: [6, 34, 62],
  14: [6, 26, 46, 66],
  15: [6, 26, 48, 70],
  16: [6, 26, 50, 74],
  17: [6, 30, 54, 78],
  18: [6, 30, 56, 82],
  19: [6, 30, 58, 86],
  20: [6, 34, 62, 90],
};

const BLOCK_SPEC: Record<number, Record<QrEccLevel, [number, number, number, number, number]>> = {
  1: { L: [7, 1, 19, 0, 0], M: [10, 1, 16, 0, 0], Q: [13, 1, 13, 0, 0], H: [17, 1, 9, 0, 0] },
  2: { L: [10, 1, 34, 0, 0], M: [16, 1, 28, 0, 0], Q: [22, 1, 22, 0, 0], H: [28, 1, 16, 0, 0] },
  3: { L: [15, 1, 55, 0, 0], M: [26, 1, 44, 0, 0], Q: [18, 2, 17, 0, 0], H: [22, 2, 13, 0, 0] },
  4: { L: [20, 1, 80, 0, 0], M: [18, 2, 32, 0, 0], Q: [26, 2, 24, 0, 0], H: [16, 4, 9, 0, 0] },
  5: { L: [26, 1, 108, 0, 0], M: [24, 2, 43, 0, 0], Q: [18, 2, 15, 2, 16], H: [22, 2, 11, 2, 12] },
  6: { L: [18, 2, 68, 0, 0], M: [16, 4, 27, 0, 0], Q: [24, 4, 19, 0, 0], H: [28, 4, 15, 0, 0] },
  7: { L: [20, 2, 78, 0, 0], M: [18, 4, 31, 0, 0], Q: [18, 2, 14, 4, 15], H: [26, 4, 13, 1, 14] },
  8: { L: [24, 2, 97, 0, 0], M: [22, 2, 38, 2, 39], Q: [22, 4, 18, 2, 19], H: [26, 4, 14, 2, 15] },
  9: { L: [30, 2, 116, 0, 0], M: [22, 3, 36, 2, 37], Q: [20, 4, 16, 4, 17], H: [24, 4, 12, 4, 13] },
  10: { L: [18, 2, 68, 2, 69], M: [26, 4, 43, 1, 44], Q: [24, 6, 19, 2, 20], H: [28, 6, 15, 2, 16] },
  11: { L: [20, 4, 81, 0, 0], M: [30, 1, 50, 4, 51], Q: [28, 4, 22, 4, 23], H: [24, 3, 12, 8, 13] },
  12: { L: [24, 2, 92, 2, 93], M: [22, 6, 36, 2, 37], Q: [26, 4, 20, 6, 21], H: [28, 7, 14, 4, 15] },
  13: { L: [26, 4, 107, 0, 0], M: [22, 8, 37, 1, 38], Q: [24, 8, 20, 4, 21], H: [22, 12, 11, 4, 12] },
  14: { L: [30, 3, 115, 1, 116], M: [24, 4, 40, 5, 41], Q: [20, 11, 16, 5, 17], H: [24, 11, 12, 5, 13] },
  15: { L: [22, 5, 87, 1, 88], M: [24, 5, 41, 5, 42], Q: [30, 5, 24, 7, 25], H: [24, 11, 12, 7, 13] },
  16: { L: [24, 5, 98, 1, 99], M: [28, 7, 45, 3, 46], Q: [24, 15, 19, 2, 20], H: [30, 3, 15, 13, 16] },
  17: { L: [28, 1, 107, 5, 108], M: [28, 10, 46, 1, 47], Q: [28, 1, 22, 15, 23], H: [28, 2, 14, 17, 15] },
  18: { L: [30, 5, 120, 1, 121], M: [26, 9, 43, 4, 44], Q: [28, 17, 22, 1, 23], H: [28, 2, 14, 19, 15] },
  19: { L: [28, 3, 113, 4, 114], M: [26, 3, 44, 11, 45], Q: [26, 17, 21, 4, 22], H: [26, 9, 13, 16, 14] },
  20: { L: [28, 3, 107, 5, 108], M: [26, 3, 41, 13, 42], Q: [30, 15, 24, 5, 25], H: [28, 15, 15, 10, 16] },
};

function gfMulTest(a: number, b: number): number {
  let res = 0;
  let aa = a;
  let bb = b;
  for (let i = 0; i < 8; i++) {
    if (bb & 1) res ^= aa;
    const hi = aa & 0x80;
    aa = (aa << 1) & 0xff;
    if (hi) aa ^= 0x1d;
    bb >>= 1;
  }
  return res;
}

function gfPowAlpha(exp: number): number {
  let val = 1;
  for (let i = 0; i < exp; i++) {
    val = gfMulTest(val, 2);
  }
  return val;
}

function evalPolyGf(block: Uint8Array, x: number): number {
  let acc = 0;
  for (let i = 0; i < block.length; i++) {
    acc = gfMulTest(acc, x) ^ block[i]!;
  }
  return acc;
}

function unmaskBit(mask: number, r: number, c: number): boolean {
  switch (mask) {
    case 0:
      return (r + c) % 2 === 0;
    case 1:
      return r % 2 === 0;
    case 2:
      return c % 3 === 0;
    case 3:
      return (r + c) % 3 === 0;
    case 4:
      return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
    case 5:
      return ((r * c) % 2) + ((r * c) % 3) === 0;
    case 6:
      return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
    default:
      return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
  }
}

function verifyAndDecodeQr(matrix: boolean[][]): {
  version: number;
  ecc: QrEccLevel;
  mask: number;
  decodedText: string;
} {
  const size = matrix.length;
  expect((size - 17) % 4).toBe(0);
  const version = (size - 17) / 4;
  expect(version).toBeGreaterThanOrEqual(1);
  expect(version).toBeLessThanOrEqual(20);

  // 1. Verify 3 finder patterns (7x7 + separator)
  const checkFinder = (tr: number, lc: number) => {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const expected =
          r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4);
        expect(matrix[tr + r]![lc + c]).toBe(expected);
      }
    }
  };
  checkFinder(0, 0);
  checkFinder(0, size - 7);
  checkFinder(size - 7, 0);

  // Timing patterns
  for (let i = 8; i < size - 8; i++) {
    expect(matrix[6]![i]).toBe(i % 2 === 0);
    expect(matrix[i]![6]).toBe(i % 2 === 0);
  }

  // Dark module
  expect(matrix[4 * version + 9]![8]).toBe(true);

  // 2. Read and verify Format Info (both copies)
  let fmt1 = 0;
  for (let k = 0; k < 15; k++) {
    const bit =
      k < 6
        ? matrix[8]![k]!
        : k === 6
          ? matrix[8]![7]!
          : k === 7
            ? matrix[8]![8]!
            : k === 8
              ? matrix[7]![8]!
              : matrix[14 - k]![8]!;
    fmt1 = (fmt1 << 1) | (bit ? 1 : 0);
  }

  let fmt2 = 0;
  for (let k = 0; k < 15; k++) {
    const bit = k < 7 ? matrix[size - 1 - k]![8]! : matrix[8]![size - 15 + k]!;
    fmt2 = (fmt2 << 1) | (bit ? 1 : 0);
  }
  expect(fmt1).toBe(fmt2);

  const unmaskedFmt = fmt1 ^ 0x5412;
  // Verify BCH(15,5) remainder is 0 against 0x537
  let fmtCheck = unmaskedFmt;
  for (let bit = 14; bit >= 10; bit--) {
    if ((fmtCheck >>> bit) & 1) {
      fmtCheck ^= 0x537 << (bit - 10);
    }
  }
  expect(fmtCheck).toBe(0);

  const eccBits = (unmaskedFmt >>> 13) & 0x3;
  const mask = (unmaskedFmt >>> 10) & 0x7;
  const eccFromBits: Record<number, QrEccLevel> = {
    0b01: 'L',
    0b00: 'M',
    0b11: 'Q',
    0b10: 'H',
  };
  const ecc = eccFromBits[eccBits]!;

  // 3. Verify Version Info if version >= 7
  if (version >= 7) {
    let verA = 0;
    let verB = 0;
    for (let k = 17; k >= 0; k--) {
      const a = size - 11 + (k % 3);
      const b = Math.floor(k / 3);
      verA = (verA << 1) | (matrix[a]![b]! ? 1 : 0);
      verB = (verB << 1) | (matrix[b]![a]! ? 1 : 0);
    }
    expect(verA).toBe(verB);
    expect(verA >>> 12).toBe(version);
    let verCheck = verA;
    for (let bit = 17; bit >= 12; bit--) {
      if ((verCheck >>> bit) & 1) {
        verCheck ^= 0x1f25 << (bit - 12);
      }
    }
    expect(verCheck).toBe(0);
  }

  // 4. Mark function modules to isolate data/EC stream
  const isFn: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));
  const markRect = (r0: number, c0: number, h: number, w: number) => {
    for (let r = r0; r < r0 + h; r++) {
      for (let c = c0; c < c0 + w; c++) {
        if (r >= 0 && r < size && c >= 0 && c < size) isFn[r]![c] = true;
      }
    }
  };
  markRect(0, 0, 9, 9);
  markRect(0, size - 8, 9, 8);
  markRect(size - 8, 0, 8, 9);
  for (let i = 0; i < size; i++) {
    isFn[6]![i] = true;
    isFn[i]![6] = true;
  }
  const align = ALIGNMENT_CENTERS[version] ?? [];
  const lastIdx = align.length - 1;
  for (let i = 0; i < align.length; i++) {
    for (let j = 0; j < align.length; j++) {
      if ((i === 0 && j === 0) || (i === 0 && j === lastIdx) || (i === lastIdx && j === 0)) {
        continue;
      }
      markRect(align[i]! - 2, align[j]! - 2, 5, 5);
    }
  }
  if (version >= 7) {
    markRect(size - 11, 0, 3, 6);
    markRect(0, size - 11, 6, 3);
  }

  // 5. Read raw bits in zigzag order & unmask
  const [ecPerBlock, g1Blocks, g1DataCW, g2Blocks, g2DataCW] = BLOCK_SPEC[version]![ecc];
  const totalCodewords =
    g1Blocks * (g1DataCW + ecPerBlock) + g2Blocks * (g2DataCW + ecPerBlock);
  const rawBits: number[] = [];
  let upward = true;

  for (let rightCol = size - 1; rightCol >= 1; rightCol -= 2) {
    if (rightCol === 6) rightCol = 5;
    for (let step = 0; step < size; step++) {
      const row = upward ? size - 1 - step : step;
      for (let offset = 0; offset < 2; offset++) {
        const col = rightCol - offset;
        if (!isFn[row]![col]) {
          const bit = matrix[row]![col]! !== unmaskBit(mask, row, col);
          rawBits.push(bit ? 1 : 0);
        }
      }
    }
    upward = !upward;
  }

  const codewords = new Uint8Array(totalCodewords);
  for (let i = 0; i < totalCodewords; i++) {
    let val = 0;
    for (let b = 0; b < 8; b++) {
      val = (val << 1) | rawBits[i * 8 + b]!;
    }
    codewords[i] = val;
  }

  // 6. De-interleave blocks & verify RS syndromes === 0 for every block
  const totalBlocks = g1Blocks + g2Blocks;
  const dataBlocks: Uint8Array[] = [];
  const ecBlocks: Uint8Array[] = [];
  for (let b = 0; b < g1Blocks; b++) {
    dataBlocks.push(new Uint8Array(g1DataCW));
    ecBlocks.push(new Uint8Array(ecPerBlock));
  }
  for (let b = 0; b < g2Blocks; b++) {
    dataBlocks.push(new Uint8Array(g2DataCW));
    ecBlocks.push(new Uint8Array(ecPerBlock));
  }

  let cwIdx = 0;
  const maxDataLen = Math.max(g1DataCW, g2DataCW);
  for (let col = 0; col < maxDataLen; col++) {
    for (let b = 0; b < totalBlocks; b++) {
      if (col < dataBlocks[b]!.length) {
        dataBlocks[b]![col] = codewords[cwIdx++]!;
      }
    }
  }
  for (let col = 0; col < ecPerBlock; col++) {
    for (let b = 0; b < totalBlocks; b++) {
      ecBlocks[b]![col] = codewords[cwIdx++]!;
    }
  }
  expect(cwIdx).toBe(totalCodewords);

  // Verify Reed-Solomon syndromes S_0 .. S_{ecPerBlock-1} equal 0
  for (let b = 0; b < totalBlocks; b++) {
    const fullBlock = new Uint8Array(dataBlocks[b]!.length + ecPerBlock);
    fullBlock.set(dataBlocks[b]!, 0);
    fullBlock.set(ecBlocks[b]!, dataBlocks[b]!.length);
    for (let s = 0; s < ecPerBlock; s++) {
      expect(evalPolyGf(fullBlock, gfPowAlpha(s))).toBe(0);
    }
  }

  // 7. Reassemble data bitstream and decode Byte-mode UTF-8 payload
  const dataBits: number[] = [];
  for (const block of dataBlocks) {
    for (let i = 0; i < block.length; i++) {
      for (let bit = 7; bit >= 0; bit--) {
        dataBits.push((block[i]! >>> bit) & 1);
      }
    }
  }

  let cursor = 0;
  const readBits = (n: number): number => {
    let val = 0;
    for (let i = 0; i < n; i++) {
      val = (val << 1) | dataBits[cursor++]!;
    }
    return val;
  };

  const mode = readBits(4);
  expect(mode).toBe(0b0100);
  const charCountBits = version <= 9 ? 8 : 16;
  const byteLen = readBits(charCountBits);
  const outBytes = new Uint8Array(byteLen);
  for (let i = 0; i < byteLen; i++) {
    outBytes[i] = readBits(8);
  }

  return {
    version,
    ecc,
    mask,
    decodedText: new TextDecoder().decode(outBytes),
  };
}

describe('qrSvg', () => {
  it('encodes short ASCII & UTF-8 strings with zero RS syndromes and exact round-trip decode', () => {
    const payloads = [
      'HELLO',
      'https://dentalbiomechanics.live',
      'Équilibre occluso-articulaire — 16 · #3',
    ];

    for (const payload of payloads) {
      const res = generateQrCode(payload, { ecc: 'M' });
      expect(res.version).toBeGreaterThanOrEqual(1);
      expect(res.size).toBe(4 * res.version + 17);
      expect(res.viewBoxSize).toBe(res.size + 8);
      expect(res.svg).toContain(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${res.viewBoxSize} ${res.viewBoxSize}"`);
      expect(res.svg).toContain(res.pathD);

      const decoded = verifyAndDecodeQr(res.matrix);
      expect(decoded.version).toBe(res.version);
      expect(decoded.ecc).toBe(res.ecc);
      expect(decoded.decodedText).toBe(payload);
    }
  });

  it('encodes Version 7+ and Version 10+ payloads with valid BCH version info and 16-bit byte counts', () => {
    const v7Payload = 'https://dentalbiomechanics.live/?m=occlusion&t=patient&l=fr&p=85&cg=40&ig=20&cs=1.5&ch=20&op=8&sch=bilateral_balanced&plane=frontal';
    const resV7 = generateQrCode(v7Payload, { ecc: 'Q' });
    expect(resV7.version).toBeGreaterThanOrEqual(7);
    const decodedV7 = verifyAndDecodeQr(resV7.matrix);
    expect(decodedV7.decodedText).toBe(v7Payload);

    const v10PlusPayload = `${v7Payload}&note=${'orthodontie-clinique-'.repeat(12)}`;
    const resV10 = generateQrCode(v10PlusPayload, { ecc: 'M' });
    expect(resV10.version).toBeGreaterThanOrEqual(10);
    const decodedV10 = verifyAndDecodeQr(resV10.matrix);
    expect(decodedV10.decodedText).toBe(v10PlusPayload);
  });

  it('deterministically falls back from H -> Q -> M -> L for long payloads and throws beyond V20-L', () => {
    // 800 ASCII bytes exceeds V20-H (385), V20-Q (485), V20-M (669), but fits V20-L (858)
    const longPayload = 'A'.repeat(800);
    const fallbackRes = generateQrCode(longPayload, { ecc: 'H' });
    expect(fallbackRes.version).toBe(20);
    expect(fallbackRes.ecc).toBe('L');

    const decoded = verifyAndDecodeQr(fallbackRes.matrix);
    expect(decoded.ecc).toBe('L');
    expect(decoded.decodedText).toBe(longPayload);

    // Beyond Version 20-L max capacity (858 bytes) throws explicit overflow error
    expect(() => generateQrCode('B'.repeat(900), { ecc: 'M' })).toThrow(/exceeds Version 20-L/i);
    expect(() => generateQrCode('C'.repeat(2954), { ecc: 'L' })).toThrow(/exceeds Version 20-L/i);
  });

  it('round-trips full Dental Biomechanics Live ?m=...&t=patient URLs across all 4 modules', () => {
    const moduleUrls = [
      'https://dentalbiomechanics.live/?m=bracket&t=patient&l=fr&f=120&ang=0&arm=8&mc=0&bone=100&perio=healthy&app=tad&tx=6.4&ty=9.8&nm=fdi&tooth=13',
      'https://dentalbiomechanics.live/?m=jaw&t=patient&l=en&rot=18.5&tr=6.2&cpl=1&prot=0&em=20&et=15&elp=35&disc=ddwr',
      'https://dentalbiomechanics.live/?m=occlusion&t=patient&l=fr&p=75&cg=35&ig=20&cs=1.5&ch=20&op=8&sch=canine_guided&plane=frontal&lex=3.2&cgs=48&ben=15',
      'https://dentalbiomechanics.live/?m=atlas&t=patient&l=fr&nm=universal&dent=primary&tooth=55',
    ];

    for (const url of moduleUrls) {
      const res = generateQrCode(url, { ecc: 'M', quietZone: 2, fg: '#07080A', bg: '#FAF9F6' });
      expect(res.viewBoxSize).toBe(res.size + 4);
      const decoded = verifyAndDecodeQr(res.matrix);
      expect(decoded.decodedText).toBe(url);
    }
  });
});
