import { useEffect, useMemo, useState } from 'react';
import { ThemeContext } from './contexts';
import { useSanctuary } from '../hooks/useSanctuary';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { resolveAtmosphere } from '../services/atmosphereEngine';

export function ThemeProvider({ children }) {
  const { state, updateProfile } = useSanctuary();
  const theme = state.profile.theme === 'light' ? 'light' : 'dark';
  const palette = state.profile.palette || 'sage';
  const reducedMotionPref = state.profile.reducedMotion || 'system';
  const gentleMode = Boolean(state.profile.gentleMode);
  const atmosphereMode = state.profile.atmosphereMode || 'auto';
  const systemReduced = useReducedMotion(reducedMotionPref);
  const prefersReducedMotion = systemReduced || gentleMode;

  const [nowTick, setNowTick] = useState(() => new Date());

  useEffect(() => {
    if (atmosphereMode !== 'auto') return undefined;
    const timer = setInterval(() => setNowTick(new Date()), 60000);
    return () => clearInterval(timer);
  }, [atmosphereMode]);

  const atmosphere = useMemo(
    () => resolveAtmosphere(atmosphereMode, nowTick),
    [atmosphereMode, nowTick]
  );

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.setAttribute('data-palette', palette);
    root.setAttribute('data-atmosphere', atmosphere);
    root.setAttribute('data-gentle-mode', gentleMode ? 'true' : 'false');
    root.setAttribute(
      'data-reduced-motion',
      prefersReducedMotion ? 'reduce' : 'no-preference'
    );

    const themeColorMeta = document.querySelector('meta[name="theme-color"]');
    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', theme === 'dark' ? '#0d1517' : '#f3f2ec');
    }
  }, [theme, palette, atmosphere, gentleMode, prefersReducedMotion]);

  const value = useMemo(
    () => ({
      theme,
      palette,
      reducedMotionPref,
      prefersReducedMotion,
      gentleMode,
      atmosphereMode,
      atmosphere,
      setTheme: (next) => updateProfile({ theme: next === 'light' ? 'light' : 'dark' }),
      toggleTheme: () => updateProfile({ theme: theme === 'dark' ? 'light' : 'dark' }),
      setPalette: (next) => updateProfile({ palette: next }),
      setReducedMotion: (next) => updateProfile({ reducedMotion: next }),
      setGentleMode: (next) => updateProfile({ gentleMode: Boolean(next) }),
      setAtmosphereMode: (next) => updateProfile({ atmosphereMode: next }),
    }),
    [
      theme,
      palette,
      reducedMotionPref,
      prefersReducedMotion,
      gentleMode,
      atmosphereMode,
      atmosphere,
      updateProfile,
    ]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
