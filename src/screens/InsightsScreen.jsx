import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Card } from '../components/ui/Card';
import { TiltCard } from '../components/ui/TiltCard';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { EmptyState } from '../components/ui/EmptyState';
import { SanctuaryIcon } from '../components/ui/SanctuaryIcon';
import { MoodTrendChart } from '../components/charts/MoodTrendChart';
import { FactorImpactChart } from '../components/charts/FactorImpactChart';
import {
  MIN_CHECKINS_FOR_PATTERNS,
  buildHeatmapDays,
  computeInsights,
  computeMoodArchetype,
} from '../services/insightsEngine';
import { useSanctuary, useTheme } from '../hooks/useSanctuary';
import { formatShortDate } from '../utils/date';

const RANGES = [
  { id: 7, label: 'This Week' },
  { id: 30, label: 'Last 30 Days' },
  { id: 'all', label: 'All Time' },
];

export default function InsightsScreen({ navigate }) {
  const { state } = useSanctuary();
  const { prefersReducedMotion } = useTheme();
  const [range, setRange] = useState(30);
  const [selectedDay, setSelectedDay] = useState(null);

  const insights = useMemo(
    () => computeInsights(state.checkIns, { days: range }),
    [state.checkIns, range]
  );

  const archetype = useMemo(
    () => computeMoodArchetype(state.checkIns),
    [state.checkIns]
  );

  const heatmapDays = useMemo(
    () => buildHeatmapDays(state.checkIns, state.journalEntries, 28),
    [state.checkIns, state.journalEntries]
  );

  const topHelpers = useMemo(
    () => insights.tagImpacts.filter((t) => t.deltaValence >= 0.05).slice(0, 3),
    [insights.tagImpacts]
  );

  const patternProgress = Math.min(
    100,
    Math.round((insights.count / MIN_CHECKINS_FOR_PATTERNS) * 100)
  );

  const tileStyleClass = (avgValence) => {
    if (avgValence === null) return 'surface-well text-sanctuary-muted';
    if (avgValence >= 0.45) return 'bg-sanctuary-accent/35 shadow-soft text-sanctuary-text';
    if (avgValence >= 0.05) return 'bg-sanctuary-calm/25 shadow-soft text-sanctuary-text';
    if (avgValence >= -0.4) return 'bg-sanctuary-warm/25 shadow-soft text-sanctuary-text';
    return 'bg-sanctuary-crisis/20 shadow-soft text-sanctuary-text';
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-sanctuary-text">
            Insight Observatory
          </h1>
          <p className="mt-1 text-sm text-sanctuary-muted">
            Tap any day tile, explore your playful Mood DNA card, and notice what pairs with lighter days.
          </p>
        </div>

        <div className="inline-flex rounded-xl surface-well p-1 self-start">
          {RANGES.map((item) => {
            const active = range === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setRange(item.id)}
                aria-pressed={active}
                className={`relative min-h-[36px] rounded-lg px-3 text-xs font-medium transition-colors ${
                  active ? 'text-sanctuary-text' : 'text-sanctuary-muted hover:text-sanctuary-text'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="insights-range-pill"
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.01 }
                        : { type: 'spring', stiffness: 380, damping: 32 }
                    }
                    className="absolute inset-0 rounded-lg surface-tactile"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Hero Collectible Mood DNA Archetype Card */}
      <TiltCard foil={archetype.unlocked} maxTilt={5} className="p-6 sm:p-7">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-4">
            <div className="flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-2xl bg-sanctuary-accent-soft text-3xl shadow-soft">
              {archetype.emoji}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="accent">Playful Mood DNA</Badge>
                <Badge tone="neutral">Non-clinical reflection</Badge>
              </div>
              <h2 className="mt-2 font-display text-2xl font-semibold text-sanctuary-text">
                {archetype.title}
              </h2>
              <p className="mt-1 max-w-xl text-sm leading-relaxed text-sanctuary-muted">
                {archetype.summary}
              </p>
            </div>
          </div>
          {!archetype.unlocked && (
            <Button size="sm" onClick={() => navigate('check-in')} className="self-start sm:self-center">
              {archetype.needed} more check-in{archetype.needed === 1 ? '' : 's'}
            </Button>
          )}
        </div>
      </TiltCard>

      {/* Tactile 28-Day Mood Weather Heatmap */}
      <Card padding="p-4 sm:p-6" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-semibold text-sanctuary-text">
              28-Day Mood Weather
            </h2>
            <p className="text-xs text-sanctuary-muted">
              Tap any tile to open its Day Card snapshot.
            </p>
          </div>
          <div className="flex items-center gap-2 text-[11px] text-sanctuary-muted">
            <span className="inline-flex items-center gap-1">
              <span className="h-3 w-3 rounded surface-well" /> Empty
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-3 w-3 rounded bg-sanctuary-warm/30" /> Heavy
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-3 w-3 rounded bg-sanctuary-accent/40" /> Light
            </span>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
          {heatmapDays.map((day) => (
            <motion.button
              key={day.dateKey}
              type="button"
              onClick={() => setSelectedDay(day)}
              whileHover={prefersReducedMotion ? undefined : { y: -2, scale: 1.04 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
              aria-label={`${formatShortDate(day.dateKey)}: ${day.moodLabel || 'No check-in logged'}`}
              className={`flex aspect-square min-h-[44px] flex-col items-center justify-center rounded-2xl text-center transition-colors ${tileStyleClass(
                day.avgValence
              )}`}
            >
              <span className="text-sm leading-none" aria-hidden="true">
                {day.emoji || (day.journalCount > 0 ? '●' : '·')}
              </span>
              <span className="mt-1 text-[10px] font-medium tabular-nums opacity-80">
                {day.dayLabel}
              </span>
            </motion.button>
          ))}
        </div>
      </Card>

      {insights.count === 0 ? (
        <EmptyState
          icon={<SanctuaryIcon name="insights" className="h-6 w-6" />}
          title="Unlock your first Observatory patterns"
          description="Complete a quick Mood Quest to light up your trend line and factor cards."
          action={<Button onClick={() => navigate('check-in')}>Open Mood Pond</Button>}
        />
      ) : (
        <>
          {!insights.hasEnoughData && (
            <Card variant="well" className="space-y-2.5">
              <div className="flex items-center justify-between gap-2 text-sm">
                <span className="font-semibold text-sanctuary-text">
                  Next Insight Unlock: What Pairs With Lighter Days
                </span>
                <span className="text-xs font-semibold tabular-nums text-sanctuary-accent">
                  {insights.count} / {MIN_CHECKINS_FOR_PATTERNS}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-sanctuary-surface/70">
                <div
                  className="h-full rounded-full bg-sanctuary-accent transition-all duration-500"
                  style={{ width: `${patternProgress}%` }}
                />
              </div>
              <p className="text-xs text-sanctuary-muted">
                We wait until {MIN_CHECKINS_FOR_PATTERNS} check-ins are logged before comparing factors so patterns stay honest.
              </p>
            </Card>
          )}

          {insights.hasEnoughData && topHelpers.length > 0 && (
            <section aria-label="What helps you most" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-xl font-semibold text-sanctuary-text">
                  What Pairs With Lighter Days
                </h2>
                <Badge tone="calm">Pattern noticed, not causation</Badge>
              </div>
              <div className="grid gap-3.5 sm:grid-cols-3">
                {topHelpers.map((item) => {
                  const pctShift = Math.round(Math.abs(item.deltaValence) * 50);
                  return (
                    <TiltCard key={item.tag} maxTilt={6} className="p-5 space-y-2.5">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sanctuary-accent-soft text-sanctuary-accent">
                        <SanctuaryIcon name={item.tag} className="h-5 w-5" />
                      </span>
                      <h3 className="font-display text-lg font-semibold text-sanctuary-text">
                        {item.label}
                      </h3>
                      <p className="text-xs leading-relaxed text-sanctuary-muted">
                        Logged {item.count} times, pleasantness averaged{' '}
                        <strong className="text-sanctuary-accent">+{pctShift}% brighter</strong>{' '}
                        than baseline. Pattern noticed, not causation.
                      </p>
                    </TiltCard>
                  );
                })}
              </div>
            </section>
          )}

          <Card>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-xl font-semibold text-sanctuary-text">
                How pleasantness and energy moved over time
              </h2>
              <Badge tone="neutral">Scale −1 to +1</Badge>
            </div>
            <MoodTrendChart series={insights.dailySeries} />
          </Card>

          <div className="grid gap-5 lg:grid-cols-2">
            <Card className="space-y-3">
              <div>
                <h2 className="font-display text-lg font-semibold text-sanctuary-text">
                  Factor Balance Comparison
                </h2>
                <p className="text-xs text-sanctuary-muted">
                  Tags logged at least twice. Pattern noticed, not causation.
                </p>
              </div>
              {insights.tagImpacts.length === 0 ? (
                <p className="py-4 text-sm text-sanctuary-muted">
                  Tap tags like Sleep, Caffeine, Short Walk, or Heavy Screens on at least 2 check-ins to unlock this comparison.
                </p>
              ) : (
                <FactorImpactChart impacts={insights.tagImpacts} />
              )}
            </Card>

            <Card className="space-y-3">
              <div>
                <h2 className="font-display text-lg font-semibold text-sanctuary-text">
                  Time-of-Day Rhythm
                </h2>
                <p className="text-xs text-sanctuary-muted">
                  When your energy and mood feel steadiest.
                </p>
              </div>
              <div className="divide-y divide-sanctuary-border/50">
                {insights.timeOfDay.map((row) => (
                  <div
                    key={row.bucket}
                    className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
                  >
                    <div>
                      <span className="font-medium text-sanctuary-text">{row.bucket}</span>
                      <span className="ml-2 text-xs text-sanctuary-muted">({row.count}×)</span>
                    </div>
                    <div className="flex gap-3 text-xs tabular-nums">
                      <span className="font-medium text-sanctuary-accent">
                        Mood {row.avgValence >= 0 ? '+' : ''}
                        {row.avgValence.toFixed(2)}
                      </span>
                      <span className="font-medium text-sanctuary-warm">
                        Energy {row.avgEnergy >= 0 ? '+' : ''}
                        {row.avgEnergy.toFixed(2)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </>
      )}

      <Modal
        open={Boolean(selectedDay)}
        onClose={() => setSelectedDay(null)}
        title={selectedDay ? formatShortDate(selectedDay.dateKey) : 'Day Snapshot'}
        subtitle="Your private memory snapshot for this day."
      >
        {selectedDay && (
          <div className="space-y-4">
            {selectedDay.entries.length === 0 && selectedDay.journals.length === 0 ? (
              <p className="text-sm text-sanctuary-muted">
                A quiet, unlogged day. Rest days belong in your Sanctuary too.
              </p>
            ) : (
              <>
                {selectedDay.entries.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-xs font-medium tracking-wide text-sanctuary-muted">
                      Mood Ripples
                    </h3>
                    {selectedDay.entries.map((e) => (
                      <div
                        key={e.id}
                        className="flex flex-wrap items-center gap-2 rounded-xl surface-well px-3.5 py-2.5 text-sm"
                      >
                        <span className="text-lg">{e.emoji}</span>
                        <span className="font-semibold text-sanctuary-text">{e.label}</span>
                        <Badge tone="neutral">{e.intensity}%</Badge>
                      </div>
                    ))}
                  </div>
                )}
                {selectedDay.journals.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-xs font-medium tracking-wide text-sanctuary-muted">
                      Story Deck Cards
                    </h3>
                    {selectedDay.journals.map((j) => (
                      <div
                        key={j.id}
                        className="rounded-xl bg-sanctuary-accent-soft/60 p-3.5 text-sm text-sanctuary-text"
                      >
                        <strong className="block font-display text-base">
                          {j.title || 'Day Card'}
                        </strong>
                        {j.body && <p className="mt-1 text-xs text-sanctuary-muted">{j.body}</p>}
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
