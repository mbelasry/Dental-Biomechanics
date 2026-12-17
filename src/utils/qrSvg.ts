export type QrEccLevel = 'L' | 'M' | 'Q' | 'H';

export interface QrCodeResult {
  version: number; // 1..20
  size: number; // 4 * version + 17
  ecc: QrEccLevel; // actual ECC used (supports fallback down to 'L' if needed)
  matrix: boolean[][]; // size x size (true = dark module)
  pathD: string; // combined SVG path of dark modules in quiet-zone coordinates
  viewBoxSize: number; // size + 2 * quietZone
  svg: string; // complete standalone SVG string
}

interface EcBlockSpec {
  ecPerBlock: number;
  g1Blocks: number;
  g1DataCW: number;
  g2Blocks: number;
  g2DataCW: number;
}

/**
 * ISO/IEC 18004 Table 9 — Error Correction Characteristics for Versions 1–20.
 * Tuple: [ecPerBlock, g1Blocks, g1DataCW, g2Blocks, g2DataCW]
 */
const EC_TABLE: Record<number, Record<QrEccLevel, EcBlockSpec>> = {
  1: {
    L: { ecPerBlock: 7, g1Blocks: 1, g1DataCW: 19, g2Blocks: 0, g2DataCW: 0 },
    M: { ecPerBlock: 10, g1Blocks: 1, g1DataCW: 16, g2Blocks: 0, g2DataCW: 0 },
    Q: { ecPerBlock: 13, g1Blocks: 1, g1DataCW: 13, g2Blocks: 0, g2DataCW: 0 },
    H: { ecPerBlock: 17, g1Blocks: 1, g1DataCW: 9, g2Blocks: 0, g2DataCW: 0 },
  },
  2: {
    L: { ecPerBlock: 10, g1Blocks: 1, g1DataCW: 34, g2Blocks: 0, g2DataCW: 0 },
    M: { ecPerBlock: 16, g1Blocks: 1, g1DataCW: 28, g2Blocks: 0, g2DataCW: 0 },
    Q: { ecPerBlock: 22, g1Blocks: 1, g1DataCW: 22, g2Blocks: 0, g2DataCW: 0 },
    H: { ecPerBlock: 28, g1Blocks: 1, g1DataCW: 16, g2Blocks: 0, g2DataCW: 0 },
  },
  3: {
    L: { ecPerBlock: 15, g1Blocks: 1, g1DataCW: 55, g2Blocks: 0, g2DataCW: 0 },
    M: { ecPerBlock: 26, g1Blocks: 1, g1DataCW: 44, g2Blocks: 0, g2DataCW: 0 },
    Q: { ecPerBlock: 18, g1Blocks: 2, g1DataCW: 17, g2Blocks: 0, g2DataCW: 0 },
    H: { ecPerBlock: 22, g1Blocks: 2, g1DataCW: 13, g2Blocks: 0, g2DataCW: 0 },
  },
  4: {
    L: { ecPerBlock: 20, g1Blocks: 1, g1DataCW: 80, g2Blocks: 0, g2DataCW: 0 },
    M: { ecPerBlock: 18, g1Blocks: 2, g1DataCW: 32, g2Blocks: 0, g2DataCW: 0 },
    Q: { ecPerBlock: 26, g1Blocks: 2, g1DataCW: 24, g2Blocks: 0, g2DataCW: 0 },
    H: { ecPerBlock: 16, g1Blocks: 4, g1DataCW: 9, g2Blocks: 0, g2DataCW: 0 },
  },
  5: {
    L: { ecPerBlock: 26, g1Blocks: 1, g1DataCW: 108, g2Blocks: 0, g2DataCW: 0 },
    M: { ecPerBlock: 24, g1Blocks: 2, g1DataCW: 43, g2Blocks: 0, g2DataCW: 0 },
    Q: { ecPerBlock: 18, g1Blocks: 2, g1DataCW: 15, g2Blocks: 2, g2DataCW: 16 },
    H: { ecPerBlock: 22, g1Blocks: 2, g1DataCW: 11, g2Blocks: 2, g2DataCW: 12 },
  },
  6: {
    L: { ecPerBlock: 18, g1Blocks: 2, g1DataCW: 68, g2Blocks: 0, g2DataCW: 0 },
    M: { ecPerBlock: 16, g1Blocks: 4, g1DataCW: 27, g2Blocks: 0, g2DataCW: 0 },
    Q: { ecPerBlock: 24, g1Blocks: 4, g1DataCW: 19, g2Blocks: 0, g2DataCW: 0 },
    H: { ecPerBlock: 28, g1Blocks: 4, g1DataCW: 15, g2Blocks: 0, g2DataCW: 0 },
  },
  7: {
    L: { ecPerBlock: 20, g1Blocks: 2, g1DataCW: 78, g2Blocks: 0, g2DataCW: 0 },
    M: { ecPerBlock: 18, g1Blocks: 4, g1DataCW: 31, g2Blocks: 0, g2DataCW: 0 },
    Q: { ecPerBlock: 18, g1Blocks: 2, g1DataCW: 14, g2Blocks: 4, g2DataCW: 15 },
    H: { ecPerBlock: 26, g1Blocks: 4, g1DataCW: 13, g2Blocks: 1, g2DataCW: 14 },
  },
  8: {
    L: { ecPerBlock: 24, g1Blocks: 2, g1DataCW: 97, g2Blocks: 0, g2DataCW: 0 },
    M: { ecPerBlock: 22, g1Blocks: 2, g1DataCW: 38, g2Blocks: 2, g2DataCW: 39 },
    Q: { ecPerBlock: 22, g1Blocks: 4, g1DataCW: 18, g2Blocks: 2, g2DataCW: 19 },
    H: { ecPerBlock: 26, g1Blocks: 4, g1DataCW: 14, g2Blocks: 2, g2DataCW: 15 },
  },
  9: {
    L: { ecPerBlock: 30, g1Blocks: 2, g1DataCW: 116, g2Blocks: 0, g2DataCW: 0 },
    M: { ecPerBlock: 22, g1Blocks: 3, g1DataCW: 36, g2Blocks: 2, g2DataCW: 37 },
    Q: { ecPerBlock: 20, g1Blocks: 4, g1DataCW: 16, g2Blocks: 4, g2DataCW: 17 },
    H: { ecPerBlock: 24, g1Blocks: 4, g1DataCW: 12, g2Blocks: 4, g2DataCW: 13 },
  },
  10: {
    L: { ecPerBlock: 18, g1Blocks: 2, g1DataCW: 68, g2Blocks: 2, g2DataCW: 69 },
    M: { ecPerBlock: 26, g1Blocks: 4, g1DataCW: 43, g2Blocks: 1, g2DataCW: 44 },
    Q: { ecPerBlock: 24, g1Blocks: 6, g1DataCW: 19, g2Blocks: 2, g2DataCW: 20 },
    H: { ecPerBlock: 28, g1Blocks: 6, g1DataCW: 15, g2Blocks: 2, g2DataCW: 16 },
  },
  11: {
    L: { ecPerBlock: 20, g1Blocks: 4, g1DataCW: 81, g2Blocks: 0, g2DataCW: 0 },
    M: { ecPerBlock: 30, g1Blocks: 1, g1DataCW: 50, g2Blocks: 4, g2DataCW: 51 },
    Q: { ecPerBlock: 28, g1Blocks: 4, g1DataCW: 22, g2Blocks: 4, g2DataCW: 23 },
    H: { ecPerBlock: 24, g1Blocks: 3, g1DataCW: 12, g2Blocks: 8, g2DataCW: 13 },
  },
  12: {
    L: { ecPerBlock: 24, g1Blocks: 2, g1DataCW: 92, g2Blocks: 2, g2DataCW: 93 },
    M: { ecPerBlock: 22, g1Blocks: 6, g1DataCW: 36, g2Blocks: 2, g2DataCW: 37 },
    Q: { ecPerBlock: 26, g1Blocks: 4, g1DataCW: 20, g2Blocks: 6, g2DataCW: 21 },
    H: { ecPerBlock: 28, g1Blocks: 7, g1DataCW: 14, g2Blocks: 4, g2DataCW: 15 },
  },
  13: {
    L: { ecPerBlock: 26, g1Blocks: 4, g1DataCW: 107, g2Blocks: 0, g2DataCW: 0 },
    M: { ecPerBlock: 22, g1Blocks: 8, g1DataCW: 37, g2Blocks: 1, g2DataCW: 38 },
    Q: { ecPerBlock: 24, g1Blocks: 8, g1DataCW: 20, g2Blocks: 4, g2DataCW: 21 },
    H: { ecPerBlock: 22, g1Blocks: 12, g1DataCW: 11, g2Blocks: 4, g2DataCW: 12 },
  },
  14: {
    L: { ecPerBlock: 30, g1Blocks: 3, g1DataCW: 115, g2Blocks: 1, g2DataCW: 116 },
    M: { ecPerBlock: 24, g1Blocks: 4, g1DataCW: 40, g2Blocks: 5, g2DataCW: 41 },
    Q: { ecPerBlock: 20, g1Blocks: 11, g1DataCW: 16, g2Blocks: 5, g2DataCW: 17 },
    H: { ecPerBlock: 24, g1Blocks: 11, g1DataCW: 12, g2Blocks: 5, g2DataCW: 13 },
  },
  15: {
    L: { ecPerBlock: 22, g1Blocks: 5, g1DataCW: 87, g2Blocks: 1, g2DataCW: 88 },
    M: { ecPerBlock: 24, g1Blocks: 5, g1DataCW: 41, g2Blocks: 5, g2DataCW: 42 },
    Q: { ecPerBlock: 30, g1Blocks: 5, g1DataCW: 24, g2Blocks: 7, g2DataCW: 25 },
    H: { ecPerBlock: 24, g1Blocks: 11, g1DataCW: 12, g2Blocks: 7, g2DataCW: 13 },
  },
  16: {
    L: { ecPerBlock: 24, g1Blocks: 5, g1DataCW: 98, g2Blocks: 1, g2DataCW: 99 },
    M: { ecPerBlock: 28, g1Blocks: 7, g1DataCW: 45, g2Blocks: 3, g2DataCW: 46 },
    Q: { ecPerBlock: 24, g1Blocks: 15, g1DataCW: 19, g2Blocks: 2, g2DataCW: 20 },
    H: { ecPerBlock: 30, g1Blocks: 3, g1DataCW: 15, g2Blocks: 13, g2DataCW: 16 },
  },
  17: {
    L: { ecPerBlock: 28, g1Blocks: 1, g1DataCW: 107, g2Blocks: 5, g2DataCW: 108 },
    M: { ecPerBlock: 28, g1Blocks: 10, g1DataCW: 46, g2Blocks: 1, g2DataCW: 47 },
    Q: { ecPerBlock: 28, g1Blocks: 1, g1DataCW: 22, g2Blocks: 15, g2DataCW: 23 },
    H: { ecPerBlock: 28, g1Blocks: 2, g1DataCW: 14, g2Blocks: 17, g2DataCW: 15 },
  },
  18: {
    L: { ecPerBlock: 30, g1Blocks: 5, g1DataCW: 120, g2Blocks: 1, g2DataCW: 121 },
    M: { ecPerBlock: 26, g1Blocks: 9, g1DataCW: 43, g2Blocks: 4, g2DataCW: 44 },
    Q: { ecPerBlock: 28, g1Blocks: 17, g1DataCW: 22, g2Blocks: 1, g2DataCW: 23 },
    H: { ecPerBlock: 28, g1Blocks: 2, g1DataCW: 14, g2Blocks: 19, g2DataCW: 15 },
  },
  19: {
    L: { ecPerBlock: 28, g1Blocks: 3, g1DataCW: 113, g2Blocks: 4, g2DataCW: 114 },
    M: { ecPerBlock: 26, g1Blocks: 3, g1DataCW: 44, g2Blocks: 11, g2DataCW: 45 },
    Q: { ecPerBlock: 26, g1Blocks: 17, g1DataCW: 21, g2Blocks: 4, g2DataCW: 22 },
    H: { ecPerBlock: 26, g1Blocks: 9, g1DataCW: 13, g2Blocks: 16, g2DataCW: 14 },
  },
  20: {
    L: { ecPerBlock: 28, g1Blocks: 3, g1DataCW: 107, g2Blocks: 5, g2DataCW: 108 },
    M: { ecPerBlock: 26, g1Blocks: 3, g1DataCW: 41, g2Blocks: 13, g2DataCW: 42 },
    Q: { ecPerBlock: 30, g1Blocks: 15, g1DataCW: 24, g2Blocks: 5, g2DataCW: 25 },
    H: { ecPerBlock: 28, g1Blocks: 15, g1DataCW: 15, g2Blocks: 10, g2DataCW: 16 },
  },
};

const ALIGNMENT_POSITIONS: Record<number, readonly number[]> = {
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

// GF(256) lookup tables with primitive polynomial 0x11d (285)
const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);

(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) {
      x ^= 0x11d;
    }
  }
  for (let i = 255; i < 512; i++) {
    GF_EXP[i] = GF_EXP[i - 255]!;
  }
})();

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a]! + GF_LOG[b]!]!;
}

function buildRsGenerator(ecCount: number): Uint8Array {
  let poly = new Uint8Array([1]);
  for (let i = 0; i < ecCount; i++) {
    const next = new Uint8Array(poly.length + 1);
    const root = GF_EXP[i]!;
    for (let j = 0; j < poly.length; j++) {
      next[j] = (next[j] ?? 0) ^ (poly[j] ?? 0);
      next[j + 1] = (next[j + 1] ?? 0) ^ gfMul(poly[j] ?? 0, root);
    }
    poly = next;
  }
  return poly;
}

function computeRsRemainder(data: Uint8Array, ecCount: number): Uint8Array {
  const gen = buildRsGenerator(ecCount);
  const rem = new Uint8Array(ecCount);
  for (let i = 0; i < data.length; i++) {
    const factor = data[i]! ^ rem[0]!;
    rem.copyWithin(0, 1);
    rem[ecCount - 1] = 0;
    if (factor !== 0) {
      for (let j = 0; j < ecCount; j++) {
        rem[j] = (rem[j] ?? 0) ^ gfMul(gen[j + 1] ?? 0, factor);
      }
    }
  }
  return rem;
}

function getTotalDataCodewords(spec: EcBlockSpec): number {
  return spec.g1Blocks * spec.g1DataCW + spec.g2Blocks * spec.g2DataCW;
}

function getByteCapacity(version: number, ecc: QrEccLevel): number {
  const spec = EC_TABLE[version]![ecc];
  const totalDataBits = getTotalDataCodewords(spec) * 8;
  const charCountBits = version <= 9 ? 8 : 16;
  return Math.floor((totalDataBits - 4 - charCountBits) / 8);
}

const ECC_FALLBACK_ORDER: readonly QrEccLevel[] = ['H', 'Q', 'M', 'L'];

function selectVersionAndEcc(
  byteLength: number,
  requestedEcc: QrEccLevel,
): { version: number; ecc: QrEccLevel } {
  const startIdx = ECC_FALLBACK_ORDER.indexOf(requestedEcc);
  const candidates = ECC_FALLBACK_ORDER.slice(startIdx === -1 ? 2 : startIdx);

  for (const ecc of candidates) {
    for (let v = 1; v <= 20; v++) {
      if (byteLength <= getByteCapacity(v, ecc)) {
        return { version: v, ecc };
      }
    }
  }

  const maxV20L = getByteCapacity(20, 'L');
  throw new Error(
    `QR payload (${byteLength} UTF-8 bytes) exceeds Version 20-L maximum capacity (${maxV20L} bytes).`,
  );
}

function encodeDataCodewords(bytes: Uint8Array, version: number, ecc: QrEccLevel): Uint8Array {
  const spec = EC_TABLE[version]![ecc];
  const totalDataCW = getTotalDataCodewords(spec);
  const totalBits = totalDataCW * 8;
  const bits: number[] = [];

  const pushBits = (value: number, width: number) => {
    for (let i = width - 1; i >= 0; i--) {
      bits.push((value >>> i) & 1);
    }
  };

  // Mode: Byte (0100)
  pushBits(0b0100, 4);

  // Character count indicator (8 bits for V1..9, 16 bits for V10..20)
  const charCountBits = version <= 9 ? 8 : 16;
  pushBits(bytes.length, charCountBits);

  // Payload bytes
  for (let i = 0; i < bytes.length; i++) {
    pushBits(bytes[i]!, 8);
  }

  // Terminator (up to 4 zero bits)
  const terminatorLen = Math.min(4, totalBits - bits.length);
  for (let i = 0; i < terminatorLen; i++) {
    bits.push(0);
  }

  // Pad to byte boundary
  while (bits.length % 8 !== 0) {
    bits.push(0);
  }

  const dataCW = new Uint8Array(totalDataCW);
  const byteCount = bits.length / 8;
  for (let i = 0; i < byteCount; i++) {
    let b = 0;
    for (let bit = 0; bit < 8; bit++) {
      b = (b << 1) | bits[i * 8 + bit]!;
    }
    dataCW[i] = b;
  }

  // Pad bytes alternating 0xEC, 0x11
  const padBytes = [0xec, 0x11];
  for (let i = byteCount, p = 0; i < totalDataCW; i++, p++) {
    dataCW[i] = padBytes[p % 2]!;
  }

  return dataCW;
}

function buildFinalCodewords(dataCW: Uint8Array, version: number, ecc: QrEccLevel): Uint8Array {
  const spec = EC_TABLE[version]![ecc];
  const dataBlocks: Uint8Array[] = [];
  const ecBlocks: Uint8Array[] = [];

  let offset = 0;
  for (let b = 0; b < spec.g1Blocks; b++) {
    const block = dataCW.slice(offset, offset + spec.g1DataCW);
    offset += spec.g1DataCW;
    dataBlocks.push(block);
    ecBlocks.push(computeRsRemainder(block, spec.ecPerBlock));
  }
  for (let b = 0; b < spec.g2Blocks; b++) {
    const block = dataCW.slice(offset, offset + spec.g2DataCW);
    offset += spec.g2DataCW;
    dataBlocks.push(block);
    ecBlocks.push(computeRsRemainder(block, spec.ecPerBlock));
  }

  const maxDataLen = Math.max(spec.g1DataCW, spec.g2DataCW);
  const out: number[] = [];

  // Interleave data codewords
  for (let i = 0; i < maxDataLen; i++) {
    for (const block of dataBlocks) {
      if (i < block.length) {
        out.push(block[i]!);
      }
    }
  }

  // Interleave EC codewords
  for (let i = 0; i < spec.ecPerBlock; i++) {
    for (const ec of ecBlocks) {
      out.push(ec[i]!);
    }
  }

  return new Uint8Array(out);
}

function createEmptyGrid(size: number): { modules: boolean[][]; isFunction: boolean[][] } {
  const modules: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));
  const isFunction: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));
  return { modules, isFunction };
}

function setFunctionModule(
  modules: boolean[][],
  isFunction: boolean[][],
  row: number,
  col: number,
  dark: boolean,
): void {
  modules[row]![col] = dark;
  isFunction[row]![col] = true;
}

function drawFinderPattern(
  modules: boolean[][],
  isFunction: boolean[][],
  size: number,
  topRow: number,
  leftCol: number,
): void {
  for (let dr = -1; dr <= 7; dr++) {
    for (let dc = -1; dc <= 7; dc++) {
      const r = topRow + dr;
      const c = leftCol + dc;
      if (r < 0 || r >= size || c < 0 || c >= size) continue;
      const isSeparator = dr === -1 || dr === 7 || dc === -1 || dc === 7;
      const isOuterRing = dr === 0 || dr === 6 || dc === 0 || dc === 6;
      const isInnerBox = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
      const dark = !isSeparator && (isOuterRing || isInnerBox);
      setFunctionModule(modules, isFunction, r, c, dark);
    }
  }
}

function drawAlignmentPattern(
  modules: boolean[][],
  isFunction: boolean[][],
  centerRow: number,
  centerCol: number,
): void {
  for (let dr = -2; dr <= 2; dr++) {
    for (let dc = -2; dc <= 2; dc++) {
      const dist = Math.max(Math.abs(dr), Math.abs(dc));
      setFunctionModule(modules, isFunction, centerRow + dr, centerCol + dc, dist !== 1);
    }
  }
}

function drawFunctionPatterns(
  modules: boolean[][],
  isFunction: boolean[][],
  version: number,
  size: number,
): void {
  // 1. Finder patterns & separators
  drawFinderPattern(modules, isFunction, size, 0, 0);
  drawFinderPattern(modules, isFunction, size, 0, size - 7);
  drawFinderPattern(modules, isFunction, size, size - 7, 0);

  // 2. Timing patterns
  for (let i = 8; i < size - 8; i++) {
    const dark = i % 2 === 0;
    setFunctionModule(modules, isFunction, 6, i, dark);
    setFunctionModule(modules, isFunction, i, 6, dark);
  }

  // 3. Alignment patterns
  const alignCoords = ALIGNMENT_POSITIONS[version] ?? [];
  const lastIdx = alignCoords.length - 1;
  for (let i = 0; i < alignCoords.length; i++) {
    for (let j = 0; j < alignCoords.length; j++) {
      // Skip 3 corners occupied by finder patterns
      if ((i === 0 && j === 0) || (i === 0 && j === lastIdx) || (i === lastIdx && j === 0)) {
        continue;
      }
      drawAlignmentPattern(modules, isFunction, alignCoords[i]!, alignCoords[j]!);
    }
  }

  // 4. Dark module at (4*version + 9, 8)
  setFunctionModule(modules, isFunction, 4 * version + 9, 8, true);

  // 5. Reserve format info modules (filled per mask during evaluation)
  for (let i = 0; i < 9; i++) {
    if (i !== 6) {
      setFunctionModule(modules, isFunction, 8, i, false);
      setFunctionModule(modules, isFunction, i, 8, false);
    }
  }
  for (let i = 0; i < 8; i++) {
    setFunctionModule(modules, isFunction, 8, size - 1 - i, false);
    if (i < 7) {
      setFunctionModule(modules, isFunction, size - 1 - i, 8, false);
    }
  }

  // 6. Version info for version >= 7 (BCH(18,6) with generator 0x1f25)
  if (version >= 7) {
    let rem = version;
    for (let i = 0; i < 12; i++) {
      rem = (rem << 1) ^ (((rem >>> 11) & 1) * 0x1f25);
    }
    const bits = (version << 12) | rem;
    for (let k = 0; k < 18; k++) {
      const dark = ((bits >>> k) & 1) === 1;
      const a = size - 11 + (k % 3);
      const b = Math.floor(k / 3);
      setFunctionModule(modules, isFunction, a, b, dark);
      setFunctionModule(modules, isFunction, b, a, dark);
    }
  }
}

function drawCodewords(
  modules: boolean[][],
  isFunction: boolean[][],
  codewords: Uint8Array,
  size: number,
): void {
  let bitIdx = 0;
  const totalBits = codewords.length * 8;
  let upward = true;

  for (let rightCol = size - 1; rightCol >= 1; rightCol -= 2) {
    if (rightCol === 6) {
      rightCol = 5;
    }

    for (let step = 0; step < size; step++) {
      const row = upward ? size - 1 - step : step;
      for (let offset = 0; offset < 2; offset++) {
        const col = rightCol - offset;
        if (!isFunction[row]![col]) {
          let dark = false;
          if (bitIdx < totalBits) {
            dark = ((codewords[bitIdx >>> 3]! >>> (7 - (bitIdx & 7))) & 1) === 1;
            bitIdx++;
          }
          modules[row]![col] = dark;
        }
      }
    }

    upward = !upward;
  }
}

function computeFormatBits(ecc: QrEccLevel, mask: number): number {
  const eccBitsMap: Record<QrEccLevel, number> = {
    L: 0b01,
    M: 0b00,
    Q: 0b11,
    H: 0b10,
  };
  const data = (eccBitsMap[ecc] << 3) | (mask & 0x7);
  let rem = data;
  for (let i = 0; i < 10; i++) {
    rem = (rem << 1) ^ (((rem >>> 9) & 1) * 0x537);
  }
  const raw = (data << 10) | rem;
  return raw ^ 0x5412;
}

function drawFormatBits(modules: boolean[][], ecc: QrEccLevel, mask: number, size: number): void {
  const bits = computeFormatBits(ecc, mask);

  // Copy 1: around top-left finder
  // MSB (bit 14) at (8,0) .. bit 9 at (8,5), bit 8 at (8,7), bit 7 at (8,8),
  // bit 6 at (7,8), bit 5..0 at (5..0, 8)
  for (let k = 0; k < 15; k++) {
    const dark = ((bits >>> (14 - k)) & 1) === 1;
    if (k < 6) {
      modules[8]![k] = dark;
    } else if (k === 6) {
      modules[8]![7] = dark;
    } else if (k === 7) {
      modules[8]![8] = dark;
    } else if (k === 8) {
      modules[7]![8] = dark;
    } else {
      modules[14 - k]![8] = dark;
    }
  }

  // Copy 2: bottom-left (bits 14..8 -> (size-1..size-7, 8)) & top-right (bits 7..0 -> (8, size-8..size-1))
  for (let k = 0; k < 15; k++) {
    const dark = ((bits >>> (14 - k)) & 1) === 1;
    if (k < 7) {
      modules[size - 1 - k]![8] = dark;
    } else {
      modules[8]![size - 15 + k] = dark;
    }
  }
}

function isMasked(mask: number, r: number, c: number): boolean {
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
    case 7:
    default:
      return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
  }
}

function applyMask(
  modules: boolean[][],
  isFunction: boolean[][],
  mask: number,
): boolean[][] {
  return modules.map((rowArr, r) =>
    rowArr.map((val, c) => (isFunction[r]![c] ? val : isMasked(mask, r, c) ? !val : val)),
  );
}

function scorePenalty(matrix: boolean[][], size: number): number {
  let penalty = 0;

  // N1: 5+ consecutive modules of same color in row or column
  for (let r = 0; r < size; r++) {
    let runColor = matrix[r]![0]!;
    let runLen = 1;
    for (let c = 1; c < size; c++) {
      if (matrix[r]![c] === runColor) {
        runLen++;
      } else {
        if (runLen >= 5) penalty += 3 + (runLen - 5);
        runColor = matrix[r]![c]!;
        runLen = 1;
      }
    }
    if (runLen >= 5) penalty += 3 + (runLen - 5);
  }

  for (let c = 0; c < size; c++) {
    let runColor = matrix[0]![c]!;
    let runLen = 1;
    for (let r = 1; r < size; r++) {
      if (matrix[r]![c] === runColor) {
        runLen++;
      } else {
        if (runLen >= 5) penalty += 3 + (runLen - 5);
        runColor = matrix[r]![c]!;
        runLen = 1;
      }
    }
    if (runLen >= 5) penalty += 3 + (runLen - 5);
  }

  // N2: 2x2 blocks of same color
  for (let r = 0; r < size - 1; r++) {
    for (let c = 0; c < size - 1; c++) {
      const color = matrix[r]![c]!;
      if (
        matrix[r]![c + 1] === color &&
        matrix[r + 1]![c] === color &&
        matrix[r + 1]![c + 1] === color
      ) {
        penalty += 3;
      }
    }
  }

  // N3: 1:1:3:1:1 finder-like ratio preceded or followed by 4 light modules
  const matchesFinderLike = (seq: boolean[], start: number): boolean => {
    // 1 0 1 1 1 0 1 0 0 0 0  or  0 0 0 0 1 0 1 1 1 0 1
    const patA =
      seq[start] === true &&
      seq[start + 1] === false &&
      seq[start + 2] === true &&
      seq[start + 3] === true &&
      seq[start + 4] === true &&
      seq[start + 5] === false &&
      seq[start + 6] === true &&
      seq[start + 7] === false &&
      seq[start + 8] === false &&
      seq[start + 9] === false &&
      seq[start + 10] === false;

    const patB =
      seq[start] === false &&
      seq[start + 1] === false &&
      seq[start + 2] === false &&
      seq[start + 3] === false &&
      seq[start + 4] === true &&
      seq[start + 5] === false &&
      seq[start + 6] === true &&
      seq[start + 7] === true &&
      seq[start + 8] === true &&
      seq[start + 9] === false &&
      seq[start + 10] === true;

    return patA || patB;
  };

  for (let r = 0; r < size; r++) {
    const row = matrix[r]!;
    for (let c = 0; c <= size - 11; c++) {
      if (matchesFinderLike(row, c)) penalty += 40;
    }
  }

  const colBuf: boolean[] = Array(size).fill(false);
  for (let c = 0; c < size; c++) {
    for (let r = 0; r < size; r++) {
      colBuf[r] = matrix[r]![c]!;
    }
    for (let r = 0; r <= size - 11; r++) {
      if (matchesFinderLike(colBuf, r)) penalty += 40;
    }
  }

  // N4: proportion of dark modules deviation from 50%
  let darkCount = 0;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (matrix[r]![c]) darkCount++;
    }
  }
  const pct = (darkCount * 100) / (size * size);
  const k = Math.floor(Math.abs(pct - 50) / 5);
  penalty += k * 10;

  return penalty;
}

function buildSvgPathD(matrix: boolean[][], size: number, quietZone: number): string {
  const parts: string[] = [];
  for (let r = 0; r < size; r++) {
    let c = 0;
    while (c < size) {
      if (!matrix[r]![c]) {
        c++;
        continue;
      }
      const startC = c;
      while (c < size && matrix[r]![c]) {
        c++;
      }
      const runWidth = c - startC;
      const x = startC + quietZone;
      const y = r + quietZone;
      parts.push(`M${x} ${y}h${runWidth}v1h-${runWidth}z`);
    }
  }
  return parts.join('');
}

export function generateQrCode(
  text: string,
  options?: { ecc?: QrEccLevel; quietZone?: number; fg?: string; bg?: string },
): QrCodeResult {
  const requestedEcc = options?.ecc ?? 'M';
  const quietZone = Math.max(0, Math.floor(options?.quietZone ?? 4));
  const fg = options?.fg ?? '#111318';
  const bg = options?.bg ?? '#FFFFFF';

  const encoder = new TextEncoder();
  const payloadBytes = encoder.encode(text);

  const { version, ecc } = selectVersionAndEcc(payloadBytes.length, requestedEcc);
  const size = 4 * version + 17;

  const dataCW = encodeDataCodewords(payloadBytes, version, ecc);
  const finalCW = buildFinalCodewords(dataCW, version, ecc);

  const { modules: baseModules, isFunction } = createEmptyGrid(size);
  drawFunctionPatterns(baseModules, isFunction, version, size);
  drawCodewords(baseModules, isFunction, finalCW, size);

  let bestMask = 0;
  let bestScore = Number.POSITIVE_INFINITY;
  let bestMatrix: boolean[][] = baseModules;

  for (let mask = 0; mask < 8; mask++) {
    const masked = applyMask(baseModules, isFunction, mask);
    drawFormatBits(masked, ecc, mask, size);
    const score = scorePenalty(masked, size);
    if (score < bestScore) {
      bestScore = score;
      bestMask = mask;
      bestMatrix = masked;
    }
  }

  // Ensure bestMask is retained (already drawn into bestMatrix)
  void bestMask;

  const pathD = buildSvgPathD(bestMatrix, size, quietZone);
  const viewBoxSize = size + 2 * quietZone;
  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${viewBoxSize} ${viewBoxSize}" shape-rendering="crispEdges" role="img" aria-label="QR Code">`,
    `<rect width="${viewBoxSize}" height="${viewBoxSize}" fill="${bg}" />`,
    `<path d="${pathD}" fill="${fg}" />`,
    `</svg>`,
  ].join('');

  return {
    version,
    size,
    ecc,
    matrix: bestMatrix,
    pathD,
    viewBoxSize,
    svg,
  };
}
