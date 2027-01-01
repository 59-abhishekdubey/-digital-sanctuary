import { useState } from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../../hooks/useSanctuary';

/**
 * Tactile 3D perspective tilt card with pointer-tracked specular glare.
 * Automatically flattens cleanly when reduced motion is active or on touch-only hover.
 */
export function TiltCard({
  children,
  className = '',
  foil = false,
  maxTilt = 7,
  onClick,
  as = 'div',
  ...props
}) {
  const { prefersReducedMotion, gentleMode } = useTheme();
  const disableTilt = prefersReducedMotion || gentleMode;
  const showFoil = foil && !gentleMode;
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, hovered: false });

  const handleMove = (event) => {
    if (disableTilt) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * maxTilt * 2,
      ry: (px - 0.5) * maxTilt * 2,
      gx: px * 100,
      gy: py * 100,
      hovered: true,
    });
  };

  const handleLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, hovered: false });
  };

  const MotionTag = as === 'button' ? motion.button : motion.div;

  return (
    <div className="perspective-1000 h-full">
      <MotionTag
        type={as === 'button' ? 'button' : undefined}
        onClick={onClick}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        animate={
          disableTilt
            ? { rotateX: 0, rotateY: 0, scale: 1 }
            : {
                rotateX: tilt.rx,
                rotateY: tilt.ry,
                scale: tilt.hovered ? 1.015 : 1,
              }
        }
        whileTap={disableTilt ? undefined : { scale: 0.985 }}
        transition={{ type: 'spring', stiffness: 340, damping: 26, mass: 0.8 }}
        className={`relative h-full w-full overflow-hidden rounded-[20px] surface-tactile text-left ${
          showFoil ? 'foil-card' : ''
        } ${className}`}
        style={{ transformStyle: 'preserve-3d' }}
        {...props}
      >
        {children}
        {!disableTilt && tilt.hovered && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-200"
            style={{
              background: `radial-gradient(240px circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,${
                showFoil ? 0.22 : 0.14
              }), transparent 65%)`,
            }}
          />
        )}
      </MotionTag>
    </div>
  );
}
