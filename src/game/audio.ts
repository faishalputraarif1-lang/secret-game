import { CharacterId } from "./config";

class RetroAudioEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;
  private bgmTimer: number | null = null;
  private bgmStep: number = 0;

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (!this.ctx && typeof window !== "undefined") {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlock() {
    this.ensureContext();
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (muted) {
      this.stopBgm();
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = "square",
    volume = 0.08,
    slideTo?: number,
    delay = 0
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playTalkBlip(speaker: CharacterId) {
    const pitchMap: Record<CharacterId, number> = {
      assa: 560,
      snoopy: 440,
      sall: 490,
      malakath: 145,
    };
    const base = pitchMap[speaker] ?? 420;
    const jitter = (Math.random() - 0.5) * 45;
    this.playTone(base + jitter, 0.045, speaker === "malakath" ? "sawtooth" : "square", 0.04);
  }

  public playStep() {
    this.playTone(130, 0.035, "triangle", 0.03, 95);
  }

  public playConfirm() {
    this.playTone(523.25, 0.07, "square", 0.06, undefined, 0);
    this.playTone(659.25, 0.09, "square", 0.06, undefined, 0.06);
  }

  public playError() {
    this.playTone(210, 0.12, "sawtooth", 0.07, 150, 0);
    this.playTone(150, 0.18, "sawtooth", 0.07, 110, 0.11);
  }

  public playChestOpen() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.playTone(n, 0.13, "triangle", 0.09, undefined, i * 0.08);
    });
  }

  public playAttack(element: "fire" | "water" | "wind") {
    if (element === "fire") {
      this.playTone(420, 0.25, "sawtooth", 0.09, 110);
      this.playTone(620, 0.2, "square", 0.06, 180, 0.08);
    } else if (element === "water") {
      this.playTone(280, 0.18, "sine", 0.1, 680);
      this.playTone(540, 0.25, "triangle", 0.08, 260, 0.1);
    } else {
      this.playTone(680, 0.14, "triangle", 0.08, 960);
      this.playTone(880, 0.22, "sine", 0.07, 340, 0.08);
    }
  }

  public playBossBreath(kind: "fire" | "lightning") {
    if (kind === "fire") {
      this.playTone(190, 0.45, "sawtooth", 0.09, 75);
    } else {
      this.playTone(820, 0.08, "sawtooth", 0.08, 220, 0);
      this.playTone(760, 0.08, "square", 0.08, 190, 0.09);
      this.playTone(900, 0.12, "sawtooth", 0.08, 160, 0.18);
    }
  }

  public playRoar() {
    this.playTone(160, 0.55, "sawtooth", 0.11, 65);
    this.playTone(120, 0.55, "square", 0.08, 55, 0.05);
  }

  public playHit() {
    this.playTone(240, 0.12, "square", 0.09, 70);
  }

  public playBonk() {
    this.playTone(140, 0.14, "sawtooth", 0.12, 45, 0);
    this.playTone(260, 0.09, "triangle", 0.11, 80, 0.02);
    this.playTone(190, 0.18, "square", 0.08, 55, 0.08);
    this.playTone(520, 0.08, "sine", 0.05, 620, 0.22);
    this.playTone(620, 0.08, "sine", 0.05, 480, 0.31);
  }

  public playVictory() {
    const melody = [
      { f: 523.25, d: 0.12, t: 0 },
      { f: 659.25, d: 0.12, t: 0.13 },
      { f: 783.99, d: 0.12, t: 0.26 },
      { f: 1046.5, d: 0.32, t: 0.39 },
      { f: 783.99, d: 0.12, t: 0.74 },
      { f: 1046.5, d: 0.45, t: 0.88 },
    ];
    melody.forEach((m) => this.playTone(m.f, m.d, "triangle", 0.09, undefined, m.t));
  }

  public playJump() {
    this.playTone(240, 0.14, "square", 0.055, 580);
  }

  public playSuperCutIn(isBoss: boolean) {
    if (isBoss) {
      this.playTone(130, 0.22, "sawtooth", 0.1, 220, 0);
      this.playTone(98, 0.32, "square", 0.09, 65, 0.12);
    } else {
      this.playTone(330, 0.12, "square", 0.08, 660, 0);
      this.playTone(440, 0.12, "triangle", 0.08, 880, 0.07);
      this.playTone(659.25, 0.25, "square", 0.08, 987.77, 0.14);
    }
  }

  public startBgm(mode: "park" | "dungeon" | "boss" | "ending") {
    this.stopBgm();
    if (this.muted) return;

    const scales: Record<typeof mode, number[]> = {
      park: [261.63, 329.63, 392.0, 329.63, 293.66, 349.23, 392.0, 440.0],
      dungeon: [220.0, 261.63, 246.94, 220.0, 196.0, 220.0, 261.63, 196.0],
      boss: [196.0, 233.08, 261.63, 293.66, 261.63, 233.08, 196.0, 174.61],
      ending: [523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 659.25],
    };
    const tempo = mode === "boss" ? 260 : mode === "ending" ? 340 : 460;
    const seq = scales[mode];
    this.bgmStep = 0;

    this.bgmTimer = window.setInterval(() => {
      if (this.muted) return;
      const freq = seq[this.bgmStep % seq.length];
      this.playTone(freq, 0.18, "sine", 0.025);
      this.bgmStep++;
    }, tempo);
  }

  public stopBgm() {
    if (this.bgmTimer !== null) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }
}

export const audio = new RetroAudioEngine();
