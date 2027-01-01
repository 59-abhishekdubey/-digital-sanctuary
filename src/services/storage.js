import { DEFAULT_CARE_ACTIONS } from '../data/careDefaults.js';
import { DEFAULT_WIND_DOWN_ITEMS } from '../data/calmContent.js';
import { getEmotionById } from '../data/emotions.js';
import { toLocalDateKey } from '../utils/date.js';
import {
  clampNumber,
  isValidIsoDate,
  sanitizeStringArray,
  sanitizeText,
} from '../utils/validation.js';
import { createId } from '../utils/ids.js';

export const STORAGE_KEY = 'digital_sanctuary_v1';
export const VAULT_KEY = 'digital_sanctuary_vault_v1';
export const SCHEMA_VERSION = 1;

export function createDefaultState() {
  return {
    schemaVersion: SCHEMA_VERSION,
    profile: {
      displayName: 'Abhishek',
      theme: 'dark',
      palette: 'sage',
      reducedMotion: 'system',
      gentleMode: false,
      atmosphereMode: 'auto',
      welcomeNoteDismissed: false,
      onboardingDismissed: false,
      aiReflectionEnabled: false,
    },
    checkIns: [],
    thoughtRecords: [],
    fearLadders: [],
    journalEntries: [],
    care: {
      actions: DEFAULT_CARE_ACTIONS.map((a) => ({ ...a })),
      completions: {},
      restDays: [],
    },
    calm: {
      windDownChecklist: DEFAULT_WIND_DOWN_ITEMS.map((item) => ({ ...item })),
      lastWindDownDate: toLocalDateKey(),
      sessionsCompleted: 0,
    },
    safetyPlan: {
      warningSigns: [],
      copingTools: [],
      safeSpaces: [],
      trustedContacts: [],
      reasonsToStay: [],
    },
    gamification: {
      bonusDewdrops: 0,
    },
  };
}

const BUILT_IN_CARE_IDS = new Set(DEFAULT_CARE_ACTIONS.map((a) => a.id));

function validateCheckIn(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const mood = getEmotionById(raw.moodId);
  const matchedKnown = typeof raw.moodId === 'string' && raw.moodId === mood.id;
  return {
    id: sanitizeText(raw.id, 100) || createId('chk'),
    createdAt: isValidIsoDate(raw.createdAt) ? raw.createdAt : new Date().toISOString(),
    moodId: mood.id,
    label: matchedKnown ? sanitizeText(raw.label, 60) || mood.label : mood.label,
    emoji: matchedKnown ? sanitizeText(raw.emoji, 12) || mood.emoji : mood.emoji,
    valence: matchedKnown ? clampNumber(raw.valence, -1, 1, mood.valence) : mood.valence,
    energy: matchedKnown ? clampNumber(raw.energy, -1, 1, mood.energy) : mood.energy,
    intensity: clampNumber(raw.intensity, 0, 100, 55),
    weatherId: sanitizeText(raw.weatherId, 40),
    needId: sanitizeText(raw.needId, 40),
    tags: sanitizeStringArray(raw.tags, 12, 40),
    note: sanitizeText(raw.note, 2000),
  };
}

function validateThoughtRecord(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const situation = sanitizeText(raw.situation, 1500);
  const automaticThought = sanitizeText(raw.automaticThought, 1500);
  if (!situation && !automaticThought) return null;
  return {
    id: sanitizeText(raw.id, 100) || createId('cbt'),
    createdAt: isValidIsoDate(raw.createdAt) ? raw.createdAt : new Date().toISOString(),
    situation,
    automaticThought,
    emotionLabel: sanitizeText(raw.emotionLabel, 60) || 'Mixed',
    initialIntensity: clampNumber(raw.initialIntensity, 0, 100, 50),
    distortions: sanitizeStringArray(raw.distortions, 8, 50),
    balancedReframe: sanitizeText(raw.balancedReframe, 2000),
    finalIntensity: clampNumber(raw.finalIntensity, 0, 100, 50),
  };
}

function validateFearLadder(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const goal = sanitizeText(raw.goal, 240);
  if (!goal) return null;
  const steps = Array.isArray(raw.steps)
    ? raw.steps
        .map((step) => {
          if (!step || typeof step !== 'object') return null;
          const label = sanitizeText(step.label, 240);
          if (!label) return null;
          return {
            id: sanitizeText(step.id, 100) || createId('step'),
            label,
            difficulty: clampNumber(step.difficulty, 1, 10, 3),
            completed: Boolean(step.completed),
            note: sanitizeText(step.note, 400),
          };
        })
        .filter(Boolean)
        .slice(0, 20)
    : [];
  return {
    id: sanitizeText(raw.id, 100) || createId('lad'),
    createdAt: isValidIsoDate(raw.createdAt) ? raw.createdAt : new Date().toISOString(),
    goal,
    steps,
  };
}

function validateJournalEntry(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const title = sanitizeText(raw.title, 200);
  const body = sanitizeText(raw.body, 15000);
  const selections = {};
  if (raw.selections && typeof raw.selections === 'object' && !Array.isArray(raw.selections)) {
    for (const [key, value] of Object.entries(raw.selections)) {
      const cleanKey = sanitizeText(key, 40);
      if (!cleanKey) continue;
      const cleanVal = sanitizeStringArray(value, 6, 120);
      if (cleanVal.length > 0) selections[cleanKey] = cleanVal;
    }
  }
  const hasSelections = Object.keys(selections).length > 0;
  if (!title && !body && !hasSelections) return null;
  const createdAt = isValidIsoDate(raw.createdAt) ? raw.createdAt : new Date().toISOString();
  return {
    id: sanitizeText(raw.id, 100) || createId('jrn'),
    createdAt,
    updatedAt: isValidIsoDate(raw.updatedAt) ? raw.updatedAt : createdAt,
    promptId: sanitizeText(raw.promptId, 50) || 'day-card',
    title,
    body,
    selections,
    weatherId: sanitizeText(raw.weatherId, 40),
    tags: sanitizeStringArray(raw.tags, 10, 40),
  };
}

function validateCare(rawCare) {
  const defaults = createDefaultState().care;
  if (!rawCare || typeof rawCare !== 'object') return defaults;

  const actions =
    Array.isArray(rawCare.actions) && rawCare.actions.length > 0
      ? rawCare.actions
          .map((action) => {
            if (!action || typeof action !== 'object') return null;
            const title = sanitizeText(action.title, 160);
            if (!title) return null;
            const id = sanitizeText(action.id, 100) || createId('care');
            return {
              id,
              title,
              category: sanitizeText(action.category, 40) || 'body',
              builtIn: BUILT_IN_CARE_IDS.has(id),
            };
          })
          .filter(Boolean)
          .slice(0, 40)
      : defaults.actions;

  const completions = {};
  if (rawCare.completions && typeof rawCare.completions === 'object') {
    for (const [dateKey, ids] of Object.entries(rawCare.completions)) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) continue;
      const cleanIds = sanitizeStringArray(ids, 40, 100);
      if (cleanIds.length > 0) completions[dateKey] = cleanIds;
    }
  }

  const restDays = Array.isArray(rawCare.restDays)
    ? [...new Set(rawCare.restDays.filter((d) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)))].slice(-365)
    : [];

  return { actions, completions, restDays };
}

function validateCalm(rawCalm) {
  const defaults = createDefaultState().calm;
  if (!rawCalm || typeof rawCalm !== 'object') return defaults;
  const today = toLocalDateKey();
  const sameDay = rawCalm.lastWindDownDate === today;

  const items =
    Array.isArray(rawCalm.windDownChecklist) && rawCalm.windDownChecklist.length > 0
      ? rawCalm.windDownChecklist
          .map((item) => {
            if (!item || typeof item !== 'object') return null;
            const label = sanitizeText(item.label, 240);
            if (!label) return null;
            return {
              id: sanitizeText(item.id, 100) || createId('wd'),
              label,
              checked: sameDay ? Boolean(item.checked) : false,
            };
          })
          .filter(Boolean)
          .slice(0, 20)
      : defaults.windDownChecklist;

  return {
    windDownChecklist: items,
    lastWindDownDate: today,
    sessionsCompleted: clampNumber(rawCalm.sessionsCompleted, 0, 100000, 0),
  };
}

function validateSafetyPlan(rawPlan) {
  const defaults = createDefaultState().safetyPlan;
  if (!rawPlan || typeof rawPlan !== 'object') return defaults;

  const trustedContacts = Array.isArray(rawPlan.trustedContacts)
    ? rawPlan.trustedContacts
        .map((contact) => {
          if (!contact || typeof contact !== 'object') return null;
          const name = sanitizeText(contact.name, 100);
          if (!name) return null;
          return {
            id: sanitizeText(contact.id, 100) || createId('cnt'),
            name,
            relationship: sanitizeText(contact.relationship, 80),
            phone: sanitizeText(contact.phone, 40),
          };
        })
        .filter(Boolean)
        .slice(0, 20)
    : [];

  return {
    warningSigns: sanitizeStringArray(rawPlan.warningSigns, 25, 240),
    copingTools: sanitizeStringArray(rawPlan.copingTools, 25, 240),
    safeSpaces: sanitizeStringArray(rawPlan.safeSpaces, 20, 240),
    trustedContacts,
    reasonsToStay: sanitizeStringArray(rawPlan.reasonsToStay, 25, 240),
  };
}

/**
 * Validates and migrates any raw object into a guaranteed-safe v1 state shape.
 */
export function normalizeState(raw) {
  const defaults = createDefaultState();
  if (!raw || typeof raw !== 'object') return defaults;

  const rawProfile = raw.profile && typeof raw.profile === 'object' ? raw.profile : {};
  const theme = rawProfile.theme === 'light' ? 'light' : 'dark';
  const palette = ['sage', 'ocean', 'dusk'].includes(rawProfile.palette)
    ? rawProfile.palette
    : 'sage';
  const reducedMotion = ['system', 'reduce', 'no-preference'].includes(rawProfile.reducedMotion)
    ? rawProfile.reducedMotion
    : 'system';
  const atmosphereMode = ['auto', 'dawn', 'day', 'dusk', 'night'].includes(
    rawProfile.atmosphereMode
  )
    ? rawProfile.atmosphereMode
    : 'auto';

  return {
    schemaVersion: SCHEMA_VERSION,
    profile: {
      displayName: sanitizeText(rawProfile.displayName, 60) || defaults.profile.displayName,
      theme,
      palette,
      reducedMotion,
      gentleMode: Boolean(rawProfile.gentleMode),
      atmosphereMode,
      welcomeNoteDismissed: Boolean(rawProfile.welcomeNoteDismissed),
      onboardingDismissed: Boolean(rawProfile.onboardingDismissed),
      // AI reflection hook stays strictly disabled by default.
      aiReflectionEnabled: false,
    },
    checkIns: Array.isArray(raw.checkIns)
      ? raw.checkIns.map(validateCheckIn).filter(Boolean).slice(0, 5000)
      : [],
    thoughtRecords: Array.isArray(raw.thoughtRecords)
      ? raw.thoughtRecords.map(validateThoughtRecord).filter(Boolean).slice(0, 2000)
      : [],
    fearLadders: Array.isArray(raw.fearLadders)
      ? raw.fearLadders.map(validateFearLadder).filter(Boolean).slice(0, 200)
      : [],
    journalEntries: Array.isArray(raw.journalEntries)
      ? raw.journalEntries.map(validateJournalEntry).filter(Boolean).slice(0, 2000)
      : [],
    care: validateCare(raw.care),
    calm: validateCalm(raw.calm),
    safetyPlan: validateSafetyPlan(raw.safetyPlan),
    gamification: {
      bonusDewdrops: clampNumber(raw.gamification?.bonusDewdrops, 0, 100000, 0),
    },
  };
}

export function getStoredVaultEnvelope(storage = globalThis.localStorage) {
  try {
    const raw = storage?.getItem(VAULT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      parsed.version === 1 &&
      parsed.cipher === 'AES-GCM' &&
      typeof parsed.salt === 'string' &&
      typeof parsed.iv === 'string' &&
      typeof parsed.ciphertext === 'string'
    ) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveVaultEnvelope(envelope, storage = globalThis.localStorage) {
  try {
    storage?.setItem(VAULT_KEY, JSON.stringify(envelope));
    storage?.removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}

export function clearVaultEnvelope(storage = globalThis.localStorage) {
  try {
    storage?.removeItem(VAULT_KEY);
    return true;
  } catch {
    return false;
  }
}

export function loadState(storage = globalThis.localStorage) {
  try {
    const raw = storage?.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    return normalizeState(JSON.parse(raw));
  } catch {
    return createDefaultState();
  }
}

export function saveState(state, storage = globalThis.localStorage) {
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function eraseAllStorage(storage = globalThis.localStorage) {
  try {
    storage?.removeItem(STORAGE_KEY);
    storage?.removeItem(VAULT_KEY);
    return true;
  } catch {
    return false;
  }
}

export function countTotalCareMoments(care) {
  if (!care || typeof care !== 'object') return 0;
  const completedCount = Object.values(care.completions || {}).reduce(
    (sum, list) => sum + (Array.isArray(list) ? list.length : 0),
    0
  );
  // Rest days count softly too — pausing is care, never failure.
  const restBonus = Array.isArray(care.restDays) ? care.restDays.length : 0;
  return completedCount + restBonus;
}
