/**
 * 2-Axis Emotion Wheel (Pleasantness / Valence × Energy / Arousal)
 * inspired by How We Feel + Daylio, preserving quick-tap simplicity.
 */
export const EMOTIONS = [
  // High Energy, Pleasant
  {
    id: 'energized',
    label: 'Energized',
    emoji: '💪',
    quadrant: 'high-pleasant',
    valence: 0.75,
    energy: 0.85,
    description: 'Motivated, capable, and ready to engage.',
  },
  {
    id: 'joyful',
    label: 'Joyful',
    emoji: '😀',
    quadrant: 'high-pleasant',
    valence: 0.9,
    energy: 0.65,
    description: 'Light, uplifted, and enjoying the moment.',
  },
  {
    id: 'hopeful',
    label: 'Hopeful',
    emoji: '🌱',
    quadrant: 'high-pleasant',
    valence: 0.65,
    energy: 0.4,
    description: 'Seeing possibility and small openings ahead.',
  },
  {
    id: 'curious',
    label: 'Curious',
    emoji: '🤔',
    quadrant: 'high-pleasant',
    valence: 0.45,
    energy: 0.55,
    description: 'Open to exploring and noticing without rushing.',
  },

  // Low Energy, Pleasant
  {
    id: 'calm',
    label: 'Calm',
    emoji: '😌',
    quadrant: 'low-pleasant',
    valence: 0.7,
    energy: -0.45,
    description: 'Grounded, steady, and reasonably at ease.',
  },
  {
    id: 'grateful',
    label: 'Grateful',
    emoji: '🙏',
    quadrant: 'low-pleasant',
    valence: 0.8,
    energy: -0.3,
    description: 'Appreciative of something small or supportive.',
  },
  {
    id: 'rested',
    label: 'Content',
    emoji: '☕',
    quadrant: 'low-pleasant',
    valence: 0.6,
    energy: -0.65,
    description: 'Quietly comfortable with where things are.',
  },
  {
    id: 'neutral',
    label: 'Steady',
    emoji: '😐',
    quadrant: 'low-pleasant',
    valence: 0.05,
    energy: -0.15,
    description: 'Neither high nor low, just neutral today.',
  },

  // High Energy, Unpleasant
  {
    id: 'overwhelmed',
    label: 'Overwhelmed',
    emoji: '🤯',
    quadrant: 'high-unpleasant',
    valence: -0.75,
    energy: 0.85,
    description: 'Too many inputs or demands all at once.',
  },
  {
    id: 'anxious',
    label: 'Anxious',
    emoji: '😰',
    quadrant: 'high-unpleasant',
    valence: -0.65,
    energy: 0.7,
    description: 'On edge, anticipating what might go wrong.',
  },
  {
    id: 'frustrated',
    label: 'Frustrated',
    emoji: '😡',
    quadrant: 'high-unpleasant',
    valence: -0.7,
    energy: 0.75,
    description: 'Blocked, irritated, or carrying tension.',
  },
  {
    id: 'restless',
    label: 'Restless',
    emoji: '🌀',
    quadrant: 'high-unpleasant',
    valence: -0.35,
    energy: 0.6,
    description: 'Scattered attention and hard to settle down.',
  },

  // Low Energy, Unpleasant
  {
    id: 'sad',
    label: 'Down',
    emoji: '😔',
    quadrant: 'low-unpleasant',
    valence: -0.65,
    energy: -0.45,
    description: 'Heavy-hearted, low, or missing warmth.',
  },
  {
    id: 'tearful',
    label: 'Hurt',
    emoji: '😢',
    quadrant: 'low-unpleasant',
    valence: -0.85,
    energy: -0.35,
    description: 'Tender, sad, or needing gentle comfort.',
  },
  {
    id: 'tired',
    label: 'Drained',
    emoji: '😴',
    quadrant: 'low-unpleasant',
    valence: -0.3,
    energy: -0.85,
    description: 'Low battery: body or mind asking for rest.',
  },
  {
    id: 'numb',
    label: 'Numb',
    emoji: '😶',
    quadrant: 'low-unpleasant',
    valence: -0.45,
    energy: -0.7,
    description: 'Disconnected or running on autopilot.',
  },
];

// Preserves original Home quick-mood strip spirit with accessible labels
export const QUICK_MOOD_IDS = [
  'joyful',
  'neutral',
  'sad',
  'tearful',
  'frustrated',
  'tired',
  'energized',
  'overwhelmed',
];

export const CONTEXT_TAGS = [
  { id: 'sleep', label: 'Sleep', icon: '🌙' },
  { id: 'caffeine', label: 'Caffeine', icon: '☕' },
  { id: 'work_study', label: 'Work / Study', icon: '📚' },
  { id: 'social', label: 'Social', icon: '💬' },
  { id: 'exercise', label: 'Movement', icon: '🚶' },
  { id: 'screen_time', label: 'Screen Time', icon: '📱' },
  { id: 'outdoors', label: 'Outdoors', icon: '🌿' },
  { id: 'nutrition', label: 'Meals', icon: '🥗' },
];

export function getEmotionById(id) {
  return EMOTIONS.find((emotion) => emotion.id === id) || EMOTIONS[7];
}

export function getTagLabel(tagId) {
  const extra = {
    creative: 'Creative Spark',
    music: 'Music / Audio',
    quiet_time: 'Quiet Alone Time',
    rest_pause: 'Guilt-Free Pause',
  };
  return CONTEXT_TAGS.find((t) => t.id === tagId)?.label || extra[tagId] || tagId;
}

export function getQuadrantMeta(quadrant) {
  const map = {
    'high-pleasant': { label: 'Energized & Pleasant', tone: 'calm' },
    'low-pleasant': { label: 'Calm & Pleasant', tone: 'accent' },
    'high-unpleasant': { label: 'Tense & Activated', tone: 'warm' },
    'low-unpleasant': { label: 'Low & Heavy', tone: 'muted' },
  };
  return map[quadrant] || map['low-pleasant'];
}
