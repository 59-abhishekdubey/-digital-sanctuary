import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Pause, Play, PhoneCall, ArrowLeft, Volume2, VolumeX } from 'lucide-react';
import { AmbientSkyCanvas } from '../components/AmbientSkyCanvas';
import { CrisisModal } from '../components/layout/CrisisModal';
import {
  REFUGE_GROUNDING_NUDGES,
  REFUGE_SOUND_PRESETS,
  REFUGE_VALIDATION_LINES,
} from '../data/refugeContent';
import { soundEngine } from '../services/soundEngine';
import { getAtmosphereMeta } from '../services/atmosphereEngine';
import { useTheme } from '../hooks/useSanctuary';

/**
 * Heavy-Day Refuge Mode ("Just Sit With Me").
 * Zero tracking, zero Dewdrops, zero levels, zero badges, zero checklists, zero demands.
 * Entering or using Refuge never writes to user storage or increments any counter.
 */
const EXHALE_PHASES = [
  { key: 'inhale', label: 'Breathe in softly', seconds: 4, scale: 1.24 },
  { key: 'exhale', label: 'Long, easy exhale', seconds: 6, scale: 0.9 },
];

export default function RefugeScreen({ navigate }) {
  const { atmosphere, prefersReducedMotion } = useTheme();
  const skyMeta = getAtmosphereMeta(atmosphere);

  // Slow 4-6 exhale-forward rhythm (pure local ephemeral state)
  const [breathingActive, setBreathingActive] = useState(true);
  const [phase, setPhase] = useState({ idx: 0, secondsLeft: 4 });

  // Quiet rotating validation line (tap to step gently)
  const [lineIdx, setLineIdx] = useState(0);

  // Optional 1-tap sound preset (silence default)
  const [soundId, setSoundId] = useState('silence');
  const [soundLevel, setSoundLevel] = useState(0.75);
  const [audioHint, setAudioHint] = useState('');

  // Optional unlogged grounding cue (never saved)
  const [activeNudgeId, setActiveNudgeId] = useState(null);
  const [pulseCount, setPulseCount] = useState(0);

  // Crisis modal
  const [crisisOpen, setCrisisOpen] = useState(false);

  useEffect(() => {
    if (!breathingActive) return undefined;
    const timer = setInterval(() => {
      setPhase((prev) => {
        if (prev.secondsLeft > 1) {
          return { ...prev, secondsLeft: prev.secondsLeft - 1 };
        }
        const nextIdx = prev.idx === 0 ? 1 : 0;
        return { idx: nextIdx, secondsLeft: EXHALE_PHASES[nextIdx].seconds };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [breathingActive]);

  useEffect(() => {
    if (activeNudgeId !== 'feet') {
      setPulseCount(0);
      return undefined;
    }
    setPulseCount(1);
    const t1 = setTimeout(() => setPulseCount(2), 1400);
    const t2 = setTimeout(() => setPulseCount(3), 2800);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [activeNudgeId]);

  useEffect(() => {
    return () => {
      soundEngine.stopAll();
    };
  }, []);

  const handleSelectSound = async (nextId) => {
    setSoundId(nextId);
    setAudioHint('');
    if (nextId === 'silence') {
      soundEngine.stopAll();
      return;
    }
    soundEngine.stopAll(nextId);
    const ok = await soundEngine.setChannelVolume(nextId, soundLevel);
    if (!ok) {
      setAudioHint(
        soundEngine.getStatus().lastError ||
          'Audio could not start automatically in this browser.'
      );
    }
  };

  const handleSoundLevelChange = async (nextVal) => {
    setSoundLevel(nextVal);
    if (soundId === 'silence') return;
    const ok = await soundEngine.setChannelVolume(soundId, nextVal);
    if (!ok) {
      setAudioHint(
        soundEngine.getStatus().lastError ||
          'Audio could not start automatically in this browser.'
      );
    } else {
      setAudioHint('');
    }
  };

  const handleTestChime = async () => {
    setAudioHint('');
    const ok = await soundEngine.playChime();
    if (!ok) {
      setAudioHint(
        soundEngine.getStatus().lastError ||
          'Audio could not start automatically in this browser.'
      );
    }
  };

  const currentPhase = EXHALE_PHASES[phase.idx];
  const currentLine = REFUGE_VALIDATION_LINES[lineIdx];

  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-x-hidden bg-sanctuary-bg text-sanctuary-text">
      <AmbientSkyCanvas period={atmosphere} interactive />

      {/* Quiet Top Bar: Exit Home + Real Human Support */}
      <header className="relative z-10 mx-auto flex w-full max-w-4xl items-center justify-between gap-3 px-5 py-5 sm:px-8">
        <button
          type="button"
          onClick={() => {
            soundEngine.stopAll();
            navigate('home');
          }}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full px-3.5 text-sm font-medium text-sanctuary-muted transition-colors hover:bg-sanctuary-elevated/60 hover:text-sanctuary-text"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Leave Refuge</span>
        </button>

        <span className="hidden text-xs text-sanctuary-muted sm:inline">
          {skyMeta.label} · Nothing here is tracked
        </span>

        <button
          type="button"
          onClick={() => setCrisisOpen(true)}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-sanctuary-crisis/50 bg-sanctuary-surface/95 px-4 text-xs font-semibold text-sanctuary-crisis shadow-soft transition-colors hover:bg-sanctuary-crisis/15 sm:text-sm"
        >
          <PhoneCall className="h-4 w-4" aria-hidden="true" />
          <span>Talk to a real person</span>
        </button>
      </header>

      {/* Calm Living Centerpiece */}
      <main className="relative z-10 mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-5 py-8 text-center sm:px-8">
        <h1 className="sr-only">Refuge Mode: quiet breathing and rest</h1>

        {/* Rotating Non-Preachy Validation Line */}
        <button
          type="button"
          onClick={() => setLineIdx((i) => (i + 1) % REFUGE_VALIDATION_LINES.length)}
          aria-label="Read another quiet line"
          className="mb-10 min-h-[68px] max-w-lg rounded-2xl px-4 py-2 transition-colors hover:bg-sanctuary-elevated/35"
        >
          <AnimatePresence mode="wait">
            <motion.p
              key={currentLine}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -6 }}
              transition={{ duration: prefersReducedMotion ? 0.01 : 0.45 }}
              className="font-display text-2xl font-medium leading-snug text-sanctuary-text sm:text-3xl"
            >
              {currentLine}
            </motion.p>
          </AnimatePresence>
          <span className="mt-2 block text-[11px] text-sanctuary-muted">
            Tap for another quiet line, or leave it still
          </span>
        </button>

        {/* Slow 4-6 Exhale-Forward Breathing Companion Orb */}
        <button
          type="button"
          onClick={() => setBreathingActive((v) => !v)}
          aria-label={breathingActive ? 'Pause breathing companion orb' : 'Resume breathing companion orb'}
          className="relative flex h-64 w-64 items-center justify-center rounded-full focus-visible:outline-offset-4 sm:h-72 sm:w-72"
        >
          {breathingActive && !prefersReducedMotion && (
            <span
              aria-hidden="true"
              className="animate-ripple absolute h-48 w-48 rounded-full border border-sanctuary-accent/30"
            />
          )}
          <div
            aria-hidden="true"
            className="breathing-orb absolute h-48 w-48 rounded-full sm:h-52 sm:w-52"
            style={{
              background:
                'radial-gradient(circle at 38% 34%, rgb(var(--accent) / 0.34), rgb(var(--calm) / 0.14) 64%, transparent 80%)',
              transform:
                prefersReducedMotion || !breathingActive
                  ? 'scale(1)'
                  : `scale(${currentPhase.scale * 1.06})`,
              transitionDuration: prefersReducedMotion
                ? '0ms'
                : `${currentPhase.seconds * 950}ms`,
            }}
          />
          <div
            aria-hidden="true"
            className="breathing-orb h-36 w-36 rounded-full sm:h-40 sm:w-40"
            style={{
              background:
                'radial-gradient(circle at 34% 28%, rgb(var(--surface) / 0.94) 0%, rgb(var(--accent-soft)) 46%, rgb(var(--accent) / 0.72) 88%, rgb(var(--calm)) 100%)',
              boxShadow:
                '0 22px 46px -16px rgb(var(--accent) / 0.42), inset 0 6px 14px rgba(255,255,255,0.38)',
              transform:
                prefersReducedMotion || !breathingActive
                  ? 'scale(1)'
                  : `scale(${currentPhase.scale})`,
              transitionDuration: prefersReducedMotion
                ? '0ms'
                : `${currentPhase.seconds * 950}ms`,
            }}
          />
          <div className="absolute inset-0 flex flex-col items-center justify-center px-6">
            <span className="text-xs font-medium text-sanctuary-text" aria-live="polite">
              {breathingActive ? currentPhase.label : 'Paused'}
            </span>
            <span className="mt-1 font-display text-4xl font-semibold tabular-nums text-sanctuary-text">
              {phase.secondsLeft}
            </span>
            <span className="mt-1.5 inline-flex items-center gap-1 text-[11px] text-sanctuary-muted">
              {breathingActive ? (
                <>
                  <Pause className="h-3 w-3" aria-hidden="true" />
                  <span>Tap to pause</span>
                </>
              ) : (
                <>
                  <Play className="h-3 w-3" aria-hidden="true" />
                  <span>Tap to resume</span>
                </>
              )}
            </span>
          </div>
        </button>

        {/* Optional 1-Tap Sound Selector (no sliders) */}
        <div className="mt-10 space-y-2">
          <div
            role="group"
            aria-label="Optional calm background sound"
            className="inline-flex flex-wrap justify-center gap-1.5 rounded-full surface-well p-1.5"
          >
            {REFUGE_SOUND_PRESETS.map((preset) => {
              const active = soundId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleSelectSound(preset.id)}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-sanctuary-surface text-sanctuary-text shadow-soft'
                      : 'text-sanctuary-muted hover:text-sanctuary-text'
                  }`}
                >
                  {preset.id === 'silence' ? (
                    <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{preset.label}</span>
                </button>
              );
            })}
          </div>
          {soundId !== 'silence' && (
            <div className="mx-auto flex max-w-xs items-center gap-3 pt-1">
              <label htmlFor="refuge-sound-level" className="text-[11px] text-sanctuary-muted">
                Level
              </label>
              <input
                id="refuge-sound-level"
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={soundLevel}
                onChange={(e) => handleSoundLevelChange(Number(e.target.value))}
                className="h-1.5 flex-1 appearance-none rounded-lg surface-well accent-[rgb(var(--accent))]"
              />
              <span className="w-8 text-right text-[11px] tabular-nums text-sanctuary-muted">
                {Math.round(soundLevel * 100)}%
              </span>
            </div>
          )}
          <div>
            <button
              type="button"
              onClick={handleTestChime}
              className="text-[11px] font-medium text-sanctuary-muted underline underline-offset-4 hover:text-sanctuary-text"
            >
              Test gentle chime
            </button>
          </div>
          {audioHint && (
            <p className="text-xs text-sanctuary-warm" role="alert">
              {audioHint}
            </p>
          )}
        </div>
      </main>

      {/* Soft Unlogged Grounding Nudges */}
      <footer className="relative z-10 mx-auto w-full max-w-3xl space-y-4 px-5 pb-8 pt-2 sm:px-8">
        <div className="flex flex-wrap justify-center gap-2">
          {REFUGE_GROUNDING_NUDGES.map((nudge) => {
            const active = activeNudgeId === nudge.id;
            return (
              <button
                key={nudge.id}
                type="button"
                aria-pressed={active}
                onClick={() => setActiveNudgeId(active ? null : nudge.id)}
                className={`min-h-[42px] rounded-full px-4 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-sanctuary-accent-soft text-sanctuary-accent'
                    : 'surface-well text-sanctuary-muted hover:text-sanctuary-text'
                }`}
              >
                {nudge.label}
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          {activeNudgeId && (() => {
            const chosen = REFUGE_GROUNDING_NUDGES.find((n) => n.id === activeNudgeId);
            if (!chosen) return null;
            return (
              <motion.div
                key={chosen.id}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -4 }}
                className="mx-auto max-w-md rounded-2xl surface-well px-5 py-3.5 text-center"
              >
                <p className="text-xs leading-relaxed text-sanctuary-text">
                  {chosen.detail}
                </p>
                {chosen.kind === 'pulses' && (
                  <div className="mt-2.5 flex justify-center gap-2.5" aria-hidden="true">
                    {[1, 2, 3].map((dot) => (
                      <span
                        key={dot}
                        className={`h-2.5 w-2.5 rounded-full transition-colors duration-700 ${
                          pulseCount >= dot ? 'bg-sanctuary-accent' : 'bg-sanctuary-border'
                        }`}
                      />
                    ))}
                  </div>
                )}
                {chosen.kind === 'wave' && (
                  <div className="mx-auto mt-2.5 h-1.5 w-32 overflow-hidden rounded-full bg-sanctuary-border/60" aria-hidden="true">
                    <motion.div
                      initial={{ width: '0%' }}
                      animate={{ width: '100%' }}
                      transition={{ duration: prefersReducedMotion ? 0.01 : 5, ease: 'easeInOut' }}
                      className="h-full rounded-full bg-sanctuary-accent"
                    />
                  </div>
                )}
              </motion.div>
            );
          })()}
        </AnimatePresence>

        <p className="pt-1 text-center text-[11px] text-sanctuary-muted">
          You can stay as long as you like. Zero scoring, zero logs, zero pressure.
        </p>
      </footer>

      <CrisisModal
        open={crisisOpen}
        onClose={() => setCrisisOpen(false)}
        onNavigateSafety={() => {
          soundEngine.stopAll();
          navigate('safety');
        }}
      />
    </div>
  );
}
