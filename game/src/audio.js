// ASHFALL DUEL — synthesized sound effects (WebAudio, no audio files).
// One job: every thud, clink and boom, made from oscillators and noise.
export class Sfx {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensure() {
    if (this.ctx) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();
    } catch {
      this.ctx = null;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(freq, dur, type, vol, slideTo) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  noise(dur, vol, lowpass) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(filter).connect(gain).connect(this.ctx.destination);
    src.start(t);
  }

  click() { this.tone(660, 0.06, 'square', 0.08); }
  select() { this.tone(520, 0.08, 'square', 0.1); this.tone(780, 0.1, 'square', 0.1); }
  jump() { this.tone(300, 0.12, 'sine', 0.12, 620); }
  jab() { this.noise(0.07, 0.22, 1800); this.tone(180, 0.07, 'triangle', 0.16, 90); }
  heavy() { this.noise(0.12, 0.3, 900); this.tone(120, 0.14, 'triangle', 0.24, 55); }
  block() { this.tone(1180, 0.05, 'square', 0.1); this.noise(0.04, 0.1, 4000); }
  fireball() { this.noise(0.22, 0.2, 2400); this.tone(420, 0.2, 'sawtooth', 0.08, 180); }
  superMove() { this.tone(220, 0.3, 'sawtooth', 0.16, 880); this.noise(0.3, 0.22, 3000); }
  ko() { this.noise(0.5, 0.4, 500); this.tone(90, 0.5, 'triangle', 0.3, 40); }
  bell() { this.tone(880, 0.35, 'sine', 0.2); this.tone(1320, 0.3, 'sine', 0.1); }
  roundWin() { this.tone(523, 0.12, 'square', 0.12); this.tone(659, 0.12, 'square', 0.12); this.tone(784, 0.24, 'square', 0.14); }
}
