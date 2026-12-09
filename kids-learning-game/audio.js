class KidsAudioEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.speechTimer = null;
  }

  ensureContext() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setEnabled(value) {
    this.enabled = Boolean(value);
    if (!this.enabled && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    clearTimeout(this.speechTimer);
  }

  speak(text, delayMs = 0) {
    if (!this.enabled || !('speechSynthesis' in window)) return;
    clearTimeout(this.speechTimer);
    window.speechSynthesis.cancel();

    const runSpeak = () => {
      if (!this.enabled) return;
      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = 0.94;
      utter.pitch = 1.15;
      utter.volume = 1;
      const voices = window.speechSynthesis.getVoices();
      const friendly = voices.find(
        (v) => v.lang.startsWith('en') && /samantha|karen|victoria|google us|daniel/i.test(v.name)
      );
      if (friendly) utter.voice = friendly;
      window.speechSynthesis.speak(utter);
    };

    if (delayMs > 0) {
      this.speechTimer = setTimeout(runSpeak, delayMs);
    } else {
      runSpeak();
    }
  }

  playTone(freq, duration = 0.25, type = 'sine', startOffset = 0, gainPeak = 0.22, endFreq = null) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  playPop() {
    this.playTone(420, 0.12, 'sine', 0, 0.24, 780);
  }

  playSuccess() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.22, 'triangle', idx * 0.08, 0.22);
    });
  }

  playOops() {
    this.playTone(300, 0.16, 'triangle', 0, 0.18, 210);
    this.playTone(220, 0.2, 'triangle', 0.14, 0.16, 170);
  }

  playNoiseBurst(duration = 0.4, filterFreq = 500, startOffset = 0, gainPeak = 0.22) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const sampleCount = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const now = ctx.currentTime + startOffset;
    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(filterFreq, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start(now);
  }

  playAnimalSound(animalId) {
    const ctx = this.ensureContext();
    if (!ctx) return 0;

    switch (animalId) {
      case 'dog': {
        this.playTone(280, 0.13, 'sawtooth', 0, 0.2, 160);
        this.playTone(310, 0.16, 'sawtooth', 0.2, 0.22, 150);
        return 450;
      }
      case 'cat': {
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.linearRampToValueAtTime(840, now + 0.18);
        osc.frequency.exponentialRampToValueAtTime(420, now + 0.58);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.24, now + 0.06);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.62);
        return 620;
      }
      case 'cow': {
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(145, now);
        osc.frequency.linearRampToValueAtTime(125, now + 0.4);
        osc.frequency.linearRampToValueAtTime(105, now + 0.85);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(420, now);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.25, now + 0.1);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.88);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.9);
        return 900;
      }
      case 'duck': {
        [0, 0.22].forEach((offset) => {
          const now = ctx.currentTime + offset;
          const osc = ctx.createOscillator();
          const filter = ctx.createBiquadFilter();
          const gain = ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(340, now);
          osc.frequency.exponentialRampToValueAtTime(240, now + 0.14);
          filter.type = 'bandpass';
          filter.frequency.setValueAtTime(950, now);
          filter.Q.setValueAtTime(4, now);
          gain.gain.setValueAtTime(0.001, now);
          gain.gain.linearRampToValueAtTime(0.28, now + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
          osc.connect(filter);
          filter.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.18);
        });
        return 450;
      }
      case 'frog': {
        this.playTone(170, 0.11, 'square', 0, 0.14, 340);
        this.playTone(190, 0.14, 'square', 0.16, 0.16, 400);
        return 380;
      }
      case 'lion': {
        this.playTone(115, 0.72, 'sawtooth', 0, 0.22, 68);
        this.playNoiseBurst(0.68, 520, 0.02, 0.25);
        return 760;
      }
      case 'sheep': {
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(250, now);
        lfo.frequency.setValueAtTime(14, now);
        lfoGain.gain.setValueAtTime(28, now);
        lfo.connect(lfoGain);
        lfoGain.connect(osc.frequency);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.18, now + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
        osc.connect(gain);
        gain.connect(ctx.destination);
        lfo.start(now);
        osc.start(now);
        lfo.stop(now + 0.67);
        osc.stop(now + 0.67);
        return 680;
      }
      case 'pig': {
        this.playTone(180, 0.1, 'sawtooth', 0, 0.18, 260);
        this.playTone(170, 0.12, 'sawtooth', 0.14, 0.18, 250);
        this.playTone(200, 0.1, 'sawtooth', 0.29, 0.16, 280);
        return 440;
      }
      case 'rooster': {
        this.playTone(580, 0.12, 'triangle', 0, 0.2, 640);
        this.playTone(720, 0.12, 'triangle', 0.13, 0.2, 760);
        this.playTone(880, 0.14, 'triangle', 0.26, 0.22, 920);
        this.playTone(1040, 0.35, 'triangle', 0.42, 0.24, 880);
        return 800;
      }
      case 'owl': {
        this.playTone(440, 0.22, 'sine', 0, 0.24, 410);
        this.playTone(390, 0.34, 'sine', 0.3, 0.24, 340);
        return 680;
      }
      case 'elephant': {
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(240, now);
        osc.frequency.exponentialRampToValueAtTime(680, now + 0.28);
        osc.frequency.linearRampToValueAtTime(520, now + 0.62);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.22, now + 0.06);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.66);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.68);
        return 700;
      }
      case 'horse': {
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(720, now);
        osc.frequency.exponentialRampToValueAtTime(290, now + 0.62);
        lfo.frequency.setValueAtTime(18, now);
        lfoGain.gain.setValueAtTime(45, now);
        lfo.connect(lfoGain);
        lfoGain.connect(osc.frequency);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.24, now + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
        osc.connect(gain);
        gain.connect(ctx.destination);
        lfo.start(now);
        osc.start(now);
        lfo.stop(now + 0.67);
        osc.stop(now + 0.67);
        return 680;
      }
      default:
        this.playPop();
        return 200;
    }
  }
}

window.kidsAudio = new KidsAudioEngine();
