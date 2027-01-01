import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Plus,
  Trash2,
  Moon,
  Droplets,
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { TiltCard } from '../components/ui/TiltCard';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { SanctuaryIcon } from '../components/ui/SanctuaryIcon';
import { SanctuaryGardenSvg } from '../components/SanctuaryGardenSvg';
import { CARE_CATEGORIES } from '../data/careDefaults';
import { SANCTUARY_LEVELS } from '../data/sanctuaryWorld';
import { computeGamification } from '../services/gamification';
import { useSanctuary, useTheme } from '../hooks/useSanctuary';
import { toLocalDateKey } from '../utils/date';

export default function CareGardenScreen({ navigate }) {
  const { state, toggleCareCompletion, addCareAction, deleteCareAction, toggleRestDay } = useSanctuary();
  const { gentleMode, atmosphere } = useTheme();

  const [showCustom, setShowCustom] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('body');

  const todayKey = toLocalDateKey();
  const todayDone = state.care.completions[todayKey] || [];
  const isRestDay = state.care.restDays.includes(todayKey);

  const game = useMemo(() => computeGamification(state), [state]);

  const handleAdd = (event) => {
    event.preventDefault();
    if (!newTitle.trim()) return;
    addCareAction(newTitle.trim(), newCategory);
    setNewTitle('');
    setShowCustom(false);
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-sanctuary-text">
            Care Pavilion & Album
          </h1>
          <p className="mt-1 text-sm text-sanctuary-muted">
            Tap tiny care actions to gather Dewdrops and unlock foiled Discovery Cards. Rest days bloom fireflies, never broken streaks.
          </p>
        </div>

        <Button
          variant={isRestDay ? 'primary' : 'secondary'}
          onClick={() => toggleRestDay(todayKey)}
          aria-pressed={isRestDay}
        >
          <Moon className="h-4 w-4" aria-hidden="true" />
          <span>{isRestDay ? 'Rest day honored' : 'Honor rest day'}</span>
        </Button>
      </header>

      {/* Level Progression Showcase */}
      <Card className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Badge tone="accent">Level {game.levelInfo.level}</Badge>
            <h2 className="mt-2 font-display text-2xl font-semibold text-sanctuary-text">
              {game.levelInfo.name}
            </h2>
            <p className="mt-0.5 text-sm text-sanctuary-muted">
              {game.levelInfo.description}
            </p>
          </div>
          {!gentleMode && (
            <div className="text-left sm:text-right">
              <span className="inline-flex items-center gap-1.5 text-3xl font-bold tabular-nums text-sanctuary-warm">
                <Droplets className="h-6 w-6" aria-hidden="true" />
                {game.dewdrops}
              </span>
              <span className="block text-xs text-sanctuary-muted">
                Sanctuary Dewdrops
              </span>
            </div>
          )}
        </div>

        <div className="h-2.5 w-full overflow-hidden rounded-full surface-well">
          <div
            className="h-full rounded-full bg-sanctuary-accent transition-all duration-500"
            style={{ width: `${game.levelInfo.progress}%` }}
          />
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {SANCTUARY_LEVELS.map((lvl) => {
            const reached = game.dewdrops >= lvl.minDewdrops;
            return (
              <div
                key={lvl.level}
                className={`rounded-xl p-3 text-xs ${
                  reached
                    ? 'bg-sanctuary-accent-soft text-sanctuary-text'
                    : 'surface-well text-sanctuary-muted'
                }`}
              >
                <span className="block font-semibold">
                  Lv {lvl.level}: {lvl.name}
                </span>
                <span className="mt-0.5 block tabular-nums">
                  {reached ? 'Unlocked' : `${lvl.minDewdrops} Dewdrops`}
                </span>
              </div>
            );
          })}
        </div>

        <SanctuaryGardenSvg
          level={game.levelInfo.level}
          isRestDay={isRestDay}
          atmosphere={atmosphere}
          onNavigate={navigate}
          interactive={false}
        />

        {isRestDay && (
          <p className="rounded-xl bg-sanctuary-calm/15 px-4 py-3 text-sm text-sanctuary-text">
            Today is honored as a <strong>rest day</strong>. Fireflies are glowing across your clearing. Pausing never resets or undoes your progress.
          </p>
        )}
      </Card>

      {/* Holographic Collectible Discovery Cards */}
      <section aria-label="Collectible Discovery Cards" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-semibold text-sanctuary-text">
              Discovery Card Album
            </h2>
            <p className="text-xs text-sanctuary-muted">
              Unlocked keepsakes carry a subtle foil shimmer as you tilt them.
            </p>
          </div>
          <Badge tone="calm">
            {game.unlockedCount} of {game.totalCards} collected
          </Badge>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {game.cards.map((card) =>
            card.unlocked ? (
              <TiltCard key={card.id} foil maxTilt={8} className="p-5">
                <div className="flex items-start justify-between gap-2">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-sanctuary-accent-soft text-sanctuary-accent shadow-soft">
                    <SanctuaryIcon name={card.id} className="h-5 w-5" />
                  </span>
                  <Badge tone="accent">Collected</Badge>
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold text-sanctuary-text">
                  {card.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-sanctuary-muted">
                  {card.description}
                </p>
              </TiltCard>
            ) : (
              <div
                key={card.id}
                className="rounded-[20px] border border-dashed border-sanctuary-border surface-well p-5"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-sanctuary-surface/70 text-sanctuary-muted">
                    <SanctuaryIcon name="lock" className="h-5 w-5" />
                  </span>
                  <Badge tone="neutral">Locked</Badge>
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold text-sanctuary-text">
                  {card.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-sanctuary-muted">
                  {card.howToUnlock}
                </p>
              </div>
            )
          )}
        </div>
      </section>

      {/* Today's Gentle Care Actions */}
      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-xl font-semibold text-sanctuary-text">
            Today’s Gentle Care (+8 Dewdrops)
          </h2>
          <span className="text-xs text-sanctuary-muted tabular-nums">
            {todayDone.length} tapped today
          </span>
        </div>

        <ul className="grid gap-2.5 sm:grid-cols-2">
          {state.care.actions.map((action) => {
            const done = todayDone.includes(action.id);
            const categoryLabel =
              CARE_CATEGORIES.find((c) => c.id === action.category)?.label || 'Care';
            return (
              <li
                key={action.id}
                className={`flex items-center gap-2 rounded-2xl px-3.5 py-2.5 transition-colors ${
                  done
                    ? 'bg-sanctuary-accent-soft'
                    : 'surface-well hover:bg-sanctuary-elevated'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleCareCompletion(action.id, todayKey)}
                  aria-pressed={done}
                  className="flex min-h-[42px] flex-1 items-center gap-3 text-left"
                >
                  {done ? (
                    <CheckCircle2 className="h-5 w-5 flex-shrink-0 text-sanctuary-accent" aria-hidden="true" />
                  ) : (
                    <Circle className="h-5 w-5 flex-shrink-0 text-sanctuary-muted" aria-hidden="true" />
                  )}
                  <span
                    className={`flex-1 text-sm ${
                      done ? 'text-sanctuary-muted line-through' : 'text-sanctuary-text'
                    }`}
                  >
                    {action.title}
                  </span>
                </button>
                <Badge tone="neutral" className="hidden sm:inline-flex">
                  {categoryLabel}
                </Badge>
                {!action.builtIn && (
                  <button
                    type="button"
                    onClick={() => deleteCareAction(action.id)}
                    aria-label={`Remove ${action.title}`}
                    className="p-1.5 text-sanctuary-muted hover:text-sanctuary-crisis"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </li>
            );
          })}
        </ul>

        <div className="border-t border-sanctuary-border/60 pt-3">
          {!showCustom ? (
            <button
              type="button"
              onClick={() => setShowCustom(true)}
              className="inline-flex min-h-[38px] items-center gap-1.5 text-xs font-medium text-sanctuary-accent underline underline-offset-4"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add custom label</span>
            </button>
          ) : (
            <form onSubmit={handleAdd} className="flex flex-col gap-2 sm:flex-row">
              <label htmlFor="care-new" className="sr-only">
                Add custom gentle care action
              </label>
              <input
                id="care-new"
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Short care label..."
                className="min-h-[42px] flex-1 rounded-xl surface-well px-3.5 text-sm text-sanctuary-text"
              />
              <select
                aria-label="Care category"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="min-h-[42px] rounded-xl surface-well px-3 text-sm text-sanctuary-text"
              >
                {CARE_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
              <Button type="submit">Add</Button>
              <Button variant="ghost" onClick={() => setShowCustom(false)}>
                Cancel
              </Button>
            </form>
          )}
        </div>
      </Card>
    </div>
  );
}
