import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  Circle,
  Plus,
  Trash2,
  ArrowLeft,
  RotateCcw,
  Droplets,
  Search,
  CloudMoon,
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { TiltCard } from '../components/ui/TiltCard';
import { FlipCard } from '../components/ui/FlipCard';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';
import { SanctuaryIcon } from '../components/ui/SanctuaryIcon';
import { COGNITIVE_DISTORTIONS, getDistortionName } from '../data/cbt';
import { QUEST_PACKS, THOUGHT_CATEGORIES, THOUGHT_CLOUDS } from '../data/thoughtDecks';
import { computeThoughtDelta } from '../services/insightsEngine';
import { useSanctuary, useTheme } from '../hooks/useSanctuary';
import { formatDateTime } from '../utils/date';

export default function CbtStudioScreen({ navigate }) {
  const {
    state,
    addThoughtRecord,
    deleteThoughtRecord,
    addFearLadder,
    addLadderStep,
    toggleLadderStep,
    deleteLadderStep,
    deleteFearLadder,
  } = useSanctuary();
  const { prefersReducedMotion, gentleMode } = useTheme();

  const [tab, setTab] = useState('detective');
  const [showValidationEscape, setShowValidationEscape] = useState(false);

  // Thought Detective State (zero typing)
  const [category, setCategory] = useState('work');
  const [stage, setStage] = useState(1);
  const [activeCloud, setActiveCloud] = useState(null);
  const [flippedIds, setFlippedIds] = useState([]);
  const [pickedTricks, setPickedTricks] = useState([]);
  const [selectedReframe, setSelectedReframe] = useState('');
  const [initialStorm, setInitialStorm] = useState(70);
  const [finalStorm, setFinalStorm] = useState(38);
  const [showCustomCloud, setShowCustomCloud] = useState(false);
  const [customCloudText, setCustomCloudText] = useState('');

  // Step-Stone Path State
  const [showCustomLadder, setShowCustomLadder] = useState(false);
  const [customGoal, setCustomGoal] = useState('');
  const [showStepInputId, setShowStepInputId] = useState(null);
  const [stepDraft, setStepDraft] = useState({ label: '', difficulty: 3 });

  const cloudsInCategory = useMemo(
    () => THOUGHT_CLOUDS.filter((c) => c.category === category),
    [category]
  );

  const handlePickCloud = (cloud) => {
    setActiveCloud(cloud);
    setInitialStorm(cloud.defaultIntensity);
    setFinalStorm(Math.max(15, cloud.defaultIntensity - 32));
    setPickedTricks([]);
    setFlippedIds([]);
    setSelectedReframe(cloud.reframes[0]);
    setStage(2);
  };

  const handleUseCustomCloud = (event) => {
    event.preventDefault();
    if (!customCloudText.trim()) return;
    handlePickCloud({
      id: 'custom-cloud',
      category,
      emotion: 'Mixed',
      defaultIntensity: 68,
      thought: customCloudText.trim(),
      tricks: ['all-or-nothing', 'catastrophizing'],
      reframes: [
        'This feeling is loud right now, not necessarily the whole truth.',
        'What would I offer a close friend carrying this exact sentence?',
        'I can take one small grounded step and revisit this later.',
      ],
    });
    setCustomCloudText('');
    setShowCustomCloud(false);
  };

  const toggleFlipCard = (id) => {
    setFlippedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
    setPickedTricks((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleCompleteDetective = () => {
    if (!activeCloud) return;
    addThoughtRecord({
      situation:
        THOUGHT_CATEGORIES.find((c) => c.id === activeCloud.category)?.label ||
        'Thought Detective',
      automaticThought: activeCloud.thought,
      emotionLabel: activeCloud.emotion,
      initialIntensity: initialStorm,
      distortions: pickedTricks,
      balancedReframe: selectedReframe,
      finalIntensity: finalStorm,
    });
    setStage(4);
  };

  const handleResetGame = () => {
    setStage(1);
    setActiveCloud(null);
    setPickedTricks([]);
    setFlippedIds([]);
    setSelectedReframe('');
  };

  const handleActivatePack = (pack) => {
    addFearLadder(pack.title, pack.steps);
  };

  const handleCreateCustomLadder = (event) => {
    event.preventDefault();
    if (!customGoal.trim()) return;
    addFearLadder(customGoal.trim(), []);
    setCustomGoal('');
    setShowCustomLadder(false);
  };

  const handleAddCustomStep = (ladderId) => {
    if (!stepDraft.label.trim()) return;
    addLadderStep(ladderId, stepDraft.label.trim(), stepDraft.difficulty);
    setStepDraft({ label: '', difficulty: 3 });
    setShowStepInputId(null);
  };

  const stormDrop = computeThoughtDelta(initialStorm, finalStorm);

  return (
    <div className="space-y-8">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-sanctuary-text">
            Thought Treehouse
          </h1>
          <p className="mt-1 text-sm text-sanctuary-muted">
            Flip physical-style cards to untangle looping thoughts, or walk a pre-built Step-Stone Path. Not clinical therapy.
          </p>
        </div>

        {/* Spring-sliding tab switch */}
        <div
          className="inline-flex flex-wrap gap-1 rounded-xl surface-well p-1 self-start"
          role="tablist"
          aria-label="Thought Treehouse games"
        >
          {[
            { id: 'detective', label: 'Thought Detective', icon: 'cloud-spotter' },
            { id: 'path', label: 'Step-Stone Path', icon: 'tiny-steps' },
          ].map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                id={`tab-${item.id}`}
                aria-controls={`panel-${item.id}`}
                aria-selected={active}
                onClick={() => setTab(item.id)}
                className={`relative inline-flex min-h-[40px] items-center gap-2 rounded-lg px-3.5 text-sm font-medium transition-colors ${
                  active ? 'text-sanctuary-text' : 'text-sanctuary-muted hover:text-sanctuary-text'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="cbt-tab-pill"
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.01 }
                        : { type: 'spring', stiffness: 380, damping: 32 }
                    }
                    className="absolute inset-0 rounded-lg surface-tactile"
                  />
                )}
                <SanctuaryIcon name={item.icon} className="relative z-10 h-4 w-4" />
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      <AnimatePresence mode="wait">
        {tab === 'detective' ? (
          <motion.div
            key="tab-detective"
            id="panel-detective"
            role="tabpanel"
            aria-labelledby="tab-detective"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -6 }}
            className="space-y-8"
          >
            {/* Stage 1: Pick a Cloud Card */}
            {stage === 1 && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-display text-xl font-semibold text-sanctuary-text">
                      Pick the Cloud that sounds closest
                    </h2>
                    <p className="text-xs text-sanctuary-muted">
                      Filter by theme, then tap a tilted card to inspect it.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setShowValidationEscape((v) => !v)}
                      className="inline-flex min-h-[38px] items-center gap-1.5 text-xs font-medium text-sanctuary-muted underline underline-offset-4 hover:text-sanctuary-text"
                    >
                      <CloudMoon className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Not in the mood to reframe?</span>
                    </button>
                    {!gentleMode && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-sanctuary-warm tabular-nums">
                        <Droplets className="h-3.5 w-3.5" aria-hidden="true" />
                        +18 per round
                      </span>
                    )}
                  </div>
                </div>

                {showValidationEscape && (
                  <Card variant="well" className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="space-y-1">
                      <h3 className="font-display text-lg font-semibold text-sanctuary-text">
                        Some thoughts do not need debating right now.
                      </h3>
                      <p className="text-xs leading-relaxed text-sanctuary-muted">
                        They just need a quiet breather. You can leave this screen untouched and come back whenever you want, or never.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button size="sm" onClick={() => navigate?.('refuge')}>
                        <CloudMoon className="h-4 w-4" aria-hidden="true" />
                        <span>Sit in Refuge</span>
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setShowValidationEscape(false)}
                      >
                        Close
                      </Button>
                    </div>
                  </Card>
                )}

                <div className="flex flex-wrap gap-2">
                  {THOUGHT_CATEGORIES.map((cat) => {
                    const active = category === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setCategory(cat.id)}
                        className={`inline-flex min-h-[40px] items-center gap-2 rounded-full px-3.5 text-xs font-medium transition-all active:scale-95 ${
                          active
                            ? 'bg-sanctuary-accent text-sanctuary-accent-text shadow-soft'
                            : 'surface-tactile text-sanctuary-muted hover:text-sanctuary-text'
                        }`}
                      >
                        <SanctuaryIcon name={cat.id} className="h-3.5 w-3.5" />
                        <span>{cat.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  {cloudsInCategory.map((cloud, idx) => (
                    <motion.div
                      key={cloud.id}
                      initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05, type: 'spring', stiffness: 300, damping: 26 }}
                    >
                      <TiltCard
                        as="button"
                        onClick={() => handlePickCloud(cloud)}
                        className="flex min-h-[156px] flex-col justify-between gap-4 p-5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <Badge tone="warm">{cloud.emotion}</Badge>
                          <span className="text-xs font-medium text-sanctuary-muted tabular-nums">
                            Storm {cloud.defaultIntensity}%
                          </span>
                        </div>
                        <p className="font-display text-lg font-medium leading-snug text-sanctuary-text">
                          “{cloud.thought}”
                        </p>
                        <span className="text-xs font-semibold text-sanctuary-accent">
                          Inspect this Cloud
                        </span>
                      </TiltCard>
                    </motion.div>
                  ))}
                </div>

                <div>
                  {!showCustomCloud ? (
                    <button
                      type="button"
                      onClick={() => setShowCustomCloud(true)}
                      className="inline-flex min-h-[38px] items-center gap-1.5 text-xs font-medium text-sanctuary-accent underline underline-offset-4"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Add custom thought card</span>
                    </button>
                  ) : (
                    <form onSubmit={handleUseCustomCloud} className="flex flex-col gap-2 sm:flex-row">
                      <label htmlFor="custom-cloud" className="sr-only">
                        Custom thought card text
                      </label>
                      <input
                        id="custom-cloud"
                        type="text"
                        value={customCloudText}
                        onChange={(e) => setCustomCloudText(e.target.value)}
                        placeholder="Short sentence your mind offered..."
                        className="min-h-[42px] flex-1 rounded-xl surface-well px-3.5 text-sm text-sanctuary-text placeholder:text-sanctuary-muted"
                      />
                      <Button type="submit">Inspect</Button>
                      <Button variant="ghost" onClick={() => setShowCustomCloud(false)}>
                        Cancel
                      </Button>
                    </form>
                  )}
                </div>
              </div>
            )}

            {/* Stage 2: TRUE 3D FLIP CARDS for Mind Tricks */}
            {stage === 2 && activeCloud && (
              <div className="space-y-6">
                <Card variant="well" padding="p-5">
                  <span className="text-xs font-semibold text-sanctuary-warm">
                    Active Cloud ({activeCloud.emotion})
                  </span>
                  <p className="mt-1.5 font-display text-xl font-medium text-sanctuary-text">
                    “{activeCloud.thought}”
                  </p>
                </Card>

                <div>
                  <h2 className="font-display text-xl font-semibold text-sanctuary-text">
                    Flip any Mind Trick cards that feel familiar
                  </h2>
                  <p className="mt-1 text-xs text-sanctuary-muted">
                    Tap a card to flip it in 3D and see the plain-language explanation.
                  </p>
                </div>

                <div className="grid gap-3.5 sm:grid-cols-2">
                  {COGNITIVE_DISTORTIONS.map((item) => {
                    const flipped = flippedIds.includes(item.id);
                    const hinted = activeCloud.tricks?.includes(item.id);
                    return (
                      <FlipCard
                        key={item.id}
                        flipped={flipped}
                        onToggle={() => toggleFlipCard(item.id)}
                        minHeight="min-h-[132px]"
                        ariaLabel={`${item.name}: tap to flip`}
                        front={
                          <>
                            <div className="flex items-center justify-between gap-2">
                              <span className="inline-flex items-center gap-2 text-sm font-semibold text-sanctuary-text">
                                <Search className="h-4 w-4 text-sanctuary-accent" aria-hidden="true" />
                                {item.name}
                              </span>
                              {hinted && <Badge tone="warm">Clue</Badge>}
                            </div>
                            <span className="text-xs text-sanctuary-muted">
                              Tap to flip card
                            </span>
                          </>
                        }
                        back={
                          <>
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-sm font-semibold text-sanctuary-accent">
                                {item.name}
                              </span>
                              <RotateCcw className="h-3.5 w-3.5 text-sanctuary-accent" aria-hidden="true" />
                            </div>
                            <p className="text-xs leading-relaxed text-sanctuary-text">
                              {item.summary}
                            </p>
                            <p className="text-xs italic text-sanctuary-muted">
                              {item.example}
                            </p>
                          </>
                        }
                      />
                    );
                  })}
                </div>

                <div className="flex flex-wrap justify-between gap-2">
                  <Button variant="ghost" onClick={handleResetGame}>
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    <span>Change Cloud</span>
                  </Button>
                  <Button size="lg" onClick={() => setStage(3)}>
                    Swap the lens
                  </Button>
                </div>
              </div>
            )}

            {/* Stage 3: Pick Most Believable Lens Swap + Storm Meter */}
            {stage === 3 && activeCloud && (
              <Card className="space-y-6">
                <div>
                  <h2 className="font-display text-xl font-semibold text-sanctuary-text">
                    Pick the most believable Lens Swap
                  </h2>
                  <p className="mt-1 text-xs text-sanctuary-muted">
                    Choose the perspective that feels honestly grounded, never forced positivity.
                  </p>
                </div>

                <div className="space-y-3">
                  {activeCloud.reframes.map((reframe) => {
                    const active = selectedReframe === reframe;
                    return (
                      <TiltCard
                        key={reframe}
                        as="button"
                        maxTilt={4}
                        aria-pressed={active}
                        onClick={() => setSelectedReframe(reframe)}
                        className={`flex w-full items-start gap-3 p-4 text-sm ${
                          active
                            ? '!bg-sanctuary-accent-soft ring-2 ring-sanctuary-accent/70 font-medium text-sanctuary-text'
                            : 'text-sanctuary-text'
                        }`}
                      >
                        <SanctuaryIcon
                          name={active ? 'sun' : 'cloud-spotter'}
                          className={`mt-0.5 h-4 w-4 flex-shrink-0 ${
                            active ? 'text-sanctuary-accent' : 'text-sanctuary-muted'
                          }`}
                        />
                        <span>{reframe}</span>
                      </TiltCard>
                    );
                  })}
                </div>

                {/* Morphing Storm Meter */}
                <div className="surface-well space-y-3 rounded-[20px] p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label htmlFor="storm-after" className="text-sm font-semibold text-sanctuary-text">
                      Storm Meter now
                    </label>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-sanctuary-muted line-through tabular-nums">
                        {initialStorm}%
                      </span>
                      <span className="text-base font-bold tabular-nums text-sanctuary-accent">
                        {finalStorm}%
                      </span>
                      <Badge tone={stormDrop > 0 ? 'calm' : 'neutral'}>
                        {stormDrop > 0 ? `${stormDrop}% calmer` : 'Steady'}
                      </Badge>
                    </div>
                  </div>
                  <input
                    id="storm-after"
                    type="range"
                    min="0"
                    max="100"
                    value={finalStorm}
                    onChange={(e) => setFinalStorm(Number(e.target.value))}
                    className="h-2.5 w-full appearance-none rounded-lg bg-sanctuary-border accent-[rgb(var(--accent))]"
                  />
                  <div className="h-3 w-full overflow-hidden rounded-full bg-sanctuary-surface/70">
                    <motion.div
                      animate={{ width: `${finalStorm}%` }}
                      transition={{ type: 'spring', stiffness: 200, damping: 24 }}
                      className="h-full rounded-full"
                      style={{
                        background:
                          finalStorm <= 45
                            ? 'rgb(var(--accent))'
                            : finalStorm <= 70
                              ? 'rgb(var(--calm))'
                              : 'rgb(var(--warm))',
                      }}
                    />
                  </div>
                </div>

                <div className="flex flex-wrap justify-between gap-2">
                  <Button variant="ghost" onClick={() => setStage(2)}>
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    <span>Back</span>
                  </Button>
                  <Button size="lg" onClick={handleCompleteDetective}>
                    {gentleMode ? 'Save Lens Swap' : 'Save Lens Swap (+18 Dewdrops)'}
                  </Button>
                </div>
              </Card>
            )}

            {/* Stage 4: Foil Celebration Card */}
            {stage === 4 && activeCloud && (
              <TiltCard foil className="p-8 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-sanctuary-accent-soft text-sanctuary-accent shadow-soft">
                  <SanctuaryIcon name="sun" className="h-7 w-7" />
                </div>
                <div className="mt-4">
                  <Badge tone={gentleMode ? 'accent' : 'warm'}>
                    {gentleMode ? 'Lens Swap saved privately' : '+18 Dewdrops collected'}
                  </Badge>
                  <h2 className="mt-3 font-display text-2xl font-semibold text-sanctuary-text">
                    {stormDrop > 0
                      ? `Storm softened by ${stormDrop}%`
                      : 'Thought examined with kindness'}
                  </h2>
                  <p className="mx-auto mt-3 max-w-md rounded-2xl surface-well p-4 font-display text-base text-sanctuary-text">
                    “{selectedReframe}”
                  </p>
                </div>
                <div className="mt-6">
                  <Button size="lg" onClick={handleResetGame}>
                    Inspect another Cloud
                  </Button>
                </div>
              </TiltCard>
            )}

            {/* Solved Deck History */}
            <section aria-label="Past Thought Detective rounds" className="space-y-3">
              <h2 className="font-display text-xl font-semibold text-sanctuary-text">
                Solved Cloud Deck ({state.thoughtRecords.length})
              </h2>
              {state.thoughtRecords.length === 0 ? (
                <EmptyState
                  icon={<SanctuaryIcon name="cloud-spotter" className="h-6 w-6" />}
                  title="No clouds inspected yet"
                  description="Pick any relatable thought card above to play your first detective round."
                />
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {state.thoughtRecords.map((rec) => {
                    const delta = computeThoughtDelta(rec.initialIntensity, rec.finalIntensity);
                    return (
                      <TiltCard key={rec.id} maxTilt={4} className="p-5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 flex-1 space-y-2.5">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <Badge tone="warm">{rec.emotionLabel}</Badge>
                              <Badge tone={delta > 0 ? 'calm' : 'neutral'}>
                                {rec.initialIntensity}% to {rec.finalIntensity}%
                              </Badge>
                              <span className="text-[11px] text-sanctuary-muted">
                                {formatDateTime(rec.createdAt)}
                              </span>
                            </div>
                            {rec.automaticThought && (
                              <p className="text-xs text-sanctuary-muted line-through">
                                “{rec.automaticThought}”
                              </p>
                            )}
                            {rec.balancedReframe && (
                              <p className="surface-well rounded-xl p-3 text-sm font-medium text-sanctuary-text">
                                {rec.balancedReframe}
                              </p>
                            )}
                            {rec.distortions?.length > 0 && (
                              <div className="flex flex-wrap gap-1.5">
                                {rec.distortions.map((d) => (
                                  <Badge key={d} tone="accent">
                                    {getDistortionName(d)}
                                  </Badge>
                                ))}
                              </div>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => deleteThoughtRecord(rec.id)}
                            aria-label="Delete thought record"
                            className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl text-sanctuary-muted hover:bg-sanctuary-crisis/10 hover:text-sanctuary-crisis"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </TiltCard>
                    );
                  })}
                </div>
              )}
            </section>
          </motion.div>
        ) : (
          <motion.div
            key="tab-path"
            id="panel-path"
            role="tabpanel"
            aria-labelledby="tab-path"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -6 }}
            className="space-y-6"
          >
            <div className="space-y-4">
              <div>
                <h2 className="font-display text-xl font-semibold text-sanctuary-text">
                  Pre-Built Quest Packs
                </h2>
                <p className="text-xs text-sanctuary-muted">
                  Load gentle stepping stones with one tap: zero blank planning.
                </p>
              </div>
              <div className="grid gap-3.5 sm:grid-cols-2">
                {QUEST_PACKS.map((pack) => (
                  <TiltCard
                    key={pack.id}
                    as="button"
                    maxTilt={5}
                    onClick={() => handleActivatePack(pack)}
                    className="flex flex-col justify-between gap-2.5 p-5"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sanctuary-accent-soft text-sanctuary-accent">
                        <SanctuaryIcon name={pack.id} className="h-5 w-5" />
                      </span>
                      <span className="font-display text-base font-semibold text-sanctuary-text">
                        {pack.title}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-sanctuary-muted">{pack.subtitle}</p>
                    <span className="text-xs font-semibold text-sanctuary-accent">
                      Load {pack.steps.length} stepping stones
                    </span>
                  </TiltCard>
                ))}
              </div>

              <div>
                {!showCustomLadder ? (
                  <button
                    type="button"
                    onClick={() => setShowCustomLadder(true)}
                    className="inline-flex min-h-[38px] items-center gap-1.5 text-xs font-medium text-sanctuary-accent underline underline-offset-4"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add custom quest goal</span>
                  </button>
                ) : (
                  <form onSubmit={handleCreateCustomLadder} className="flex flex-col gap-2 sm:flex-row">
                    <input
                      type="text"
                      aria-label="Custom quest goal"
                      value={customGoal}
                      onChange={(e) => setCustomGoal(e.target.value)}
                      placeholder="Short goal label..."
                      className="min-h-[42px] flex-1 rounded-xl surface-well px-3.5 text-sm text-sanctuary-text"
                    />
                    <Button type="submit">Create</Button>
                    <Button variant="ghost" onClick={() => setShowCustomLadder(false)}>
                      Cancel
                    </Button>
                  </form>
                )}
              </div>
            </div>

            {state.fearLadders.length === 0 ? (
              <EmptyState
                icon={<SanctuaryIcon name="tiny-steps" className="h-6 w-6" />}
                title="Pick a quest pack above"
                description={
                  gentleMode
                    ? 'Tap any stepping stone as you complete it, at your own pace.'
                    : 'Tap any stepping stone as you complete it to earn 10 Dewdrops.'
                }
              />
            ) : (
              <div className="space-y-4">
                {state.fearLadders.map((ladder) => {
                  const completedCount = ladder.steps.filter((s) => s.completed).length;
                  const sortedSteps = [...ladder.steps].sort((a, b) => a.difficulty - b.difficulty);
                  return (
                    <Card key={ladder.id} className="space-y-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="font-display text-lg font-semibold text-sanctuary-text">
                            {ladder.goal}
                          </h3>
                          <p className="mt-0.5 text-xs text-sanctuary-muted tabular-nums">
                            {completedCount} of {ladder.steps.length} stones stepped
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => deleteFearLadder(ladder.id)}
                          aria-label={`Delete ladder ${ladder.goal}`}
                          className="flex h-9 w-9 items-center justify-center rounded-xl text-sanctuary-muted hover:bg-sanctuary-crisis/10 hover:text-sanctuary-crisis"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>

                      <ul className="divide-y divide-sanctuary-border/50">
                        {sortedSteps.map((step) => (
                          <li key={step.id} className="flex items-center gap-3 py-3">
                            <button
                              type="button"
                              onClick={() => toggleLadderStep(ladder.id, step.id)}
                              aria-pressed={step.completed}
                              aria-label={
                                step.completed
                                  ? `Mark "${step.label}" incomplete`
                                  : `Mark "${step.label}" complete`
                              }
                              className="flex-shrink-0 text-sanctuary-accent"
                            >
                              {step.completed ? (
                                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                              ) : (
                                <Circle className="h-5 w-5 text-sanctuary-muted" aria-hidden="true" />
                              )}
                            </button>
                            <span
                              className={`flex-1 text-sm ${
                                step.completed
                                  ? 'text-sanctuary-muted line-through'
                                  : 'text-sanctuary-text'
                              }`}
                            >
                              {step.label}
                            </span>
                            <Badge
                              tone={step.difficulty <= 3 ? 'calm' : 'neutral'}
                              className="flex-shrink-0 whitespace-nowrap"
                            >
                              Difficulty {step.difficulty}/10
                            </Badge>
                            <button
                              type="button"
                              onClick={() => deleteLadderStep(ladder.id, step.id)}
                              aria-label={`Remove step ${step.label}`}
                              className="p-1.5 text-sanctuary-muted hover:text-sanctuary-crisis"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </li>
                        ))}
                      </ul>

                      {showStepInputId !== ladder.id ? (
                        <button
                          type="button"
                          onClick={() => setShowStepInputId(ladder.id)}
                          className="inline-flex min-h-[36px] items-center gap-1 text-xs font-medium text-sanctuary-accent underline underline-offset-4"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Add custom stepping stone</span>
                        </button>
                      ) : (
                        <div className="flex flex-col gap-2 border-t border-sanctuary-border/60 pt-3 sm:flex-row">
                          <input
                            type="text"
                            aria-label={`New stepping stone for ${ladder.goal}`}
                            value={stepDraft.label}
                            onChange={(e) =>
                              setStepDraft((p) => ({ ...p, label: e.target.value }))
                            }
                            placeholder="Tiny step label..."
                            className="min-h-[40px] flex-1 rounded-xl surface-well px-3 text-sm text-sanctuary-text"
                          />
                          <select
                            aria-label="Step difficulty from 1 to 10"
                            value={stepDraft.difficulty}
                            onChange={(e) =>
                              setStepDraft((p) => ({ ...p, difficulty: Number(e.target.value) }))
                            }
                            className="min-h-[40px] rounded-xl surface-well px-2.5 text-sm text-sanctuary-text"
                          >
                            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                              <option key={n} value={n}>
                                {n}/10
                              </option>
                            ))}
                          </select>
                          <Button size="sm" onClick={() => handleAddCustomStep(ladder.id)}>
                            Add
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setShowStepInputId(null)}
                          >
                            Cancel
                          </Button>
                        </div>
                      )}
                    </Card>
                  );
                })}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
