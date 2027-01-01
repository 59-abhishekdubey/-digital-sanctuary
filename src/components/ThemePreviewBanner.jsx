import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../hooks/useSanctuary';

const PALETTES = [
  { id: 'sage', label: 'Sage', swatch: 'bg-[#4f8a73]' },
  { id: 'ocean', label: 'Ocean', swatch: 'bg-[#3d7f9d]' },
  { id: 'dusk', label: 'Dusk', swatch: 'bg-[#7b67a8]' },
];

function ThemePreviewBanner() {
  const { theme, setTheme, palette, setPalette } = useTheme();

  return (
    <section
      aria-label="Sanctuary theme preview"
      className="flex w-full flex-col justify-between gap-4 rounded-[24px] surface-tactile p-5 sm:flex-row sm:items-center"
    >
      <div className="text-left">
        <h2 className="font-display text-base font-semibold text-sanctuary-text">
          Atmosphere
        </h2>
        <p className="mt-0.5 text-xs text-sanctuary-muted">
          Light or dark sanctuary tone with saved local accent color.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div
          className="inline-flex rounded-xl surface-well p-1"
          role="group"
          aria-label="Color mode"
        >
          <button
            type="button"
            onClick={() => setTheme('light')}
            aria-pressed={theme === 'light'}
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 text-xs font-medium transition-all ${
              theme === 'light'
                ? 'bg-sanctuary-surface text-sanctuary-text shadow-soft'
                : 'text-sanctuary-muted hover:text-sanctuary-text'
            }`}
          >
            <Sun className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Light</span>
          </button>
          <button
            type="button"
            onClick={() => setTheme('dark')}
            aria-pressed={theme === 'dark'}
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 text-xs font-medium transition-all ${
              theme === 'dark'
                ? 'bg-sanctuary-surface text-sanctuary-text shadow-soft'
                : 'text-sanctuary-muted hover:text-sanctuary-text'
            }`}
          >
            <Moon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Dark</span>
          </button>
        </div>

        <div
          className="inline-flex items-center gap-1 rounded-xl surface-well p-1"
          role="group"
          aria-label="Accent palette"
        >
          {PALETTES.map((item) => {
            const active = palette === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setPalette(item.id)}
                aria-pressed={active}
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition-all ${
                  active
                    ? 'bg-sanctuary-surface text-sanctuary-text shadow-soft'
                    : 'text-sanctuary-muted hover:text-sanctuary-text'
                }`}
              >
                <span className={`h-2.5 w-2.5 rounded-full ${item.swatch}`} aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default ThemePreviewBanner;
