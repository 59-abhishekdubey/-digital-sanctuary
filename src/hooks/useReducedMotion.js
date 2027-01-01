import { useEffect, useState } from 'react';

export function useReducedMotion(preference = 'system') {
  const [systemPrefersReduced, setSystemPrefersReduced] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (event) => setSystemPrefersReduced(event.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  if (preference === 'reduce') return true;
  if (preference === 'no-preference') return false;
  return systemPrefersReduced;
}
