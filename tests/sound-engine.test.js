import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CHANNEL_PROFILES,
  CHIME_PROFILE,
  DEFAULT_MASTER_VOLUME,
  SoundEngine,
  createNoiseBuffer,
} from '../src/services/soundEngine.js';

function createMockAudioParam(initial = 0) {
  return {
    value: initial,
    events: [],
    setValueAtTime(v, t) {
      this.value = v;
      this.events.push(['set', v, t]);
    },
    linearRampToValueAtTime(v, t) {
      this.value = v;
      this.events.push(['linear', v, t]);
    },
    setTargetAtTime(v, t) {
      this.value = v;
      this.events.push(['target', v, t]);
    },
    cancelScheduledValues(t) {
      this.events.push(['cancel', t]);
    },
  };
}

function createMockNode(extra = {}) {
  return {
    connect() {},
    start() {},
    stop() {},
    ...extra,
  };
}

function installMockAudioContext(initialState = 'suspended') {
  const prev = globalThis.AudioContext;
  let resumed = 0;

  class MockAudioContext {
    constructor() {
      this.state = initialState;
      this.sampleRate = 44100;
      this.currentTime = 1.0;
      this.destination = createMockNode();
    }
    async resume() {
      resumed += 1;
      this.state = 'running';
    }
    close() {
      this.state = 'closed';
    }
    createGain() {
      return createMockNode({ gain: createMockAudioParam(1) });
    }
    createDynamicsCompressor() {
      return createMockNode({
        threshold: createMockAudioParam(-14),
        knee: createMockAudioParam(20),
        ratio: createMockAudioParam(4),
        attack: createMockAudioParam(0.01),
        release: createMockAudioParam(0.25),
      });
    }
    createAnalyser() {
      return createMockNode({
        fftSize: 256,
        getByteTimeDomainData(arr) {
          arr.fill(128);
        },
      });
    }
    createBuffer(channels, length) {
      const data = new Float32Array(length);
      return {
        getChannelData: () => data,
      };
    }
    createBufferSource() {
      return createMockNode({ buffer: null, loop: false });
    }
    createBiquadFilter() {
      return createMockNode({
        type: 'lowpass',
        frequency: createMockAudioParam(400),
        Q: createMockAudioParam(1),
        gain: createMockAudioParam(0),
      });
    }
    createOscillator() {
      return createMockNode({
        type: 'sine',
        frequency: createMockAudioParam(440),
      });
    }
  }

  globalThis.AudioContext = MockAudioContext;
  return {
    getResumedCount: () => resumed,
    restore: () => {
      globalThis.AudioContext = prev;
    },
  };
}

test('createNoiseBuffer normalizes pink and brown-pink buffers for clear audible level', () => {
  const mock = installMockAudioContext();
  try {
    const ctx = new globalThis.AudioContext();
    const pink = createNoiseBuffer(ctx, 'pink', 1).getChannelData(0);
    const wave = createNoiseBuffer(ctx, 'brown-pink', 1).getChannelData(0);

    const pinkPeak = Math.max(...pink.map((v) => Math.abs(v)));
    const wavePeak = Math.max(...wave.map((v) => Math.abs(v)));
    assert.ok(pinkPeak > 0.7 && pinkPeak <= 0.85);
    assert.ok(wavePeak > 0.7 && wavePeak <= 0.9);
  } finally {
    mock.restore();
  }
});

test('SoundEngine defaults masterVolume to 0.7, unlocks suspended AudioContext, and schedules audible linear ramps', async () => {
  const mock = installMockAudioContext('suspended');
  try {
    const engine = new SoundEngine();
    assert.equal(engine.getMasterVolume(), DEFAULT_MASTER_VOLUME);
    assert.equal(DEFAULT_MASTER_VOLUME, 0.7);

    const ok = await engine.setChannelVolume('rain', 0.8);
    assert.equal(ok, true);
    assert.equal(mock.getResumedCount(), 1);
    assert.equal(engine.getStatus().state, 'running');
    assert.deepEqual(engine.getStatus().activeChannels, ['rain']);

    const rainGain = engine.channels.rain.gain.gain;
    assert.ok(rainGain.value > 0.4, `Expected audible rain gain, got ${rainGain.value}`);
    assert.equal(rainGain.value, 0.8 * CHANNEL_PROFILES.rain.trim);

    // Switching with stopAll(exceptId) keeps target channel active cleanly
    await engine.setChannelVolume('ocean', 0.75);
    engine.stopAll('ocean');
    assert.deepEqual(engine.getStatus().activeChannels, ['ocean']);
    assert.equal(engine.channels.rain.gain.gain.value, 0);

    // Chime uses safe linear ramps to 0 (no stalling exponentialRamp to 0)
    const chimeOk = await engine.playChime();
    assert.equal(chimeOk, true);
    assert.ok(CHIME_PROFILE.harmonics.every((h) => h.hz >= 500));

    // Master volume clamps cleanly
    assert.equal(engine.setMasterVolume(2.5), 1);
    assert.equal(engine.setMasterVolume(-1), 0);

    engine.dispose();
  } finally {
    mock.restore();
  }
});

test('SoundEngine surfaces clear error message when AudioContext is unsupported', async () => {
  const prev = globalThis.AudioContext;
  const prevWebkit = globalThis.webkitAudioContext;
  delete globalThis.AudioContext;
  delete globalThis.webkitAudioContext;
  try {
    const engine = new SoundEngine();
    const ok = await engine.setChannelVolume('rain', 0.7);
    assert.equal(ok, false);
    assert.match(engine.getStatus().lastError, /not supported/i);
  } finally {
    globalThis.AudioContext = prev;
    globalThis.webkitAudioContext = prevWebkit;
  }
});

test('Channel profiles keep Warm hum audible on small laptop/phone speakers', () => {
  assert.ok(CHANNEL_PROFILES.drone.frequencies.some((f) => f.hz >= 110 && f.hz <= 250));
  assert.ok(CHANNEL_PROFILES.rain.lowpassHz >= 1800);
  assert.ok(CHANNEL_PROFILES.ocean.lowpassBaseHz >= 500);
});
