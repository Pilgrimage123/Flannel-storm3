import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import {
  buildEnemyDamagedGrid,
  buildEnemyFinalGrid,
  ENEMY_PX_SCALE,
} from "../src/game/graphics/EnemySpriteBuilder.ts";

function createPng(width, height, getPixel) {
  const lineSize = 1 + width * 4;
  const rawData = Buffer.alloc(lineSize * height);

  for (let y = 0; y < height; y++) {
    const rowOffset = y * lineSize;
    rawData[rowOffset] = 0;
    for (let x = 0; x < width; x++) {
      const [r, g, b, a] = getPixel(x, y);
      const pxOffset = rowOffset + 1 + x * 4;
      rawData[pxOffset] = r;
      rawData[pxOffset + 1] = g;
      rawData[pxOffset + 2] = b;
      rawData[pxOffset + 3] = a;
    }
  }

  const compressed = zlib.deflateSync(rawData);

  function crc32(buf) {
    let crc = 0xffffffff;
    for (let i = 0; i < buf.length; i++) {
      crc ^= buf[i];
      for (let j = 0; j < 8; j++) {
        crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
      }
    }
    return (crc ^ 0xffffffff) >>> 0;
  }

  function makeChunk(type, data) {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length, 0);
    const typeBuf = Buffer.from(type, "ascii");
    const toCrc = Buffer.concat([typeBuf, data]);
    const crcBuf = Buffer.alloc(4);
    crcBuf.writeUInt32BE(crc32(toCrc), 0);
    return Buffer.concat([len, toCrc, crcBuf]);
  }

  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  return Buffer.concat([
    sig,
    makeChunk("IHDR", ihdr),
    makeChunk("IDAT", compressed),
    makeChunk("IEND", Buffer.alloc(0)),
  ]);
}

function hexToRgba(hex) {
  if (!hex || hex === "none") return [0, 0, 0, 0];
  let h = hex.replace("#", "");
  if (h.length === 3) {
    h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  }
  const r = Number.parseInt(h.slice(0, 2), 16);
  const g = Number.parseInt(h.slice(2, 4), 16);
  const b = Number.parseInt(h.slice(4, 6), 16);
  let a = 255;
  if (h.length === 8) {
    a = Number.parseInt(h.slice(6, 8), 16);
  }
  return [r, g, b, a];
}

function gridToPngBuffer(grid, scale = ENEMY_PX_SCALE) {
  const h = grid.length;
  const w = grid[0].length;
  const outW = w * scale;
  const outH = h * scale;
  return createPng(outW, outH, (x, y) => {
    const lx = Math.floor(x / scale);
    const ly = Math.floor(y / scale);
    return hexToRgba(grid[ly]?.[lx] ?? "");
  });
}

const outDir = path.resolve("public/sprites");

const ENEMIES = [
  { key: "conscript", dmg: false },
  { key: "tiktok", dmg: false },
  { key: "scooter", dmg: false },
  { key: "cart", dmg: true },
  { key: "bukhanka", dmg: true },
  { key: "mtlb", dmg: true },
  { key: "turtle", dmg: true },
  { key: "riot", dmg: true },
  { key: "kamikaze", dmg: false },
  { key: "bear", dmg: true },
  { key: "general", dmg: true },
  { key: "boss", dmg: true },
  { key: "prigozhin", dmg: true },
  { key: "mech", dmg: true },
  { key: "volokov", dmg: true },
];

for (const { key, dmg } of ENEMIES) {
  const facing = key === "boss" ? "l" : "r";
  const g0 = buildEnemyFinalGrid(key, 0, facing);
  const g1 = buildEnemyFinalGrid(key, 1, facing);
  const b0 = gridToPngBuffer(g0);
  const b1 = gridToPngBuffer(g1);
  fs.writeFileSync(path.join(outDir, `${key}.png`), b0);
  fs.writeFileSync(path.join(outDir, `${key}_1.png`), b1);

  if (dmg) {
    const d0 = gridToPngBuffer(buildEnemyDamagedGrid(key, 0, facing));
    const d1 = gridToPngBuffer(buildEnemyDamagedGrid(key, 1, facing));
    fs.writeFileSync(path.join(outDir, `${key}_dmg_0.png`), d0);
    fs.writeFileSync(path.join(outDir, `${key}_dmg_1.png`), d1);
  }
  console.log(
    `Wrote ${key}.png & ${key}_1.png (${g0[0].length * ENEMY_PX_SCALE}x${g0.length * ENEMY_PX_SCALE})`,
  );
}
