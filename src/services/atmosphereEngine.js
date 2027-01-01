/**
 * Pure time-of-day atmosphere resolver.
 * Mirrors real local time without any network calls or location lookups.
 *
 * Periods:
 *   dawn  -> 05:00 to 08:59 (misty peach & sage light)
 *   day   -> 09:00 to 16:59 (warm sunlit linen & sage)
 *   dusk  -> 17:00 to 20:29 (amber horizon & twilight)
 *   night -> 20:30 to 04:59 (calm midnight slate & stars)
 */
export const ATMOSPHERE_PERIODS = ['dawn', 'day', 'dusk', 'night'];
export const ATMOSPHERE_MODES = ['auto', ...ATMOSPHERE_PERIODS];

export function detectTimePeriod(date = new Date()) {
  const safe = date instanceof Date && !Number.isNaN(date.getTime()) ? date : new Date();
  const minutes = safe.getHours() * 60 + safe.getMinutes();

  if (minutes >= 5 * 60 && minutes < 9 * 60) return 'dawn';
  if (minutes >= 9 * 60 && minutes < 17 * 60) return 'day';
  if (minutes >= 17 * 60 && minutes < 20 * 60 + 30) return 'dusk';
  return 'night';
}

export function resolveAtmosphere(mode = 'auto', date = new Date()) {
  if (ATMOSPHERE_PERIODS.includes(mode)) {
    return mode;
  }
  return detectTimePeriod(date);
}

export function getAtmosphereMeta(period) {
  const map = {
    dawn: {
      id: 'dawn',
      label: 'Dawn',
      description: 'Misty peach and quiet morning sage',
      particleKind: 'fog',
    },
    day: {
      id: 'day',
      label: 'Daylight',
      description: 'Warm sunlit linen and drifting motes',
      particleKind: 'motes',
    },
    dusk: {
      id: 'dusk',
      label: 'Dusk',
      description: 'Soft amber horizon and settling twilight',
      particleKind: 'embers',
    },
    night: {
      id: 'night',
      label: 'Night',
      description: 'Calm midnight slate, quiet stars, and fireflies',
      particleKind: 'stars',
    },
  };
  return map[period] || map.day;
}
