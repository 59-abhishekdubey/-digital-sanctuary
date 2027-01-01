import { useState } from 'react';
import { motion } from 'framer-motion';
import { MAP_LANDMARKS } from '../data/sanctuaryWorld';
import { SanctuaryIcon } from './ui/SanctuaryIcon';
import { useTheme } from '../hooks/useSanctuary';

/**
 * 3D Multi-Layered Parallax Floating Sanctuary Diorama.
 * Tilts smoothly with pointer movement (`preserve-3d` elevated islands & landmark plinths).
 * Evolves across 4 Sanctuary levels; Rest Days bloom glowing night-fireflies.
 */
const LANDMARK_POSITIONS = {
  safety: { left: '14%', top: '26%' },
  cbt: { left: '49%', top: '22%' },
  insights: { left: '84%', top: '26%' },
  'check-in': { left: '20%', top: '66%' },
  calm: { left: '51%', top: '74%' },
  journal: { left: '80%', top: '62%' },
};

export function SanctuaryGardenSvg({
  level = 1,
  isRestDay = false,
  atmosphere = 'day',
  onNavigate,
  interactive = true,
}) {
  const { prefersReducedMotion, gentleMode } = useTheme();
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const isNightLook = isRestDay || atmosphere === 'night';
  const showFerns = level >= 2;
  const showBlossoms = level >= 3;
  const showFireflies = level >= 4 || isNightLook;

  const skyGradient =
    atmosphere === 'dawn'
      ? 'radial-gradient(ellipse 80% 60% at 24% 16%, rgba(242,186,152,0.28), transparent 60%), linear-gradient(175deg, rgb(var(--surface-elevated) / 0.8) 0%, rgb(var(--bg) / 0.98) 100%)'
      : atmosphere === 'dusk'
        ? 'radial-gradient(ellipse 82% 62% at 50% 14%, rgba(217,146,88,0.28), transparent 58%), radial-gradient(ellipse 75% 60% at 84% 85%, rgba(84,70,126,0.24), transparent 62%), linear-gradient(175deg, rgb(var(--surface-elevated) / 0.8) 0%, rgb(var(--bg) / 0.98) 100%)'
        : isNightLook
          ? 'radial-gradient(ellipse 85% 65% at 72% 18%, rgb(var(--calm) / 0.24), transparent 58%), linear-gradient(175deg, rgb(var(--surface-elevated) / 0.88) 0%, rgb(var(--bg) / 1) 100%)'
          : 'radial-gradient(ellipse 80% 60% at 28% 16%, rgb(var(--warm) / 0.22), transparent 58%), radial-gradient(ellipse 75% 65% at 75% 82%, rgb(var(--accent) / 0.22), transparent 60%), linear-gradient(175deg, rgb(var(--surface-elevated) / 0.72) 0%, rgb(var(--bg) / 0.98) 100%)';

  const handlePointerMove = (event) => {
    if (prefersReducedMotion || gentleMode || !interactive) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 7,
      ry: (px - 0.5) * 9,
    });
  };

  return (
    <div
      className="perspective-1000 w-full"
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setTilt({ rx: 0, ry: 0 })}
    >
      <motion.div
        animate={prefersReducedMotion ? { rotateX: 0, rotateY: 0 } : { rotateX: tilt.rx, rotateY: tilt.ry }}
        transition={{ type: 'spring', stiffness: 180, damping: 24, mass: 0.9 }}
        className="relative aspect-[16/9] min-h-[250px] w-full overflow-hidden rounded-[26px] border border-sanctuary-border/60 preserve-3d sm:min-h-[300px]"
        style={{
          background: skyGradient,
          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.14), 0 22px 46px -24px rgba(0,0,0,0.45)',
        }}
      >
        {/* Background Atmospheric Terrain SVG */}
        <svg
          viewBox="0 0 640 360"
          className="pointer-events-none absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          {/* Floating Sun / Moon Disc */}
          <circle
            cx={isNightLook ? 470 : atmosphere === 'dusk' ? 320 : 185}
            cy={atmosphere === 'dusk' ? 110 : 56}
            r="38"
            fill={isNightLook ? 'rgb(var(--calm))' : 'rgb(var(--warm))'}
            opacity="0.16"
          />
          <circle
            cx={isNightLook ? 470 : atmosphere === 'dusk' ? 320 : 185}
            cy={atmosphere === 'dusk' ? 110 : 56}
            r="16"
            fill={isNightLook ? 'rgb(var(--calm))' : 'rgb(var(--warm))'}
            opacity="0.65"
          />

          {/* Layered Diorama Ridges (soft depth hills) */}
          <path
            d="M-10 158 Q140 94 310 144 T650 132 L650 370 L-10 370 Z"
            fill="rgb(var(--accent))"
            opacity="0.11"
          />
          <path
            d="M-10 202 Q180 152 380 208 T650 184 L650 370 L-10 370 Z"
            fill="rgb(var(--accent))"
            opacity="0.18"
          />
          <path
            d="M-10 258 Q170 220 350 268 T650 242 L650 370 L-10 370 Z"
            fill="rgb(var(--accent))"
            opacity="0.28"
          />

          {/* Stepped Winding Footpath connecting the 6 plinths */}
          <path
            d="M90 96 Q205 112 314 82 Q420 58 538 96 M128 238 Q228 190 314 82 M128 238 Q220 282 326 266 Q430 250 512 224 Q538 158 538 96"
            fill="none"
            stroke="rgb(var(--surface))"
            strokeWidth="3.5"
            strokeDasharray="6 10"
            strokeLinecap="round"
            opacity="0.52"
          />

          {/* Mood Pond Water Shimmer */}
          <ellipse cx="128" cy="248" rx="64" ry="26" fill="rgb(var(--calm))" opacity="0.28" />
          <ellipse
            cx="128"
            cy="248"
            rx="38"
            ry="15"
            fill="none"
            stroke="rgb(var(--calm))"
            strokeWidth="1.6"
            className="animate-ripple"
            style={{ transformOrigin: '128px 248px' }}
          />

          {/* Campfire Ember Halo */}
          <circle cx="326" cy="272" r="36" fill="rgb(var(--warm))" opacity="0.18" className="animate-firefly" />

          {/* Level 2+: Sprout Ferns & Cozy Companion */}
          {showFerns && (
            <g>
              {[58, 224, 412, 578].map((x, idx) => (
                <g key={x} transform={`translate(${x}, ${276 + (idx % 2) * 18})`}>
                  <path d="M0 18 Q-4 2 0 -10" stroke="rgb(var(--accent))" strokeWidth="2.4" fill="none" />
                  <ellipse cx="-8" cy="2" rx="8" ry="3.4" transform="rotate(-30 -8 2)" fill="rgb(var(--accent))" opacity="0.72" />
                  <ellipse cx="8" cy="6" rx="8" ry="3.4" transform="rotate(28 8 6)" fill="rgb(var(--calm))" opacity="0.78" />
                </g>
              ))}
              {/* Minimal geometric sprout companion resting by campfire */}
              <g transform="translate(384, 272)" className="animate-float">
                <circle cx="0" cy="0" r="12" fill="rgb(var(--surface))" stroke="rgb(var(--accent))" strokeWidth="2" />
                <path d="M0 -12 Q-4 -20 -10 -18 M0 -12 Q5 -20 11 -17" stroke="rgb(var(--accent))" strokeWidth="2" fill="none" strokeLinecap="round" />
                <circle cx="-3.8" cy="-1" r="1.4" fill="rgb(var(--text))" />
                <circle cx="3.8" cy="-1" r="1.4" fill="rgb(var(--text))" />
                <path d="M-3 3.5 Q0 6 3 3.5" stroke="rgb(var(--text))" strokeWidth="1.5" fill="none" strokeLinecap="round" />
              </g>
            </g>
          )}

          {/* Level 3+: Warm Lanterns & Blossoms */}
          {showBlossoms && (
            <g>
              {[198, 366, 558].map((x, idx) => (
                <g key={x} transform={`translate(${x}, ${188 + (idx % 2) * 34})`}>
                  <circle r="10" fill="rgb(var(--warm))" opacity="0.2" />
                  <circle r="4.5" fill="rgb(var(--warm))" opacity="0.9" />
                  <circle r="1.8" fill="rgb(var(--surface))" />
                </g>
              ))}
            </g>
          )}

          {/* Level 4 or Rest Day: Night Fireflies */}
          {showFireflies && (
            <g>
              {[
                [66, 152, '0s'],
                [248, 86, '0.7s'],
                [424, 154, '1.4s'],
                [498, 286, '0.3s'],
                [592, 134, '1.9s'],
                [176, 304, '1.1s'],
              ].map(([fx, fy, delay]) => (
                <circle
                  key={`${fx}-${fy}`}
                  cx={fx}
                  cy={fy}
                  r="3.4"
                  fill="rgb(var(--warm))"
                  className="animate-firefly"
                  style={{ animationDelay: delay }}
                />
              ))}
            </g>
          )}
        </svg>

        {/* Elevated 3D Landmark Plinth Buttons (crisp lucide-react icons, readable at every viewport!) */}
        {interactive && (
          <div
            role="group"
            aria-label={`Sanctuary landmarks, level ${level}`}
            className="absolute inset-0"
            style={{ transform: 'translateZ(26px)' }}
          >
            {MAP_LANDMARKS.map((spot) => {
              const pos = LANDMARK_POSITIONS[spot.id] || { left: '50%', top: '50%' };
              const isSafety = spot.id === 'safety';
              return (
                <motion.button
                  key={spot.id}
                  type="button"
                  onClick={() => onNavigate?.(spot.id)}
                  aria-label={`Open ${spot.name}: ${spot.subtitle}`}
                  whileHover={prefersReducedMotion ? undefined : { y: -4, scale: 1.05 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                  transition={{ type: 'spring', stiffness: 380, damping: 24 }}
                  style={{ left: pos.left, top: pos.top }}
                  className="group absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1.5 focus-visible:outline-offset-4"
                >
                  <span
                    className={`flex h-11 w-11 items-center justify-center rounded-2xl border transition-shadow sm:h-12 sm:w-12 ${
                      isSafety
                        ? 'border-sanctuary-crisis/50 bg-sanctuary-surface text-sanctuary-crisis shadow-tactile dark:shadow-tactile-dark'
                        : 'border-sanctuary-accent/35 bg-sanctuary-surface text-sanctuary-accent shadow-tactile dark:shadow-tactile-dark group-hover:border-sanctuary-accent'
                    }`}
                  >
                    <SanctuaryIcon name={spot.id} className="h-5 w-5" />
                  </span>
                  <span className="hidden whitespace-nowrap rounded-full bg-sanctuary-surface/95 px-2.5 py-0.5 text-[11px] font-semibold text-sanctuary-text shadow-soft dark:shadow-soft-dark sm:inline-block">
                    {spot.shortLabel}
                  </span>
                </motion.button>
              );
            })}
          </div>
        )}
      </motion.div>
    </div>
  );
}
