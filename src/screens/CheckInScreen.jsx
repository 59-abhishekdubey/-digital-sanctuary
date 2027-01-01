import { useMemo, useState, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Mic, Trash2, Plus, ArrowLeft, Droplets, CloudMoon } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { TiltCard } from '../components/ui/TiltCard';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';
import { SanctuaryIcon } from '../components/ui/SanctuaryIcon';
import { EMOTIONS, getEmotionById, getTagLabel } from '../data/emotions';
import { HEAVY_EMOTION_IDS, HEAVY_WEATHER_IDS } from '../data/refugeContent';
import {
  FACTOR_GROUPS,
  MOOD_NEEDS,
  WEATHER_VIBES,
  getMoodNeedById,
  getWeatherVibeById,
} from '../data/reflectionDeck';
import { useSanctuary, useTheme } from '../hooks/useSanctuary';
import { useSpeechToText } from '../hooks/useSpeechToText';
import { formatDateTime } from '../utils/date';

const WEATHER_ICON_MAP = {
  sunny: 'sun',
  cozy: 'caffeine',
  electric: 'calm',
  stormy: 'future',
  foggy: 'future',
  'low-battery': 'burnout',
};

const NEED_ICON_MAP = {
  breather: 'breathe',
  shift: 'cloud-spotter',
  momentum: 'tiny-steps',
  pause: 'moon',
  ground: 'outdoors',
};

export default function CheckInScreen({ navigate }) {
  const { state, addCheckIn, deleteCheckIn } = useSanctuary();
  const { prefersReducedMotion, gentleMode } = useTheme();

  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState(1);
  const [showHeavyPause, setShowHeavyPause] = useState(false);
  const [weatherId, setWeatherId] = useState('cozy');
  const [selectedMoodId, setSelectedMoodId] = useState('calm');
  const [intensity, setIntensity] = useState(55);
  const [selectedTags, setSelectedTags] = useState([]);
  const [needId, setNeedId] = useState('breather');
  const [showCustomNote, setShowCustomNote] = useState(false);
  const [note, setNote] = useState('');
  const [lastSaved, setLastSaved] = useState(null);

  const handleVoiceResult = useCallback((transcript) => {
    setNote((prev) => (prev ? `${prev} ${transcript}` : transcript));
  }, []);
  const speech = useSpeechToText({ onResult: handleVoiceResult });

  const selectedMood = useMemo(() => getEmotionById(selectedMoodId), [selectedMoodId]);
  const selectedWeather = useMemo(() => getWeatherVibeById(weatherId), [weatherId]);
  const selectedNeed = useMemo(() => getMoodNeedById(needId), [needId]);

  const suggestedEmotions = useMemo(() => {
    const quadrant = selectedWeather?.quadrant;
    if (!quadrant) return EMOTIONS;
    const primary = EMOTIONS.filter((e) => e.quadrant === quadrant);
    const others = EMOTIONS.filter((e) => e.quadrant !== quadrant).slice(0, 4);
    return [...primary, ...others];
  }, [selectedWeather]);

  const goToStep = (nextStep) => {
    setDirection(nextStep >= step ? 1 : -1);
    setStep(nextStep);
  };

  const toggleTag = (tagId) => {
    setSelectedTags((prev) =>
      prev.includes(tagId) ? prev.filter((id) => id !== tagId) : [...prev, tagId]
    );
  };

  const handleCompleteQuest = (pickedNeedId) => {
    setNeedId(pickedNeedId);
    const saved = addCheckIn({
      moodId: selectedMoodId,
      intensity,
      tags: selectedTags,
      note,
      weatherId,
      needId: pickedNeedId,
    });
    setLastSaved({ entry: saved, need: getMoodNeedById(pickedNeedId) });
    goToStep(4);
  };

  const isHeavySelection =
    HEAVY_WEATHER_IDS.includes(weatherId) || HEAVY_EMOTION_IDS.includes(selectedMoodId);

  const handleStep1Continue = () => {
    if (isHeavySelection && !showHeavyPause) {
      setShowHeavyPause(true);
      return;
    }
    setShowHeavyPause(false);
    goToStep(2);
  };

  const handleStartOver = () => {
    setDirection(-1);
    setStep(1);
    setShowHeavyPause(false);
    setSelectedTags([]);
    setNote('');
    setShowCustomNote(false);
    setIntensity(55);
  };

  const stepVariants = {
    enter: (dir) => (prefersReducedMotion ? { opacity: 1 } : { opacity: 0, x: dir * 28 }),
    center: { opacity: 1, x: 0 },
    exit: (dir) => (prefersReducedMotion ? { opacity: 1 } : { opacity: 0, x: dir * -28 }),
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-sanctuary-text">
            Mood Pond
          </h1>
          <p className="mt-1 text-sm text-sanctuary-muted">
            Three quick taps, zero typing needed. Everything stays private on this device.
          </p>
        </div>
        {step < 4 && !gentleMode && (
          <div className="inline-flex items-center gap-2 rounded-full surface-tactile px-3.5 py-1.5 text-xs font-medium text-sanctuary-text">
            <span>Step {step} of 3</span>
            <span className="inline-flex items-center gap-1 text-sanctuary-warm tabular-nums">
              <Droplets className="h-3.5 w-3.5" aria-hidden="true" />
              +10
            </span>
          </div>
        )}
      </header>

      {/* Smooth Progress Track */}
      {step < 4 && (
        <div className="h-2 w-full overflow-hidden rounded-full surface-well" aria-hidden="true">
          <motion.div
            animate={{ width: `${(step / 3) * 100}%` }}
            transition={{ type: 'spring', stiffness: 260, damping: 28 }}
            className="h-full rounded-full bg-sanctuary-accent"
          />
        </div>
      )}

      {/* Animated Quest Steps */}
      <AnimatePresence mode="wait" custom={direction}>
        {step === 1 && (
          <motion.div
            key="step-1"
            custom={direction}
            variants={stepVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={
              prefersReducedMotion
                ? { duration: 0.01 }
                : { type: 'spring', stiffness: 300, damping: 28 }
            }
          >
            <Card className="space-y-6">
              <div>
                <h2 className="font-display text-xl font-semibold text-sanctuary-text">
                  What is your inner weather right now?
                </h2>
                <div className="mt-3.5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {WEATHER_VIBES.map((w) => {
                    const active = weatherId === w.id;
                    return (
                      <TiltCard
                        key={w.id}
                        as="button"
                        maxTilt={6}
                        aria-pressed={active}
                      onClick={() => {
                        setWeatherId(w.id);
                        setShowHeavyPause(false);
                        const first = EMOTIONS.find((e) => e.quadrant === w.quadrant);
                        if (first) setSelectedMoodId(first.id);
                      }}
                        className={`flex min-h-[82px] flex-col items-center justify-center gap-2 p-3.5 text-center ${
                          active
                            ? '!bg-sanctuary-accent-soft ring-2 ring-sanctuary-accent/70 text-sanctuary-accent'
                            : 'text-sanctuary-text'
                        }`}
                      >
                        <SanctuaryIcon
                          name={WEATHER_ICON_MAP[w.id] || 'sun'}
                          className={`h-5 w-5 ${active ? 'text-sanctuary-accent' : 'text-sanctuary-warm'}`}
                        />
                        <span className="text-xs font-semibold">{w.label}</span>
                      </TiltCard>
                    );
                  })}
                </div>
              </div>

              <div className="surface-well rounded-[20px] p-4 sm:p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-sanctuary-text">
                    Closest feeling tile
                  </h3>
                  <span className="text-xs text-sanctuary-muted">
                    {selectedMood.emoji} {selectedMood.label}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {suggestedEmotions.map((emotion) => {
                    const active = selectedMoodId === emotion.id;
                    return (
                      <button
                        key={emotion.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          setSelectedMoodId(emotion.id);
                          setShowHeavyPause(false);
                        }}
                        className={`flex min-h-[48px] items-center gap-2 rounded-xl px-3 py-2 text-left text-sm transition-all active:scale-95 ${
                          active
                            ? 'bg-sanctuary-accent text-sanctuary-accent-text font-semibold shadow-soft'
                            : 'bg-sanctuary-surface text-sanctuary-text hover:bg-sanctuary-elevated'
                        }`}
                      >
                        <span className="text-lg" aria-hidden="true">
                          {emotion.emoji}
                        </span>
                        <span className="truncate">{emotion.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label htmlFor="quest-intensity" className="text-sm font-medium text-sanctuary-text">
                    Intensity
                  </label>
                  <span className="text-sm font-semibold tabular-nums text-sanctuary-accent">
                    {intensity}%
                  </span>
                </div>
                <input
                  id="quest-intensity"
                  type="range"
                  min="0"
                  max="100"
                  value={intensity}
                  onChange={(e) => setIntensity(Number(e.target.value))}
                  className="h-2.5 w-full appearance-none rounded-lg surface-well accent-[rgb(var(--accent))]"
                />
              </div>

              {showHeavyPause ? (
                <div className="rounded-[20px] bg-sanctuary-accent-soft/75 p-5 text-center space-y-4">
                  <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-sanctuary-surface text-sanctuary-accent">
                    <CloudMoon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-semibold text-sanctuary-text">
                      That sounds like a lot to carry.
                    </h3>
                    <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-sanctuary-muted">
                      Want to just sit in the Refuge for a minute with zero tracking, or keep going gently?
                    </p>
                  </div>
                  <div className="flex flex-wrap justify-center gap-2.5">
                    <Button onClick={() => navigate('refuge')}>
                      <CloudMoon className="h-4 w-4" aria-hidden="true" />
                      <span>Sit in Refuge</span>
                    </Button>
                    <Button variant="secondary" onClick={handleStep1Continue}>
                      Keep going gently
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => navigate('refuge')}
                    className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-medium text-sanctuary-muted underline underline-offset-4 hover:text-sanctuary-text"
                  >
                    <CloudMoon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Too tired for tags? Sit in Refuge</span>
                  </button>
                  <Button size="lg" onClick={handleStep1Continue}>
                    Continue
                  </Button>
                </div>
              )}
            </Card>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div
            key="step-2"
            custom={direction}
            variants={stepVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={
              prefersReducedMotion
                ? { duration: 0.01 }
                : { type: 'spring', stiffness: 300, damping: 28 }
            }
          >
            <Card className="space-y-6">
              <div>
                <h2 className="font-display text-xl font-semibold text-sanctuary-text">
                  What is coloring today?
                </h2>
                <p className="mt-1 text-xs text-sanctuary-muted">
                  Optional tags help the Observatory notice gentle patterns later.
                </p>
              </div>

              <div className="space-y-5">
                {FACTOR_GROUPS.map((grp) => (
                  <div key={grp.group}>
                    <span className="mb-2.5 block text-xs font-medium tracking-wide text-sanctuary-muted">
                      {grp.group}
                    </span>
                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                      {grp.items.map((item) => {
                        const active = selectedTags.includes(item.id);
                        return (
                          <button
                            key={item.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => toggleTag(item.id)}
                            className={`flex min-h-[52px] items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-xs font-medium transition-all active:scale-95 ${
                              active
                                ? 'bg-sanctuary-accent text-sanctuary-accent-text shadow-soft'
                                : 'surface-well text-sanctuary-text hover:bg-sanctuary-elevated'
                            }`}
                          >
                            <SanctuaryIcon name={item.id} className="h-4 w-4 flex-shrink-0" />
                            <span>{item.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {/* Collapsed Optional Note */}
              <div className="border-t border-sanctuary-border/60 pt-4">
                {!showCustomNote ? (
                  <button
                    type="button"
                    onClick={() => setShowCustomNote(true)}
                    className="inline-flex min-h-[38px] items-center gap-1.5 text-xs font-medium text-sanctuary-accent underline underline-offset-4"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add custom label or voice note</span>
                  </button>
                ) : (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <label htmlFor="quest-note" className="text-xs font-medium text-sanctuary-muted">
                        Optional short note
                      </label>
                      {speech.supported && (
                        <Button
                          size="sm"
                          variant={speech.listening ? 'danger' : 'secondary'}
                          onClick={speech.toggleListening}
                        >
                          <Mic className="h-4 w-4" aria-hidden="true" />
                          <span>{speech.listening ? 'Stop voice' : 'Voice'}</span>
                        </Button>
                      )}
                    </div>
                    <input
                      id="quest-note"
                      type="text"
                      maxLength={500}
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Optional word or phrase..."
                      className="min-h-[42px] w-full rounded-xl surface-well px-3.5 text-sm text-sanctuary-text placeholder:text-sanctuary-muted"
                    />
                    {speech.error && (
                      <p className="text-xs text-sanctuary-warm">{speech.error}</p>
                    )}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap justify-between gap-2">
                <Button variant="ghost" onClick={() => goToStep(1)}>
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Back</span>
                </Button>
                <Button size="lg" onClick={() => goToStep(3)}>
                  Choose what helps
                </Button>
              </div>
            </Card>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div
            key="step-3"
            custom={direction}
            variants={stepVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={
              prefersReducedMotion
                ? { duration: 0.01 }
                : { type: 'spring', stiffness: 300, damping: 28 }
            }
          >
            <Card className="space-y-5">
              <div>
                <h2 className="font-display text-xl font-semibold text-sanctuary-text">
                  What would feel kindest right now?
                </h2>
                <p className="mt-1 text-xs text-sanctuary-muted">
                  {gentleMode
                    ? 'Tap one card to complete your check-in.'
                    : 'Tap one card to complete your Mood Quest and earn 10 Dewdrops.'}
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {MOOD_NEEDS.map((need) => (
                  <TiltCard
                    key={need.id}
                    as="button"
                    maxTilt={5}
                    onClick={() => handleCompleteQuest(need.id)}
                    className="flex min-h-[88px] items-start gap-3.5 p-4"
                  >
                    <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-sanctuary-accent-soft text-sanctuary-accent">
                      <SanctuaryIcon name={NEED_ICON_MAP[need.id] || 'outdoors'} className="h-5 w-5" />
                    </span>
                    <div>
                      <span className="block text-sm font-semibold text-sanctuary-text">
                        {need.label}
                      </span>
                      <span className="mt-1 block text-xs leading-relaxed text-sanctuary-muted">
                        {need.suggestion}
                      </span>
                    </div>
                  </TiltCard>
                ))}
              </div>

              <div className="flex justify-start">
                <Button variant="ghost" onClick={() => goToStep(2)}>
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Back</span>
                </Button>
              </div>
            </Card>
          </motion.div>
        )}

        {step === 4 && lastSaved && (
          <motion.div
            key="step-4"
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 280, damping: 24 }}
          >
            <TiltCard foil className="p-7 sm:p-8 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-sanctuary-accent-soft text-4xl shadow-soft">
                {lastSaved.entry.emoji}
              </div>
              <div className="mt-4">
                <Badge tone={gentleMode ? 'accent' : 'warm'}>
                  {gentleMode ? 'Check-in saved privately' : '+10 Dewdrops saved'}
                </Badge>
                <h2 className="mt-3 font-display text-2xl font-semibold text-sanctuary-text">
                  Holding space for {lastSaved.entry.label}
                </h2>
                <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-sanctuary-muted">
                  {(lastSaved.need || selectedNeed)?.suggestion}
                </p>
              </div>

              <div className="mt-6 flex flex-wrap justify-center gap-3">
                {(lastSaved.need || selectedNeed) && (
                  <Button
                    size="lg"
                    onClick={() => navigate((lastSaved.need || selectedNeed).targetRoute)}
                  >
                    {(lastSaved.need || selectedNeed).cta.replace(' →', '')}
                  </Button>
                )}
                <Button variant="secondary" size="lg" onClick={handleStartOver}>
                  Log another ripple
                </Button>
              </div>
            </TiltCard>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Recent Ripples (flat tonal rows, zero nested borders!) */}
      <section aria-label="Recent check-ins" className="space-y-3">
        <h2 className="font-display text-xl font-semibold text-sanctuary-text">
          Recent Ripples
        </h2>
        {state.checkIns.length === 0 ? (
          <EmptyState
            icon={<SanctuaryIcon name="check-in" className="h-6 w-6" />}
            title="The pond is still"
            description="Complete a 3-tap Mood Quest above to send out your first gentle ripple."
          />
        ) : (
          <div className="divide-y divide-sanctuary-border/50 rounded-[22px] surface-tactile px-4 sm:px-5">
            {state.checkIns.slice(0, 15).map((entry) => (
              <div key={entry.id} className="flex items-start justify-between gap-3 py-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xl" aria-hidden="true">
                      {entry.emoji}
                    </span>
                    <span className="font-semibold text-sanctuary-text">
                      {entry.label}
                    </span>
                    <Badge tone="neutral">{entry.intensity}%</Badge>
                    <span className="text-xs text-sanctuary-muted">
                      {formatDateTime(entry.createdAt)}
                    </span>
                  </div>
                  {entry.tags?.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {entry.tags.map((tag) => (
                        <Badge key={tag} tone="accent">
                          {getTagLabel(tag)}
                        </Badge>
                      ))}
                    </div>
                  )}
                  {entry.note && (
                    <p className="mt-1.5 text-sm text-sanctuary-muted">{entry.note}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => deleteCheckIn(entry.id)}
                  aria-label={`Delete ${entry.label} check-in`}
                  className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl text-sanctuary-muted hover:bg-sanctuary-crisis/10 hover:text-sanctuary-crisis"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
