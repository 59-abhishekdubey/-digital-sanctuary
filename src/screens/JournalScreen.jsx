import { useMemo, useState } from 'react';
import {
  FileDown,
  Copy,
  Printer,
  Trash2,
  Plus,
  RotateCcw,
  Droplets,
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { FlipCard } from '../components/ui/FlipCard';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { EmptyState } from '../components/ui/EmptyState';
import { SanctuaryIcon } from '../components/ui/SanctuaryIcon';
import {
  REFLECTION_CARD_PROMPTS,
  WEATHER_VIBES,
  getWeatherVibeById,
} from '../data/reflectionDeck';
import { buildSessionPrepSummary } from '../services/summaryBuilder';
import { triggerFileDownload } from '../services/dataPortability';
import { useSanctuary } from '../hooks/useSanctuary';
import { formatDateTime } from '../utils/date';

const WEATHER_ICON_MAP = {
  sunny: 'sun',
  cozy: 'caffeine',
  electric: 'calm',
  stormy: 'future',
  foggy: 'future',
  'low-battery': 'burnout',
};

const PROMPT_ICON_MAP = {
  energySource: 'sun',
  drain: 'future',
  bodyCue: 'worth',
  intention: 'home',
};

export default function JournalScreen() {
  const { state, saveJournalEntry, deleteJournalEntry, showToast } = useSanctuary();

  const [weatherId, setWeatherId] = useState('cozy');
  const [selections, setSelections] = useState({});
  const [flippedDeckIds, setFlippedDeckIds] = useState([]);
  const [showCustomLine, setShowCustomLine] = useState(false);
  const [customLine, setCustomLine] = useState('');
  const [prepOpen, setPrepOpen] = useState(false);
  const [prepDays, setPrepDays] = useState(7);

  const prepSummary = useMemo(
    () => buildSessionPrepSummary(state, { days: prepDays }),
    [state, prepDays]
  );

  const totalPicked = useMemo(
    () => Object.values(selections).reduce((sum, list) => sum + list.length, 0),
    [selections]
  );

  const activeWeather = useMemo(() => getWeatherVibeById(weatherId), [weatherId]);

  const toggleChip = (promptId, chip) => {
    setSelections((prev) => {
      const curr = prev[promptId] || [];
      const next = curr.includes(chip)
        ? curr.filter((c) => c !== chip)
        : curr.length < 3
          ? [...curr, chip]
          : [...curr.slice(1), chip];
      return { ...prev, [promptId]: next };
    });
  };

  const toggleCardFlip = (id) => {
    setFlippedDeckIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSaveDayCard = () => {
    if (totalPicked === 0 && !customLine.trim()) return;
    const intention = selections.intention?.[0] || '';
    const title = intention || `${activeWeather?.label || 'Daily'} Reflection`;

    saveJournalEntry({
      promptId: 'day-card',
      title,
      body: customLine.trim(),
      selections,
      weatherId,
    });
    setSelections({});
    setCustomLine('');
    setShowCustomLine(false);
  };

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(prepSummary.markdown);
      showToast('Summary copied as Markdown.');
    } catch {
      showToast('Could not access clipboard. Try downloading .md instead.', 'warm');
    }
  };

  const handleDownloadSummary = () => {
    triggerFileDownload(
      prepSummary.markdown,
      `digital-sanctuary-prep-${prepDays}d.md`,
      'text/markdown;charset=utf-8'
    );
    showToast('Session prep Markdown downloaded.');
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end no-print">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-sanctuary-text">
            Story Deck
          </h1>
          <p className="mt-1 text-sm text-sanctuary-muted">
            Tap chips to craft a tactile Day Card keepsake. Flip cards in your Memory Deck anytime.
          </p>
        </div>

        <Button variant="secondary" onClick={() => setPrepOpen(true)}>
          <FileDown className="h-4 w-4" aria-hidden="true" />
          <span>Session Prep Export</span>
        </Button>
      </header>

      {/* Tap-Only Day Card Builder (recessed wells, zero nested border clutter) */}
      <Card className="space-y-6 no-print">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-xl font-semibold text-sanctuary-text">
            Assemble a Day Card
          </h2>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sanctuary-warm tabular-nums">
            <Droplets className="h-3.5 w-3.5" aria-hidden="true" />
            {totalPicked} picked (+12)
          </span>
        </div>

        <div>
          <span className="mb-2.5 block text-xs font-medium tracking-wide text-sanctuary-muted">
            Card mood tone
          </span>
          <div className="flex flex-wrap gap-2">
            {WEATHER_VIBES.map((w) => {
              const active = weatherId === w.id;
              return (
                <button
                  key={w.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setWeatherId(w.id)}
                  className={`inline-flex min-h-[40px] items-center gap-2 rounded-full px-3.5 text-xs font-medium transition-all active:scale-95 ${
                    active
                      ? 'bg-sanctuary-accent text-sanctuary-accent-text shadow-soft'
                      : 'surface-well text-sanctuary-text hover:bg-sanctuary-elevated'
                  }`}
                >
                  <SanctuaryIcon name={WEATHER_ICON_MAP[w.id] || 'sun'} className="h-3.5 w-3.5" />
                  <span>{w.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {REFLECTION_CARD_PROMPTS.map((card) => {
            const picked = selections[card.id] || [];
            return (
              <div key={card.id} className="surface-well rounded-[20px] p-4 space-y-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sanctuary-surface text-sanctuary-accent">
                    <SanctuaryIcon name={PROMPT_ICON_MAP[card.id] || 'sun'} className="h-4 w-4" />
                  </span>
                  <h3 className="text-sm font-semibold text-sanctuary-text">
                    {card.question}
                  </h3>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {card.chips.map((chip) => {
                    const active = picked.includes(chip);
                    return (
                      <button
                        key={chip}
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggleChip(card.id, chip)}
                        className={`min-h-[38px] rounded-xl px-3 py-1.5 text-xs font-medium transition-all active:scale-95 ${
                          active
                            ? 'bg-sanctuary-accent text-sanctuary-accent-text shadow-soft'
                            : 'bg-sanctuary-surface text-sanctuary-text hover:bg-sanctuary-elevated'
                        }`}
                      >
                        {chip}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {(totalPicked > 0 || customLine.trim()) && (
          <div className="rounded-[20px] bg-sanctuary-accent-soft/60 p-4 space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-sanctuary-accent">
              <SanctuaryIcon
                name={WEATHER_ICON_MAP[weatherId] || 'sun'}
                className="h-4 w-4"
              />
              <span>Live Day Card preview ({activeWeather?.label})</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {Object.entries(selections).flatMap(([key, vals]) =>
                vals.map((val) => (
                  <Badge key={`${key}-${val}`} tone="accent">
                    {val}
                  </Badge>
                ))
              )}
            </div>
            {customLine.trim() && (
              <p className="text-sm text-sanctuary-text">{customLine}</p>
            )}
          </div>
        )}

        <div className="flex flex-col justify-between gap-3 border-t border-sanctuary-border/60 pt-4 sm:flex-row sm:items-center">
          {!showCustomLine ? (
            <button
              type="button"
              onClick={() => setShowCustomLine(true)}
              className="inline-flex min-h-[38px] items-center gap-1.5 self-start text-xs font-medium text-sanctuary-accent underline underline-offset-4"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add optional short note</span>
            </button>
          ) : (
            <input
              type="text"
              aria-label="Optional custom line"
              maxLength={300}
              value={customLine}
              onChange={(e) => setCustomLine(e.target.value)}
              placeholder="Optional phrase for your Day Card..."
              className="min-h-[40px] flex-1 rounded-xl surface-well px-3 text-sm text-sanctuary-text placeholder:text-sanctuary-muted"
            />
          )}

          <Button
            size="lg"
            disabled={totalPicked === 0 && !customLine.trim()}
            onClick={handleSaveDayCard}
          >
            Save Day Card (+12 Dewdrops)
          </Button>
        </div>
      </Card>

      {/* Two-Sided Flippable Keepsake Memory Deck */}
      <section aria-label="Saved Day Cards" className="space-y-4 no-print">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-xl font-semibold text-sanctuary-text">
            Memory Deck ({state.journalEntries.length})
          </h2>
          {state.journalEntries.length > 0 && (
            <span className="text-xs text-sanctuary-muted">
              Tap any card to flip it open
            </span>
          )}
        </div>

        {state.journalEntries.length === 0 ? (
          <EmptyState
            icon={<SanctuaryIcon name="journal" className="h-6 w-6" />}
            title="Your deck is ready for its first card"
            description="Tap a few chips above to craft a keepsake Day Card in seconds."
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {state.journalEntries.map((entry) => {
              const weather = getWeatherVibeById(entry.weatherId);
              const selectionPairs = Object.entries(entry.selections || {});
              const flipped = flippedDeckIds.includes(entry.id);

              return (
                <div key={entry.id} className="relative">
                  <FlipCard
                    flipped={flipped}
                    onToggle={() => toggleCardFlip(entry.id)}
                    minHeight="min-h-[168px]"
                    ariaLabel={`Day Card ${entry.title || 'entry'}: tap to flip`}
                    front={
                      <>
                        <div className="flex items-start justify-between gap-2 pr-8">
                          <Badge tone="accent">
                            <SanctuaryIcon
                              name={WEATHER_ICON_MAP[entry.weatherId] || 'journal'}
                              className="h-3 w-3"
                            />
                            <span>{weather?.label || 'Day Card'}</span>
                          </Badge>
                          <span className="text-[11px] text-sanctuary-muted">
                            {formatDateTime(entry.updatedAt || entry.createdAt)}
                          </span>
                        </div>
                        <h3 className="font-display text-xl font-semibold text-sanctuary-text">
                          {entry.title || 'Daily Snapshot'}
                        </h3>
                        <span className="text-xs text-sanctuary-muted">
                          Tap to flip and read tags
                        </span>
                      </>
                    }
                    back={
                      <>
                        <div className="flex items-center justify-between gap-2 pr-8">
                          <span className="text-xs font-semibold text-sanctuary-accent">
                            {entry.title || 'Day Card'}
                          </span>
                          <RotateCcw className="h-3.5 w-3.5 text-sanctuary-accent" aria-hidden="true" />
                        </div>
                        <div className="space-y-1.5 overflow-y-auto">
                          {selectionPairs.map(([key, vals]) => (
                            <div key={key} className="flex flex-wrap items-center gap-1.5 text-xs">
                              <SanctuaryIcon
                                name={PROMPT_ICON_MAP[key] || 'sun'}
                                className="h-3.5 w-3.5 text-sanctuary-accent flex-shrink-0"
                              />
                              {vals.map((v) => (
                                <Badge key={v} tone="neutral">
                                  {v}
                                </Badge>
                              ))}
                            </div>
                          ))}
                          {entry.body && (
                            <p className="mt-1.5 text-xs leading-relaxed text-sanctuary-text">
                              {entry.body}
                            </p>
                          )}
                        </div>
                      </>
                    }
                  />
                  <button
                    type="button"
                    onClick={() => deleteJournalEntry(entry.id)}
                    aria-label={`Delete Day Card ${entry.title || 'entry'}`}
                    className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-lg text-sanctuary-muted hover:bg-sanctuary-crisis/10 hover:text-sanctuary-crisis"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Therapy / Check-In Prep Summary Modal */}
      <Modal
        open={prepOpen}
        onClose={() => setPrepOpen(false)}
        title="Session Prep Summary"
        subtitle="Computed locally from your ripples, Detective cards, and Day Cards."
        size="max-w-2xl"
      >
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-xl surface-well p-1">
              {[7, 30].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setPrepDays(d)}
                  aria-pressed={prepDays === d}
                  className={`min-h-[34px] rounded-lg px-3 text-xs font-medium ${
                    prepDays === d
                      ? 'surface-tactile text-sanctuary-text'
                      : 'text-sanctuary-muted hover:text-sanctuary-text'
                  }`}
                >
                  Past {d} days
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="secondary" onClick={handleCopySummary}>
                <Copy className="h-4 w-4" aria-hidden="true" />
                <span>Copy Markdown</span>
              </Button>
              <Button size="sm" variant="secondary" onClick={handleDownloadSummary}>
                <FileDown className="h-4 w-4" aria-hidden="true" />
                <span>Download .md</span>
              </Button>
              <Button size="sm" onClick={() => window.print()}>
                <Printer className="h-4 w-4" aria-hidden="true" />
                <span>Print / PDF</span>
              </Button>
            </div>
          </div>

          <pre className="max-h-[55vh] overflow-auto whitespace-pre-wrap rounded-xl surface-well p-4 font-mono text-xs leading-relaxed text-sanctuary-text">
            {prepSummary.markdown}
          </pre>
        </div>
      </Modal>

      <div className="hidden print-only print-surface p-6">
        <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed">
          {prepSummary.markdown}
        </pre>
      </div>
    </div>
  );
}
