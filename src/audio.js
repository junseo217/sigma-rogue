// Lightweight Web Audio Synthesizer for Tactile Math Feedback

class SoundFX {
  constructor() {
    this.enabled = true;
    this.ctx = null;
  }

  ensureCtx() {
    if (!this.enabled) return null;
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  tone(freq, duration = 0.08, type = 'sine', gainVal = 0.06, delay = 0) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  clickCard() {
    this.tone(520, 0.055, 'triangle', 0.05);
  }

  clickOp() {
    this.tone(660, 0.05, 'sine', 0.045);
  }

  attack() {
    this.tone(240, 0.09, 'sawtooth', 0.06);
    this.tone(360, 0.11, 'triangle', 0.05, 0.04);
  }

  qed() {
    this.tone(523.25, 0.14, 'triangle', 0.07, 0);
    this.tone(659.25, 0.14, 'triangle', 0.07, 0.07);
    this.tone(783.99, 0.16, 'triangle', 0.07, 0.14);
    this.tone(1046.5, 0.28, 'sine', 0.08, 0.21);
  }

  shield() {
    this.tone(440, 0.12, 'sine', 0.05, 0);
    this.tone(587.33, 0.16, 'sine', 0.05, 0.06);
  }

  error() {
    this.tone(180, 0.12, 'square', 0.04);
  }
}

export const sfx = new SoundFX();
