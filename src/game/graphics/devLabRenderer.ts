import { buildEnemyDamagedDirectionalPair, buildEnemyDirectionalPair } from "./EnemySpriteBuilder";
import { buildHeroAttachmentCanvas, buildPavelBodyFrame } from "./HeroSpriteBuilder";
import { buildK9DirectionalPair } from "./K9SpriteBuilder";
import { buildFactoryItemSpriteCanvas } from "./SpriteFactory";
import { buildParachuteCanopyCanvas } from "./demoMovieRenderer";
import { buildTerrainSpriteCanvas } from "../systems/TerrainSystem";
import type { DevLabRenderOptions, DevLabSpriteEntry } from "./devLabCatalog";

const canvasCache = new Map<string, HTMLCanvasElement>();

function flipCanvasHorizontal(source: HTMLCanvasElement): HTMLCanvasElement {
  const out = document.createElement("canvas");
  out.width = source.width;
  out.height = source.height;
  const ctx = out.getContext("2d");
  if (!ctx) return out;
  ctx.imageSmoothingEnabled = false;
  ctx.save();
  ctx.translate(out.width, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(source, 0, 0);
  ctx.restore();
  return out;
}

/**
 * Renders (and caches) a pixel-exact offscreen canvas for any DevLabSpriteEntry
 * under the requested pose / frame / facing / damaged options.
 */
export function renderDevLabSpriteCanvas(
  entry: DevLabSpriteEntry,
  options: DevLabRenderOptions,
): HTMLCanvasElement {
  const effectivePose = entry.supportsPoses ? options.heroPose : "idle_0";
  const effectiveFrame: 0 | 1 = entry.supportsFrames ? options.frame : 0;
  const effectiveFacing: "r" | "l" = entry.supportsFacing ? options.facing : "r";
  const effectiveDamaged = entry.supportsDamaged && options.damaged;

  const cacheKey = `${entry.id}|${effectivePose}|${effectiveFrame}|${effectiveFacing}|${effectiveDamaged ? 1 : 0}`;
  const cached = canvasCache.get(cacheKey);
  if (cached) return cached;

  let canvas: HTMLCanvasElement;
  switch (entry.source.kind) {
    case "hero-body": {
      const raw = buildPavelBodyFrame(effectivePose, entry.source.isLoud);
      canvas = effectiveFacing === "l" ? flipCanvasHorizontal(raw) : raw;
      break;
    }
    case "hero-attachment": {
      const key =
        effectiveFrame === 1 && entry.source.frame1Key ? entry.source.frame1Key : entry.source.key;
      const raw = buildHeroAttachmentCanvas(key);
      canvas = effectiveFacing === "l" ? flipCanvasHorizontal(raw) : raw;
      break;
    }
    case "hero-parachute": {
      const raw = buildParachuteCanopyCanvas();
      canvas = effectiveFacing === "l" ? flipCanvasHorizontal(raw) : raw;
      break;
    }
    case "enemy": {
      const pair = effectiveDamaged
        ? buildEnemyDamagedDirectionalPair(entry.source.key, effectiveFrame)
        : buildEnemyDirectionalPair(entry.source.key, effectiveFrame);
      canvas = effectiveFacing === "l" ? pair.l : pair.r;
      break;
    }
    case "k9": {
      const pair = buildK9DirectionalPair(effectiveFrame);
      canvas = effectiveFacing === "l" ? pair.l : pair.r;
      break;
    }
    case "factory": {
      const key =
        effectiveDamaged && entry.source.damagedKey
          ? entry.source.damagedKey
          : effectiveFrame === 1 && entry.source.frame1Key
            ? entry.source.frame1Key
            : entry.source.key;
      const raw = buildFactoryItemSpriteCanvas(key);
      canvas = effectiveFacing === "l" ? flipCanvasHorizontal(raw) : raw;
      break;
    }
    case "terrain": {
      const key =
        effectiveFrame === 1 && entry.source.frame1Key ? entry.source.frame1Key : entry.source.key;
      const raw = buildTerrainSpriteCanvas(key);
      canvas = effectiveFacing === "l" ? flipCanvasHorizontal(raw) : raw;
      break;
    }
  }

  canvasCache.set(cacheKey, canvas);
  return canvas;
}
