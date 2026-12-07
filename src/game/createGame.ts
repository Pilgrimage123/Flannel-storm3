import * as Phaser from "phaser";
import { GameScene } from "./GameScene";

const MIN_DIM = 64;
const FALLBACK_W = 800;
const FALLBACK_H = 600;

let phaserPatched = false;

function clampW(w: unknown): number {
  const n = typeof w === "number" && Number.isFinite(w) ? Math.floor(w) : 0;
  return n >= MIN_DIM ? n : Math.max(MIN_DIM, window.innerWidth || FALLBACK_W);
}

function clampH(h: unknown): number {
  const n = typeof h === "number" && Number.isFinite(h) ? Math.floor(h) : 0;
  return n >= MIN_DIM ? n : Math.max(MIN_DIM, window.innerHeight || FALLBACK_H);
}

function clampScaleSizes(scale: Phaser.Scale.ScaleManager | null | undefined) {
  if (!scale) return;
  if (scale.parentSize && (scale.parentSize.width < MIN_DIM || scale.parentSize.height < MIN_DIM)) {
    scale.parentSize.setSize(clampW(scale.parentSize.width), clampH(scale.parentSize.height));
  }
  if (scale.gameSize && (scale.gameSize.width < MIN_DIM || scale.gameSize.height < MIN_DIM)) {
    scale.gameSize.setSize(clampW(scale.gameSize.width), clampH(scale.gameSize.height));
  }
  if (scale.baseSize && (scale.baseSize.width < MIN_DIM || scale.baseSize.height < MIN_DIM)) {
    scale.baseSize.setSize(clampW(scale.baseSize.width), clampH(scale.baseSize.height));
  }
  if (
    scale.displaySize &&
    (scale.displaySize.width < MIN_DIM || scale.displaySize.height < MIN_DIM)
  ) {
    scale.displaySize.setSize(clampW(scale.displaySize.width), clampH(scale.displaySize.height));
  }
  if (scale.canvas) {
    if (scale.canvas.width < MIN_DIM) scale.canvas.width = clampW(scale.baseSize?.width);
    if (scale.canvas.height < MIN_DIM) scale.canvas.height = clampH(scale.baseSize?.height);
  }
}

function installPhaserZeroSizeGuards() {
  if (phaserPatched) return;
  phaserPatched = true;

  // 1. Guard ScaleManager prototype BEFORE new Phaser.Game(config) runs preBoot() and boot()
  const scaleProto = Phaser.Scale?.ScaleManager?.prototype as unknown as
    | {
        parseConfig?: (
          this: Phaser.Scale.ScaleManager,
          config: Phaser.Types.Core.GameConfig,
        ) => void;
        getParentBounds?: (this: Phaser.Scale.ScaleManager) => boolean;
        updateScale?: (this: Phaser.Scale.ScaleManager) => void;
        refresh?: (
          this: Phaser.Scale.ScaleManager,
          prevW?: number,
          prevH?: number,
        ) => Phaser.Scale.ScaleManager;
      }
    | undefined;

  if (scaleProto) {
    if (typeof scaleProto.getParentBounds === "function") {
      const origGetParentBounds = scaleProto.getParentBounds;
      scaleProto.getParentBounds = function (this: Phaser.Scale.ScaleManager) {
        const changed = origGetParentBounds.call(this);
        if (
          this.parentSize &&
          (this.parentSize.width < MIN_DIM || this.parentSize.height < MIN_DIM)
        ) {
          this.parentSize.setSize(clampW(this.parentSize.width), clampH(this.parentSize.height));
        }
        return changed;
      };
    }

    if (typeof scaleProto.parseConfig === "function") {
      const origParseConfig = scaleProto.parseConfig;
      scaleProto.parseConfig = function (
        this: Phaser.Scale.ScaleManager,
        cfg: Phaser.Types.Core.GameConfig,
      ) {
        origParseConfig.call(this, cfg);
        clampScaleSizes(this);
      };
    }

    if (typeof scaleProto.updateScale === "function") {
      const origUpdateScale = scaleProto.updateScale;
      scaleProto.updateScale = function (this: Phaser.Scale.ScaleManager) {
        clampScaleSizes(this);
        origUpdateScale.call(this);
        clampScaleSizes(this);
      };
    }

    if (typeof scaleProto.refresh === "function") {
      const origRefresh = scaleProto.refresh;
      scaleProto.refresh = function (
        this: Phaser.Scale.ScaleManager,
        prevW?: number,
        prevH?: number,
      ) {
        clampScaleSizes(this);
        return origRefresh.call(this, clampW(prevW), clampH(prevH));
      };
    }
  }

  // 2. Guard RenderTarget prototype so init() and resize() never allocate a 0x0 texture or framebuffer
  const renderTargetProto = Phaser.Renderer?.WebGL?.RenderTarget?.prototype as
    | {
        init?: (width: number, height: number) => void;
        resize?: (width: number, height: number) => unknown;
      }
    | undefined;

  if (renderTargetProto) {
    if (typeof renderTargetProto.init === "function") {
      const origInit = renderTargetProto.init;
      renderTargetProto.init = function (width: number, height: number) {
        return origInit.call(this, clampW(width), clampH(height));
      };
    }
    if (typeof renderTargetProto.resize === "function") {
      const origTargetResize = renderTargetProto.resize;
      renderTargetProto.resize = function (width: number, height: number) {
        return origTargetResize.call(this, clampW(width), clampH(height));
      };
    }
  }

  // 3. Guard WebGLRenderer prototype before TextureEvents.READY triggers WebGLRenderer.boot()
  const webglProto = Phaser.Renderer?.WebGL?.WebGLRenderer?.prototype as
    | (Phaser.Renderer.WebGL.WebGLRenderer & {
        boot?: () => void;
      })
    | undefined;

  if (webglProto) {
    if (typeof webglProto.boot === "function") {
      const origBoot = webglProto.boot;
      webglProto.boot = function (this: Phaser.Renderer.WebGL.WebGLRenderer) {
        clampScaleSizes(this.game?.scale);
        return origBoot.call(this);
      };
    }

    if (typeof webglProto.resize === "function") {
      const origResize = webglProto.resize;
      webglProto.resize = function (
        this: Phaser.Renderer.WebGL.WebGLRenderer,
        width?: number,
        height?: number,
      ) {
        return origResize.call(this, clampW(width), clampH(height));
      };
    }

    if (typeof webglProto.onResize === "function") {
      const origOnResize = webglProto.onResize;
      webglProto.onResize = function (
        this: Phaser.Renderer.WebGL.WebGLRenderer,
        gameSize: Phaser.Structs.Size,
        baseSize: Phaser.Structs.Size,
      ) {
        clampScaleSizes(this.game?.scale);
        return origOnResize.call(this, gameSize, baseSize);
      };
    }

    if (typeof webglProto.createTextureFromSource === "function") {
      const origCreateTexFromSource = webglProto.createTextureFromSource;
      webglProto.createTextureFromSource = function (
        this: Phaser.Renderer.WebGL.WebGLRenderer,
        source: object,
        width: number,
        height: number,
        scaleMode: number,
        forceClamp?: boolean,
      ) {
        const safeWidth = !source ? Math.max(1, Math.floor(width || MIN_DIM)) : width;
        const safeHeight = !source ? Math.max(1, Math.floor(height || MIN_DIM)) : height;
        return origCreateTexFromSource.call(
          this,
          source,
          safeWidth,
          safeHeight,
          scaleMode,
          forceClamp,
        );
      };
    }

    if (typeof webglProto.createFramebuffer === "function") {
      const origCreateFramebuffer = webglProto.createFramebuffer;
      webglProto.createFramebuffer = function (
        this: Phaser.Renderer.WebGL.WebGLRenderer,
        width: number,
        height: number,
        renderTexture: Phaser.Renderer.WebGL.Wrappers.WebGLTextureWrapper,
        addDepthStencilBuffer?: boolean,
      ) {
        const safeWidth = Math.max(1, Math.floor(width || MIN_DIM));
        const safeHeight = Math.max(1, Math.floor(height || MIN_DIM));
        return origCreateFramebuffer.call(
          this,
          safeWidth,
          safeHeight,
          renderTexture,
          addDepthStencilBuffer,
        );
      };
    }
  }

  // 4. Guard WebGLTextureWrapper.prototype.createResource so a 0x0 WebGLTexture is never uploaded
  const texWrapperProto = Phaser.Renderer?.WebGL?.Wrappers?.WebGLTextureWrapper?.prototype as
    | (Phaser.Renderer.WebGL.Wrappers.WebGLTextureWrapper & {
        createResource?: () => void;
      })
    | undefined;

  if (texWrapperProto && typeof texWrapperProto.createResource === "function") {
    const origTexCreateResource = texWrapperProto.createResource;
    texWrapperProto.createResource = function (
      this: Phaser.Renderer.WebGL.Wrappers.WebGLTextureWrapper,
    ) {
      if (!this.pixels) {
        if (this.width < 1) this.width = MIN_DIM;
        if (this.height < 1) this.height = MIN_DIM;
      }
      return origTexCreateResource.call(this);
    };
  }

  // 5. Guard WebGLFramebufferWrapper.prototype.createResource against transient incomplete attachment
  const fbWrapperProto = Phaser.Renderer?.WebGL?.Wrappers?.WebGLFramebufferWrapper?.prototype as
    | (Phaser.Renderer.WebGL.Wrappers.WebGLFramebufferWrapper & {
        createResource?: () => void;
      })
    | undefined;

  if (fbWrapperProto && typeof fbWrapperProto.createResource === "function") {
    const origCreateResource = fbWrapperProto.createResource;
    fbWrapperProto.createResource = function (
      this: Phaser.Renderer.WebGL.Wrappers.WebGLFramebufferWrapper,
    ) {
      if (this.width < 1) (this as { width: number }).width = MIN_DIM;
      if (this.height < 1) (this as { height: number }).height = MIN_DIM;
      if (this.renderTexture && (this.renderTexture.width < 1 || this.renderTexture.height < 1)) {
        this.renderTexture.width = this.width;
        this.renderTexture.height = this.height;
        this.renderTexture.createResource();
      }
      try {
        origCreateResource.call(this);
      } catch {
        // Recover by unbinding framebuffer if the browser context is temporarily hidden/incomplete
        if (this.gl && !this.gl.isContextLost()) {
          this.gl.bindFramebuffer(this.gl.FRAMEBUFFER, null);
        }
      }
    };
  }
}

export function createGame(parentId: string) {
  installPhaserZeroSizeGuards();

  const safeW = clampW(window.innerWidth);
  const safeH = clampH(window.innerHeight);

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: parentId,
    width: safeW,
    height: safeH,
    callbacks: {
      preBoot: (game) => {
        clampScaleSizes(game.scale);
      },
    },
    fps: {
      target: 60,
      min: 15,
      forceSetTimeOut: false,
    },
    audio: {
      noAudio: true,
    },
    physics: {
      default: "arcade",
      arcade: {
        gravity: { x: 0, y: 0 },
        fps: 60,
        fixedStep: true,
        debug: false,
      },
    },
    scene: [GameScene],
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    backgroundColor: "#10160e",
    render: {
      pixelArt: true,
      antialias: false,
      roundPixels: true,
      powerPreference: "high-performance",
      batchSize: 4096,
    },
  };

  const game = new Phaser.Game(config);

  const host = typeof document !== "undefined" ? document.getElementById(parentId) : null;
  if (host && typeof ResizeObserver !== "undefined") {
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        if (width >= MIN_DIM && height >= MIN_DIM && game.isBooted) {
          game.scale.refresh();
        }
      }
    });
    observer.observe(host);
    game.events.once(Phaser.Core.Events.DESTROY, () => {
      observer.disconnect();
    });
  }

  return game;
}
