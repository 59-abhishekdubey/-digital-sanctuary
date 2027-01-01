/**
 * Grounded, non-preachy validation lines & unlogged grounding nudges for Refuge Mode.
 * Zero toxic positivity, zero scoring, zero demands.
 */
export const REFUGE_VALIDATION_LINES = [
  'You do not have to fix anything right now.',
  'Just the next breath is enough.',
  'Nothing here needs your energy today.',
  'It is okay to feel heavy right now.',
  'You can put the weight down for a few quiet minutes.',
  'Being here, just as you are, is allowed.',
  'No progress bars, no lessons, no expectations.',
  'If all you did today was get through the hour, that counts.',
];

export const REFUGE_GROUNDING_NUDGES = [
  {
    id: 'feet',
    label: 'Feel my feet on the floor',
    detail: 'Three slow pulses. Notice the ground holding you up.',
    kind: 'pulses',
  },
  {
    id: 'shoulders',
    label: 'Drop my shoulders',
    detail: 'Let your jaw soften and shoulders drift away from your ears.',
    kind: 'wave',
  },
  {
    id: 'water',
    label: 'Take a sip of water',
    detail: 'A quiet, unlogged moment for your body. Skip it if you prefer.',
    kind: 'nod',
  },
];

export const REFUGE_SOUND_PRESETS = [
  { id: 'silence', label: 'Silence' },
  { id: 'rain', label: 'Soft rain' },
  { id: 'ocean', label: 'Night waves' },
  { id: 'drone', label: 'Warm hum' },
];

export const HEAVY_WEATHER_IDS = ['stormy', 'foggy', 'low-battery'];
export const HEAVY_EMOTION_IDS = [
  'overwhelmed',
  'anxious',
  'frustrated',
  'sad',
  'tearful',
  'tired',
  'numb',
];
