/**
 * Pure TypeScript ISO/IEC 18004 QR Code Encoder (ECC Level M, Versions 1-10)
 * Generates a crisp boolean module matrix offline with zero network dependencies.
 */

const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);

(function initGalois() {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) {
    GF_EXP[i] = GF_EXP[i - 255];
  }
})();

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGeneratorPoly(degree: number): number[] {
  let poly = [1];
  for (let i = 0; i < degree; i++) {
    const root = GF_EXP[i];
    const next = new Array<number>(poly.length + 1).fill(0);
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], root);
    }
    poly = next;
  }
  return poly;
}

function rsRemainder(data: number[], ecLen: number): number[] {
  const gen = rsGeneratorPoly(ecLen);
  const res = new Array<number>(ecLen).fill(0);
  for (let i = 0; i < data.length; i++) {
    const factor = data[i] ^ res[0];
    res.shift();
    res.push(0);
    for (let j = 0; j < ecLen; j++) {
      res[j] ^= gfMul(gen[j + 1], factor);
    }
  }
  return res;
}

interface QrVersionSpec {
  version: number;
  totalDataBytes: number;
  ecPerBlock: number;
  blocks: Array<[count: number, dataBytes: number]>;
  align: number[];
}

// Level M specifications for versions 1 through 10
const VERSION_SPECS: QrVersionSpec[] = [
  { version: 1, totalDataBytes: 16, ecPerBlock: 10, blocks: [[1, 16]], align: [] },
  { version: 2, totalDataBytes: 28, ecPerBlock: 16, blocks: [[1, 28]], align: [6, 18] },
  { version: 3, totalDataBytes: 44, ecPerBlock: 26, blocks: [[1, 44]], align: [6, 22] },
  { version: 4, totalDataBytes: 64, ecPerBlock: 18, blocks: [[2, 32]], align: [6, 26] },
  { version: 5, totalDataBytes: 86, ecPerBlock: 24, blocks: [[2, 43]], align: [6, 30] },
  { version: 6, totalDataBytes: 108, ecPerBlock: 16, blocks: [[4, 27]], align: [6, 34] },
  { version: 7, totalDataBytes: 124, ecPerBlock: 18, blocks: [[4, 31]], align: [6, 22, 38] },
  { version: 8, totalDataBytes: 154, ecPerBlock: 22, blocks: [[2, 38], [2, 39]], align: [6, 24, 42] },
  { version: 9, totalDataBytes: 182, ecPerBlock: 22, blocks: [[3, 36], [2, 37]], align: [6, 26, 46] },
  { version: 10, totalDataBytes: 216, ecPerBlock: 26, blocks: [[4, 43], [1, 44]], align: [6, 28, 50] },
];

function appendBits(bits: number[], val: number, len: number): void {
  for (let i = len - 1; i >= 0; i--) {
    bits.push((val >>> i) & 1);
  }
}

export function generateQrMatrix(text: string): boolean[][] {
  const bytes = Array.from(new TextEncoder().encode(text));

  // Select smallest version that fits byte mode (4-bit mode + 8/16-bit len + data)
  let spec = VERSION_SPECS[VERSION_SPECS.length - 1];
  for (const s of VERSION_SPECS) {
    const countBits = s.version <= 9 ? 8 : 16;
    const maxBytes = Math.floor((s.totalDataBytes * 8 - 4 - countBits) / 8);
    if (bytes.length <= maxBytes) {
      spec = s;
      break;
    }
  }

  const bits: number[] = [];
  appendBits(bits, 0b0100, 4); // Byte mode
  appendBits(bits, bytes.length, spec.version <= 9 ? 8 : 16);
  for (const b of bytes) {
    appendBits(bits, b, 8);
  }

  const totalBits = spec.totalDataBytes * 8;
  const termLen = Math.min(4, totalBits - bits.length);
  appendBits(bits, 0, termLen);
  while (bits.length % 8 !== 0) bits.push(0);

  const dataBytes: number[] = [];
  for (let i = 0; i < bits.length; i += 8) {
    let v = 0;
    for (let j = 0; j < 8; j++) v = (v << 1) | bits[i + j];
    dataBytes.push(v);
  }

  const pads = [0xec, 0x11];
  let pIdx = 0;
  while (dataBytes.length < spec.totalDataBytes) {
    dataBytes.push(pads[pIdx % 2]);
    pIdx++;
  }

  // Split into RS blocks & interleave
  const dataBlocks: number[][] = [];
  const ecBlocks: number[][] = [];
  let offset = 0;
  for (const [count, size] of spec.blocks) {
    for (let i = 0; i < count; i++) {
      const slice = dataBytes.slice(offset, offset + size);
      offset += size;
      dataBlocks.push(slice);
      ecBlocks.push(rsRemainder(slice, spec.ecPerBlock));
    }
  }

  const interleaved: number[] = [];
  const maxDataLen = Math.max(...dataBlocks.map((b) => b.length));
  for (let i = 0; i < maxDataLen; i++) {
    for (const blk of dataBlocks) {
      if (i < blk.length) interleaved.push(blk[i]);
    }
  }
  for (let i = 0; i < spec.ecPerBlock; i++) {
    for (const ec of ecBlocks) {
      interleaved.push(ec[i]);
    }
  }

  const size = spec.version * 4 + 17;
  const matrix: boolean[][] = Array.from({ length: size }, () =>
    new Array<boolean>(size).fill(false)
  );
  const isFunc: boolean[][] = Array.from({ length: size }, () =>
    new Array<boolean>(size).fill(false)
  );

  const setFunc = (r: number, c: number, val: boolean) => {
    if (r < 0 || c < 0 || r >= size || c >= size) return;
    matrix[r][c] = val;
    isFunc[r][c] = true;
  };

  // Finder patterns + separators
  const drawFinder = (tr: number, tc: number) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const r = tr + dr;
        const c = tc + dc;
        if (r < 0 || c < 0 || r >= size || c >= size) continue;
        const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
        const onBorder = dr === 0 || dr === 6 || dc === 0 || dc === 6;
        const inCenter = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
        setFunc(r, c, inOuter && (onBorder || inCenter));
      }
    }
  };
  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  // Timing patterns
  for (let i = 8; i < size - 8; i++) {
    setFunc(6, i, i % 2 === 0);
    setFunc(i, 6, i % 2 === 0);
  }

  // Alignment patterns
  const alignPos = spec.align;
  for (let i = 0; i < alignPos.length; i++) {
    for (let j = 0; j < alignPos.length; j++) {
      const r = alignPos[i];
      const c = alignPos[j];
      if (isFunc[r][c]) continue;
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const dark =
            Math.max(Math.abs(dr), Math.abs(dc)) === 2 || (dr === 0 && dc === 0);
          setFunc(r + dr, c + dc, dark);
        }
      }
    }
  }

  // Reserve format info + dark module
  for (let i = 0; i < 9; i++) {
    if (!isFunc[8][i]) setFunc(8, i, false);
    if (!isFunc[i][8]) setFunc(i, 8, false);
  }
  for (let i = size - 8; i < size; i++) {
    if (!isFunc[8][i]) setFunc(8, i, false);
    if (!isFunc[i][8]) setFunc(i, 8, false);
  }
  setFunc(size - 8, 8, true);

  // Reserve version info for version >= 7
  if (spec.version >= 7) {
    let rem = spec.version;
    for (let i = 0; i < 12; i++) {
      rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
    }
    const verBits = (spec.version << 12) | rem;
    for (let i = 0; i < 18; i++) {
      const bit = ((verBits >>> i) & 1) === 1;
      const a = size - 11 + (i % 3);
      const b = Math.floor(i / 3);
      setFunc(a, b, bit);
      setFunc(b, a, bit);
    }
  }

  // Place codeword bits in zigzag order
  const bitStream: boolean[] = [];
  for (const byte of interleaved) {
    for (let b = 7; b >= 0; b--) {
      bitStream.push(((byte >>> b) & 1) === 1);
    }
  }

  let bitIdx = 0;
  let upward = true;
  for (let col = size - 1; col >= 1; col -= 2) {
    if (col === 6) col = 5;
    for (let i = 0; i < size; i++) {
      const row = upward ? size - 1 - i : i;
      for (let dc = 0; dc < 2; dc++) {
        const c = col - dc;
        if (!isFunc[row][c]) {
          matrix[row][c] = bitIdx < bitStream.length ? bitStream[bitIdx] : false;
          bitIdx++;
        }
      }
    }
    upward = !upward;
  }

  // Apply Mask Pattern 0 ((r + c) % 2 === 0) and write Format Info (EC Level M = 00, Mask 0 = 000 -> data 0)
  const maskId = 0;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (!isFunc[r][c] && (r + c) % 2 === 0) {
        matrix[r][c] = !matrix[r][c];
      }
    }
  }

  const fmtData = (0b00 << 3) | maskId; // ECC M = 00
  let fmtRem = fmtData;
  for (let i = 0; i < 10; i++) {
    fmtRem = (fmtRem << 1) ^ ((fmtRem >>> 9) * 0x537);
  }
  const fmtBits = ((fmtData << 10) | fmtRem) ^ 0x5412;

  for (let i = 0; i <= 5; i++) matrix[8][i] = ((fmtBits >>> (14 - i)) & 1) === 1;
  matrix[8][7] = ((fmtBits >>> 8) & 1) === 1;
  matrix[8][8] = ((fmtBits >>> 7) & 1) === 1;
  matrix[7][8] = ((fmtBits >>> 6) & 1) === 1;
  for (let i = 9; i < 15; i++) matrix[14 - i][8] = ((fmtBits >>> (14 - i)) & 1) === 1;

  for (let i = 0; i < 8; i++) matrix[8][size - 1 - i] = ((fmtBits >>> i) & 1) === 1;
  for (let i = 8; i < 15; i++) matrix[size - 15 + i][8] = ((fmtBits >>> i) & 1) === 1;

  return matrix;
}
