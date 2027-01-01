/**
 * Zero-typing curated decks for:
 * - Mood Pond (weather vibes, coloring factors, "what you need right now" mini-quests)
 * - Story Deck (tap-only Day Card reflection prompts)
 * - Calm Arcade (5-4-3-2-1 scavenger hunt tiles, 60-Second Reset Roulette)
 * - Safe Harbor (tap-to-select Safety Plan preset chips)
 */
export const WEATHER_VIBES = [
  { id: 'sunny', label: 'Sunny & Light', emoji: '☀️', quadrant: 'high-pleasant' },
  { id: 'cozy', label: 'Cozy & Calm', emoji: '🍵', quadrant: 'low-pleasant' },
  { id: 'electric', label: 'Electric / Busy', emoji: '⚡', quadrant: 'high-unpleasant' },
  { id: 'stormy', label: 'Stormy / Heavy', emoji: '⛈️', quadrant: 'high-unpleasant' },
  { id: 'foggy', label: 'Foggy / Drifting', emoji: '🌫️', quadrant: 'low-unpleasant' },
  { id: 'low-battery', label: 'Low Battery', emoji: '🪫', quadrant: 'low-unpleasant' },
];

export const FACTOR_GROUPS = [
  {
    group: 'Body',
    items: [
      { id: 'sleep', label: 'Sleep', icon: '🌙' },
      { id: 'nutrition', label: 'Meals', icon: '🥗' },
      { id: 'caffeine', label: 'Caffeine', icon: '☕' },
      { id: 'exercise', label: 'Short Walk / Move', icon: '🚶' },
    ],
  },
  {
    group: 'Mind & Work',
    items: [
      { id: 'work_study', label: 'Work / Study', icon: '📚' },
      { id: 'screen_time', label: 'Heavy Screens', icon: '📱' },
      { id: 'creative', label: 'Creative Spark', icon: '🎨' },
      { id: 'music', label: 'Music / Audio', icon: '🎧' },
    ],
  },
  {
    group: 'World & People',
    items: [
      { id: 'social', label: 'People / Chat', icon: '💬' },
      { id: 'outdoors', label: 'Fresh Air', icon: '🌿' },
      { id: 'quiet_time', label: 'Quiet Alone Time', icon: '🕯️' },
      { id: 'rest_pause', label: 'Guilt-Free Pause', icon: '🛋️' },
    ],
  },
];

export const MOOD_NEEDS = [
  {
    id: 'breather',
    label: 'A quick breather',
    emoji: '🌬️',
    suggestion: 'Visit the Calm Campfire for 1 minute of Blooming Orb breathing.',
    targetRoute: 'calm',
    cta: 'Go to Calm Campfire →',
  },
  {
    id: 'shift',
    label: 'A gentle perspective shift',
    emoji: '🕵️',
    suggestion: 'Flip a quick Cloud card in Thought Detective to lighten the loop.',
    targetRoute: 'cbt',
    cta: 'Open Thought Detective →',
  },
  {
    id: 'momentum',
    label: 'Tiny momentum',
    emoji: '🪨',
    suggestion: 'Pick a 1/10 stepping stone from a Quest Pack. No marathon needed.',
    targetRoute: 'cbt',
    cta: 'Open Step-Stone Path →',
  },
  {
    id: 'pause',
    label: 'Just to pause & rest',
    emoji: '🌙',
    suggestion: 'Honor a Rest Day in the Sanctuary Hub so your fireflies can glow.',
    targetRoute: 'care',
    cta: 'Visit Care Pavilion →',
  },
  {
    id: 'ground',
    label: 'Steady grounding',
    emoji: '🌿',
    suggestion: 'Try the playful 5-4-3-2-1 Scavenger Hunt or Safe Harbor anchors.',
    targetRoute: 'calm',
    cta: 'Start Scavenger Hunt →',
  },
];

export const REFLECTION_CARD_PROMPTS = [
  {
    id: 'energySource',
    question: 'What gave you a tiny spark today?',
    emoji: '✨',
    chips: [
      'Warm drink or meal',
      'Music or cozy audio',
      'Fresh air outside',
      'Kind chat / meme',
      'Finishing one small thing',
      'Quiet break',
    ],
  },
  {
    id: 'drain',
    question: 'What quietly drained you most?',
    emoji: '🫧',
    chips: [
      'Too many tabs open',
      'Poor or late sleep',
      'People pleasing',
      'Unclear next step',
      'Heavy scrolling',
      'Nothing obvious',
    ],
  },
  {
    id: 'bodyCue',
    question: 'What is your body asking for?',
    emoji: '🫂',
    chips: [
      'Glass of water',
      'Shoulder / jaw unclench',
      'Earlier bedtime',
      'Short stretch or walk',
      'Real meal / snack',
      'Eyes off screens',
    ],
  },
  {
    id: 'intention',
    question: 'Pick one gentle intention for next:',
    emoji: '🧭',
    chips: [
      'Go slow & steady',
      'Protect my peace',
      'Do one tiny thing',
      'Ask for help if heavy',
      'Let "good enough" win',
      'Just rest tonight',
    ],
  },
];

export const SCAVENGER_HUNT = [
  {
    count: 5,
    sense: 'See',
    emoji: '👀',
    prompt: 'Tap 5 quiet things you spot in your space:',
    tiles: [
      'Soft light or shadow',
      'Something green or natural',
      'A cozy texture',
      'A steady wall or corner',
      'Something blue or cool',
      'A comforting object',
      'A clean surface spot',
    ],
  },
  {
    count: 4,
    sense: 'Touch',
    emoji: '✋',
    prompt: 'Tap 4 sensations you can notice right now:',
    tiles: [
      'Feet resting on floor',
      'Chair or bed support',
      'Fabric on your skin',
      'Cool or warm air',
      'Hands resting loosely',
      'Something smooth nearby',
    ],
  },
  {
    count: 3,
    sense: 'Hear',
    emoji: '👂',
    prompt: 'Tap 3 sounds, near or far:',
    tiles: [
      'Fan or room hum',
      'Distant outside sound',
      'Your own easy breath',
      'Birds or wind',
      'Gentle silence',
    ],
  },
  {
    count: 2,
    sense: 'Smell',
    emoji: '🌬️',
    prompt: 'Tap 2 subtle scents (or comforting favorites):',
    tiles: [
      'Tea / coffee',
      'Soap or clean linen',
      'Fresh air',
      'Paper or books',
      'Rain memory',
    ],
  },
  {
    count: 1,
    sense: 'Anchor',
    emoji: '🤍',
    prompt: 'Pick 1 grounding anchor to seal the pause:',
    tiles: [
      'One long soft exhale',
      'Hand gently on chest',
      'Sip of water',
      'Drop shoulders down',
    ],
  },
];

export const RESET_ROULETTE_OPTIONS = [
  {
    id: 'rr-exhale',
    emoji: '🌬️',
    title: '3 Long Exhales',
    duration: '30 sec',
    steps: ['Breathe in softly for 3 counts', 'Let it sigh out slowly for 6 counts', 'Repeat 3 gentle times'],
  },
  {
    id: 'rr-water',
    emoji: '💧',
    title: 'Cool Water Reset',
    duration: '45 sec',
    steps: ['Take 3 slow sips of water', 'Or splash cool water on wrists or face', 'Notice the temperature shift'],
  },
  {
    id: 'rr-horizon',
    emoji: '🪟',
    title: 'Window Gaze',
    duration: '60 sec',
    steps: ['Look 20+ feet away from screens', 'Spot the farthest tree, roof, or cloud', 'Let your eyes soften and blink'],
  },
  {
    id: 'rr-unclench',
    emoji: '🙆',
    title: 'Full Body Drop',
    duration: '45 sec',
    steps: ['Unclench your jaw and drop your tongue', 'Lower shoulders away from ears', 'Shake out both hands loosely'],
  },
  {
    id: 'rr-tabs',
    emoji: '🧹',
    title: 'Close 3 Open Tabs',
    duration: '40 sec',
    steps: ['Close 3 browser tabs you won’t use today', 'Place phone face-down briefly', 'Enjoy the smaller visual load'],
  },
  {
    id: 'rr-kind',
    emoji: '🫶',
    title: 'One Kind Sentence',
    duration: '20 sec',
    steps: ['Place a hand lightly on your heart or shoulder', 'Notice: “Today is allowed to be imperfect.”', 'Exhale softly'],
  },
];

export const SAFETY_PRESET_CHIPS = {
  warningSigns: [
    'Skipping meals or water',
    'Replaying worries late at night',
    'Isolating from friends or family',
    'Feeling numb or on autopilot',
    'Snapping or feeling easily tense',
    'Hours of doomscrolling',
    'Dread opening messages',
    'Tight chest or shallow breath',
  ],
  copingTools: [
    'Box breathing (4-4-4-4)',
    'Cool water on wrists / face',
    'Step outside for 5 minutes',
    'Ambient rain / ocean sound',
    'Play a comforting song',
    'Stretch & drop shoulders',
    'Take a guilt-free rest day',
    'Warm tea or nourishing snack',
  ],
  safeSpaces: [
    'My bedroom corner',
    'Living room sofa with tea',
    'Quiet nearby park or terrace',
    'Library or calm café',
    'Sitting near a sunlit window',
    'Family member’s home',
  ],
  reasonsToStay: [
    'People who care about me',
    'My pet / favorite animals',
    'Morning tea or coffee',
    'Music I love hearing',
    'Future places I want to see',
    'Small ordinary laughs',
    'Curiosity for gentler days ahead',
  ],
};

export function getWeatherVibeById(id) {
  return WEATHER_VIBES.find((v) => v.id === id) || null;
}

export function getMoodNeedById(id) {
  return MOOD_NEEDS.find((n) => n.id === id) || null;
}

export function getFactorLabel(tagId) {
  for (const grp of FACTOR_GROUPS) {
    const found = grp.items.find((item) => item.id === tagId);
    if (found) return found.label;
  }
  if (tagId === 'exercise') return 'Short Walk / Move';
  return tagId;
}

export function getFactorEmoji(tagId) {
  for (const grp of FACTOR_GROUPS) {
    const found = grp.items.find((item) => item.id === tagId);
    if (found) return found.icon;
  }
  return '•';
}
