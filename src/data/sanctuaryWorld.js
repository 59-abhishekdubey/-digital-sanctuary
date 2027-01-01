/**
 * Sanctuary World map regions, evolving levels, and collectible Discovery Cards.
 * Zero guilt, zero streak resets: Dewdrops only ever grow gently.
 */
export const SANCTUARY_LEVELS = [
  {
    level: 1,
    name: 'Quiet Clearing',
    minDewdrops: 0,
    nextAt: 40,
    unlocks: 'Soft meadow moss & first warm lantern',
    description: 'A calm little patch of ground waiting for your first small moments.',
  },
  {
    level: 2,
    name: 'Sprout Hollow',
    minDewdrops: 40,
    nextAt: 100,
    unlocks: 'Sprouting ferns, pond ripples & cozy tea sprout companion',
    description: 'Tiny leaves are unfolding around the pond at your own easy pace.',
  },
  {
    level: 3,
    name: 'Sunlit Grove',
    minDewdrops: 100,
    nextAt: 200,
    unlocks: 'Warm wildflowers, glowing treehouse string lights & drifting pollen',
    description: 'Soft golden light settles across the clearing. Pauses never undo growth.',
  },
  {
    level: 4,
    name: 'Starlight Haven',
    minDewdrops: 200,
    nextAt: 200,
    unlocks: 'Evening fireflies, starlight pond mirror & full blossom canopy',
    description: 'A steady, lived-in haven built out of tiny acts of honesty and rest.',
  },
];

export const MAP_LANDMARKS = [
  {
    id: 'check-in',
    name: 'Mood Pond',
    shortLabel: 'Mood Pond',
    subtitle: '10-sec weather & vibe check',
    emoji: '💧',
    x: 112,
    y: 158,
  },
  {
    id: 'cbt',
    name: 'Thought Treehouse',
    shortLabel: 'Treehouse',
    subtitle: 'Thought Detective cards',
    emoji: '🌳',
    x: 248,
    y: 86,
  },
  {
    id: 'journal',
    name: 'Story Deck',
    shortLabel: 'Story Deck',
    subtitle: 'Tap-only Day Cards',
    emoji: '🃏',
    x: 382,
    y: 146,
  },
  {
    id: 'calm',
    name: 'Calm Campfire',
    shortLabel: 'Campfire',
    subtitle: 'Orb, sounds & roulette',
    emoji: '🔥',
    x: 230,
    y: 208,
  },
  {
    id: 'insights',
    name: 'Insight Observatory',
    shortLabel: 'Observatory',
    subtitle: 'Heatmap & Mood DNA',
    emoji: '🔭',
    x: 424,
    y: 66,
  },
  {
    id: 'safety',
    name: 'Safe Harbor',
    shortLabel: 'Safe Harbor',
    subtitle: 'Safety chips & 24/7 help',
    emoji: '🛟',
    x: 78,
    y: 72,
  },
];

export const DISCOVERY_CARDS = [
  {
    id: 'first-ripple',
    title: 'First Ripple',
    emoji: '💧',
    description: 'Checked in at the Mood Pond for the first time.',
    howToUnlock: 'Complete 1 Mood Quest',
  },
  {
    id: 'cloud-spotter',
    title: 'Cloud Spotter',
    emoji: '🕵️',
    description: 'Spotted a Mind Trick and swapped a lens in Thought Detective.',
    howToUnlock: 'Complete 1 Thought Detective round',
  },
  {
    id: 'memory-keeper',
    title: 'Story Weaver',
    emoji: '🃏',
    description: 'Built your first zero-typing visual Day Card.',
    howToUnlock: 'Save 1 Day Card in Story Deck',
  },
  {
    id: 'reset-master',
    title: 'The 4-Minute Reset',
    emoji: '🌬️',
    description: 'Took a grounding pause at the Calm Campfire.',
    howToUnlock: 'Complete 1 Calm Arcade session',
  },
  {
    id: 'pattern-spotter',
    title: 'Pattern Spotter',
    emoji: '🔭',
    description: 'Logged enough check-ins to unlock honest Observatory patterns.',
    howToUnlock: 'Log 4 check-ins',
  },
  {
    id: 'gentle-boundary',
    title: 'Gentle Boundary',
    emoji: '🛡️',
    description: 'Prepared your Safe Harbor with at least one comforting anchor.',
    howToUnlock: 'Add 1 preset chip in Safe Harbor',
  },
  {
    id: 'night-owl-calm',
    title: 'Night-Flower Rest',
    emoji: '🌙',
    description: 'Honored a guilt-free rest day so your fireflies could glow.',
    howToUnlock: 'Honor 1 Rest Day',
  },
  {
    id: 'tiny-steps',
    title: 'Stepping-Stone Explorer',
    emoji: '🪨',
    description: 'Completed a tiny stepping stone inside a Quest Pack.',
    howToUnlock: 'Finish 1 stepping stone',
  },
  {
    id: 'sunlit-keeper',
    title: 'Sunlit Keeper',
    emoji: '✨',
    description: 'Gathered 100 Sanctuary Dewdrops through patient care.',
    howToUnlock: 'Reach 100 Dewdrops (Sunlit Grove)',
  },
];

export const DEWDROP_REWARDS = {
  checkIn: 10,
  thoughtDetective: 18,
  dayCard: 12,
  calmSession: 12,
  careAction: 8,
  restDay: 10,
  ladderStep: 10,
};

export function getSanctuaryLevel(dewdrops = 0) {
  let current = SANCTUARY_LEVELS[0];
  for (const lvl of SANCTUARY_LEVELS) {
    if (dewdrops >= lvl.minDewdrops) {
      current = lvl;
    }
  }
  const idx = SANCTUARY_LEVELS.findIndex((l) => l.level === current.level);
  const next = SANCTUARY_LEVELS[idx + 1] || null;
  const span = next ? next.minDewdrops - current.minDewdrops : 1;
  const progress = next
    ? Math.min(100, Math.round(((dewdrops - current.minDewdrops) / span) * 100))
    : 100;
  return { ...current, next, progress };
}
