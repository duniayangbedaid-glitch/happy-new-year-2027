/* Web Audio Synthesizer — Firework SFX & Midnight Luxury Ambient Pad */
window.NY2027 = window.NY2027 || {};

(function (ns) {
  'use strict';

  const audio = {
    ctx: null,
    masterGain: null,
    compressor: null,
    noiseBuffer: null,
    enabled: false,
    ambientEnabled: true,
    sfxEnabled: true,
    volume: 0.72,
    padGain: null,
    padNodes: [],

    init() {
      if (this.ctx) return true;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;

      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume;
      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.setValueAtTime(-18, this.ctx.currentTime);
      this.compressor.knee.setValueAtTime(18, this.ctx.currentTime);
      this.compressor.ratio.setValueAtTime(10, this.ctx.currentTime);
      this.compressor.attack.setValueAtTime(0.004, this.ctx.currentTime);
      this.compressor.release.setValueAtTime(0.22, this.ctx.currentTime);
      const limiter = this.ctx.createDynamicsCompressor();
      limiter.threshold.setValueAtTime(-3, this.ctx.currentTime);
      limiter.knee.setValueAtTime(0, this.ctx.currentTime);
      limiter.ratio.setValueAtTime(20, this.ctx.currentTime);
      limiter.attack.setValueAtTime(0.001, this.ctx.currentTime);
      limiter.release.setValueAtTime(0.12, this.ctx.currentTime);
      this.masterGain.connect(this.compressor);
      this.compressor.connect(limiter);
      limiter.connect(this.ctx.destination);

      const sr = this.ctx.sampleRate;
      const len = Math.floor(sr * 1.6);
      this.noiseBuffer = this.ctx.createBuffer(1, len, sr);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      return true;
    },

    setVolume(val) {
      this.volume = Number.isFinite(Number(val)) ? Math.max(0, Math.min(1, Number(val))) : this.volume;
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.04);
      }
    },

    setAmbient(on) {
      this.ambientEnabled = Boolean(on);
      if (this.enabled) {
        if (this.ambientEnabled) this.startPad();
        else this.stopPad();
      }
    },

    setSfx(on) {
      this.sfxEnabled = Boolean(on);
    },

    startPad() {
      if (!this.ctx || !this.masterGain || this.padNodes.length || !this.ambientEnabled) return;
      const now = this.ctx.currentTime;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.042, now + 2.0);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(460, now);

      gain.connect(filter);
      filter.connect(this.masterGain);
      this.padGain = gain;

      // Lush midnight major-9th harmonic chord
      const freqs = [130.81, 196.0, 246.94, 293.66, 392.0];
      freqs.forEach((f, idx) => {
        const osc = this.ctx.createOscillator();
        osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(f, now);
        osc.detune.setValueAtTime((idx - 2) * 3.5, now);

        const g = this.ctx.createGain();
        g.gain.value = idx === 0 ? 0.34 : 0.14;
        osc.connect(g);
        g.connect(gain);
        osc.start(now);
        this.padNodes.push(osc);
      });
    },

    stopPad() {
      if (!this.ctx || !this.padGain) return;
      const now = this.ctx.currentTime;
      this.padGain.gain.cancelScheduledValues(now);
      this.padGain.gain.setValueAtTime(Math.max(this.padGain.gain.value, 0.0001), now);
      this.padGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
      const oldNodes = this.padNodes;
      this.padNodes = [];
      this.padGain = null;
      setTimeout(() => {
        oldNodes.forEach((node) => {
          try { node.stop(); node.disconnect(); } catch (_) {}
        });
      }, 650);
    },

    toggle() {
      if (!this.init()) {
        ns.toast('Browser ini belum mendukung Web Audio API.');
        return false;
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      this.enabled = !this.enabled;
      if (this.enabled) {
        if (this.ambientEnabled) this.startPad();
        this.playChime();
      } else {
        this.stopPad();
      }
      return this.enabled;
    },

    playChime() {
      if (!this.enabled || !this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 987.77, 1046.5];
      notes.forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.065);
        g.gain.setValueAtTime(0.0001, now + i * 0.065);
        g.gain.exponentialRampToValueAtTime(0.048, now + i * 0.065 + 0.025);
        g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.065 + 1.05);
        osc.connect(g);
        g.connect(this.masterGain);
        osc.start(now + i * 0.065);
        osc.stop(now + i * 0.065 + 1.1);
      });
    },

    playLaunch() {
      if (!this.enabled || !this.sfxEnabled || !this.ctx || !this.noiseBuffer || !this.masterGain) return;
      const now = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(520, now);
      filter.frequency.exponentialRampToValueAtTime(1850, now + 0.28);
      filter.Q.value = 3.0;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.036, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      src.start(now);
      src.stop(now + 0.36);
    },

    playBurst(intensity = 1) {
      intensity = Math.max(0.15, Math.min(1.2, Number(intensity) || 1));
      if (!this.enabled || !this.sfxEnabled || !this.ctx || !this.noiseBuffer || !this.masterGain) return;
      const now = this.ctx.currentTime;

      // Soft bass thump
      const osc = this.ctx.createOscillator();
      const oscGain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(98 + Math.random() * 24, now);
      osc.frequency.exponentialRampToValueAtTime(32, now + 0.34);
      oscGain.gain.setValueAtTime(0.095 * intensity, now);
      oscGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);
      osc.connect(oscGain);
      oscGain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.4);

      // Airy shimmer crackle
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2400, now);
      filter.frequency.exponentialRampToValueAtTime(420, now + 0.7);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.075 * intensity, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.78);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      src.start(now);
      src.stop(now + 0.8);
    }
  };

  ns.audio = audio;
})(window.NY2027);
