import { useEffect, useState, useCallback } from 'react';

export const ROUTES = [
  'home',
  'refuge',
  'check-in',
  'cbt',
  'journal',
  'insights',
  'calm',
  'care',
  'safety',
  'settings',
];

function parseHash() {
  if (typeof window === 'undefined') return 'home';
  const raw = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase();
  if (!raw || raw === 'home') return 'home';
  return ROUTES.includes(raw) ? raw : 'home';
}

export function useHashRoute() {
  const [route, setRoute] = useState(parseHash);

  useEffect(() => {
    const onHashChange = () => setRoute(parseHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((nextRoute) => {
    const target = ROUTES.includes(nextRoute) ? nextRoute : 'home';
    const hash = target === 'home' ? '#/' : `#/${target}`;
    if (window.location.hash !== hash) {
      window.location.hash = hash;
    } else {
      setRoute(target);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  return { route, navigate };
}
