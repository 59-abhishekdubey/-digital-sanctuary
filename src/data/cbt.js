/**
 * Plain-language cognitive distortions & compassionate CBT prompts.
 */
export const COGNITIVE_DISTORTIONS = [
  {
    id: 'all-or-nothing',
    name: 'All-or-Nothing Thinking',
    summary: 'Seeing things in stark extremes with no middle ground.',
    example: '"If this isn’t perfect, it’s a complete failure."',
  },
  {
    id: 'catastrophizing',
    name: 'Catastrophizing',
    summary: 'Jumping straight to the worst-case scenario as if it’s certain.',
    example: '"One awkward comment means everything is ruined."',
  },
  {
    id: 'mind-reading',
    name: 'Mind Reading',
    summary: 'Assuming you know what someone else is thinking without evidence.',
    example: '"They didn’t reply yet, so they must be upset with me."',
  },
  {
    id: 'overgeneralization',
    name: 'Overgeneralizing',
    summary: 'Turning a single difficult moment into a permanent pattern.',
    example: '"This always happens to me. Things never improve."',
  },
  {
    id: 'should-statements',
    name: 'Rigid "Should" Rules',
    summary: 'Using harsh rules that leave no space for being human.',
    example: '"I should be productive every hour or I’m lazy."',
  },
  {
    id: 'filtering',
    name: 'Mental Filtering',
    summary: 'Zooming in on one negative detail while tuning out the rest.',
    example: '"Nine things went well, but I can only replay the one mistake."',
  },
  {
    id: 'emotional-reasoning',
    name: 'Emotional Reasoning',
    summary: 'Treating a strong feeling as proof of an objective fact.',
    example: '"I feel anxious, so something bad must be about to happen."',
  },
  {
    id: 'personalization',
    name: 'Personalizing',
    summary: 'Taking full blame for things outside your control.',
    example: '"The meeting felt tense, so it must be my fault."',
  },
];

export const REFRAME_PROMPTS = [
  'What would I say to a close friend carrying this exact thought?',
  'What is one small piece of evidence that softens or complicates this thought?',
  'What is a realistic middle ground between best-case and worst-case?',
  'If I look back at this moment next month, what might matter most?',
];

export const CBT_EMOTION_SUGGESTIONS = [
  'Anxious',
  'Overwhelmed',
  'Sad',
  'Frustrated',
  'Self-critical',
  'Uncertain',
  'Embarrassed',
  'Lonely',
];

export function getDistortionName(id) {
  return COGNITIVE_DISTORTIONS.find((d) => d.id === id)?.name || id;
}
