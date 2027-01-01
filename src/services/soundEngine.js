/**
 * Zero-dependency Web Audio API ambient sound synthesizer.
 * Engineered to sound warm, clear, and clearly audible on laptop & phone speakers
 * without clipping (protected by a gentle master DynamicsCompressor limiter).
 */
export const DEFAULT_MASTER_VOLUME = 0.7;

export const CHANNEL_PROFILES = Object.freeze({
  rain: {
    label: 'Soft rain',
    noiseType: 'pink',
    highpassHz: 260,
    lowpassHz: 2100,
    presenceHz: 1350,
    presenceGainDb: 3,
    trim: 0.62,
  },
  ocean: {
    label: 'Night waves',
    noiseType: 'brown-pink',
    lowpassBaseHz: 620,
    lowpassSweepHz: 300, // sweeps 320 Hz <-> 920 Hz
    lfoHz: 0.1,
    gainBase: 0.58,
    gainSweep: 0.38, // swells 0.20 <-> 0.96
    trim: 0.78,
  },
  drone: {
    label: 'Warm hum',
    frequencies: [
      { hz: 110, type: 'sine', gain: 0.44 },
      { hz: 165, type: 'triangle', gain: 0.26 },
      { hz: 220.6, type: 'sine', gain: 0.22 },
      { hz: 219.4, type: 'sine', gain: 0.18 },
    ],
    lowpassHz: 680,
    trim: 0.55,
  },
});

export const CHIME_PROFILE = Object.freeze({
  harmonics: [
    { hz: 528, gain: 0.26 },
    { hz: 792, gain: 0.1 },
    { hz: 1056, gain: 0.08 },
  ],
  attackSec: 0.025,
  durationSec: 3.2,
});

function normalizeBuffer(data, targetPeak = 0.8) {
  let maxAbs = 0;
  for (let i = 0; i < data.length; i += 1) {
    const abs = Math.abs(data[i]);
    if (abs > maxAbs) maxAbs = abs;
  }
  if (maxAbs < 0.0001) return;
  const scale = targetPeak / maxAbs;
  for (let i = 0; i < data.length; i += 1) {
    data[i] *= scale;
  }
}

export function createNoiseBuffer(ctx, type = 'pink', durationSec = 4) {
  const sampleRate = ctx.sampleRate || 44100;
  const bufferSize = Math.max(1024, Math.floor(sampleRate * durationSec));
  const buffer = ctx.createBuffer(1, bufferSize, sampleRate);
  const output = buffer.getChannelData(0);

  if (type === 'brown' || type === 'brown-pink') {
    let lastOut = 0;
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < bufferSize; i += 1) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.03 * white) / 1.03;
      if (type === 'brown-pink') {
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.95 * b2 + white * 0.048;
        const pink = (b0 + b1 + b2 + white * 0.184) * 0.45;
        output[i] = lastOut * 2.4 + pink * 0.55;
      } else {
        output[i] = lastOut * 3.0;
      }
    }
    normalizeBuffer(output, 0.85);
    return buffer;
  }

  // Pink noise (Paul Kellet approximation) normalized for warm broadband rain
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  let b3 = 0;
  let b4 = 0;
  let b5 = 0;
  let b6 = 0;
  for (let i = 0; i < bufferSize; i += 1) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.969 * b2 + white * 0.153852;
    b3 = 0.8665 * b3 + white * 0.3104856;
    b4 = 0.55 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.016898;
    output[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
    b6 = white * 0.115926;
  }
  normalizeBuffer(output, 0.78);
  return buffer;
}

function clampUnit(value, fallback = 0) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(0, Math.min(1, num));
}

function rampGain(param, target, now, duration = 0.18) {
  const safeTarget = Math.max(0, Number(target) || 0);
  try {
    if (typeof param.cancelScheduledValues === 'function') {
      param.cancelScheduledValues(now);
    }
    if (typeof param.setValueAtTime === 'function') {
      param.setValueAtTime(Math.max(0, param.value || 0), now);
    }
    if (typeof param.linearRampToValueAtTime === 'function') {
      param.linearRampToValueAtTime(safeTarget, now + duration);
      return;
    }
  } catch {
    // Fallback below for limited mock/older implementations
  }
  if (typeof param.setTargetAtTime === 'function') {
    param.setTargetAtTime(safeTarget, now, Math.max(0.02, duration / 3));
  } else {
    param.value = safeTarget;
  }
}

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.compressor = null;
    this.analyser = null;
    this.channels = {};
    this.channelVolumes = {};
    this.masterVolume = DEFAULT_MASTER_VOLUME;
    this.lastError = '';
  }

  ensureContext() {
    if (this.ctx) return this.ctx;
    const AudioCtx = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AudioCtx) {
      this.lastError = 'Web Audio is not supported in this browser.';
      return null;
    }

    try {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.masterVolume;

      // Gentle master limiter prevents clipping when stacking pads + chime
      if (typeof this.ctx.createDynamicsCompressor === 'function') {
        this.compressor = this.ctx.createDynamicsCompressor();
        this.compressor.threshold.value = -14;
        this.compressor.knee.value = 20;
        this.compressor.ratio.value = 4;
        this.compressor.attack.value = 0.01;
        this.compressor.release.value = 0.25;
        this.masterGain.connect(this.compressor);
        this.compressor.connect(this.ctx.destination);
      } else {
        this.masterGain.connect(this.ctx.destination);
      }

      if (typeof this.ctx.createAnalyser === 'function') {
        this.analyser = this.ctx.createAnalyser();
        this.analyser.fftSize = 256;
        this.masterGain.connect(this.analyser);
      }

      this.lastError = '';
      return this.ctx;
    } catch (err) {
      this.lastError = err?.message || 'Could not initialize browser audio.';
      return null;
    }
  }

  async unlockContext() {
    const ctx = this.ensureContext();
    if (!ctx) {
      return { ok: false, error: this.lastError || 'Web Audio unavailable.' };
    }
    try {
      if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
        await ctx.resume();
      }
      this.lastError = '';
      return { ok: true, ctx, state: ctx.state };
    } catch (err) {
      const msg = err?.message || 'Audio playback was blocked by the browser.';
      this.lastError = msg;
      return { ok: false, error: msg };
    }
  }

  setupChannel(id) {
    if (this.channels[id]) return this.channels[id];
    const ctx = this.ensureContext();
    if (!ctx) return null;

    const gain = ctx.createGain();
    gain.gain.value = 0;
    gain.connect(this.masterGain);

    const nodes = [];
    if (id === 'rain') {
      const cfg = CHANNEL_PROFILES.rain;
      const src = ctx.createBufferSource();
      src.buffer = createNoiseBuffer(ctx, cfg.noiseType, 4);
      src.loop = true;

      const highpass = ctx.createBiquadFilter();
      highpass.type = 'highpass';
      highpass.frequency.value = cfg.highpassHz;

      const lowpass = ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.value = cfg.lowpassHz;

      const presence = ctx.createBiquadFilter();
      presence.type = 'peaking';
      presence.frequency.value = cfg.presenceHz;
      presence.Q.value = 0.8;
      presence.gain.value = cfg.presenceGainDb;

      src.connect(highpass);
      highpass.connect(lowpass);
      lowpass.connect(presence);
      presence.connect(gain);
      src.start();
      nodes.push(src, highpass, lowpass, presence);
    } else if (id === 'ocean') {
      const cfg = CHANNEL_PROFILES.ocean;
      const src = ctx.createBufferSource();
      src.buffer = createNoiseBuffer(ctx, cfg.noiseType, 5);
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = cfg.lowpassBaseHz;

      const waveGain = ctx.createGain();
      waveGain.gain.value = cfg.gainBase;

      const filterLfo = ctx.createOscillator();
      const filterLfoGain = ctx.createGain();
      filterLfo.type = 'sine';
      filterLfo.frequency.value = cfg.lfoHz;
      filterLfoGain.gain.value = cfg.lowpassSweepHz;
      filterLfo.connect(filterLfoGain);
      filterLfoGain.connect(filter.frequency);

      const ampLfo = ctx.createOscillator();
      const ampLfoGain = ctx.createGain();
      ampLfo.type = 'sine';
      ampLfo.frequency.value = cfg.lfoHz;
      ampLfoGain.gain.value = cfg.gainSweep;
      ampLfo.connect(ampLfoGain);
      ampLfoGain.connect(waveGain.gain);

      src.connect(filter);
      filter.connect(waveGain);
      waveGain.connect(gain);
      src.start();
      filterLfo.start();
      ampLfo.start();
      nodes.push(src, filter, waveGain, filterLfo, filterLfoGain, ampLfo, ampLfoGain);
    } else if (id === 'drone') {
      const cfg = CHANNEL_PROFILES.drone;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = cfg.lowpassHz;

      const mix = ctx.createGain();
      mix.gain.value = 1;
      mix.connect(filter);
      filter.connect(gain);

      for (const voice of cfg.frequencies) {
        const osc = ctx.createOscillator();
        const vGain = ctx.createGain();
        osc.type = voice.type;
        osc.frequency.value = voice.hz;
        vGain.gain.value = voice.gain;
        osc.connect(vGain);
        vGain.connect(mix);
        osc.start();
        nodes.push(osc, vGain);
      }
      nodes.push(mix, filter);
    } else {
      return null;
    }

    this.channels[id] = { gain, nodes };
    return this.channels[id];
  }

  getMasterVolume() {
    return this.masterVolume;
  }

  setMasterVolume(volume) {
    this.masterVolume = clampUnit(volume, DEFAULT_MASTER_VOLUME);
    if (this.ctx && this.masterGain) {
      rampGain(this.masterGain.gain, this.masterVolume, this.ctx.currentTime, 0.08);
    }
    return this.masterVolume;
  }

  async setChannelVolume(id, volume) {
    const unlocked = await this.unlockContext();
    if (!unlocked.ok) return false;

    const ch = this.setupChannel(id);
    if (!ch) {
      this.lastError = `Unknown sound channel: ${id}`;
      return false;
    }

    const profile = CHANNEL_PROFILES[id];
    const safeVol = clampUnit(volume, 0);
    const effectiveGain = safeVol * (profile?.trim || 0.6);
    this.channelVolumes[id] = safeVol;
    rampGain(ch.gain.gain, effectiveGain, unlocked.ctx.currentTime, 0.2);
    return true;
  }

  async playChime() {
    const unlocked = await this.unlockContext();
    if (!unlocked.ok) return false;

    const { ctx } = unlocked;
    try {
      const now = ctx.currentTime;
      const env = ctx.createGain();
      env.gain.setValueAtTime(0, now);
      env.gain.linearRampToValueAtTime(1, now + CHIME_PROFILE.attackSec);
      env.gain.linearRampToValueAtTime(0, now + CHIME_PROFILE.durationSec);
      env.connect(this.masterGain);

      for (const h of CHIME_PROFILE.harmonics) {
        const osc = ctx.createOscillator();
        const partialGain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(h.hz, now);
        partialGain.gain.setValueAtTime(h.gain, now);
        osc.connect(partialGain);
        partialGain.connect(env);
        osc.start(now);
        osc.stop(now + CHIME_PROFILE.durationSec + 0.15);
      }
      return true;
    } catch (err) {
      this.lastError = err?.message || 'Unable to play chime.';
      return false;
    }
  }

  stopAll(exceptId = null) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    for (const [id, ch] of Object.entries(this.channels)) {
      if (id === exceptId) continue;
      this.channelVolumes[id] = 0;
      rampGain(ch.gain.gain, 0, now, 0.16);
    }
  }

  getActiveLevel() {
    if (!this.analyser) return 0;
    const data = new Uint8Array(this.analyser.fftSize);
    this.analyser.getByteTimeDomainData(data);
    let sumSq = 0;
    for (let i = 0; i < data.length; i += 1) {
      const centered = (data[i] - 128) / 128;
      sumSq += centered * centered;
    }
    return Math.sqrt(sumSq / data.length);
  }

  getStatus() {
    const activeChannels = Object.entries(this.channelVolumes)
      .filter(([, vol]) => vol > 0.001)
      .map(([id]) => id);
    return {
      supported: Boolean(globalThis.AudioContext || globalThis.webkitAudioContext),
      state: this.ctx?.state || 'uninitialized',
      masterVolume: this.masterVolume,
      activeChannels,
      lastError: this.lastError,
    };
  }

  dispose() {
    this.stopAll();
    if (this.ctx) {
      try {
        this.ctx.close();
      } catch {
        // Ignore close errors
      }
    }
    this.ctx = null;
    this.masterGain = null;
    this.compressor = null;
    this.analyser = null;
    this.channels = {};
    this.channelVolumes = {};
  }
}

export const soundEngine = new SoundEngine();
