import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  RotateCcw,
  CheckCircle2,
  Circle,
  Shuffle,
  CloudRain,
  Waves,
  AudioWaveform,
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { TiltCard } from '../components/ui/TiltCard';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { SanctuaryIcon } from '../components/ui/SanctuaryIcon';
import { BREATHING_PATTERNS, SOUND_CHANNELS } from '../data/calmContent';
import { RESET_ROULETTE_OPTIONS, SCAVENGER_HUNT } from '../data/reflectionDeck';
import { soundEngine } from '../services/soundEngine';
import { useSanctuary, useTheme } from '../hooks/useSanctuary';

const SOUND_ICON_MAP = {
  rain: CloudRain,
  ocean: Waves,
  drone: AudioWaveform,
};

export default function CalmToolkitScreen() {
  const {
    state,
    toggleWindDownItem,
    resetWindDownChecklist,
    recordCalmSession,
    showToast,
  } = useSanctuary();
  const { prefersReducedMotion } = useTheme();

  const [tab, setTab] = useState('breathe');

  // Blooming 3D Breathing Sphere (StrictMode-pure single state object)
  const [patternId, setPatternId] = useState('box');
  const [breathingRunning, setBreathingRunning] = useState(false);
  const [breathTick, setBreathTick] = useState({
    phaseIdx: 0,
    secondsLeft: BREATHING_PATTERNS[0].phases[0].seconds,
    cyclesDone: 0,
  });

  const pattern = useMemo(
    () => BREATHING_PATTERNS.find((p) => p.id === patternId) || BREATHING_PATTERNS[0],
    [patternId]
  );
  const currentPhase = pattern.phases[breathTick.phaseIdx] || pattern.phases[0];
  const { secondsLeft, cyclesDone } = breathTick;

  useEffect(() => {
    if (!breathingRunning) return undefined;
    const timer = setInterval(() => {
      setBreathTick((prev) => {
        if (prev.secondsLeft > 1) {
          return { ...prev, secondsLeft: prev.secondsLeft - 1 };
        }
        const nextIdx = (prev.phaseIdx + 1) % pattern.phases.length;
        return {
          phaseIdx: nextIdx,
          secondsLeft: pattern.phases[nextIdx].seconds,
          cyclesDone: nextIdx === 0 ? prev.cyclesDone + 1 : prev.cyclesDone,
        };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [breathingRunning, pattern]);

  const handleSelectPattern = (id) => {
    const next = BREATHING_PATTERNS.find((p) => p.id === id) || BREATHING_PATTERNS[0];
    setBreathingRunning(false);
    setPatternId(id);
    setBreathTick({
      phaseIdx: 0,
      secondsLeft: next.phases[0].seconds,
      cyclesDone: 0,
    });
  };

  const handleTapPace = () => {
    if (breathingRunning) {
      setBreathingRunning(false);
      return;
    }
    setBreathTick((prev) => {
      const nextIdx = (prev.phaseIdx + 1) % pattern.phases.length;
      return {
        phaseIdx: nextIdx,
        secondsLeft: pattern.phases[nextIdx].seconds,
        cyclesDone: nextIdx === 0 ? prev.cyclesDone + 1 : prev.cyclesDone,
      };
    });
  };

  const handleFinishBreathing = () => {
    setBreathingRunning(false);
    if (cyclesDone > 0) recordCalmSession();
    setBreathTick({
      phaseIdx: 0,
      secondsLeft: pattern.phases[0].seconds,
      cyclesDone: 0,
    });
  };

  // Interactive 5-4-3-2-1 Scavenger Hunt
  const [huntStep, setHuntStep] = useState(0);
  const [pickedTiles, setPickedTiles] = useState({});

  const toggleHuntTile = (count, tile) => {
    setPickedTiles((prev) => {
      const curr = prev[count] || [];
      const next = curr.includes(tile)
        ? curr.filter((t) => t !== tile)
        : [...curr, tile];
      return { ...prev, [count]: next };
    });
  };

  // Web Audio Sound Pad Deck
  const [masterVol, setMasterVol] = useState(() => soundEngine.getMasterVolume());
  const [volumes, setVolumes] = useState({ rain: 0, ocean: 0, drone: 0 });
  const [audioWarning, setAudioWarning] = useState('');
  const [audioReadyMsg, setAudioReadyMsg] = useState('');
  const [timerMinutes, setTimerMinutes] = useState(5);
  const [timerRemaining, setTimerRemaining] = useState(null);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      soundEngine.stopAll();
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const handleMasterVolume = (nextVal) => {
    const applied = soundEngine.setMasterVolume(nextVal);
    setMasterVol(applied);
  };

  const handleVolumeChange = async (channelId, nextVal) => {
    setVolumes((prev) => ({ ...prev, [channelId]: nextVal }));
    setAudioReadyMsg('');
    const ok = await soundEngine.setChannelVolume(channelId, nextVal);
    if (!ok && nextVal > 0) {
      setAudioWarning(
        soundEngine.getStatus().lastError ||
          'Audio could not start automatically in this browser context.'
      );
    } else {
      setAudioWarning('');
    }
  };

  const handleTestChime = async () => {
    setAudioWarning('');
    const ok = await soundEngine.playChime();
    if (!ok) {
      setAudioWarning(
        soundEngine.getStatus().lastError ||
          'Audio could not start automatically in this browser context.'
      );
      setAudioReadyMsg('');
    } else {
      setAudioReadyMsg('Chime played.');
    }
  };

  const handleTogglePad = (channelId) => {
    const current = volumes[channelId] || 0;
    handleVolumeChange(channelId, current > 0 ? 0 : 0.8);
  };

  const handleStopSounds = () => {
    soundEngine.stopAll();
    setVolumes({ rain: 0, ocean: 0, drone: 0 });
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setTimerRemaining(null);
  };

  const handleStartSoundTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setTimerRemaining(timerMinutes * 60);
    timerRef.current = setInterval(() => {
      setTimerRemaining((prev) => (prev === null ? null : Math.max(0, prev - 1)));
    }, 1000);
    showToast(`Quiet timer set for ${timerMinutes} min.`);
  };

  useEffect(() => {
    if (timerRemaining !== 0) return;
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    soundEngine.playChime();
    soundEngine.stopAll();
    setVolumes({ rain: 0, ocean: 0, drone: 0 });
    setTimerRemaining(null);
    recordCalmSession();
  }, [timerRemaining, recordCalmSession]);

  // 60-Second Reset Roulette with playful shuffle spin
  const [roulettePick, setRoulettePick] = useState(null);
  const [spinSeed, setSpinSeed] = useState(0);

  const handleSpinRoulette = () => {
    const pool = roulettePick
      ? RESET_ROULETTE_OPTIONS.filter((o) => o.id !== roulettePick.id)
      : RESET_ROULETTE_OPTIONS;
    const choice = pool[Math.floor(Math.random() * pool.length)];
    setRoulettePick(choice);
    setSpinSeed((n) => n + 1);
    soundEngine.playChime();
  };

  const formatTimer = (totalSec) => {
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  const windDownDone = state.calm.windDownChecklist.filter((i) => i.checked).length;

  return (
    <div className="space-y-8">
      <header className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-sanctuary-text">
            Calm Campfire
          </h1>
          <p className="mt-1 text-sm text-sanctuary-muted">
            Luminous breathing sphere, 5-4-3-2-1 scavenger hunt, live Web Audio synth pads, and instant Reset Roulette.
          </p>
        </div>

        <Badge tone="calm">
          {state.calm.sessionsCompleted || 0} pause{(state.calm.sessionsCompleted || 0) === 1 ? '' : 's'} taken
        </Badge>
      </header>

      {/* Spring-sliding Tab Bar */}
      <div
        className="flex flex-wrap gap-1 rounded-2xl surface-well p-1.5"
        role="tablist"
        aria-label="Calm Arcade tools"
      >
        {[
          { id: 'breathe', label: 'Breathing Orb' },
          { id: 'hunt', label: '5-4-3-2-1 Hunt' },
          { id: 'sound', label: 'Sound Pads' },
          { id: 'roulette', label: 'Reset Roulette' },
          { id: 'winddown', label: 'Wind-Down' },
        ].map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              id={`calm-tab-${item.id}`}
              aria-controls={`calm-panel-${item.id}`}
              aria-selected={active}
              onClick={() => setTab(item.id)}
              className={`relative inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-3 text-xs font-medium transition-colors sm:text-sm ${
                active ? 'text-sanctuary-text' : 'text-sanctuary-muted hover:text-sanctuary-text'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="calm-tab-pill"
                  transition={
                    prefersReducedMotion
                      ? { duration: 0.01 }
                      : { type: 'spring', stiffness: 380, damping: 32 }
                  }
                  className="absolute inset-0 rounded-xl surface-tactile"
                />
              )}
              <SanctuaryIcon name={item.id} className="relative z-10 h-4 w-4" />
              <span className="relative z-10">{item.label}</span>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        {/* Multi-Layered Luminous 3D Breathing Sphere */}
        {tab === 'breathe' && (
          <motion.div
            key="breathe"
            id="calm-panel-breathe"
            role="tabpanel"
            aria-labelledby="calm-tab-breathe"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -6 }}
            className="space-y-6"
          >
            <div className="grid gap-3 sm:grid-cols-3">
              {BREATHING_PATTERNS.map((item) => {
                const active = item.id === patternId;
                return (
                  <TiltCard
                    key={item.id}
                    as="button"
                    maxTilt={5}
                    aria-pressed={active}
                    onClick={() => handleSelectPattern(item.id)}
                    className={`p-4 ${
                      active
                        ? '!bg-sanctuary-accent-soft ring-2 ring-sanctuary-accent/60'
                        : ''
                    }`}
                  >
                    <span className="block font-display text-base font-semibold text-sanctuary-text">
                      {item.name}
                    </span>
                    <span className="mt-0.5 block text-xs text-sanctuary-accent">
                      {item.subtitle}
                    </span>
                  </TiltCard>
                );
              })}
            </div>

            <Card className="flex flex-col items-center py-10 text-center">
              <p className="mb-6 max-w-md text-sm text-sanctuary-muted">
                {pattern.description}
              </p>

              {/* Luminous 3D Radial Sphere (glow dose-cap centerpiece!) */}
              <button
                type="button"
                onClick={handleTapPace}
                aria-label={breathingRunning ? 'Pause breathing orb' : 'Tap to pace breathing phase'}
                className="relative flex h-64 w-64 items-center justify-center rounded-full focus-visible:outline-offset-4"
              >
                {/* Outer ambient ripple */}
                {breathingRunning && !prefersReducedMotion && (
                  <span
                    aria-hidden="true"
                    className="animate-ripple absolute h-48 w-48 rounded-full border border-sanctuary-accent/40"
                  />
                )}
                {/* Back halo */}
                <div
                  aria-hidden="true"
                  className="breathing-orb absolute h-44 w-44 rounded-full"
                  style={{
                    background:
                      'radial-gradient(circle at 38% 32%, rgb(var(--accent) / 0.42), rgb(var(--calm) / 0.16) 62%, transparent 78%)',
                    transform:
                      prefersReducedMotion || !breathingRunning
                        ? 'scale(1)'
                        : `scale(${currentPhase.scale * 1.08})`,
                    transitionDuration: prefersReducedMotion
                      ? '0ms'
                      : `${currentPhase.seconds * 950}ms`,
                  }}
                />
                {/* 3D Core Sphere */}
                <div
                  aria-hidden="true"
                  className="breathing-orb h-36 w-36 rounded-full"
                  style={{
                    background:
                      'radial-gradient(circle at 32% 28%, rgb(var(--surface) / 0.96) 0%, rgb(var(--accent-soft)) 38%, rgb(var(--accent) / 0.85) 86%, rgb(var(--calm)) 100%)',
                    boxShadow:
                      '0 24px 48px -14px rgb(var(--accent) / 0.55), inset 0 6px 14px rgba(255,255,255,0.45), inset 0 -10px 20px rgba(0,0,0,0.18)',
                    transform:
                      prefersReducedMotion || !breathingRunning
                        ? 'scale(1)'
                        : `scale(${Math.min(1.26, currentPhase.scale * 0.94)})`,
                    transitionDuration: prefersReducedMotion
                      ? '0ms'
                      : `${currentPhase.seconds * 950}ms`,
                  }}
                />
                <div className="absolute inset-0 flex flex-col items-center justify-center px-6">
                  <span className="text-xs font-semibold text-sanctuary-text" aria-live="polite">
                    {currentPhase.label}
                  </span>
                  <span className="mt-0.5 font-display text-4xl font-semibold tabular-nums text-sanctuary-text">
                    {secondsLeft}
                  </span>
                  <span className="mt-1 text-[11px] text-sanctuary-muted">
                    {cyclesDone > 0
                      ? `Cycle ${cyclesDone}`
                      : breathingRunning
                        ? 'Tap to pause'
                        : 'Tap to pace'}
                  </span>
                </div>
              </button>

              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <Button size="lg" onClick={() => setBreathingRunning((prev) => !prev)}>
                  {breathingRunning ? (
                    <>
                      <Pause className="h-4 w-4" aria-hidden="true" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4" aria-hidden="true" />
                      <span>Start auto-pace</span>
                    </>
                  )}
                </Button>
                <Button variant="secondary" size="lg" onClick={handleFinishBreathing}>
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>Finish (+12 Dewdrops)</span>
                </Button>
              </div>
            </Card>
          </motion.div>
        )}

        {/* Interactive 5-4-3-2-1 Scavenger Hunt */}
        {tab === 'hunt' && (
          <motion.div
            key="hunt"
            id="calm-panel-hunt"
            role="tabpanel"
            aria-labelledby="calm-tab-hunt"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -6 }}
          >
            <Card className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-semibold text-sanctuary-text">
                    5-4-3-2-1 Scavenger Hunt
                  </h2>
                  <p className="text-xs text-sanctuary-muted">
                    Tap discovery tiles as you notice them in your space.
                  </p>
                </div>
                <div className="flex gap-1.5">
                  {SCAVENGER_HUNT.map((s, idx) => (
                    <button
                      key={s.count}
                      type="button"
                      onClick={() => setHuntStep(idx)}
                      aria-label={`Step ${s.count}: ${s.sense}`}
                      aria-current={huntStep === idx ? 'step' : undefined}
                      className={`flex h-9 w-9 items-center justify-center rounded-xl text-sm font-semibold transition-all ${
                        huntStep === idx
                          ? 'bg-sanctuary-accent text-sanctuary-accent-text shadow-soft'
                          : 'surface-well text-sanctuary-muted'
                      }`}
                    >
                      {s.count}
                    </button>
                  ))}
                </div>
              </div>

              {(() => {
                const step = SCAVENGER_HUNT[huntStep];
                const chosen = pickedTiles[step.count] || [];
                return (
                  <div className="space-y-5 rounded-[22px] surface-well p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge tone="accent">
                        <SanctuaryIcon name={step.sense} className="h-3.5 w-3.5" />
                        <span>
                          {step.count} to {step.sense}
                        </span>
                      </Badge>
                      <span className="text-xs font-medium text-sanctuary-muted tabular-nums">
                        {chosen.length} spotted
                      </span>
                    </div>
                    <p className="font-display text-lg font-medium text-sanctuary-text">
                      {step.prompt}
                    </p>

                    <div className="flex flex-wrap gap-2">
                      {step.tiles.map((tile) => {
                        const active = chosen.includes(tile);
                        return (
                          <button
                            key={tile}
                            type="button"
                            aria-pressed={active}
                            onClick={() => toggleHuntTile(step.count, tile)}
                            className={`min-h-[44px] rounded-xl px-3.5 py-2 text-xs font-medium transition-all active:scale-95 sm:text-sm ${
                              active
                                ? 'bg-sanctuary-accent text-sanctuary-accent-text shadow-soft'
                                : 'bg-sanctuary-surface text-sanctuary-text hover:bg-sanctuary-elevated'
                            }`}
                          >
                            {tile}
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex flex-wrap justify-between gap-2 pt-2">
                      <Button
                        variant="secondary"
                        disabled={huntStep === 0}
                        onClick={() => setHuntStep((i) => Math.max(0, i - 1))}
                      >
                        Previous
                      </Button>
                      {huntStep < SCAVENGER_HUNT.length - 1 ? (
                        <Button onClick={() => setHuntStep((i) => i + 1)}>
                          Next sense
                        </Button>
                      ) : (
                        <Button
                          onClick={() => {
                            recordCalmSession();
                            setHuntStep(0);
                            setPickedTiles({});
                          }}
                        >
                          Complete hunt (+12 Dewdrops)
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })()}
            </Card>
          </motion.div>
        )}

        {/* Tactile Web Audio Synth Pads with Live Waveform Bars */}
        {tab === 'sound' && (
          <motion.div
            key="sound"
            id="calm-panel-sound"
            role="tabpanel"
            aria-labelledby="calm-tab-sound"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -6 }}
          >
            <Card className="space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-semibold text-sanctuary-text">
                    Ambient Sound Pads
                  </h2>
                  <p className="mt-0.5 text-xs text-sanctuary-muted">
                    Synthesized locally with Web Audio API: zero MP3 downloads.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="secondary" onClick={handleTestChime}>
                    <Volume2 className="h-4 w-4" aria-hidden="true" />
                    <span>Test gentle chime</span>
                  </Button>
                  <Button size="sm" variant="ghost" onClick={handleStopSounds}>
                    <VolumeX className="h-4 w-4" aria-hidden="true" />
                    <span>Mute</span>
                  </Button>
                </div>
              </div>

              {/* Master Volume Control */}
              <div className="rounded-2xl surface-well px-4 py-3.5">
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <label htmlFor="sound-master" className="text-xs font-semibold text-sanctuary-text">
                    Master volume
                  </label>
                  <span className="text-xs font-medium tabular-nums text-sanctuary-accent">
                    {Math.round(masterVol * 100)}%
                  </span>
                </div>
                <input
                  id="sound-master"
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={masterVol}
                  onChange={(e) => handleMasterVolume(Number(e.target.value))}
                  className="h-2 w-full appearance-none rounded-lg bg-sanctuary-surface/80 accent-[rgb(var(--accent))]"
                />
              </div>

              {audioReadyMsg && !audioWarning && (
                <p role="status" className="text-xs text-sanctuary-accent">
                  {audioReadyMsg}
                </p>
              )}

              {audioWarning && (
                <p role="alert" className="rounded-xl bg-sanctuary-warm/15 px-3.5 py-2 text-xs text-sanctuary-warm">
                  {audioWarning}
                </p>
              )}

              <div className="grid gap-4 sm:grid-cols-3">
                {SOUND_CHANNELS.map((ch) => {
                  const vol = volumes[ch.id] || 0;
                  const active = vol > 0.01;
                  const Icon = SOUND_ICON_MAP[ch.id] || Waves;
                  return (
                    <div
                      key={ch.id}
                      className={`rounded-[22px] p-5 transition-all ${
                        active
                          ? 'bg-sanctuary-accent-soft ring-2 ring-sanctuary-accent/60 shadow-soft'
                          : 'surface-well'
                      }`}
                    >
                      <button
                        type="button"
                        aria-pressed={active}
                        onClick={() => handleTogglePad(ch.id)}
                        className="flex w-full items-center justify-between gap-2 text-left active:scale-[0.98]"
                      >
                        <span
                          className={`flex h-11 w-11 items-center justify-center rounded-xl transition-colors ${
                            active
                              ? 'bg-sanctuary-accent text-sanctuary-accent-text'
                              : 'bg-sanctuary-surface text-sanctuary-muted'
                          }`}
                        >
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </span>
                        {/* Live animated waveform bars */}
                        <div className="flex h-6 items-end gap-1" aria-hidden="true">
                          {[0, 1, 2, 3].map((bar) => (
                            <span
                              key={bar}
                              className={`w-1 rounded-full ${
                                active
                                  ? 'sound-wave-bar bg-sanctuary-accent'
                                  : 'h-2 bg-sanctuary-border'
                              }`}
                              style={{
                                height: active ? `${12 + (bar % 2) * 10}px` : '6px',
                                animationDelay: `${bar * 0.16}s`,
                              }}
                            />
                          ))}
                        </div>
                      </button>

                      <p className="mt-4 font-display text-base font-semibold text-sanctuary-text">
                        {ch.label}
                      </p>
                      <p className="text-[11px] text-sanctuary-muted">{ch.description}</p>
                      <input
                        aria-label={`${ch.label} volume`}
                        type="range"
                        min="0"
                        max="1"
                        step="0.05"
                        value={vol}
                        onChange={(e) => handleVolumeChange(ch.id, Number(e.target.value))}
                        className="mt-3.5 h-2 w-full appearance-none rounded-lg bg-sanctuary-surface/80 accent-[rgb(var(--accent))]"
                      />
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-sanctuary-border/60 pt-4">
                <div className="flex items-center gap-2 text-sm">
                  <label htmlFor="sound-timer" className="text-sanctuary-muted">
                    Fade-out timer:
                  </label>
                  <select
                    id="sound-timer"
                    value={timerMinutes}
                    onChange={(e) => setTimerMinutes(Number(e.target.value))}
                    className="min-h-[38px] rounded-xl surface-well px-2.5 text-sm text-sanctuary-text"
                  >
                    {[1, 3, 5, 10, 15, 30].map((m) => (
                      <option key={m} value={m}>
                        {m} min
                      </option>
                    ))}
                  </select>
                </div>
                {timerRemaining !== null ? (
                  <div className="flex items-center gap-2">
                    <Badge tone="accent">{formatTimer(timerRemaining)} left</Badge>
                    <Button size="sm" variant="ghost" onClick={handleStopSounds}>
                      Cancel
                    </Button>
                  </div>
                ) : (
                  <Button size="sm" onClick={handleStartSoundTimer}>
                    Start quiet timer
                  </Button>
                )}
              </div>
            </Card>
          </motion.div>
        )}

        {/* Spinning / Shuffling 60-Second Reset Roulette */}
        {tab === 'roulette' && (
          <motion.div
            key="roulette"
            id="calm-panel-roulette"
            role="tabpanel"
            aria-labelledby="calm-tab-roulette"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -6 }}
          >
            <Card className="flex flex-col items-center space-y-6 py-10 text-center">
              <div>
                <h2 className="font-display text-2xl font-semibold text-sanctuary-text">
                  60-Second Reset Roulette
                </h2>
                <p className="mt-1 max-w-md text-sm text-sanctuary-muted">
                  Low on mental battery? Deal one tiny, zero-effort grounding card.
                </p>
              </div>

              <Button size="lg" onClick={handleSpinRoulette}>
                <Shuffle className="h-4 w-4" aria-hidden="true" />
                <span>{roulettePick ? 'Deal another card' : 'Deal a reset card'}</span>
              </Button>

              <AnimatePresence mode="wait">
                {roulettePick && (
                  <motion.div
                    key={`${roulettePick.id}-${spinSeed}`}
                    initial={prefersReducedMotion ? false : { opacity: 0, rotateY: -90, scale: 0.92 }}
                    animate={{ opacity: 1, rotateY: 0, scale: 1 }}
                    exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, rotateY: 90, scale: 0.92 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                    className="w-full max-w-md perspective-1000"
                  >
                    <TiltCard foil className="space-y-4 p-6 text-left">
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-sanctuary-accent-soft text-sanctuary-accent">
                          <SanctuaryIcon name="breathe" className="h-5 w-5" />
                        </span>
                        <Badge tone="warm">{roulettePick.duration}</Badge>
                      </div>
                      <h3 className="font-display text-xl font-semibold text-sanctuary-text">
                        {roulettePick.title}
                      </h3>
                      <ol className="space-y-2 text-sm text-sanctuary-text">
                        {roulettePick.steps.map((s, idx) => (
                          <li key={s} className="flex gap-2.5">
                            <span className="font-semibold text-sanctuary-accent tabular-nums">
                              {idx + 1}.
                            </span>
                            <span>{s}</span>
                          </li>
                        ))}
                      </ol>
                      <div className="pt-2">
                        <Button
                          size="sm"
                          onClick={() => {
                            recordCalmSession();
                            setRoulettePick(null);
                          }}
                        >
                          Done (+12 Dewdrops)
                        </Button>
                      </div>
                    </TiltCard>
                  </motion.div>
                )}
              </AnimatePresence>
            </Card>
          </motion.div>
        )}

        {/* Wind-Down Checklist */}
        {tab === 'winddown' && (
          <motion.div
            key="winddown"
            id="calm-panel-winddown"
            role="tabpanel"
            aria-labelledby="calm-tab-winddown"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -6 }}
          >
            <Card className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-xl font-semibold text-sanctuary-text">
                    Gentle Wind-Down
                  </h2>
                  <p className="text-xs text-sanctuary-muted">
                    Tap whatever feels soothing tonight. Skipping items is completely fine.
                  </p>
                </div>
                <Badge tone="calm">
                  {windDownDone} of {state.calm.windDownChecklist.length}
                </Badge>
              </div>

              <ul className="divide-y divide-sanctuary-border/50">
                {state.calm.windDownChecklist.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => toggleWindDownItem(item.id)}
                      aria-pressed={item.checked}
                      className="flex min-h-[54px] w-full items-center gap-3.5 py-3 text-left transition-colors"
                    >
                      {item.checked ? (
                        <CheckCircle2 className="h-5 w-5 flex-shrink-0 text-sanctuary-accent" aria-hidden="true" />
                      ) : (
                        <Circle className="h-5 w-5 flex-shrink-0 text-sanctuary-muted" aria-hidden="true" />
                      )}
                      <span
                        className={`text-sm ${
                          item.checked
                            ? 'text-sanctuary-muted line-through'
                            : 'text-sanctuary-text'
                        }`}
                      >
                        {item.label}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>

              <div className="flex justify-end">
                <Button size="sm" variant="ghost" onClick={resetWindDownChecklist}>
                  Reset checklist
                </Button>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
