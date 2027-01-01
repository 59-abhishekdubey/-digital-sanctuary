import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SanctuaryContext } from './contexts';
import {
  clearVaultEnvelope,
  createDefaultState,
  eraseAllStorage,
  getStoredVaultEnvelope,
  loadState,
  normalizeState,
  saveState,
  saveVaultEnvelope,
} from '../services/storage';
import { decryptVaultData, encryptVaultData } from '../services/cryptoVault';
import { mergeStates } from '../services/dataPortability';
import { getEmotionById } from '../data/emotions';
import { createId } from '../utils/ids';
import { toLocalDateKey } from '../utils/date';
import { clampNumber, sanitizeStringArray, sanitizeText } from '../utils/validation';

export function SanctuaryProvider({ children }) {
  const initialVault = useMemo(() => getStoredVaultEnvelope(), []);
  const [vaultEnvelope, setVaultEnvelope] = useState(initialVault);
  const [isLocked, setIsLocked] = useState(Boolean(initialVault));
  const [vaultPassphrase, setVaultPassphrase] = useState(null);
  const [state, setState] = useState(() =>
    initialVault ? createDefaultState() : loadState()
  );
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const showToast = useCallback((message, tone = 'calm') => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ id: createId('toast'), message, tone });
    toastTimerRef.current = setTimeout(() => setToast(null), 3200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Persist changes locally (plaintext if unlocked without vault; encrypted if vault active)
  useEffect(() => {
    if (isLocked) return;
    if (vaultEnvelope && vaultPassphrase) {
      let cancelled = false;
      encryptVaultData(state, vaultPassphrase)
        .then((encrypted) => {
          if (!cancelled) {
            const ok = saveVaultEnvelope(encrypted);
            if (!ok) {
              showToast('Could not save encrypted vault: browser storage may be full.', 'warm');
            }
          }
        })
        .catch(() => {
          if (!cancelled) {
            showToast('Could not update encrypted vault.', 'warm');
          }
        });
      return () => {
        cancelled = true;
      };
    }
    if (!vaultEnvelope) {
      saveState(state);
    }
    return undefined;
  }, [state, isLocked, vaultEnvelope, vaultPassphrase, showToast]);

  const updateProfile = useCallback((patch) => {
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        ...patch,
        displayName:
          patch.displayName !== undefined
            ? sanitizeText(patch.displayName, 60) || 'Friend'
            : prev.profile.displayName,
        aiReflectionEnabled: false,
      },
    }));
  }, []);

  const addCheckIn = useCallback(
    ({ moodId, intensity = 55, tags = [], note = '', weatherId = '', needId = '', createdAt }) => {
      const mood = getEmotionById(moodId);
      const entry = {
        id: createId('chk'),
        createdAt: createdAt || new Date().toISOString(),
        moodId: mood.id,
        label: mood.label,
        emoji: mood.emoji,
        valence: mood.valence,
        energy: mood.energy,
        intensity: clampNumber(intensity, 0, 100, 55),
        weatherId: sanitizeText(weatherId, 40),
        needId: sanitizeText(needId, 40),
        tags: sanitizeStringArray(tags, 12, 40),
        note: sanitizeText(note, 2000),
      };
      setState((prev) => ({
        ...prev,
        checkIns: [entry, ...prev.checkIns],
      }));
      showToast(
        state.profile.gentleMode
          ? `Checked in as ${mood.label}.`
          : `+10 Dewdrops · Checked in as ${mood.label}.`
      );
      return entry;
    },
    [showToast, state.profile.gentleMode]
  );

  const deleteCheckIn = useCallback(
    (id) => {
      setState((prev) => ({
        ...prev,
        checkIns: prev.checkIns.filter((item) => item.id !== id),
      }));
      showToast('Check-in removed.');
    },
    [showToast]
  );

  const addThoughtRecord = useCallback(
    (record) => {
      const entry = {
        id: createId('cbt'),
        createdAt: new Date().toISOString(),
        situation: sanitizeText(record.situation, 1500),
        automaticThought: sanitizeText(record.automaticThought, 1500),
        emotionLabel: sanitizeText(record.emotionLabel, 60) || 'Mixed',
        initialIntensity: clampNumber(record.initialIntensity, 0, 100, 50),
        distortions: sanitizeStringArray(record.distortions, 8, 50),
        balancedReframe: sanitizeText(record.balancedReframe, 2000),
        finalIntensity: clampNumber(record.finalIntensity, 0, 100, 50),
      };
      setState((prev) => ({
        ...prev,
        thoughtRecords: [entry, ...prev.thoughtRecords],
      }));
      showToast(
        state.profile.gentleMode
          ? 'Lens swapped and saved privately.'
          : '+18 Dewdrops · Lens swapped & saved.'
      );
      return entry;
    },
    [showToast, state.profile.gentleMode]
  );

  const deleteThoughtRecord = useCallback(
    (id) => {
      setState((prev) => ({
        ...prev,
        thoughtRecords: prev.thoughtRecords.filter((item) => item.id !== id),
      }));
      showToast('Thought record deleted.');
    },
    [showToast]
  );

  const addFearLadder = useCallback(
    (goal, initialSteps = []) => {
      const cleanGoal = sanitizeText(goal, 240);
      if (!cleanGoal) return null;
      const ladder = {
        id: createId('lad'),
        createdAt: new Date().toISOString(),
        goal: cleanGoal,
        steps: initialSteps
          .map((s) => ({
            id: createId('step'),
            label: sanitizeText(s.label, 240),
            difficulty: clampNumber(s.difficulty, 1, 10, 3),
            completed: false,
            note: '',
          }))
          .filter((s) => s.label),
      };
      setState((prev) => ({
        ...prev,
        fearLadders: [ladder, ...prev.fearLadders],
      }));
      showToast('Gentle step ladder created.');
      return ladder;
    },
    [showToast]
  );

  const addLadderStep = useCallback((ladderId, label, difficulty = 3) => {
    const cleanLabel = sanitizeText(label, 240);
    if (!cleanLabel) return;
    const step = {
      id: createId('step'),
      label: cleanLabel,
      difficulty: clampNumber(difficulty, 1, 10, 3),
      completed: false,
      note: '',
    };
    setState((prev) => ({
      ...prev,
      fearLadders: prev.fearLadders.map((l) =>
        l.id === ladderId ? { ...l, steps: [...l.steps, step] } : l
      ),
    }));
  }, []);

  const toggleLadderStep = useCallback((ladderId, stepId) => {
    setState((prev) => ({
      ...prev,
      fearLadders: prev.fearLadders.map((l) =>
        l.id === ladderId
          ? {
              ...l,
              steps: l.steps.map((s) =>
                s.id === stepId ? { ...s, completed: !s.completed } : s
              ),
            }
          : l
      ),
    }));
  }, []);

  const deleteLadderStep = useCallback((ladderId, stepId) => {
    setState((prev) => ({
      ...prev,
      fearLadders: prev.fearLadders.map((l) =>
        l.id === ladderId
          ? { ...l, steps: l.steps.filter((s) => s.id !== stepId) }
          : l
      ),
    }));
  }, []);

  const deleteFearLadder = useCallback(
    (ladderId) => {
      setState((prev) => ({
        ...prev,
        fearLadders: prev.fearLadders.filter((l) => l.id !== ladderId),
      }));
      showToast('Step ladder removed.');
    },
    [showToast]
  );

  const saveJournalEntry = useCallback(
    (entryData) => {
      const nowIso = new Date().toISOString();
      const title = sanitizeText(entryData.title, 200);
      const body = sanitizeText(entryData.body, 15000);
      const rawSelections = entryData.selections || {};
      const selections = {};
      for (const [key, val] of Object.entries(rawSelections)) {
        const cleanList = sanitizeStringArray(val, 6, 120);
        if (cleanList.length > 0) selections[sanitizeText(key, 40)] = cleanList;
      }
      if (!title && !body && Object.keys(selections).length === 0) return null;

      if (entryData.id) {
        setState((prev) => ({
          ...prev,
          journalEntries: prev.journalEntries.map((item) =>
            item.id === entryData.id
              ? {
                  ...item,
                  title,
                  body,
                  selections,
                  weatherId: sanitizeText(entryData.weatherId, 40) || item.weatherId,
                  promptId: sanitizeText(entryData.promptId, 50) || item.promptId,
                  tags: sanitizeStringArray(entryData.tags, 10, 40),
                  updatedAt: nowIso,
                }
              : item
          ),
        }));
        showToast('Day Card updated.');
        return entryData.id;
      }

      const created = {
        id: createId('jrn'),
        createdAt: nowIso,
        updatedAt: nowIso,
        promptId: sanitizeText(entryData.promptId, 50) || 'day-card',
        title,
        body,
        selections,
        weatherId: sanitizeText(entryData.weatherId, 40),
        tags: sanitizeStringArray(entryData.tags, 10, 40),
      };
      setState((prev) => ({
        ...prev,
        journalEntries: [created, ...prev.journalEntries],
      }));
      showToast(
        state.profile.gentleMode
          ? 'Day Card saved to Story Deck.'
          : '+12 Dewdrops · Day Card added to Story Deck.'
      );
      return created.id;
    },
    [showToast, state.profile.gentleMode]
  );

  const deleteJournalEntry = useCallback(
    (id) => {
      setState((prev) => ({
        ...prev,
        journalEntries: prev.journalEntries.filter((item) => item.id !== id),
      }));
      showToast('Journal entry deleted.');
    },
    [showToast]
  );

  const toggleCareCompletion = useCallback((actionId, dateKey = toLocalDateKey()) => {
    setState((prev) => {
      const currentList = prev.care.completions[dateKey] || [];
      const exists = currentList.includes(actionId);
      const nextList = exists
        ? currentList.filter((id) => id !== actionId)
        : [...currentList, actionId];
      const nextCompletions = { ...prev.care.completions };
      if (nextList.length > 0) {
        nextCompletions[dateKey] = nextList;
      } else {
        delete nextCompletions[dateKey];
      }
      return {
        ...prev,
        care: { ...prev.care, completions: nextCompletions },
      };
    });
  }, []);

  const addCareAction = useCallback(
    (title, category = 'body') => {
      const clean = sanitizeText(title, 160);
      if (!clean) return;
      const action = {
        id: createId('care'),
        title: clean,
        category,
        builtIn: false,
      };
      setState((prev) => ({
        ...prev,
        care: { ...prev.care, actions: [...prev.care.actions, action] },
      }));
      showToast('Care action added.');
    },
    [showToast]
  );

  const deleteCareAction = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      care: {
        ...prev.care,
        actions: prev.care.actions.filter((a) => a.id !== id),
      },
    }));
  }, []);

  const toggleRestDay = useCallback(
    (dateKey = toLocalDateKey()) => {
      const exists = state.care.restDays.includes(dateKey);
      setState((prev) => {
        const already = prev.care.restDays.includes(dateKey);
        const nextRestDays = already
          ? prev.care.restDays.filter((d) => d !== dateKey)
          : [...prev.care.restDays, dateKey];
        return {
          ...prev,
          care: { ...prev.care, restDays: nextRestDays },
        };
      });
      showToast(
        exists
          ? 'Rest day cleared. Go gently.'
          : state.profile.gentleMode
            ? 'Rest day honored. Pauses belong here.'
            : '+10 Dewdrops · Rest day honored. Night-flowers bloomed.'
      );
    },
    [state.care.restDays, state.profile.gentleMode, showToast]
  );

  const toggleWindDownItem = useCallback((itemId) => {
    setState((prev) => ({
      ...prev,
      calm: {
        ...prev.calm,
        lastWindDownDate: toLocalDateKey(),
        windDownChecklist: prev.calm.windDownChecklist.map((item) =>
          item.id === itemId ? { ...item, checked: !item.checked } : item
        ),
      },
    }));
  }, []);

  const resetWindDownChecklist = useCallback(() => {
    setState((prev) => ({
      ...prev,
      calm: {
        ...prev.calm,
        lastWindDownDate: toLocalDateKey(),
        windDownChecklist: prev.calm.windDownChecklist.map((item) => ({
          ...item,
          checked: false,
        })),
      },
    }));
  }, []);

  const recordCalmSession = useCallback(() => {
    setState((prev) => ({
      ...prev,
      calm: {
        ...prev.calm,
        sessionsCompleted: (prev.calm.sessionsCompleted || 0) + 1,
      },
    }));
    showToast(
      state.profile.gentleMode
        ? 'Calm pause complete.'
        : '+12 Dewdrops · Calm pause complete.'
    );
  }, [showToast, state.profile.gentleMode]);

  const updateSafetyPlan = useCallback(
    (patch) => {
      setState((prev) => ({
        ...prev,
        safetyPlan: {
          ...prev.safetyPlan,
          ...patch,
        },
      }));
      showToast('Safety plan updated locally.');
    },
    [showToast]
  );

  const importStateData = useCallback(
    (incomingState, mode = 'merge') => {
      setState((prev) =>
        mode === 'replace'
          ? normalizeState(incomingState)
          : mergeStates(prev, incomingState)
      );
      showToast(
        mode === 'replace'
          ? 'Backup restored locally.'
          : 'Backup merged with your current sanctuary.'
      );
    },
    [showToast]
  );

  const eraseAllData = useCallback(() => {
    eraseAllStorage();
    setVaultEnvelope(null);
    setVaultPassphrase(null);
    setIsLocked(false);
    setState(createDefaultState());
    showToast('All local data erased.');
  }, [showToast]);

  const enableVaultLock = useCallback(
    async (passphrase) => {
      const envelope = await encryptVaultData(state, passphrase);
      const saved = saveVaultEnvelope(envelope);
      if (!saved) {
        throw new Error('Could not save encrypted vault to local storage.');
      }
      setVaultEnvelope(envelope);
      setVaultPassphrase(passphrase);
      setIsLocked(false);
      showToast('Local passphrase vault enabled.');
    },
    [state, showToast]
  );

  const lockVaultNow = useCallback(() => {
    if (!vaultEnvelope) return;
    setVaultPassphrase(null);
    setState(createDefaultState());
    setIsLocked(true);
  }, [vaultEnvelope]);

  const unlockVault = useCallback(
    async (passphrase) => {
      if (!vaultEnvelope) return false;
      const decrypted = await decryptVaultData(vaultEnvelope, passphrase);
      setState(normalizeState(decrypted));
      setVaultPassphrase(passphrase);
      setIsLocked(false);
      showToast('Vault unlocked.');
      return true;
    },
    [vaultEnvelope, showToast]
  );

  const disableVaultLock = useCallback(async () => {
    const saved = saveState(state);
    if (!saved) {
      showToast(
        'Could not disable lock safely because browser storage refused the save.',
        'warm'
      );
      return;
    }
    clearVaultEnvelope();
    setVaultEnvelope(null);
    setVaultPassphrase(null);
    setIsLocked(false);
    showToast('Passphrase lock removed. Data remains stored locally.');
  }, [state, showToast]);

  const value = useMemo(
    () => ({
      state,
      toast,
      dismissToast: () => setToast(null),
      showToast,
      isVaultEnabled: Boolean(vaultEnvelope),
      isLocked,
      updateProfile,
      addCheckIn,
      deleteCheckIn,
      addThoughtRecord,
      deleteThoughtRecord,
      addFearLadder,
      addLadderStep,
      toggleLadderStep,
      deleteLadderStep,
      deleteFearLadder,
      saveJournalEntry,
      deleteJournalEntry,
      toggleCareCompletion,
      addCareAction,
      deleteCareAction,
      toggleRestDay,
      toggleWindDownItem,
      resetWindDownChecklist,
      recordCalmSession,
      updateSafetyPlan,
      importStateData,
      eraseAllData,
      enableVaultLock,
      lockVaultNow,
      unlockVault,
      disableVaultLock,
    }),
    [
      state,
      toast,
      showToast,
      vaultEnvelope,
      isLocked,
      updateProfile,
      addCheckIn,
      deleteCheckIn,
      addThoughtRecord,
      deleteThoughtRecord,
      addFearLadder,
      addLadderStep,
      toggleLadderStep,
      deleteLadderStep,
      deleteFearLadder,
      saveJournalEntry,
      deleteJournalEntry,
      toggleCareCompletion,
      addCareAction,
      deleteCareAction,
      toggleRestDay,
      toggleWindDownItem,
      resetWindDownChecklist,
      recordCalmSession,
      updateSafetyPlan,
      importStateData,
      eraseAllData,
      enableVaultLock,
      lockVaultNow,
      unlockVault,
      disableVaultLock,
    ]
  );

  return (
    <SanctuaryContext.Provider value={value}>{children}</SanctuaryContext.Provider>
  );
}
