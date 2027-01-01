import { motion } from 'framer-motion';
import { EMOTIONS, QUICK_MOOD_IDS } from '../data/emotions';
import { useTheme } from '../hooks/useSanctuary';

function MoodSelector({ selectedMoodId = null, onSelectMood, onOpenFullCheckIn }) {
  const { prefersReducedMotion } = useTheme();
  const quickMoods = QUICK_MOOD_IDS.map((id) =>
    EMOTIONS.find((emotion) => emotion.id === id)
  ).filter(Boolean);

  return (
    <section aria-label="Quick mood check-in" className="w-full">
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-lg font-semibold text-sanctuary-text">
          How are you landing today?
        </h2>
        {onOpenFullCheckIn && (
          <button
            type="button"
            onClick={onOpenFullCheckIn}
            className="text-xs font-medium text-sanctuary-accent underline underline-offset-4 hover:opacity-80"
          >
            Full Mood Quest
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-8">
        {quickMoods.map((mood) => {
          const active = selectedMoodId === mood.id;
          return (
            <motion.button
              key={mood.id}
              type="button"
              onClick={() => onSelectMood?.(mood)}
              aria-label={`Check in as ${mood.label}`}
              aria-pressed={active}
              whileHover={prefersReducedMotion ? undefined : { y: -3 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
              transition={{ type: 'spring', stiffness: 400, damping: 24 }}
              className={`flex min-h-[74px] flex-col items-center justify-center gap-1.5 rounded-[18px] p-2.5 text-center transition-colors ${
                active
                  ? 'bg-sanctuary-accent-soft text-sanctuary-accent ring-2 ring-sanctuary-accent/60'
                  : 'surface-tactile text-sanctuary-text'
              }`}
            >
              <span className="text-2xl leading-none" aria-hidden="true">
                {mood.emoji}
              </span>
              <span className="text-[11px] font-medium leading-tight">
                {mood.label}
              </span>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
}

export default MoodSelector;
