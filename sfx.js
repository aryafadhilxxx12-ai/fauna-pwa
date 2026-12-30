const SFX_KEY = "faunadex_sfx_enabled_v1";

class SoundFX {
  constructor() {
    this.ctx = null;
    this.enabled = this.loadEnabled();
  }

  loadEnabled() {
    try {
      const saved = localStorage.getItem(SFX_KEY);
      return saved === null ? true : saved === "true";
    } catch {
      return true;
    }
  }

  setEnabled(value) {
    this.enabled = Boolean(value);
    try {
      localStorage.setItem(SFX_KEY, String(this.enabled));
    } catch {
      // Abaikan error storage
    }
    return this.enabled;
  }

  toggle() {
    return this.setEnabled(!this.enabled);
  }

  ensureContext() {
    if (!this.enabled) return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) this.ctx = new AudioCtx();
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  tone(freq, duration = 0.14, type = "sine", delay = 0, gainPeak = 0.12) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  click() {
    this.tone(520, 0.06, "triangle", 0, 0.07);
  }

  correct() {
    this.tone(523.25, 0.12, "triangle", 0, 0.12);
    this.tone(659.25, 0.12, "triangle", 0.08, 0.12);
    this.tone(783.99, 0.2, "triangle", 0.16, 0.13);
  }

  wrong() {
    this.tone(260, 0.16, "sawtooth", 0, 0.07);
    this.tone(205, 0.22, "sawtooth", 0.11, 0.07);
  }

  badge() {
    this.tone(587.33, 0.11, "sine", 0, 0.12);
    this.tone(880, 0.14, "sine", 0.1, 0.12);
    this.tone(1174.66, 0.26, "sine", 0.2, 0.13);
  }
}

export const sfx = new SoundFX();