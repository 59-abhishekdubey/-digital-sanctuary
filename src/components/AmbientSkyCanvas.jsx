import { useEffect, useState, useCallback, useRef } from 'react';
import { getAtmosphereMeta } from '../services/atmosphereEngine';
import { useTheme } from '../hooks/useSanctuary';

/**
 * Subtle, non-distracting ambient living sky layer.
 * Mirrors local time of day (dawn / day / dusk / night) with gentle atmospheric gradients,
 * drifting fog/motes/stars/fireflies, and whisper-soft pointer/touch water ripples.
 * Pure CSS & lightweight DOM/SVG: zero external assets, zero performance drag.
 * Completely frozen when reduced motion is active or Gentle Mode softens motion.
 */
const AMBIENT_PARTICLES = [
  { id: 'p1', left: '8%', top: '18%', size: 3, delay: '0s' },
  { id: 'p2', left: '22%', top: '12%', size: 2.5, delay: '1.1s' },
  { id: 'p3', left: '36%', top: '28%', size: 3.5, delay: '2.2s' },
  { id: 'p4', left: '54%', top: '14%', size: 2.5, delay: '0.6s' },
  { id: 'p5', left: '68%', top: '24%', size: 3, delay: '1.7s' },
  { id: 'p6', left: '84%', top: '16%', size: 2.5, delay: '2.8s' },
  { id: 'p7', left: '16%', top: '62%', size: 3, delay: '0.9s' },
  { id: 'p8', left: '78%', top: '58%', size: 3.5, delay: '2.0s' },
  { id: 'p9', left: '91%', top: '38%', size: 2.5, delay: '1.4s' },
  { id: 'p10', left: '46%', top: '76%', size: 3, delay: '2.5s' },
];

export function AmbientSkyCanvas({ period = 'day', interactive = true, className = '' }) {
  const { prefersReducedMotion, gentleMode } = useTheme();
  const freezeMotion = prefersReducedMotion || gentleMode;
  const [ripples, setRipples] = useState([]);
  const lastRippleRef = useRef(0);
  const timersRef = useRef([]);

  const meta = getAtmosphereMeta(period);

  const spawnRipple = useCallback(
    (clientX, clientY) => {
      if (freezeMotion || !interactive) return;
      const now = Date.now();
      if (now - lastRippleRef.current < 480) return;
      lastRippleRef.current = now;
      const id = `r_${now}_${Math.random().toString(36).slice(2, 6)}`;
      setRipples((prev) => [...prev.slice(-3), { id, x: clientX, y: clientY }]);
      const t = setTimeout(() => {
        setRipples((prev) => prev.filter((item) => item.id !== id));
      }, 2400);
      timersRef.current.push(t);
    },
    [freezeMotion, interactive]
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((t) => clearTimeout(t));
    };
  }, []);

  useEffect(() => {
    if (!interactive || freezeMotion) return undefined;
    const onPointerDown = (event) => {
      spawnRipple(event.clientX, event.clientY);
    };
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    return () => window.removeEventListener('pointerdown', onPointerDown);
  }, [interactive, freezeMotion, spawnRipple]);

  return (
    <div
      aria-hidden="true"
      data-atmosphere={meta.id}
      className={`pointer-events-none fixed inset-0 z-0 overflow-hidden transition-colors duration-1000 no-print ${className}`}
    >
      {/* Time-of-day atmospheric wash (CSS variables defined in src/index.css) */}
      <div className="ambient-sky-layer absolute inset-0" />

      {/* Dawn slow misty fog bands */}
      {meta.id === 'dawn' && (
        <>
          <div
            className={`absolute -left-1/4 top-[14%] h-44 w-[150%] rounded-full bg-amber-200/10 blur-3xl dark:bg-amber-200/5 ${
              freezeMotion ? '' : 'animate-float'
            }`}
          />
          <div
            className={`absolute -right-1/4 top-[56%] h-52 w-[140%] rounded-full bg-sanctuary-accent/10 blur-3xl ${
              freezeMotion ? '' : 'animate-float'
            }`}
            style={{ animationDelay: '1.8s' }}
          />
        </>
      )}

      {/* Drifting stars / motes / fireflies */}
      {(meta.id === 'night' || meta.id === 'day' || meta.id === 'dusk') && (
        <div className="absolute inset-0">
          {AMBIENT_PARTICLES.map((p) => (
            <span
              key={p.id}
              className={`absolute rounded-full ${
                meta.id === 'night'
                  ? 'bg-amber-100/75 dark:bg-amber-100/65'
                  : meta.id === 'dusk'
                    ? 'bg-amber-300/45 dark:bg-amber-200/35'
                    : 'bg-sanctuary-accent/25 dark:bg-sanctuary-accent/20'
              } ${freezeMotion ? 'opacity-40' : 'animate-firefly'}`}
              style={{
                left: p.left,
                top: p.top,
                width: `${p.size}px`,
                height: `${p.size}px`,
                animationDelay: p.delay,
              }}
            />
          ))}
        </div>
      )}

      {/* Whisper-soft pointer/touch water ripples */}
      {!freezeMotion &&
        ripples.map((ripple) => (
          <span
            key={ripple.id}
            className="ambient-water-ripple absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-sanctuary-accent/25"
            style={{ left: ripple.x, top: ripple.y }}
          />
        ))}
    </div>
  );
}
