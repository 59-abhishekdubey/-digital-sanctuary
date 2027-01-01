import { useMemo, useRef } from 'react';
import { Moon, Droplets, ArrowUpRight, CloudMoon, Compass, X } from 'lucide-react';
import GreetingHeader from '../components/GreetingHeader';
import MoodSelector from '../components/MoodSelector';
import ThemePreviewBanner from '../components/ThemePreviewBanner';
import { SanctuaryGardenSvg } from '../components/SanctuaryGardenSvg';
import { SanctuaryIcon } from '../components/ui/SanctuaryIcon';
import { TiltCard } from '../components/ui/TiltCard';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { useSanctuary, useTheme } from '../hooks/useSanctuary';
import { computeGamification } from '../services/gamification';
import { MAP_LANDMARKS } from '../data/sanctuaryWorld';
import { toLocalDateKey, formatDateTime } from '../utils/date';

function HomeDashboard({ navigate }) {
  const { state, addCheckIn, toggleRestDay, updateProfile } = useSanctuary();
  const { gentleMode, atmosphere, prefersReducedMotion } = useTheme();
  const exploreRef = useRef(null);

  const userName = state.profile.displayName || 'Friend';
  const todayKey = toLocalDateKey();

  const todayCheckIns = useMemo(
    () => state.checkIns.filter((entry) => toLocalDateKey(entry.createdAt) === todayKey),
    [state.checkIns, todayKey]
  );

  const latestCheckIn = state.checkIns[0] || null;
  const game = useMemo(() => computeGamification(state), [state]);
  const isRestDay = state.care.restDays.includes(todayKey);
  const showWelcomeNote = !state.profile.welcomeNoteDismissed;

  const handleQuickMood = (mood) => {
    addCheckIn({ moodId: mood.id, intensity: 55, tags: [] });
  };

  const handleScrollExplore = () => {
    exploreRef.current?.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  return (
    <div className="space-y-10">
      {/* Calm Arrival Hero: Greeting + Two Clear Doors */}
      <section aria-label="Welcome choices" className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <GreetingHeader name={userName} />

          {!gentleMode && (
            <TiltCard
              as="button"
              foil={game.levelInfo.level >= 3}
              onClick={() => navigate('care')}
              className="min-w-[220px] p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-sanctuary-muted">
                  Level {game.levelInfo.level}
                </span>
                <span className="inline-flex items-center gap-1 text-sm font-semibold tabular-nums text-sanctuary-warm">
                  <Droplets className="h-3.5 w-3.5" aria-hidden="true" />
                  {game.dewdrops}
                </span>
              </div>
              <p className="mt-1 font-display text-lg font-semibold text-sanctuary-text">
                {game.levelInfo.name}
              </p>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full surface-well">
                <div
                  className="h-full rounded-full bg-sanctuary-accent transition-all duration-500"
                  style={{ width: `${game.levelInfo.progress}%` }}
                />
              </div>
            </TiltCard>
          )}
        </div>

        {/* First-visit dismissible one-line honesty note */}
        {showWelcomeNote && (
          <div className="flex items-center justify-between gap-3 rounded-2xl surface-well px-4 py-3 text-xs leading-relaxed text-sanctuary-muted">
            <p>
              Free, offline, zero sign-up, zero tracking. Not therapy: just a quiet place to catch your breath.
            </p>
            <button
              type="button"
              onClick={() => updateProfile({ welcomeNoteDismissed: true })}
              aria-label="Dismiss welcome note"
              className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg text-sanctuary-muted hover:bg-sanctuary-surface hover:text-sanctuary-text"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Two Unmistakable Doors */}
        <div className="grid gap-4 sm:grid-cols-2">
          <TiltCard
            as="button"
            maxTilt={4}
            onClick={() => navigate('refuge')}
            className="flex min-h-[146px] flex-col justify-between gap-4 !bg-sanctuary-accent-soft/75 p-6 text-left"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sanctuary-accent text-sanctuary-accent-text shadow-soft">
              <CloudMoon className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-xl font-semibold text-sanctuary-text">
                I just need to rest & breathe
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-sanctuary-muted">
                Enter quiet Refuge Mode. Zero tracking, zero points, slow breathing, and soft sound.
              </p>
            </div>
          </TiltCard>

          <TiltCard
            as="button"
            maxTilt={4}
            onClick={handleScrollExplore}
            className="flex min-h-[146px] flex-col justify-between gap-4 p-6 text-left"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sanctuary-elevated text-sanctuary-text">
              <Compass className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-xl font-semibold text-sanctuary-text">
                I am ready to explore or untangle
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-sanctuary-muted">
                Wander the 3D Sanctuary, Mood Quest, Thought Detective, Story Deck, and Observatory.
              </p>
            </div>
          </TiltCard>
        </div>
      </section>

      {/* Living 3D Sanctuary Diorama */}
      <section ref={exploreRef} aria-label="Interactive Sanctuary Map" className="scroll-mt-20 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-semibold text-sanctuary-text">
              Your Living Sanctuary
            </h2>
            <p className="text-xs text-sanctuary-muted">
              Tap any plinth to step inside. Zero typing required.
            </p>
          </div>
          <Button
            size="sm"
            variant={isRestDay ? 'primary' : 'secondary'}
            onClick={() => toggleRestDay(todayKey)}
            aria-pressed={isRestDay}
          >
            <Moon className="h-4 w-4" aria-hidden="true" />
            <span>{isRestDay ? 'Rest day active' : 'Honor rest day'}</span>
          </Button>
        </div>

        <SanctuaryGardenSvg
          level={game.levelInfo.level}
          isRestDay={isRestDay}
          atmosphere={atmosphere}
          onNavigate={navigate}
          interactive
        />

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {MAP_LANDMARKS.map((spot) => {
            const isSafety = spot.id === 'safety';
            return (
              <TiltCard
                key={spot.id}
                as="button"
                maxTilt={5}
                onClick={() => navigate(spot.id)}
                className={`flex min-h-[78px] flex-col justify-between p-3.5 ${
                  isSafety ? '!border-sanctuary-crisis/40' : ''
                }`}
              >
                <div className="flex items-center justify-between">
                  <SanctuaryIcon
                    name={spot.id}
                    className={`h-4 w-4 ${
                      isSafety ? 'text-sanctuary-crisis' : 'text-sanctuary-accent'
                    }`}
                  />
                  <ArrowUpRight className="h-3.5 w-3.5 text-sanctuary-muted/70" aria-hidden="true" />
                </div>
                <span
                  className={`mt-2 block text-xs font-semibold leading-tight ${
                    isSafety ? 'text-sanctuary-crisis' : 'text-sanctuary-text'
                  }`}
                >
                  {spot.name}
                </span>
              </TiltCard>
            );
          })}
        </div>
      </section>

      {/* Open Tonal Mood Strip */}
      <Card variant="well" padding="p-5 sm:p-6">
        <MoodSelector
          selectedMoodId={todayCheckIns[0]?.moodId || null}
          onSelectMood={handleQuickMood}
          onOpenFullCheckIn={() => navigate('check-in')}
        />
        {latestCheckIn && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-sanctuary-border/50 pt-3 text-xs text-sanctuary-muted">
            <span>
              Latest ripple:{' '}
              <strong className="text-sanctuary-text">
                {latestCheckIn.emoji} {latestCheckIn.label}
              </strong>{' '}
              ({formatDateTime(latestCheckIn.createdAt)})
            </span>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => navigate('refuge')}
                className="font-medium text-sanctuary-muted underline underline-offset-4 hover:text-sanctuary-text"
              >
                Sit in Refuge
              </button>
              <button
                type="button"
                onClick={() => navigate('check-in')}
                className="font-medium text-sanctuary-accent underline underline-offset-4"
              >
                Open Mood Quest
              </button>
            </div>
          </div>
        )}
      </Card>

      {/* Discovery Album Teaser + Atmosphere Row */}
      <div className="grid gap-5 lg:grid-cols-5">
        {!gentleMode && (
          <TiltCard
            as="button"
            foil={game.unlockedCount > 0}
            onClick={() => navigate('care')}
            className="flex flex-col justify-between gap-4 p-5 lg:col-span-2"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-semibold text-sanctuary-text">
                  Discovery Album
                </h2>
                <Badge tone="accent">
                  {game.unlockedCount}/{game.totalCards}
                </Badge>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-sanctuary-muted">
                Collectible cards unlocked through gentle moments. Pauses never reset your shelf.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {game.cards.slice(0, 6).map((card) => (
                <span
                  key={card.id}
                  role="img"
                  aria-label={card.unlocked ? `${card.title} collected` : 'Locked discovery card'}
                  title={card.unlocked ? card.title : 'Locked'}
                  className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                    card.unlocked
                      ? 'bg-sanctuary-accent-soft text-sanctuary-accent shadow-sm'
                      : 'surface-well text-sanctuary-muted/50'
                  }`}
                >
                  <SanctuaryIcon name={card.unlocked ? card.id : 'lock'} className="h-4 w-4" />
                </span>
              ))}
            </div>
          </TiltCard>
        )}

        <div className={gentleMode ? 'lg:col-span-5 flex items-stretch' : 'lg:col-span-3 flex items-stretch'}>
          <ThemePreviewBanner />
        </div>
      </div>
    </div>
  );
}

export default HomeDashboard;
