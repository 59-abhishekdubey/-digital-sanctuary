/**
 * Gentle, non-judgmental journaling prompts.
 */
export const JOURNAL_PROMPTS = [
  {
    id: 'freeform',
    label: 'Open Page',
    prompt: 'Write whatever feels most present right now. No structure or polish required.',
  },
  {
    id: 'gratitude',
    label: 'Small Gratitude',
    prompt: 'What are 2–3 small, ordinary things that offered a tiny bit of comfort or steadiness today?',
  },
  {
    id: 'brain-dump',
    label: 'Brain Dump',
    prompt: 'Empty the mental tabs onto the page. What is circling in your mind right now?',
  },
  {
    id: 'boundary',
    label: 'Boundary Reflection',
    prompt: 'Where did my energy feel stretched thin? What gentle "no" or pause could protect my peace?',
  },
  {
    id: 'worry-window',
    label: 'Worry Window',
    prompt: 'Name what feels uncertain. Separate what is within your control today from what can wait.',
  },
  {
    id: 'self-compassion',
    label: 'Kind Note',
    prompt: 'If a friend had the exact day I had, what kind and honest sentence would I offer them?',
  },
];

export function getJournalPromptById(id) {
  return JOURNAL_PROMPTS.find((p) => p.id === id) || JOURNAL_PROMPTS[0];
}
