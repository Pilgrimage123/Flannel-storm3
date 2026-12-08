export class Synth {
  muted = false;
  private ctx: AudioContext | null = null;
  private gemPitchIdx = 0;
  private lastGemTime = 0;
  private timers: number[] = [];
  private pulseTimer: number | null = null;
  private metalStep = 0;

  // C major / pentatonic ascending frequencies for dopamine pickups
  private readonly gemScale = [
    523.25, // C5
    587.33, // D5
    659.25, // E5
    783.99, // G5
    880.0, // A5
    1046.5, // C6
    1174.66, // D6
    1318.51, // E6
    1567.98, // G6
    1760.0, // A6
    2093.0, // C7
  ];

  ensure() {
    if (typeof window === "undefined") return;
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    if (!this.ctx || this.ctx.state === "closed") {
      try {
        this.ctx = new AC();
        this.ctx.onstatechange = () => {
          if (this.ctx?.state === "closed") {
            this.ctx = null;
          }
        };
      } catch {
        this.ctx = null;
        return;
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      void this.ctx.resume().catch(() => {});
    }
  }

  private tone(freq: number, dur: number, type: OscillatorType, gain: number, slideTo?: number) {
    if (this.muted || !this.ctx || this.ctx.state === "closed") return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const amp = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
      amp.gain.setValueAtTime(gain, t);
      amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(amp);
      amp.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    } catch {
      // Ignore audio node creation errors if context state changed
    }
  }

  private noise(dur: number, gain: number, cutoff: number, slideCutoff = 140) {
    if (this.muted || !this.ctx || this.ctx.state === "closed") return;
    try {
      const t = this.ctx.currentTime;
      const length = Math.floor(this.ctx.sampleRate * dur);
      const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
      const src = this.ctx.createBufferSource();
      src.buffer = buffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(cutoff, t);
      filter.frequency.exponentialRampToValueAtTime(slideCutoff, t + dur);
      const amp = this.ctx.createGain();
      amp.gain.setValueAtTime(gain, t);
      amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(filter);
      filter.connect(amp);
      amp.connect(this.ctx.destination);
      src.start(t);
    } catch {
      // Ignore audio node creation errors if context state changed
    }
  }

  private lastBoomTime = 0;
  private lastCritTime = 0;
  private lastShootTime = 0;
  private lastStyleBoomTime = 0;
  private lastPanicTime = 0;
  private lastBloomTime = 0;
  private lastVulcanTime = 0;
  private lastVanityTickTime = 0;

  shoot() {
    const now = typeof performance !== "undefined" ? performance.now() : Date.now();
    if (now - this.lastShootTime < 28) return;
    this.lastShootTime = now;
    this.tone(260, 0.06, "square", 0.05, 90);
    this.noise(0.05, 0.06, 2200);
  }

  suppressedShoot() {
    const now = typeof performance !== "undefined" ? performance.now() : Date.now();
    if (now - this.lastShootTime < 40) return;
    this.lastShootTime = now;
    this.tone(175, 0.045, "triangle", 0.036, 78);
    this.noise(0.045, 0.042, 1350, 380);
  }

  tracer() {
    this.tone(480, 0.04, "sawtooth", 0.04, 180);
    this.noise(0.03, 0.04, 2800);
  }

  boom(heavy = false) {
    const now = typeof performance !== "undefined" ? performance.now() : Date.now();
    if (!heavy && now - this.lastBoomTime < 40) return;
    this.lastBoomTime = now;
    const jitter = 0.88 + Math.random() * 0.24;
    if (heavy) {
      this.noise(0.55, 0.28, 900 * jitter, 60);
      this.tone(140 * jitter, 0.45, "sawtooth", 0.16, 32);
      this.tone(70 * jitter, 0.5, "sine", 0.22, 28);
    } else {
      this.noise(0.32, 0.17, 620 * jitter, 120);
      this.tone(92 * jitter, 0.28, "sawtooth", 0.065, 38);
    }
  }

  explodeSound(style: string, scale = 1) {
    const now = typeof performance !== "undefined" ? performance.now() : Date.now();
    const isMajor =
      style === "armor" ||
      style === "artillery" ||
      style === "inflatable" ||
      style === "ambush" ||
      style === "finale" ||
      style === "firework" ||
      style === "nuke";
    if (!isMajor && now - this.lastStyleBoomTime < 38) return;
    this.lastStyleBoomTime = now;

    const j = 0.86 + Math.random() * 0.28;
    const vol = Math.min(1.25, 0.82 + scale * 0.15);

    if (style === "armor") {
      // Heavy tank cook-off: deep hull rupture + metallic turret clang + ammo crackles
      this.noise(0.62, 0.28 * vol, 1100 * j, 55);
      this.tone(135 * j, 0.48, "sawtooth", 0.17 * vol, 26);
      this.tone(68 * j, 0.56, "sine", 0.24 * vol, 24);
      this.tone(620 * j, 0.18, "triangle", 0.11, 210);
      if (typeof window !== "undefined") {
        for (let i = 1; i <= 2; i++) {
          const id = window.setTimeout(() => {
            const cj = 0.85 + Math.random() * 0.35;
            this.noise(0.18, 0.14, 1500 * cj, 180);
            this.tone(160 * cj, 0.14, "square", 0.07, 45);
            this.timers = this.timers.filter((t) => t !== id);
          }, i * 95);
          this.timers.push(id);
        }
      }
      return;
    }

    if (style === "vehicle") {
      // Fuel tank ignition whoosh + gritty punch
      this.noise(0.45, 0.23 * vol, 950 * j, 90);
      this.tone(115 * j, 0.36, "sawtooth", 0.12 * vol, 34);
      this.tone(320 * j, 0.14, "square", 0.06, 95);
      return;
    }

    if (style === "artillery") {
      // Earth-shaking 155mm crack + deep sub-bass rumble
      this.noise(0.6, 0.27 * vol, 1450 * j, 50);
      this.tone(155 * j, 0.42, "triangle", 0.19 * vol, 28);
      this.tone(62 * j, 0.58, "sine", 0.25 * vol, 22);
      return;
    }

    if (style === "shrapnel") {
      // Snappy FPV / rocket crack + electric buzz
      this.noise(0.24, 0.18 * vol, 2100 * j, 240);
      this.tone(420 * j, 0.12, "sawtooth", 0.08 * vol, 85);
      this.tone(980 * j, 0.07, "square", 0.05, 320);
      return;
    }

    if (style === "inflatable") {
      // Comical giant rubber balloon POP + deflating squeal + snaps
      this.tone(860 * j, 0.26, "sine", 0.16, 95);
      this.noise(0.28, 0.24, 1800 * j, 220);
      this.tone(1320 * j, 0.18, "triangle", 0.09, 280);
      if (typeof window !== "undefined") {
        const id = window.setTimeout(() => {
          this.tone(680, 0.22, "sawtooth", 0.08, 160);
          this.noise(0.18, 0.15, 1400, 300);
          this.timers = this.timers.filter((t) => t !== id);
        }, 110);
        this.timers.push(id);
      }
      return;
    }

    if (style === "ambush") {
      this.ambush();
      return;
    }

    if (style === "finale") {
      this.noise(0.75, 0.3, 1200 * j, 45);
      this.tone(110 * j, 0.65, "sawtooth", 0.22, 24);
      this.tone(55 * j, 0.72, "sine", 0.26, 20);
      return;
    }

    if (style === "nuke") {
      // Tactical Small Atomic Explosion: deep seismic bass drop + thermal crack + Geiger clicks
      this.noise(0.85, 0.32 * vol, 1400 * j, 38);
      this.tone(95 * j, 0.78, "sine", 0.28 * vol, 20);
      this.tone(160 * j, 0.52, "sawtooth", 0.16 * vol, 28);
      if (typeof window !== "undefined") {
        const clickDelays = [110, 175, 250, 340, 440];
        clickDelays.forEach((delay) => {
          const id = window.setTimeout(() => {
            this.tone(1850 + Math.random() * 900, 0.025, "square", 0.05, 920);
            this.timers = this.timers.filter((t) => t !== id);
          }, delay);
          this.timers.push(id);
        });
      }
      return;
    }

    if (style === "firework") {
      this.noise(0.32, 0.18, 2400 * j, 360);
      this.tone(1100 * j, 0.14, "sine", 0.08, 420);
      this.tone(1680 * j, 0.11, "triangle", 0.06, 760);
      return;
    }

    // Standard infantry pop with randomized pitch so consecutive kills sound crisp & varied
    this.noise(0.28, 0.16 * vol, 720 * j, 130);
    this.tone(105 * j, 0.22, "sawtooth", 0.07 * vol, 36);
  }

  stealth() {
    this.tone(520, 0.14, "sine", 0.07, 180);
    this.tone(260, 0.2, "triangle", 0.05, 120);
  }

  ambush() {
    // Nuclear Article 5 bass drop & explosive blast
    this.boom(true);
    // Sub-bass sweep
    this.tone(180, 0.55, "sine", 0.28, 30);
    // Siren riser chord
    this.tone(330, 0.2, "sawtooth", 0.08, 660);
    this.tone(440, 0.22, "square", 0.08, 880);
    this.tone(554, 0.25, "square", 0.07, 1108);
  }

  crit() {
    const now = typeof performance !== "undefined" ? performance.now() : Date.now();
    if (now - this.lastCritTime < 45) return;
    this.lastCritTime = now;
    // Satisfying high-tier metallic ping
    this.tone(1480, 0.08, "triangle", 0.09, 1200);
    this.tone(2960, 0.05, "sine", 0.07);
  }

  pickup() {
    const now = typeof performance !== "undefined" ? performance.now() : Date.now();
    if (now - this.lastGemTime > 800) {
      this.gemPitchIdx = 0;
    } else {
      this.gemPitchIdx = (this.gemPitchIdx + 1) % this.gemScale.length;
    }
    this.lastGemTime = now;

    const freq = this.gemScale[this.gemPitchIdx] ?? 880;
    this.tone(freq, 0.08, "sine", 0.07);
    this.tone(freq * 1.5, 0.04, "triangle", 0.03);
  }

  beerRage() {
    // Triumphant heavy guitar-like power riff
    const chords = [
      [220, 330, 440],
      [293, 440, 587],
      [370, 554, 740],
      [440, 659, 880],
    ];
    chords.forEach((chord, i) => {
      const id = window.setTimeout(() => {
        chord.forEach((f) => this.tone(f, 0.18, "sawtooth", 0.06));
        this.noise(0.12, 0.08, 800);
        this.timers = this.timers.filter((t) => t !== id);
      }, i * 90);
      this.timers.push(id);
    });
  }

  combo(tier: number) {
    if (this.muted || typeof window === "undefined") return;
    const baseFreq = 440 + Math.min(tier, 5) * 110;
    [baseFreq, baseFreq * 1.25, baseFreq * 1.5, baseFreq * 2].forEach((f, i) => {
      const id = window.setTimeout(() => {
        this.tone(f, 0.12, "square", 0.06);
        this.timers = this.timers.filter((t) => t !== id);
      }, i * 60);
      this.timers.push(id);
    });
  }

  reroll() {
    this.noise(0.15, 0.07, 1400);
    this.tone(360, 0.1, "sine", 0.05, 540);
  }

  level() {
    if (this.muted || typeof window === "undefined") return;
    [523, 659, 784, 1046, 1318].forEach((f, i) => {
      const id = window.setTimeout(() => {
        this.tone(f, 0.14, "square", 0.06);
        this.timers = this.timers.filter((t) => t !== id);
      }, i * 65);
      this.timers.push(id);
    });
  }

  hurt() {
    this.tone(150, 0.12, "square", 0.08, 60);
    this.noise(0.1, 0.08, 400);
  }

  pop() {
    this.tone(900, 0.22, "sine", 0.09, 110);
    this.noise(0.2, 0.08, 1200);
  }

  fanfare() {
    if (this.muted || typeof window === "undefined") return;
    [392, 523, 659, 784, 1046].forEach((f, i) => {
      const id = window.setTimeout(() => {
        this.tone(f, 0.16, "triangle", 0.07);
        this.timers = this.timers.filter((t) => t !== id);
      }, i * 85);
      this.timers.push(id);
    });
  }

  moto() {
    this.noise(0.3, 0.08, 500);
    this.tone(85, 0.3, "sawtooth", 0.07, 50);
  }

  panic() {
    const now = typeof performance !== "undefined" ? performance.now() : Date.now();
    if (now - this.lastPanicTime < 140) return;
    this.lastPanicTime = now;
    // Comical 16-bit warbling panic slide-whistle yelp
    this.tone(540, 0.11, "triangle", 0.075, 980);
    if (typeof window !== "undefined") {
      const id = window.setTimeout(() => {
        this.tone(920, 0.14, "sine", 0.065, 380);
        this.timers = this.timers.filter((t) => t !== id);
      }, 85);
      this.timers.push(id);
    }
  }

  bloom() {
    const now = typeof performance !== "undefined" ? performance.now() : Date.now();
    if (now - this.lastBloomTime < 240) return;
    this.lastBloomTime = now;
    this.noise(0.09, 0.045, 2200, 900);
    this.tone(587.33, 0.09, "triangle", 0.045, 783.99);
  }

  siren() {
    if (this.muted || typeof window === "undefined") return;
    // Ominous air raid / boss siren
    this.tone(300, 0.4, "sawtooth", 0.12, 600);
    const id = window.setTimeout(() => {
      this.tone(600, 0.45, "sawtooth", 0.12, 280);
      this.timers = this.timers.filter((t) => t !== id);
    }, 400);
    this.timers.push(id);
  }

  prigozhinRoar() {
    if (this.muted || typeof window === "undefined") return;
    this.noise(0.65, 0.28, 450, 80);
    this.tone(85, 0.7, "sawtooth", 0.24, 40);
    this.tone(55, 0.8, "square", 0.2, 30);
  }

  mechRoar() {
    if (this.muted || typeof window === "undefined") return;
    // Colossal hydraulic mech war-horn + servo whine
    this.noise(0.55, 0.26, 620, 90);
    this.tone(72, 0.65, "sawtooth", 0.22, 38);
    this.tone(144, 0.5, "square", 0.14, 96);
  }

  vulcanBurst() {
    const now = typeof performance !== "undefined" ? performance.now() : Date.now();
    if (now - this.lastVulcanTime < 45) return;
    this.lastVulcanTime = now;
    this.tone(190, 0.045, "sawtooth", 0.06, 95);
    this.noise(0.04, 0.075, 2600, 420);
  }

  nukeAlarm() {
    if (this.muted || typeof window === "undefined") return;
    // Urgent tactical nuclear launch klaxon double-pulse
    this.tone(740, 0.16, "sawtooth", 0.11, 520);
    const id = window.setTimeout(() => {
      this.tone(880, 0.2, "sawtooth", 0.11, 460);
      this.timers = this.timers.filter((t) => t !== id);
    }, 180);
    this.timers.push(id);
  }

  mechStomp() {
    if (this.muted) return;
    this.noise(0.42, 0.26, 520, 42);
    this.tone(82, 0.44, "sine", 0.26, 22);
    this.tone(130, 0.28, "triangle", 0.14, 36);
  }

  victory() {
    if (this.muted || typeof window === "undefined") return;
    // Triumphant glorious fanfare (C - E - G - C - G - C)
    const melody = [
      { f: 523, d: 0.18, pause: 0 },
      { f: 659, d: 0.18, pause: 140 },
      { f: 784, d: 0.24, pause: 280 },
      { f: 1046, d: 0.45, pause: 450 },
      { f: 784, d: 0.2, pause: 820 },
      { f: 1046, d: 0.7, pause: 980 },
    ];
    melody.forEach((note) => {
      const id = window.setTimeout(() => {
        this.tone(note.f, note.d, "square", 0.14);
        this.tone(note.f * 0.5, note.d, "triangle", 0.1);
        this.timers = this.timers.filter((t) => t !== id);
      }, note.pause);
      this.timers.push(id);
    });
  }

  /** Iconic howling "Stalin's Organ" Katyusha rocket screech */
  katyushaBarrage() {
    if (this.muted) return;
    this.tone(620, 0.34, "sawtooth", 0.15, 1480);
    this.tone(310, 0.38, "square", 0.11, 920);
    this.noise(0.28, 0.18, 1400, 320);
  }

  /** Heavy tobacco smoke exhale & wolf snarl for General Volokov's blinding smoke clouds */
  smokePuff() {
    if (this.muted) return;
    this.noise(0.36, 0.22, 650, 180);
    this.tone(240, 0.28, "triangle", 0.14, 130);
  }

  /** Classic cartoon double-honk horn ("BEEP BEEP!") telegraphing Volokov's Katyusha drift charge */
  truckHorn() {
    if (this.muted || typeof window === "undefined") return;
    this.tone(420, 0.12, "sawtooth", 0.14, 410);
    this.tone(525, 0.12, "square", 0.1, 515);
    const id = window.setTimeout(() => {
      this.tone(420, 0.18, "sawtooth", 0.15, 395);
      this.tone(525, 0.18, "square", 0.11, 495);
      this.timers = this.timers.filter((t) => t !== id);
    }, 150);
    this.timers.push(id);
  }

  /** Enraged "Ну, погоди!" wolf snarl & whistle for Stage 2 dismount and Wolf Pounce */
  wolfGrowl() {
    if (this.muted || typeof window === "undefined") return;
    this.tone(185, 0.26, "sawtooth", 0.16, 92);
    this.noise(0.24, 0.18, 950, 260);
    const id = window.setTimeout(() => {
      this.tone(760, 0.16, "sine", 0.1, 1180);
      this.timers = this.timers.filter((t) => t !== id);
    }, 110);
    this.timers.push(id);
  }

  /** Cartoon Decoy Drift Crash impact + dizzy descending warble when Volokov is staggered */
  volokovCrash() {
    if (this.muted || typeof window === "undefined") return;
    this.boom(true);
    this.noise(0.32, 0.24, 1200, 180);
    const notes = [880, 740, 620, 520];
    notes.forEach((f, i) => {
      const id = window.setTimeout(
        () => {
          this.tone(f, 0.11, "triangle", 0.11, f * 0.85);
          this.timers = this.timers.filter((t) => t !== id);
        },
        90 + i * 75,
      );
      this.timers.push(id);
    });
  }

  /** Crisp wind-blast dispersal when Article 5 Ambush clears cigarette smoke clouds */
  smokeClear() {
    if (this.muted) return;
    this.noise(0.26, 0.16, 2200, 680);
    this.tone(360, 0.16, "sine", 0.08, 720);
  }

  /** Eerie warbling Slavic witch cackle for Baba Yaga spawn & attacks */
  witchCackle() {
    if (this.muted || typeof window === "undefined") return;
    const notes = [680, 920, 610, 840, 520];
    notes.forEach((f, i) => {
      const id = window.setTimeout(() => {
        this.tone(f, 0.09, "sawtooth", 0.095, f * 0.78);
        this.tone(f * 1.5, 0.06, "triangle", 0.055, f * 1.15);
        this.timers = this.timers.filter((t) => t !== id);
      }, i * 75);
      this.timers.push(id);
    });
  }

  /** Rumbling earth creak & foliage rustle when Living Maze Trees erupt around Pavel */
  rootErupt() {
    if (this.muted) return;
    this.noise(0.42, 0.22, 620, 110);
    this.tone(110, 0.36, "sawtooth", 0.14, 58);
    this.tone(240, 0.24, "triangle", 0.09, 130);
  }

  /** Crisp wooden crunch & splinter burst when Pavel chops or Article-5 blasts Living Maze Trees */
  timberBreak() {
    if (this.muted) return;
    this.noise(0.24, 0.22, 1950, 260);
    this.tone(210, 0.14, "square", 0.11, 68);
    this.tone(420, 0.09, "triangle", 0.08, 150);
  }

  /** Supersonic mortar whistle & broom whoosh for Baba Yaga's high-speed swoop */
  mortarSwoop() {
    if (this.muted) return;
    this.tone(740, 0.32, "sine", 0.12, 260);
    this.noise(0.28, 0.16, 1700, 340);
  }

  /** Heavy timber-and-steel chicken-leg stomp shockwave for Stage 2 Izbushka MK-Z */
  hutStomp() {
    if (this.muted) return;
    this.noise(0.48, 0.28, 640, 48);
    this.tone(88, 0.44, "sine", 0.26, 24);
    this.tone(195, 0.22, "sawtooth", 0.13, 52);
  }

  /** Sudden comic record-scratch drop + dramatic Act II plot-twist brass sting */
  plotTwistReveal() {
    if (this.muted || typeof window === "undefined") return;
    this.noise(0.18, 0.22, 2800, 320);
    this.tone(540, 0.16, "sawtooth", 0.12, 110);
    const notes = [196.0, 233.08, 293.66, 392.0];
    notes.forEach((f, idx) => {
      const id = window.setTimeout(
        () => {
          this.tone(f, 0.26, "sawtooth", 0.085, f * 0.99);
          this.tone(f * 0.5, 0.28, "square", 0.065);
          this.timers = this.timers.filter((t) => t !== id);
        },
        130 + idx * 72,
      );
      this.timers.push(id);
    });
  }

  /** Rapid 90s Neo-Geo / Sega 16-bit coin-tally & pitch-climbing arpeggio ping */
  vanityLevelTick(stepIndex: number, feverTier = 1) {
    if (this.muted) return;
    const now = typeof performance !== "undefined" ? performance.now() : Date.now();
    const minGap = feverTier >= 3 ? 32 : 42;
    if (now - this.lastVanityTickTime < minGap) return;
    this.lastVanityTickTime = now;
    const scale = [
      523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51, 1567.98, 1760.0, 2093.0,
      2349.32,
    ];
    const idx = Math.max(0, Math.floor(stepIndex));
    const note = scale[idx % scale.length] ?? 1046.5;
    const octaveLift = 1 + Math.min(0.55, Math.floor(idx / scale.length) * 0.12);
    const freq = note * octaveLift;
    // Detuned dual-oscillator 90s FM arcade bell + punchy bass tick
    this.tone(freq, 0.068, "square", 0.052, freq * 1.08);
    this.tone(freq * 1.5, 0.048, "triangle", 0.032);
    if (feverTier >= 2) {
      this.tone(freq * 0.5, 0.05, "sawtooth", 0.028);
    }
  }

  /** Bombastic 90s Capcom/SNK brass power-chord stab when Pavel crosses a Vanity Rank Tier */
  vanityRankUp() {
    if (this.muted || typeof window === "undefined") return;
    const stab = [261.63, 329.63, 392.0, 523.25, 659.25];
    for (const f of stab) {
      this.tone(f, 0.24, "sawtooth", 0.055, f * 1.015);
    }
    this.noise(0.14, 0.14, 3400, 620);
    const id = window.setTimeout(() => {
      this.tone(1046.5, 0.26, "square", 0.075, 1174.66);
      this.tone(1567.98, 0.22, "triangle", 0.055);
      this.timers = this.timers.filter((t) => t !== id);
    }, 95);
    this.timers.push(id);
  }

  /** Heavy arcade rubber-stamp slam thud + snare crack for the 0% COMBAT EFFECT seal */
  vanityStampSlam() {
    if (this.muted) return;
    this.tone(125, 0.22, "sine", 0.24, 32);
    this.tone(220, 0.12, "square", 0.09, 55);
    this.noise(0.18, 0.22, 1900, 180);
  }

  /** Booming 90s "STAGE CLEAR / NEW RECORD!!" arcade climax chord + sparkle arpeggio */
  vanityCrescendo() {
    if (this.muted || typeof window === "undefined") return;
    this.vanityStampSlam();
    const chord = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
    chord.forEach((freq, i) => {
      const id = window.setTimeout(
        () => {
          this.tone(freq, 0.34, "sawtooth", 0.068);
          this.tone(freq * 0.5, 0.3, "square", 0.048);
          this.tone(freq * 2, 0.16, "triangle", 0.036);
          this.timers = this.timers.filter((t) => t !== id);
        },
        40 + i * 48,
      );
      this.timers.push(id);
    });
  }

  /** Punchy 90s arcade stat-bar lock-in tick + mini bass slam for staggered Beat 2 fills */
  vanityStatBarSlam(statIndex: number) {
    if (this.muted) return;
    const notes = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
    const freq = notes[Math.max(0, statIndex) % notes.length] ?? 659.25;
    this.tone(freq, 0.085, "square", 0.07, freq * 1.25);
    this.tone(140, 0.09, "triangle", 0.11, 55);
  }

  /** Comical 2-note rubbery boing when Czech Republic Popularity slams into its 52% ceiling */
  vanityPopularityBoing() {
    if (this.muted || typeof window === "undefined") return;
    this.tone(420, 0.12, "triangle", 0.09, 260);
    const id = window.setTimeout(() => {
      this.tone(240, 0.14, "sawtooth", 0.065, 310);
      this.timers = this.timers.filter((t) => t !== id);
    }, 90);
    this.timers.push(id);
  }

  /** Heroic 90s challenger-style unlock fanfare for Beat 3 Arsenal & Hostile Intel cards */
  vanityUnlockFanfare(isArsenal = true) {
    if (this.muted || typeof window === "undefined") return;
    const notes = isArsenal
      ? [392.0, 523.25, 659.25, 783.99, 1046.5]
      : [329.63, 440.0, 554.37, 659.25];
    notes.forEach((f, i) => {
      const id = window.setTimeout(() => {
        this.tone(f, 0.22, "sawtooth", 0.085);
        this.tone(f * 0.5, 0.22, "square", 0.055);
        this.timers = this.timers.filter((t) => t !== id);
      }, i * 55);
      this.timers.push(id);
    });
    this.noise(0.16, 0.14, 2400, 380);
  }

  /** Imperial Baroque brass fanfare + mechanical servo roar for Kateřina II. (CARS-BOT 3000) */
  catherineIntro() {
    if (this.muted || typeof window === "undefined") return;
    const notes = [293.66, 369.99, 440, 587.33, 554.37, 587.33];
    notes.forEach((f, i) => {
      const id = window.setTimeout(() => {
        this.tone(f, 0.19, "sawtooth", 0.11);
        this.tone(f * 0.5, 0.22, "square", 0.08);
        this.timers = this.timers.filter((t) => t !== id);
      }, i * 95);
      this.timers.push(id);
    });
    this.noise(0.45, 0.22, 680, 110);
  }

  /** High-voltage scepter charge hum telegraphing Gubernátorský hněv laser */
  laserCharge() {
    if (this.muted) return;
    this.tone(240, 0.72, "sawtooth", 0.09, 1320);
    this.tone(480, 0.72, "sine", 0.06, 1760);
  }

  /** Searing crimson laser sweep crackle */
  laserSweep() {
    if (this.muted) return;
    this.tone(860, 0.48, "sawtooth", 0.12, 340);
    this.noise(0.46, 0.18, 2800, 620);
  }

  /** Ornate Fabergé cluster egg detonation pop + crystal chime */
  fabergePop() {
    if (this.muted) return;
    this.noise(0.24, 0.18, 1900, 260);
    this.tone(1180, 0.12, "triangle", 0.09, 420);
    this.tone(1760, 0.09, "sine", 0.06, 880);
  }

  /** Dramatic mechanical phase overdrive shift + steam blast */
  phaseShift() {
    if (this.muted) return;
    this.boom(true);
    this.tone(180, 0.55, "sawtooth", 0.16, 620);
    this.noise(0.48, 0.24, 1600, 220);
  }

  /** Metallic crunch + gear-jamming short-circuit when Pavel saboteurs Catherine's exposed gears */
  gearSabotageStun() {
    if (this.muted || typeof window === "undefined") return;
    this.boom(true);
    this.tone(1320, 0.14, "square", 0.12, 220);
    const notes = [980, 740, 520, 340];
    notes.forEach((f, i) => {
      const id = window.setTimeout(
        () => {
          this.tone(f, 0.12, "sawtooth", 0.09, f * 0.7);
          this.timers = this.timers.filter((t) => t !== id);
        },
        60 + i * 70,
      );
      this.timers.push(id);
    });
  }

  /** Allied Cyber-Tractor horn + pneumatic tow-hook latch */
  tractorHook() {
    if (this.muted || typeof window === "undefined") return;
    this.tone(280, 0.15, "sawtooth", 0.12, 320);
    this.tone(560, 0.12, "square", 0.08, 920);
    const id = window.setTimeout(() => {
      this.tone(880, 0.16, "triangle", 0.1, 440);
      this.noise(0.14, 0.12, 2200, 420);
      this.timers = this.timers.filter((t) => t !== id);
    }, 120);
    this.timers.push(id);
  }

  /** Bright sunflower seed pickup chime */
  seedPickup() {
    if (this.muted) return;
    this.tone(660, 0.09, "triangle", 0.08, 990);
    this.tone(1320, 0.08, "sine", 0.06, 1760);
  }

  /** Resonant blue-gold Resistance Shield absorption clang */
  shieldBlock() {
    if (this.muted) return;
    this.tone(520, 0.18, "sine", 0.14, 1180);
    this.tone(1040, 0.15, "triangle", 0.1, 660);
    this.noise(0.14, 0.14, 2400, 520);
  }

  /** Heavy blacksmith-forge metallic clinking of dozens of medals on every Kadyrov footstep */
  medalClink() {
    if (this.muted) return;
    const j = 0.92 + Math.random() * 0.16;
    this.tone(1680 * j, 0.06, "triangle", 0.055, 1340 * j);
    this.tone(2420 * j, 0.05, "sine", 0.04, 1920 * j);
    this.tone(920 * j, 0.045, "square", 0.025, 680 * j);
  }

  /** Booming reverberant "DON!" brain-rot soundwave blast */
  donShout() {
    if (this.muted) return;
    this.tone(240, 0.28, "sawtooth", 0.15, 115);
    this.tone(480, 0.22, "square", 0.09, 220);
    this.noise(0.2, 0.14, 1400, 260);
  }

  /** Descending electric lockout chime when Kadyrov's Cybertruck is remotely disabled by manufacturer */
  cybertruckBrick() {
    if (this.muted || typeof window === "undefined") return;
    const notes = [880, 622, 440, 220];
    notes.forEach((f, i) => {
      const id = window.setTimeout(() => {
        this.tone(f, 0.14, "square", 0.1, f * 0.85);
        this.timers = this.timers.filter((t) => t !== id);
      }, i * 85);
      this.timers.push(id);
    });
    this.noise(0.28, 0.18, 1800, 240);
  }

  /** Classic cartoon slip-whistle + heavy armor thud when Kadyrov slips on his Prada boots */
  pradaSlip() {
    if (this.muted || typeof window === "undefined") return;
    this.tone(420, 0.18, "sine", 0.12, 1380);
    const id = window.setTimeout(() => {
      this.boom(false);
      this.medalClink();
      this.timers = this.timers.filter((t) => t !== id);
    }, 175);
    this.timers.push(id);
  }

  /** Crisp glass-bubble shatter pop when a 1-hit Tactical Pushup Ego Shield layer breaks */
  egoShieldPop() {
    if (this.muted) return;
    this.tone(1360, 0.09, "triangle", 0.1, 460);
    this.noise(0.08, 0.1, 3200, 750);
  }

  /** Comical rubber-balloon squeak + air-leak hiss on each hit against the Inflatable Tsar-Tank */
  balloonSqueak() {
    if (this.muted) return;
    const j = 0.92 + Math.random() * 0.2;
    this.tone(1180 * j, 0.14, "sine", 0.12, 540 * j);
    this.tone(1620 * j, 0.09, "triangle", 0.075, 820 * j);
    this.noise(0.18, 0.14, 3400 * j, 920);
  }

  /** Goofy squeaky toy "BOING / POP!" when the terrifying OMEGA CANNON shoots a harmless foam ball */
  foamPop() {
    if (this.muted) return;
    this.tone(360, 0.14, "sine", 0.12, 920);
    this.tone(720, 0.1, "triangle", 0.08, 420);
    this.noise(0.06, 0.07, 1900, 520);
  }

  /** Crisp steel whoosh for Throwing Rambo Knife */
  knifeThrow() {
    if (this.muted) return;
    const j = 0.94 + Math.random() * 0.14;
    this.noise(0.08, 0.085, 4200 * j, 1600);
    this.tone(920 * j, 0.07, "triangle", 0.07, 460 * j);
  }

  /** Sharp close-range neck-snap crack for Spy Special Move */
  neckSnap() {
    if (this.muted) return;
    this.noise(0.055, 0.16, 2600, 700);
    this.tone(240, 0.065, "square", 0.11, 88);
    this.tone(540, 0.035, "sawtooth", 0.08, 190);
  }

  /** Resonant polearm stab / banner swipe for Presidential Flagpole */
  flagSwipe() {
    if (this.muted) return;
    const j = 0.95 + Math.random() * 0.1;
    this.noise(0.11, 0.1, 1800 * j, 620);
    this.tone(320 * j, 0.11, "triangle", 0.09, 175 * j);
  }

  /** Crisp high-snap 9mm crack for CZ 75 "Shadow" */
  cz75Shot() {
    if (this.muted) return;
    const now = typeof performance !== "undefined" ? performance.now() : Date.now();
    if (now - this.lastShootTime < 28) return;
    this.lastShootTime = now;
    this.tone(420, 0.048, "square", 0.055, 130);
    this.noise(0.04, 0.065, 2900, 650);
  }

  /** Punchy twin-14.5mm AA flak airburst pop for MR-2 Viktor */
  viktorFlak() {
    if (this.muted) return;
    const j = 0.94 + Math.random() * 0.12;
    this.tone(185 * j, 0.12, "sawtooth", 0.11, 62);
    this.noise(0.14, 0.14, 1650 * j, 240);
  }

  /** Sweeping NATO plasma hum for Laser-Eyed Pavel */
  pavelEyeLaser() {
    if (this.muted) return;
    this.tone(520, 0.28, "sawtooth", 0.08, 860);
    this.tone(260, 0.3, "sine", 0.09, 430);
  }

  /** Swirling soapy centrifuge hum for Spin-Cycle Singularity */
  vortexHum() {
    if (this.muted) return;
    this.tone(140, 0.22, "triangle", 0.08, 280);
    this.noise(0.24, 0.08, 1200, 320);
  }

  /** Metallic barrel clang for Chained Pilsner Kegs */
  kegBonk() {
    if (this.muted) return;
    const j = 0.92 + Math.random() * 0.16;
    this.tone(240 * j, 0.09, "triangle", 0.11, 125 * j);
    this.noise(0.05, 0.09, 2100 * j, 800);
  }

  /** Crisp static-sock chain lightning zap */
  staticZap() {
    if (this.muted) return;
    this.tone(880, 0.055, "square", 0.06, 320);
    this.noise(0.06, 0.09, 4200, 1400);
  }

  /** Long wobbling rubber-balloon deflation squeal + loud air rush when HP hits 0 */
  balloonDeflate() {
    if (this.muted || typeof window === "undefined") return;
    this.noise(0.95, 0.24, 3600, 380);
    this.tone(1280, 0.34, "sawtooth", 0.11, 520);
    this.tone(960, 0.42, "sine", 0.13, 280);
    const steps = [
      { delay: 240, f1: 720, f2: 310, dur: 0.28 },
      { delay: 480, f1: 460, f2: 185, dur: 0.32 },
      { delay: 760, f1: 240, f2: 88, dur: 0.38 },
    ];
    steps.forEach((st) => {
      const id = window.setTimeout(() => {
        this.tone(st.f1, st.dur, "sawtooth", 0.09, st.f2);
        this.noise(st.dur * 0.85, 0.12, 2200, 420);
        this.timers = this.timers.filter((t) => t !== id);
      }, st.delay);
      this.timers.push(id);
    });
  }

  /** Classic comical descending "wah-wah-wah-waaaah" sad trombone motif for White Flag surrender */
  whiteFlagSurrender() {
    if (this.muted || typeof window === "undefined") return;
    const notes = [
      { delay: 420, f: 311.13, slide: 302, dur: 0.24 }, // Eb4
      { delay: 690, f: 293.66, slide: 285, dur: 0.24 }, // D4
      { delay: 960, f: 277.18, slide: 269, dur: 0.24 }, // Db4
      { delay: 1230, f: 261.63, slide: 233.08, dur: 0.62 }, // C4 drooping down
    ];
    notes.forEach((n) => {
      const id = window.setTimeout(() => {
        this.tone(n.f, n.dur, "sawtooth", 0.11, n.slide);
        this.tone(n.f * 0.5, n.dur, "triangle", 0.08, n.slide * 0.5);
        this.timers = this.timers.filter((t) => t !== id);
      }, n.delay);
      this.timers.push(id);
    });
  }

  /** Comical sliding bluff squeak when Vladimír moves his "POSLEDNÍ VAROVÁNÍ!" Red Line instead of firing */
  redLineBluff() {
    if (this.muted) return;
    this.tone(420, 0.14, "triangle", 0.11, 740);
    this.tone(740, 0.16, "sine", 0.09, 340);
  }

  /** Alarm chime + comical clock rewind when "Zbývá: 3 dny" hits zero and resets back to 3 dny */
  threeDayReset() {
    if (this.muted || typeof window === "undefined") return;
    this.tone(240, 0.16, "sawtooth", 0.12, 180);
    const id = window.setTimeout(() => {
      this.tone(523.25, 0.12, "square", 0.1, 783.99);
      this.timers = this.timers.filter((t) => t !== id);
    }, 150);
    this.timers.push(id);
  }

  /** Friendly blue-and-yellow tractor horn + heavy metallic crash when stunning Mecha-Bear for 3s */
  tractorHonkSmash() {
    if (this.muted || typeof window === "undefined") return;
    this.tone(330, 0.18, "sawtooth", 0.12, 326);
    this.tone(415, 0.18, "sawtooth", 0.1, 412);
    this.noise(0.28, 0.24, 980, 140);
    const id = window.setTimeout(() => {
      this.tone(180, 0.28, "triangle", 0.14, 70);
      this.timers = this.timers.filter((t) => t !== id);
    }, 90);
    this.timers.push(id);
  }

  /** Rising cartoon slide-whistle + rocket whoosh when Vladimír launches offscreen ("Úspěšný přesun!") */
  vladimirRocketEscape() {
    if (this.muted || typeof window === "undefined") return;
    this.tone(260, 0.95, "sine", 0.14, 1880);
    this.tone(180, 0.8, "sawtooth", 0.08, 920);
    this.noise(1.1, 0.22, 2400, 620);
    const id = window.setTimeout(() => {
      this.tone(1880, 0.25, "triangle", 0.09, 2560);
      this.timers = this.timers.filter((t) => t !== id);
    }, 850);
    this.timers.push(id);
  }

  /** Sparkling 16-bit Zelda-style golden chest arpeggio for "Červené tlačítko (bez baterek)" */
  goldenChestOpen() {
    if (this.muted || typeof window === "undefined") return;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((f, idx) => {
      const id = window.setTimeout(() => {
        this.tone(f, idx === notes.length - 1 ? 0.55 : 0.14, "square", 0.1, f * 1.01);
        this.tone(f * 0.5, idx === notes.length - 1 ? 0.55 : 0.14, "triangle", 0.09, f * 0.5);
        this.timers = this.timers.filter((t) => t !== id);
      }, idx * 105);
      this.timers.push(id);
    });
  }

  /** Classic diplomatic rotary phone double-ring ("ALLO?!") */
  hotlineRing() {
    if (this.muted || typeof window === "undefined") return;
    const rings = [0, 95, 240, 335];
    for (const delay of rings) {
      const id = window.setTimeout(() => {
        this.tone(880, 0.06, "triangle", 0.08, 940);
        this.tone(1120, 0.06, "sine", 0.07, 1180);
        this.timers = this.timers.filter((t) => t !== id);
      }, delay);
      this.timers.push(id);
    }
  }

  /** Crisp hang-up click + dial-tone drop ("CALL DROPPED!") */
  hotlineHangup() {
    if (this.muted || typeof window === "undefined") return;
    this.tone(620, 0.06, "square", 0.1, 240);
    const id = window.setTimeout(() => {
      this.tone(350, 0.22, "sawtooth", 0.09, 180);
      this.timers = this.timers.filter((t) => t !== id);
    }, 75);
    this.timers.push(id);
  }

  /** Heavy skyscraper floor-collapse rumble + wind drop */
  floorCollapse() {
    if (this.muted || typeof window === "undefined") return;
    this.noise(0.85, 0.24, 920, 120);
    this.tone(150, 0.55, "sawtooth", 0.14, 52);
    const id = window.setTimeout(() => {
      this.noise(0.32, 0.2, 420, 90);
      this.tone(95, 0.25, "triangle", 0.16, 42);
      this.timers = this.timers.filter((t) => t !== id);
    }, 520);
    this.timers.push(id);
  }

  /** Pompous medieval lecture chime for 862 AD Rurik timeline rings */
  rurikLectureChime() {
    if (this.muted || typeof window === "undefined") return;
    this.tone(293.66, 0.16, "triangle", 0.09, 293.66);
    const id = window.setTimeout(() => {
      this.tone(440, 0.22, "triangle", 0.09, 432);
      this.timers = this.timers.filter((t) => t !== id);
    }, 110);
    this.timers.push(id);
  }

  /** Metallic supermarket grocery-cart clatter */
  groceryCartRattle() {
    if (this.muted || typeof window === "undefined") return;
    this.noise(0.18, 0.12, 2600, 1100);
    this.tone(480, 0.12, "square", 0.07, 640);
  }

  /** Heavy FSO Bodyguard briefcase shoulder-check thud */
  bodyguardThud() {
    if (this.muted || typeof window === "undefined") return;
    this.tone(130, 0.18, "triangle", 0.14, 55);
    this.noise(0.14, 0.13, 520, 160);
  }

  private elevatorStep = 0;

  /** Demo Movie: soft 8-bit elevator music loop note */
  movieElevatorNote() {
    if (this.muted || typeof window === "undefined") return;
    const melody = [392.0, 440.0, 493.88, 523.25, 587.33, 523.25, 493.88, 440.0];
    const bass = [196.0, 196.0, 220.0, 220.0, 246.94, 246.94, 261.63, 196.0];
    const idx = this.elevatorStep % melody.length;
    this.elevatorStep++;
    this.tone(melody[idx]!, 0.22, "triangle", 0.035, melody[idx]!);
    this.tone(bass[idx]!, 0.26, "sine", 0.028, bass[idx]!);
  }

  /** Demo Movie: retro platformer damage sound (*BIP! TUP!*) */
  movieDamageBip() {
    if (this.muted || typeof window === "undefined") return;
    this.tone(540, 0.075, "square", 0.1, 480);
    const id = window.setTimeout(() => {
      this.tone(165, 0.14, "square", 0.12, 92);
      this.noise(0.08, 0.09, 900, 240);
      this.timers = this.timers.filter((t) => t !== id);
    }, 85);
    this.timers.push(id);
  }

  /** Demo Movie: Polina popstar sparkle (*BLING-BLING!*) */
  moviePolinaBling() {
    if (this.muted || typeof window === "undefined") return;
    const notes = [1046.5, 1318.51, 1567.98, 2093.0];
    notes.forEach((f, idx) => {
      const id = window.setTimeout(() => {
        this.tone(f, 0.13, "triangle", 0.085, f * 1.03);
        this.timers = this.timers.filter((t) => t !== id);
      }, idx * 70);
      this.timers.push(id);
    });
  }

  /** Demo Movie: Presidential Calm 0% CRITICAL HIT! OVERLOAD! pixel firework explosion */
  movieOverloadBoom() {
    if (this.muted || typeof window === "undefined") return;
    this.boom(true);
    this.noise(0.55, 0.24, 2200, 180);
    this.tone(240, 0.35, "sawtooth", 0.12, 55);
    const id = window.setTimeout(() => {
      this.tone(180, 0.28, "square", 0.1, 48);
      this.timers = this.timers.filter((t) => t !== id);
    }, 160);
    this.timers.push(id);
  }

  /** Demo Movie: classic retro spy game exclamation alert (!) */
  movieSpyAlert() {
    if (this.muted || typeof window === "undefined") return;
    const freqs = [784, 987.77, 1174.66, 1567.98];
    freqs.forEach((f, idx) => {
      const id = window.setTimeout(() => {
        this.tone(f, idx === 3 ? 0.24 : 0.055, "sawtooth", 0.11, f * 1.02);
        this.tone(f * 0.5, idx === 3 ? 0.24 : 0.055, "square", 0.07, f * 0.5);
        this.timers = this.timers.filter((t) => t !== id);
      }, idx * 52);
      this.timers.push(id);
    });
  }

  /** Demo Movie: dramatic newspaper fold & slam (*ŠUST-BUM!*) */
  moviePaperFoldBum() {
    if (this.muted || typeof window === "undefined") return;
    this.noise(0.18, 0.16, 3600, 1100);
    const id = window.setTimeout(() => {
      this.tone(135, 0.24, "sine", 0.16, 42);
      this.noise(0.16, 0.18, 800, 140);
      this.timers = this.timers.filter((t) => t !== id);
    }, 140);
    this.timers.push(id);
  }

  /** Demo Movie: white pixel sparkle on Petr Pavel's gray mustache (*CINK!*) */
  movieMustacheCink() {
    if (this.muted || typeof window === "undefined") return;
    this.tone(2093, 0.08, "triangle", 0.09, 2637);
    const id = window.setTimeout(() => {
      this.tone(3135.96, 0.2, "sine", 0.085, 3135.96);
      this.timers = this.timers.filter((t) => t !== id);
    }, 70);
    this.timers.push(id);
  }

  /** Demo Movie: garbled 8-bit cockpit radio "ROGER THAT!" */
  moviePilotRoger() {
    if (this.muted || typeof window === "undefined") return;
    this.noise(0.32, 0.08, 1900, 1400);
    const pattern = [420, 310, 520, 290, 480];
    pattern.forEach((f, idx) => {
      const id = window.setTimeout(() => {
        this.tone(f, 0.06, "square", 0.085, f * 0.9);
        this.timers = this.timers.filter((t) => t !== id);
      }, idx * 58);
      this.timers.push(id);
    });
  }

  /** Demo Movie: 90-degree aircraft bank & sliding glass/catalog whoosh */
  moviePlaneBank() {
    if (this.muted || typeof window === "undefined") return;
    this.tone(340, 0.65, "sawtooth", 0.11, 110);
    this.noise(0.65, 0.16, 1800, 420);
    const id = window.setTimeout(() => {
      this.tone(920, 0.12, "triangle", 0.08, 480);
      this.timers = this.timers.filter((t) => t !== id);
    }, 240);
    this.timers.push(id);
  }

  /** Demo Movie: sharp click as black pixel sunglasses land on Pavel's eyes */
  movieSunglassesClick() {
    if (this.muted || typeof window === "undefined") return;
    this.tone(1280, 0.04, "square", 0.11, 420);
    this.noise(0.05, 0.12, 3200, 1200);
  }

  /** Demo Movie: high-altitude twin-turbofan hum & telemetry radar ping */
  movieJetHum() {
    if (this.muted || typeof window === "undefined") return;
    this.noise(1.15, 0.09, 380, 260);
    this.tone(92, 1.1, "triangle", 0.06, 98);
    const id = window.setTimeout(() => {
      this.tone(880, 0.09, "sine", 0.055, 880);
      this.timers = this.timers.filter((t) => t !== id);
    }, 320);
    this.timers.push(id);
  }

  /** Demo Movie: crisp broadsheet newspaper page turn */
  moviePaperTurn() {
    if (this.muted) return;
    this.noise(0.18, 0.14, 3400, 1100);
    this.tone(320, 0.07, "triangle", 0.04, 190);
  }

  /** Demo Movie: dramatic 16-bit newsflash brass sting when reading the front-page headline */
  movieHeadlineSting() {
    if (this.muted || typeof window === "undefined") return;
    this.tone(220, 0.22, "sawtooth", 0.1, 215);
    this.tone(110, 0.28, "square", 0.08, 108);
    const id = window.setTimeout(() => {
      this.tone(196, 0.42, "sawtooth", 0.12, 185);
      this.tone(98, 0.48, "square", 0.09, 92);
      this.timers = this.timers.filter((t) => t !== id);
    }, 170);
    this.timers.push(id);
  }

  /** Demo Movie: warm baritone 16-bit codec voice blip for Petr Pavel */
  movieVoicePavel() {
    if (this.muted || typeof window === "undefined") return;
    this.tone(188, 0.065, "triangle", 0.06, 168);
    const id = window.setTimeout(() => {
      this.tone(162, 0.08, "triangle", 0.055, 148);
      this.timers = this.timers.filter((t) => t !== id);
    }, 85);
    this.timers.push(id);
  }

  /** Demo Movie: crisp mezzo 16-bit codec voice chirp for First Lady Eva Pavlova */
  movieVoiceEva() {
    if (this.muted || typeof window === "undefined") return;
    this.tone(360, 0.06, "sine", 0.055, 420);
    const id = window.setTimeout(() => {
      this.tone(415, 0.075, "triangle", 0.05, 345);
      this.timers = this.timers.filter((t) => t !== id);
    }, 80);
    this.timers.push(id);
  }

  /** Parachute arrival: loud canvas parachute canopy crack & wind fill */
  movieChuteSnap() {
    if (this.muted || typeof window === "undefined") return;
    this.boom(true);
    this.noise(0.45, 0.24, 2400, 460);
    const id = window.setTimeout(() => {
      this.tone(523.25, 0.14, "triangle", 0.08, 659.25);
      this.timers = this.timers.filter((t) => t !== id);
    }, 220);
    this.timers.push(id);
  }

  /** Parachute arrival: heavy commando boot touchdown + CZ BREN 2 bolt rack */
  movieTouchdown() {
    if (this.muted || typeof window === "undefined") return;
    this.boom(true);
    this.noise(0.24, 0.2, 900, 140);
    const id = window.setTimeout(() => {
      this.tone(720, 0.05, "square", 0.07, 420);
      this.tone(980, 0.06, "triangle", 0.06, 1320);
      this.timers = this.timers.filter((t) => t !== id);
    }, 180);
    this.timers.push(id);
  }

  /** Ghost of Kyiv: AWACS radar lock pings + rising distant fighter turbine whine */
  ghostRadarLock() {
    if (this.muted || typeof window === "undefined") return;
    this.tone(1760, 0.08, "sine", 0.095, 1760);
    this.tone(260, 0.52, "sawtooth", 0.075, 920);
    this.noise(0.5, 0.09, 1400, 2600);
    const id1 = window.setTimeout(() => {
      this.tone(2093, 0.075, "sine", 0.09, 2093);
      this.timers = this.timers.filter((t) => t !== id1);
    }, 150);
    const id2 = window.setTimeout(() => {
      this.tone(2349.32, 0.11, "triangle", 0.1, 2637);
      this.timers = this.timers.filter((t) => t !== id2);
    }, 300);
    this.timers.push(id1, id2);
  }

  /** Ghost of Kyiv: supersonic MiG-29 Doppler flyby roar */
  ghostFlyby() {
    if (this.muted) return;
    this.noise(0.62, 0.27, 3600, 320);
    this.tone(1180, 0.48, "sawtooth", 0.13, 210);
    this.tone(590, 0.52, "triangle", 0.11, 115);
  }

  /** Ghost of Kyiv: delayed double-crack sonic boom + triumphant Kyiv Morale harmonic */
  ghostSonicBoom() {
    if (this.muted || typeof window === "undefined") return;
    this.noise(0.68, 0.32, 1850, 48);
    this.tone(115, 0.56, "sine", 0.28, 22);
    this.tone(240, 0.35, "sawtooth", 0.15, 36);
    const id1 = window.setTimeout(() => {
      this.noise(0.42, 0.26, 2400, 75);
      this.tone(150, 0.34, "sine", 0.22, 28);
      this.timers = this.timers.filter((t) => t !== id1);
    }, 95);
    const id2 = window.setTimeout(() => {
      this.tone(523.25, 0.22, "triangle", 0.08, 523.25);
      this.tone(659.25, 0.24, "triangle", 0.075, 659.25);
      this.tone(1046.5, 0.28, "sine", 0.07, 1318.51);
      this.timers = this.timers.filter((t) => t !== id2);
    }, 185);
    this.timers.push(id1, id2);
  }

  /** Ghost of Kyiv: ethereal blue-gold chime arpeggio when picking up a glowing Winged Trident */
  ghostTridentPickup() {
    if (this.muted || typeof window === "undefined") return;
    const notes = [659.25, 987.77, 1318.51, 1975.53];
    notes.forEach((f, idx) => {
      const id = window.setTimeout(() => {
        this.tone(f, 0.16, "triangle", 0.09, f * 1.02);
        this.tone(f * 0.5, 0.14, "sine", 0.06);
        this.timers = this.timers.filter((t) => t !== id);
      }, idx * 55);
      this.timers.push(id);
    });
  }

  /** Freshly Pressed Flannel: crisp fabric snap + heroic 3-note stealth charge chord */
  flannelPickup() {
    if (this.muted || typeof window === "undefined") return;
    this.noise(0.08, 0.09, 2600, 900);
    const notes = [440, 554.37, 659.25];
    notes.forEach((f, idx) => {
      const id = window.setTimeout(() => {
        this.tone(f, 0.13, "triangle", 0.085, f * 1.03);
        this.timers = this.timers.filter((t) => t !== id);
      }, idx * 42);
      this.timers.push(id);
    });
  }

  /** Kyiv Grandma's Pickle Jar: glass pop + bubbly brine splash */
  pickleJarSplash() {
    if (this.muted || typeof window === "undefined") return;
    this.tone(720, 0.09, "sine", 0.09, 1080);
    this.noise(0.18, 0.12, 1800, 420);
    const id = window.setTimeout(() => {
      this.tone(523.25, 0.14, "triangle", 0.075, 784);
      this.timers = this.timers.filter((t) => t !== id);
    }, 65);
    this.timers.push(id);
  }

  /** Allied Tractor Keys: chunky diesel chug + two-tone farm tractor horn */
  tractorHorn() {
    if (this.muted || typeof window === "undefined") return;
    this.tone(185, 0.18, "sawtooth", 0.09, 180);
    this.tone(233.08, 0.18, "square", 0.06, 228);
    const id = window.setTimeout(() => {
      this.tone(185, 0.24, "sawtooth", 0.085, 176);
      this.tone(246.94, 0.24, "square", 0.06, 240);
      this.timers = this.timers.filter((t) => t !== id);
    }, 150);
    this.timers.push(id);
  }

  /** Golden Crowdfund Piggy Bank: ceramic shatter + celebratory cash register chime */
  piggyBankSmash() {
    if (this.muted || typeof window === "undefined") return;
    this.noise(0.14, 0.14, 3800, 900);
    const notes = [880, 1174.66, 1567.98];
    notes.forEach((f, idx) => {
      const id = window.setTimeout(() => {
        this.tone(f, 0.14, "square", 0.075, f * 1.02);
        this.timers = this.timers.filter((t) => t !== id);
      }, idx * 48);
      this.timers.push(id);
    });
  }

  /** NAFO Bonk-Squad: cartoon wooden mallet bonk */
  bonkSquadHit() {
    if (this.muted) return;
    this.tone(360, 0.07, "triangle", 0.11, 140);
    this.tone(180, 0.09, "sine", 0.09, 95);
  }

  /** Presidential "KLID A ŘÁD!" Megaphone: authoritative brass-synth fanfare pulse */
  klidMegaphonePulse() {
    if (this.muted || typeof window === "undefined") return;
    this.tone(392, 0.16, "sawtooth", 0.075, 440);
    this.tone(587.33, 0.18, "triangle", 0.075, 659.25);
    const id = window.setTimeout(() => {
      this.tone(783.99, 0.22, "triangle", 0.08, 783.99);
      this.timers = this.timers.filter((t) => t !== id);
    }, 90);
    this.timers.push(id);
  }

  /** Act 2 Intro: loud hydraulic armored door hiss + mechanical slide */
  movieDoorHiss() {
    if (this.muted) return;
    this.noise(0.95, 0.22, 3400, 620);
    this.tone(110, 0.65, "sawtooth", 0.08, 65);
  }

  /** Act 2 Intro: aggressive 16-bit synth-metal chug & drum step */
  movieMetalRiff() {
    if (this.muted) return;
    // E Phrygian / heavy metal 16th-step riff pattern
    const roots = [82.41, 82.41, 87.31, 82.41, 98.0, 82.41, 110.0, 92.5];
    const step = this.metalStep++ % 16;
    const root = roots[step % roots.length]!;
    const fifth = root * 1.5;
    // Distorted sawtooth + square power chord
    this.tone(root, 0.13, "sawtooth", 0.085, root * 0.99);
    this.tone(fifth, 0.11, "square", 0.055, fifth * 0.99);
    if (step % 4 === 0) {
      // Kick drum punch
      this.tone(115, 0.09, "sine", 0.14, 38);
    } else if (step % 4 === 2) {
      // Snare burst
      this.noise(0.08, 0.11, 2600, 750);
    }
  }

  /** Act 2 Intro: crisp ascending arcade +10 STR / +25 STAMINA stat blip */
  movieStatBlip() {
    if (this.muted || typeof window === "undefined") return;
    this.tone(587.33, 0.05, "square", 0.09, 880);
    const id = window.setTimeout(() => {
      this.tone(1174.66, 0.08, "square", 0.09, 1567.98);
      this.timers = this.timers.filter((t) => t !== id);
    }, 55);
    this.timers.push(id);
  }

  /** Act 2 Intro: MAX LEVEL! triumphant 8-bit arpeggio + explosion */
  movieMaxLevel() {
    if (this.muted || typeof window === "undefined") return;
    this.boom(true);
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((f, idx) => {
      const id = window.setTimeout(() => {
        this.tone(f, 0.12, "square", 0.1, f * 1.03);
        this.timers = this.timers.filter((t) => t !== id);
      }, idx * 48);
      this.timers.push(id);
    });
  }

  /** Act 2 Intro: suit chest-rip + boomerang tie whoosh + dartboard thud */
  movieSuitRip() {
    if (this.muted || typeof window === "undefined") return;
    this.noise(0.22, 0.2, 4200, 950);
    this.tone(480, 0.16, "sawtooth", 0.08, 190);
    const id = window.setTimeout(() => {
      this.tone(140, 0.08, "triangle", 0.12, 65);
      this.timers = this.timers.filter((t) => t !== id);
    }, 320);
    this.timers.push(id);
  }

  /** Act 2 Intro: rapid mechanical robotic arm dressing servos */
  movieRoboDress() {
    if (this.muted || typeof window === "undefined") return;
    const clicks = [0, 90, 180, 270];
    clicks.forEach((delay, idx) => {
      const id = window.setTimeout(() => {
        this.tone(680 + idx * 140, 0.04, "square", 0.075, 420);
        this.noise(0.03, 0.07, 2800, 1200);
        this.timers = this.timers.filter((t) => t !== id);
      }, delay);
      this.timers.push(id);
    });
  }

  /** Act 2 Intro: heavy combat boots stomp (*BUM!*) */
  movieBootsBum() {
    if (this.muted) return;
    this.boom(true);
    this.noise(0.18, 0.18, 650, 120);
  }

  /** Act 2 Intro: tactical vest double buckle snap (*KLIK-KLAK!*) */
  movieVestKlikKlak() {
    if (this.muted || typeof window === "undefined") return;
    this.tone(1120, 0.035, "square", 0.09, 640);
    const id = window.setTimeout(() => {
      this.tone(1480, 0.04, "square", 0.1, 820);
      this.timers = this.timers.filter((t) => t !== id);
    }, 85);
    this.timers.push(id);
  }

  /** Act 2 Intro: golden-aura LEGENDARY WEAPON ACQUIRED fanfare */
  movieLegendaryChime() {
    if (this.muted || typeof window === "undefined") return;
    const chord = [523.25, 659.25, 783.99, 1046.5, 1567.98];
    chord.forEach((f, idx) => {
      const id = window.setTimeout(() => {
        this.tone(f, 0.28, "triangle", 0.1, f);
        this.tone(f * 2, 0.18, "sine", 0.05);
        this.timers = this.timers.filter((t) => t !== id);
      }, idx * 60);
      this.timers.push(id);
    });
  }

  /** Act 2 Intro: metallic CZ BREN 2 magazine slam (*ČK-ČAK!*) */
  movieMagCkCak() {
    if (this.muted || typeof window === "undefined") return;
    this.noise(0.04, 0.13, 3600, 1400);
    this.tone(860, 0.035, "square", 0.09, 420);
    const id = window.setTimeout(() => {
      this.noise(0.05, 0.15, 3200, 1100);
      this.tone(1280, 0.045, "square", 0.1, 560);
      this.timers = this.timers.filter((t) => t !== id);
    }, 110);
    this.timers.push(id);
  }

  /** Act 2 Intro: tense low bass drone during close-up speech */
  movieBassDrone() {
    if (this.muted) return;
    this.tone(55, 0.85, "sawtooth", 0.065, 53);
    this.tone(110, 0.85, "triangle", 0.04, 108);
  }

  /** Act 2 Intro: sharp metallic weapon safety click (*KLAK!*) */
  movieSafetyKlak() {
    if (this.muted) return;
    this.tone(1860, 0.03, "square", 0.13, 720);
    this.noise(0.035, 0.12, 4200, 1800);
  }

  stop() {
    if (typeof window !== "undefined") {
      for (const t of this.timers) window.clearTimeout(t);
      if (this.pulseTimer !== null) {
        window.clearInterval(this.pulseTimer);
        this.pulseTimer = null;
      }
    }
    this.timers = [];
  }

  setMuted(m: boolean) {
    this.muted = m;
    if (m) this.stop();
  }
}

export const synth = new Synth();
