/**
 * Grounded Calm Toolkit definitions: breathing protocols, 5-4-3-2-1 grounding, wind-down list.
 */
export const BREATHING_PATTERNS = [
  {
    id: 'box',
    name: 'Box Breathing',
    subtitle: '4 · 4 · 4 · 4: Steady focus and reset',
    description:
      'Equal-length phases help gently settle racing thoughts before meetings, study, or sleep.',
    phases: [
      { key: 'inhale', label: 'Inhale slowly', seconds: 4, scale: 1.32 },
      { key: 'hold-in', label: 'Hold gently', seconds: 4, scale: 1.32 },
      { key: 'exhale', label: 'Exhale softly', seconds: 4, scale: 0.9 },
      { key: 'hold-out', label: 'Rest empty', seconds: 4, scale: 0.9 },
    ],
  },
  {
    id: 'sigh',
    name: 'Physiological Sigh',
    subtitle: 'Double inhale, long exhale: Quick release',
    description:
      'Two gentle nose inhales followed by a slow unhurried exhale helps lower physical tension quickly.',
    phases: [
      { key: 'inhale-1', label: 'Inhale through nose', seconds: 2, scale: 1.2 },
      { key: 'inhale-2', label: 'Tiny top-up sip in', seconds: 1, scale: 1.36 },
      { key: 'exhale', label: 'Long, soft exhale', seconds: 6, scale: 0.88 },
    ],
  },
  {
    id: '478',
    name: '4-7-8 Breathing',
    subtitle: '4 · 7 · 8: Unwind and prepare for rest',
    description:
      'A longer exhale invites the nervous system toward ease. Go gently and stop if you feel dizzy.',
    phases: [
      { key: 'inhale', label: 'Inhale softly', seconds: 4, scale: 1.32 },
      { key: 'hold', label: 'Pause lightly', seconds: 7, scale: 1.32 },
      { key: 'exhale', label: 'Exhale completely', seconds: 8, scale: 0.88 },
    ],
  },
];

export const GROUNDING_STEPS = [
  {
    count: 5,
    sense: 'See',
    prompt: 'Name 5 quiet things you can see around you right now.',
    tip: 'Notice light, shadows, textures, or a color that feels neutral or calming.',
  },
  {
    count: 4,
    sense: 'Touch',
    prompt: 'Notice 4 physical sensations you can feel.',
    tip: 'Your feet on the floor, fabric against your skin, chair support, or cool air.',
  },
  {
    count: 3,
    sense: 'Hear',
    prompt: 'Listen for 3 distinct sounds, near or far.',
    tip: 'A fan hum, distant traffic, birds, or the sound of your own breathing.',
  },
  {
    count: 2,
    sense: 'Smell',
    prompt: 'Notice 2 subtle scents in the room (or imagine two comforting ones).',
    tip: 'Tea, soap, rain, paper, or fresh air.',
  },
  {
    count: 1,
    sense: 'Taste / Anchor',
    prompt: 'Notice 1 taste in your mouth, or place a hand on your chest and take one easy breath.',
    tip: 'You are here, in this present moment.',
  },
];

export const DEFAULT_WIND_DOWN_ITEMS = [
  { id: 'dim', label: 'Lower screen brightness and silence non-urgent alerts', checked: false },
  { id: 'tabs', label: 'Close leftover browser tabs so tomorrow feels lighter', checked: false },
  { id: 'water', label: 'Take a slow sip of water or warm herbal tea', checked: false },
  { id: 'parking', label: 'Write down one worry to "park" until tomorrow', checked: false },
  { id: 'stretch', label: 'Unclench jaw, drop shoulders, and stretch gently for 30 seconds', checked: false },
];

export const SOUND_CHANNELS = [
  { id: 'rain', label: 'Soft Rain', description: 'Filtered pink noise patter' },
  { id: 'ocean', label: 'Ocean Waves', description: 'Slow rolling brown noise tide' },
  { id: 'drone', label: 'Warm Drone', description: 'Low resonant calm hum' },
];
