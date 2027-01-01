import { useState } from 'react';
import { motion } from 'framer-motion';
import { Sun, Moon, Lock, AlertTriangle, CloudMoon } from 'lucide-react';
import { useTheme, useSanctuary } from '../../hooks/useSanctuary';
import { SanctuaryIcon } from '../ui/SanctuaryIcon';
import { AmbientSkyCanvas } from '../AmbientSkyCanvas';
import { CrisisModal } from './CrisisModal';
import { Toast } from '../ui/Toast';

const NAV_GROUPS = [
  {
    label: 'World',
    items: [
      { id: 'home', label: 'Sanctuary Map', shortLabel: 'Map' },
      { id: 'check-in', label: 'Mood Pond', shortLabel: 'Mood' },
      { id: 'cbt', label: 'Thought Treehouse', shortLabel: 'Cards' },
      { id: 'journal', label: 'Story Deck', shortLabel: 'Deck' },
    ],
  },
  {
    label: 'Balance',
    items: [
      { id: 'calm', label: 'Calm Campfire', shortLabel: 'Calm' },
      { id: 'insights', label: 'Observatory', shortLabel: 'Insights' },
      { id: 'care', label: 'Care & Album', shortLabel: 'Album' },
    ],
  },
  {
    label: 'Support',
    items: [
      { id: 'safety', label: 'Safe Harbor', shortLabel: 'Safety' },
      { id: 'settings', label: 'Vault & Settings', shortLabel: 'Vault' },
    ],
  },
];

const MOBILE_NAV_ITEMS = [
  { id: 'home', shortLabel: 'Map' },
  { id: 'check-in', shortLabel: 'Mood' },
  { id: 'cbt', shortLabel: 'Cards' },
  { id: 'journal', shortLabel: 'Deck' },
  { id: 'calm', shortLabel: 'Calm' },
];

export function AppShell({ route, navigate, children }) {
  const { theme, toggleTheme, prefersReducedMotion, atmosphere } = useTheme();
  const { toast, dismissToast, isVaultEnabled, lockVaultNow } = useSanctuary();
  const [crisisOpen, setCrisisOpen] = useState(false);

  return (
    <div className="relative min-h-screen bg-sanctuary-bg text-sanctuary-text">
      <AmbientSkyCanvas period={atmosphere} interactive />
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-sanctuary-accent focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-sanctuary-accent-text"
      >
        Skip to main content
      </a>

      <div className="relative z-10 mx-auto flex min-h-screen max-w-[1380px]">
        {/* Desktop Elevated Navigation Rail */}
        <aside
          aria-label="Primary navigation"
          className="sticky top-0 hidden h-screen w-64 flex-shrink-0 flex-col justify-between px-4 py-6 lg:flex no-print"
        >
          <div className="flex h-full flex-col justify-between rounded-[26px] surface-tactile p-4">
            <div>
              <button
                type="button"
                onClick={() => navigate('home')}
                className="mb-6 flex w-full items-center gap-3 rounded-2xl px-2 py-2 text-left transition-colors hover:bg-sanctuary-elevated/60"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sanctuary-accent text-sanctuary-accent-text shadow-soft">
                  <SanctuaryIcon name="home" className="h-5 w-5" />
                </span>
                <span>
                  <span className="block font-display text-base font-semibold leading-tight text-sanctuary-text">
                    Digital Sanctuary
                  </span>
                  <span className="block text-[11px] text-sanctuary-muted">
                    Local-first wellness world
                  </span>
                </span>
              </button>

              <nav aria-label="Sanctuary sections" className="space-y-4">
                {NAV_GROUPS.map((group) => (
                  <div key={group.label} className="space-y-1">
                    <span className="block px-3 text-[11px] font-medium tracking-wide text-sanctuary-muted">
                      {group.label}
                    </span>
                    {group.items.map((item) => {
                      const active = route === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => navigate(item.id)}
                          aria-current={active ? 'page' : undefined}
                          className={`relative flex min-h-[42px] w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                            active
                              ? 'text-sanctuary-accent'
                              : 'text-sanctuary-muted hover:text-sanctuary-text'
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="sidebar-active-pill"
                              transition={
                                prefersReducedMotion
                                  ? { duration: 0.01 }
                                  : { type: 'spring', stiffness: 380, damping: 32 }
                              }
                              className="absolute inset-0 rounded-xl bg-sanctuary-accent-soft"
                            />
                          )}
                          <SanctuaryIcon
                            name={item.id}
                            className="relative z-10 h-[18px] w-[18px] flex-shrink-0"
                          />
                          <span className="relative z-10">{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                ))}
              </nav>
            </div>

            <div className="space-y-2 border-t border-sanctuary-border/60 pt-4">
              <button
                type="button"
                onClick={() => navigate('refuge')}
                className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl bg-sanctuary-accent-soft px-3 py-2 text-sm font-medium text-sanctuary-accent transition-colors hover:brightness-105"
              >
                <CloudMoon className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
                <span>Just sit in Refuge</span>
              </button>

              <button
                type="button"
                onClick={() => setCrisisOpen(true)}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-sanctuary-crisis/35 bg-sanctuary-crisis/10 px-3 py-2 text-sm font-medium text-sanctuary-crisis transition-colors hover:bg-sanctuary-crisis/20"
              >
                <AlertTriangle className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
                <span>Need help right now?</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
                  className="flex min-h-[40px] flex-1 items-center justify-center gap-2 rounded-xl bg-sanctuary-elevated/70 px-3 text-xs font-medium text-sanctuary-text transition-colors hover:bg-sanctuary-elevated"
                >
                  {theme === 'dark' ? (
                    <>
                      <Sun className="h-4 w-4" aria-hidden="true" />
                      <span>Light mode</span>
                    </>
                  ) : (
                    <>
                      <Moon className="h-4 w-4" aria-hidden="true" />
                      <span>Dark mode</span>
                    </>
                  )}
                </button>
                {isVaultEnabled && (
                  <button
                    type="button"
                    onClick={lockVaultNow}
                    aria-label="Lock vault now"
                    title="Lock vault now"
                    className="flex min-h-[40px] items-center justify-center rounded-xl bg-sanctuary-elevated/70 px-3 text-sanctuary-muted transition-colors hover:text-sanctuary-text"
                  >
                    <Lock className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </aside>

        {/* Main Column */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Mobile / Tablet Top Header (clean matte bar, no excessive blur stack) */}
          <header className="sticky top-0 z-30 flex items-center justify-between gap-2 bg-sanctuary-bg/95 px-4 py-3 border-b border-sanctuary-border/50 lg:hidden no-print">
            <button
              type="button"
              onClick={() => navigate('home')}
              className="flex min-w-0 items-center gap-2.5 text-left"
            >
              <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-sanctuary-accent text-sanctuary-accent-text">
                <SanctuaryIcon name="home" className="h-4 w-4" />
              </span>
              <span className="truncate font-display text-base font-semibold text-sanctuary-text">
                Digital Sanctuary
              </span>
            </button>

            <div className="flex flex-shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => navigate('refuge')}
                aria-label="Enter quiet Refuge Mode"
                title="Refuge Mode"
                className="flex h-[40px] w-[40px] items-center justify-center rounded-xl bg-sanctuary-accent-soft text-sanctuary-accent"
              >
                <CloudMoon className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => setCrisisOpen(true)}
                aria-label="Need help right now?"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-sanctuary-crisis/35 bg-sanctuary-crisis/10 px-2.5 text-xs font-semibold text-sanctuary-crisis"
              >
                <AlertTriangle className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">Need help?</span>
                <span className="sm:hidden">Help</span>
              </button>

              <button
                type="button"
                onClick={toggleTheme}
                aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
                className="flex h-[40px] w-[40px] items-center justify-center rounded-xl surface-tactile text-sanctuary-text"
              >
                {theme === 'dark' ? (
                  <Sun className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Moon className="h-4 w-4" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                onClick={() => navigate('settings')}
                aria-label="Vault & Settings"
                className="flex h-[40px] w-[40px] items-center justify-center rounded-xl surface-tactile text-sanctuary-text"
              >
                <SanctuaryIcon name="settings" className="h-4 w-4" />
              </button>

              {isVaultEnabled && (
                <button
                  type="button"
                  onClick={lockVaultNow}
                  aria-label="Lock vault now"
                  className="flex h-[40px] w-[40px] items-center justify-center rounded-xl surface-tactile text-sanctuary-muted"
                >
                  <Lock className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </header>

          {/* Main Content Stage */}
          <main
            id="main-content"
            className="mx-auto w-full max-w-5xl flex-1 px-4 pb-32 pt-6 sm:px-7 lg:pb-14 lg:pt-8"
          >
            {children}
          </main>

          {/* Honest Non-Clinical Footer */}
          <footer className="px-4 pb-28 pt-5 text-center text-xs leading-relaxed text-sanctuary-muted sm:px-7 lg:pb-8 no-print">
            <p>
              Digital Sanctuary is a private, local-first self-help and reflection tool: not medical diagnosis, therapy, or emergency care. All data stays on your device unless you export it.
            </p>
            <div className="mt-2.5 flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5">
              <button
                type="button"
                onClick={() => setCrisisOpen(true)}
                className="font-medium text-sanctuary-crisis underline underline-offset-4"
              >
                Need help right now?
              </button>
              <button
                type="button"
                onClick={() => navigate('safety')}
                className="underline underline-offset-4 hover:text-sanctuary-text"
              >
                Safe Harbor
              </button>
              <button
                type="button"
                onClick={() => navigate('insights')}
                className="underline underline-offset-4 hover:text-sanctuary-text"
              >
                Observatory
              </button>
              <button
                type="button"
                onClick={() => navigate('care')}
                className="underline underline-offset-4 hover:text-sanctuary-text"
              >
                Discovery Album
              </button>
              <button
                type="button"
                onClick={() => navigate('settings')}
                className="underline underline-offset-4 hover:text-sanctuary-text"
              >
                Vault & Export
              </button>
            </div>
          </footer>
        </div>
      </div>

      {/* Floating Glass Mobile Dock (the 1 surface using frosted backdrop blur per R-10!) */}
      <nav
        aria-label="Mobile navigation dock"
        className="fixed bottom-3 left-1/2 z-30 w-[calc(100%-1.5rem)] max-w-md -translate-x-1/2 rounded-full border border-sanctuary-border/80 bg-sanctuary-surface/85 px-2 py-1.5 backdrop-blur-xl shadow-dock dark:shadow-dock-dark lg:hidden no-print"
      >
        <div className="grid grid-cols-5 gap-1">
          {MOBILE_NAV_ITEMS.map((item) => {
            const active = route === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`relative flex min-h-[50px] flex-col items-center justify-center gap-0.5 rounded-full px-1 text-[11px] font-medium transition-colors ${
                  active ? 'text-sanctuary-accent' : 'text-sanctuary-muted'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="mobile-dock-pill"
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.01 }
                        : { type: 'spring', stiffness: 400, damping: 32 }
                    }
                    className="absolute inset-0 rounded-full bg-sanctuary-accent-soft"
                  />
                )}
                <SanctuaryIcon
                  name={item.id}
                  className="relative z-10 h-[18px] w-[18px]"
                />
                <span className="relative z-10 truncate">{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <CrisisModal
        open={crisisOpen}
        onClose={() => setCrisisOpen(false)}
        onNavigateSafety={() => navigate('safety')}
      />
      <Toast toast={toast} onDismiss={dismissToast} />
    </div>
  );
}
