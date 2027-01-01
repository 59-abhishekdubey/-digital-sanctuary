/**
 * Zero-typing "Thought Detective" card decks & pre-built Step-Stone Quest Packs.
 */
export const THOUGHT_CATEGORIES = [
  { id: 'work', label: 'Study / Work', emoji: '📚' },
  { id: 'worth', label: 'Self-Worth', emoji: '🪞' },
  { id: 'social', label: 'Social', emoji: '💬' },
  { id: 'future', label: 'Future Worry', emoji: '🌫️' },
  { id: 'burnout', label: 'Energy / Burnout', emoji: '🔋' },
  { id: 'perfection', label: 'Perfectionism', emoji: '🎯' },
];

export const THOUGHT_CLOUDS = [
  {
    id: 'cloud-behind',
    category: 'work',
    emotion: 'Overwhelmed',
    defaultIntensity: 74,
    thought: 'I’m already so behind that trying now feels pointless.',
    tricks: ['all-or-nothing', 'catastrophizing'],
    reframes: [
      'Doing 10 minutes today still moves the needle forward.',
      'Being behind is uncomfortable, not permanent. I can pick one tiny piece.',
      'A messy start beats waiting for the perfect catch-up day.',
    ],
  },
  {
    id: 'cloud-blank',
    category: 'work',
    emotion: 'Anxious',
    defaultIntensity: 68,
    thought: 'If I blank out or stumble, everyone will think I’m unprepared.',
    tricks: ['catastrophizing', 'mind-reading'],
    reframes: [
      'Pausing to think is completely normal. Most people do not track minor slips.',
      'Even if it’s imperfect, my effort and understanding still show.',
      'I’ve handled awkward moments before and came out okay.',
    ],
  },
  {
    id: 'cloud-not-enough',
    category: 'worth',
    emotion: 'Self-critical',
    defaultIntensity: 72,
    thought: 'Everyone else seems to have it together except me.',
    tricks: ['filtering', 'overgeneralization'],
    reframes: [
      'I’m comparing my full behind-the-scenes to everyone else’s highlight reel.',
      'Struggling quietly doesn’t mean I’m falling short as a person.',
      'My pace is allowed to look different right now.',
    ],
  },
  {
    id: 'cloud-mistake',
    category: 'worth',
    emotion: 'Embarrassed',
    defaultIntensity: 65,
    thought: 'That one mistake proves I’m not good enough at this.',
    tricks: ['all-or-nothing', 'overgeneralization'],
    reframes: [
      'One stumble is information, not a verdict on my entire ability.',
      'If a friend made this exact slip, I’d remind them how much they’ve done right.',
      'I can take one lesson from it and set the rest down.',
    ],
  },
  {
    id: 'cloud-no-reply',
    category: 'social',
    emotion: 'Uncertain',
    defaultIntensity: 64,
    thought: 'They have not replied yet, so they must be annoyed with me.',
    tricks: ['mind-reading', 'emotional-reasoning'],
    reframes: [
      'A slow reply usually means busy, tired, or distracted, not upset.',
      'I don’t have actual evidence that anything is wrong between us.',
      'Feeling uneasy doesn’t automatically mean the worst story is true.',
    ],
  },
  {
    id: 'cloud-awkward',
    category: 'social',
    emotion: 'Anxious',
    defaultIntensity: 60,
    thought: 'I sounded awkward back there and probably ruined the vibe.',
    tricks: ['personalization', 'filtering'],
    reframes: [
      'Most people replay their own lines, not a brief pause from mine.',
      'Conversations naturally have uneven moments. That does not ruin them.',
      'Warmth matters way more than flawless wording.',
    ],
  },
  {
    id: 'cloud-future-mess',
    category: 'future',
    emotion: 'Anxious',
    defaultIntensity: 76,
    thought: 'What if everything goes wrong and I can’t handle it?',
    tricks: ['catastrophizing', 'emotional-reasoning'],
    reframes: [
      'I don’t need to solve a whole future month inside this one evening.',
      'Hard things have come up before, and I figured out next steps as they arrived.',
      'I can focus on just the next calm hour I can influence.',
    ],
  },
  {
    id: 'cloud-tired-lazy',
    category: 'burnout',
    emotion: 'Drained',
    defaultIntensity: 66,
    thought: 'I’m exhausted, so I must just be lazy and undisciplined.',
    tricks: ['should-statements', 'emotional-reasoning'],
    reframes: [
      'Low energy is a body signal, not a character flaw.',
      'Resting now protects the capacity I’ll actually need tomorrow.',
      'Even machines overheat when pushed without cooling time.',
    ],
  },
  {
    id: 'cloud-never-rest',
    category: 'burnout',
    emotion: 'Overwhelmed',
    defaultIntensity: 70,
    thought: 'I can’t rest until every single thing on my list is done.',
    tricks: ['should-statements', 'all-or-nothing'],
    reframes: [
      'To-do lists rarely hit zero. Rest is part of sustaining myself.',
      'Pausing for 15 minutes won’t undo everything I care about.',
      'Tomorrow-me can pick up whatever genuinely matters next.',
    ],
  },
  {
    id: 'cloud-perfect',
    category: 'perfection',
    emotion: 'Frustrated',
    defaultIntensity: 68,
    thought: 'If I can’t do this flawlessly, there’s no point in turning it in.',
    tricks: ['all-or-nothing', 'should-statements'],
    reframes: [
      'Done and honest is infinitely more helpful than stuck waiting for perfect.',
      'Good enough lets me learn, finish, and breathe.',
      'Standards can guide me without trapping me.',
    ],
  },
];

export const QUEST_PACKS = [
  {
    id: 'pack-assignment',
    title: 'Start a Scary Assignment',
    emoji: '📘',
    subtitle: '5 tiny stepping stones to beat blank-page dread.',
    steps: [
      { label: 'Clear desk & open just the document tab', difficulty: 1 },
      { label: 'Write a rough, messy 2-line title or outline', difficulty: 2 },
      { label: 'Set a gentle 5-minute timer and draft anything', difficulty: 3 },
      { label: 'Fill one bullet or paragraph imperfectly', difficulty: 4 },
      { label: 'Save progress & stretch for 30 seconds', difficulty: 2 },
    ],
  },
  {
    id: 'pack-text',
    title: 'Reply to an Awkward Text',
    emoji: '💬',
    subtitle: 'Lower the pressure on a message you’ve been avoiding.',
    steps: [
      { label: 'Read the message once without needing to reply yet', difficulty: 2 },
      { label: 'Take 3 slow breaths and drop your shoulders', difficulty: 1 },
      { label: 'Pick a simple honest draft (e.g., “Sorry for the delay!”)', difficulty: 3 },
      { label: 'Hit send and put the phone face-down for 5 min', difficulty: 5 },
    ],
  },
  {
    id: 'pack-social',
    title: 'Go to a Social Event',
    emoji: '🪴',
    subtitle: 'Show up softly with an exit plan already ready.',
    steps: [
      { label: 'Pick comfy clothes that help you feel grounded', difficulty: 1 },
      { label: 'Decide a guilt-free leave time before you go', difficulty: 2 },
      { label: 'Say hello to one familiar or kind face', difficulty: 4 },
      { label: 'Take a 2-minute breather outside or near water if needed', difficulty: 2 },
      { label: 'Celebrate showing up, no perfection required', difficulty: 1 },
    ],
  },
  {
    id: 'pack-tidy',
    title: 'Reset an Overwhelming Room',
    emoji: '🧺',
    subtitle: 'Micro-resets when everything feels messy at once.',
    steps: [
      { label: 'Pick up just 3 trash items or mugs', difficulty: 1 },
      { label: 'Put stray clothes into one single pile or hamper', difficulty: 2 },
      { label: 'Clear one small corner (desk or nightstand)', difficulty: 3 },
      { label: 'Crack a window or switch on soft lighting', difficulty: 1 },
    ],
  },
];
