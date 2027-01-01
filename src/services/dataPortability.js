import { escapeCsvCell } from '../utils/validation.js';
import { normalizeState, SCHEMA_VERSION } from './storage.js';

export function buildJsonExport(state) {
  return JSON.stringify(
    {
      app: 'Digital Sanctuary',
      schemaVersion: SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      data: state,
    },
    null,
    2
  );
}

/**
 * Exports emotion check-ins as formula-safe CSV.
 */
export function buildCheckInsCsv(checkIns = []) {
  const headers = [
    'id',
    'createdAt',
    'label',
    'valence',
    'energy',
    'intensity',
    'tags',
    'note',
  ];
  const rows = [headers.join(',')];
  for (const item of checkIns) {
    rows.push(
      [
        item.id,
        item.createdAt,
        item.label,
        item.valence,
        item.energy,
        item.intensity,
        (item.tags || []).join('; '),
        item.note || '',
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }
  return rows.join('\n');
}

/**
 * Parses and strictly validates an imported JSON backup.
 */
const RECOGNIZED_BACKUP_KEYS = [
  'profile',
  'checkIns',
  'thoughtRecords',
  'fearLadders',
  'journalEntries',
  'care',
  'calm',
  'safetyPlan',
];

export function parseImportBackup(jsonString) {
  if (typeof jsonString !== 'string' || !jsonString.trim()) {
    throw new Error('The selected file appears to be empty.');
  }
  let parsed;
  try {
    parsed = JSON.parse(jsonString);
  } catch {
    throw new Error('That file is not valid JSON.');
  }
  const candidate = parsed && parsed.data && typeof parsed.data === 'object' ? parsed.data : parsed;
  if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) {
    throw new Error('Backup format was not recognized.');
  }
  const hasKnownKey = RECOGNIZED_BACKUP_KEYS.some((key) =>
    Object.prototype.hasOwnProperty.call(candidate, key)
  );
  if (!hasKnownKey) {
    throw new Error('This JSON file does not look like a Digital Sanctuary backup.');
  }
  const normalized = normalizeState(candidate);
  return {
    state: normalized,
    summary: {
      checkIns: normalized.checkIns.length,
      thoughtRecords: normalized.thoughtRecords.length,
      fearLadders: normalized.fearLadders.length,
      journalEntries: normalized.journalEntries.length,
      careActions: normalized.care.actions.length,
    },
  };
}

function mergeById(existing = [], incoming = []) {
  const map = new Map();
  for (const item of existing) {
    if (item?.id) map.set(item.id, item);
  }
  for (const item of incoming) {
    if (!item?.id) continue;
    const prev = map.get(item.id);
    if (!prev) {
      map.set(item.id, item);
      continue;
    }
    const prevTime = new Date(prev.updatedAt || prev.createdAt || 0).getTime();
    const nextTime = new Date(item.updatedAt || item.createdAt || 0).getTime();
    if (nextTime >= prevTime) {
      map.set(item.id, item);
    }
  }
  return [...map.values()].sort(
    (a, b) =>
      new Date(b.updatedAt || b.createdAt || 0).getTime() -
      new Date(a.updatedAt || a.createdAt || 0).getTime()
  );
}

export function mergeStates(current, imported) {
  const mergedCompletions = { ...(current.care?.completions || {}) };
  for (const [dateKey, ids] of Object.entries(imported.care?.completions || {})) {
    mergedCompletions[dateKey] = [...new Set([...(mergedCompletions[dateKey] || []), ...ids])];
  }
  const mergedRestDays = [
    ...new Set([...(current.care?.restDays || []), ...(imported.care?.restDays || [])]),
  ];
  const mergedActions = mergeById(current.care?.actions || [], imported.care?.actions || []);

  return normalizeState({
    ...current,
    profile: { ...current.profile },
    checkIns: mergeById(current.checkIns, imported.checkIns),
    thoughtRecords: mergeById(current.thoughtRecords, imported.thoughtRecords),
    fearLadders: mergeById(current.fearLadders, imported.fearLadders),
    journalEntries: mergeById(current.journalEntries, imported.journalEntries),
    care: {
      actions: mergedActions,
      completions: mergedCompletions,
      restDays: mergedRestDays,
    },
    calm: {
      ...(current.calm || {}),
      sessionsCompleted: Math.max(
        current.calm?.sessionsCompleted || 0,
        imported.calm?.sessionsCompleted || 0
      ),
    },
    safetyPlan: {
      warningSigns: [
        ...new Set([
          ...(current.safetyPlan?.warningSigns || []),
          ...(imported.safetyPlan?.warningSigns || []),
        ]),
      ],
      copingTools: [
        ...new Set([
          ...(current.safetyPlan?.copingTools || []),
          ...(imported.safetyPlan?.copingTools || []),
        ]),
      ],
      safeSpaces: [
        ...new Set([
          ...(current.safetyPlan?.safeSpaces || []),
          ...(imported.safetyPlan?.safeSpaces || []),
        ]),
      ],
      trustedContacts: mergeById(
        current.safetyPlan?.trustedContacts || [],
        imported.safetyPlan?.trustedContacts || []
      ),
      reasonsToStay: [
        ...new Set([
          ...(current.safetyPlan?.reasonsToStay || []),
          ...(imported.safetyPlan?.reasonsToStay || []),
        ]),
      ],
    },
  });
}

export function triggerFileDownload(content, filename, mimeType = 'application/json') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
