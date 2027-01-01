import { motion } from 'framer-motion';
import { useTheme } from '../../hooks/useSanctuary';

/**
 * True two-sided 3D perspective flip card (`rotateY(180deg)`).
 * Keyboard operable (`button` primitive) with clear `aria-pressed` state.
 */
export function FlipCard({
  flipped,
  onToggle,
  front,
  back,
  className = '',
  minHeight = 'min-h-[126px]',
  ariaLabel,
}) {
  const { prefersReducedMotion } = useTheme();

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={flipped}
      aria-label={ariaLabel}
      className={`perspective-1000 block w-full ${minHeight} text-left rounded-[20px] focus-visible:outline-offset-4 ${className}`}
    >
      <motion.div
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={
          prefersReducedMotion
            ? { duration: 0.01 }
            : { type: 'spring', stiffness: 260, damping: 24, mass: 0.85 }
        }
        className={`relative h-full w-full ${minHeight} preserve-3d`}
      >
        {/* Front Face */}
        <div
          className={`backface-hidden absolute inset-0 flex flex-col justify-between rounded-[20px] p-4 ${
            flipped ? 'pointer-events-none' : ''
          } surface-tactile hover:border-sanctuary-accent/60`}
        >
          {front}
        </div>

        {/* Back Face */}
        <div
          className={`backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between rounded-[20px] border border-sanctuary-accent/55 bg-sanctuary-accent-soft p-4 shadow-tactile dark:shadow-tactile-dark ${
            flipped ? '' : 'pointer-events-none'
          }`}
        >
          {back}
        </div>
      </motion.div>
    </button>
  );
}
