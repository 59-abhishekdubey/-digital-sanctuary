/**
 * Compassionate self-care actions (Finch-inspired, zero guilt or streak penalties).
 */
export const DEFAULT_CARE_ACTIONS = [
  { id: 'water', title: 'Drink a glass of water', category: 'body', builtIn: true },
  { id: 'outside', title: 'Step outside or by a window for 5 min', category: 'grounding', builtIn: true },
  { id: 'tabs', title: 'Close 3 tabs you no longer need', category: 'space', builtIn: true },
  { id: 'shoulders', title: 'Drop your shoulders & unclench your jaw', category: 'body', builtIn: true },
  { id: 'meal', title: 'Have a nourishing bite or warm drink', category: 'body', builtIn: true },
  { id: 'message', title: 'Send one gentle check-in text to someone safe', category: 'connection', builtIn: true },
  { id: 'pause', title: 'Take 3 slow breaths between tasks', category: 'grounding', builtIn: true },
];

export const CARE_CATEGORIES = [
  { id: 'body', label: 'Body Care' },
  { id: 'grounding', label: 'Grounding' },
  { id: 'space', label: 'Clear Space' },
  { id: 'connection', label: 'Connection' },
];

export const GARDEN_STAGES = [
  { minTotal: 0, name: 'Quiet Soil', message: 'Every rest and tiny care moment plants something gentle.' },
  { minTotal: 3, name: 'First Sprouts', message: 'Small, kind steps are quietly taking root.' },
  { minTotal: 8, name: 'Young Leaves', message: 'Your sanctuary is growing at your own unhurried pace.' },
  { minTotal: 16, name: 'Calm Meadow', message: 'Soft blooms appear. Pauses never undo your growth.' },
  { minTotal: 28, name: 'Evening Sanctuary', message: 'A steady, lived-in garden built from patient care.' },
];

export function getGardenStage(totalCareMoments) {
  let stage = GARDEN_STAGES[0];
  for (const candidate of GARDEN_STAGES) {
    if (totalCareMoments >= candidate.minTotal) {
      stage = candidate;
    }
  }
  return stage;
}
