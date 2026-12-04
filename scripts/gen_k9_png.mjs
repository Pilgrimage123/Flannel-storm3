import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import {
  buildK9FinalGrid,
  K9_LOGICAL_H,
  K9_LOGICAL_W,
  K9_PX_SCALE,
} from "../src/game/graphics/K9SpriteBuilder";

function hexToRgba(hex) {
  if (!hex) return [0, 0, 0, 0];
  let h = hex.replace("#", "");
  if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  const a = h.length === 8 ? parseInt(h.slice(6, 8), 16) : 255;
  return [r, g, b, a];
}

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

function writeK9Frame(frame, filename) {
  const grid = buildK9FinalGrid(frame, "r");
  const outW = K9_LOGICAL_W * K9_PX_SCALE;
  const outH = K9_LOGICAL_H * K9_PX_SCALE;
  const buf = createPng(outW, outH, (x, y) => {
    const gx = Math.floor(x / K9_PX_SCALE);
    const gy = Math.floor(y / K9_PX_SCALE);
    return hexToRgba(grid[gy][gx]);
  });
  const target = path.resolve("public/sprites", filename);
  fs.writeFileSync(target, buf);
  console.log(`Wrote ${target} (${outW}x${outH}, ${buf.length} bytes)`);
}

writeK9Frame(0, "k9.png");
writeK9Frame(1, "k9_1.png");
