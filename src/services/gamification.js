import { DEWDROP_REWARDS, DISCOVERY_CARDS, getSanctuaryLevel } from '../data/sanctuaryWorld.js';
import { countTotalCareMoments } from './storage.js';

/**
 * Computes Sanctuary Dewdrops, level progress, and unlocked Collectible Discovery Cards.
 * Pure & backward-compatible: derives progress deterministically from existing Iteration 1 + 2 records
 * so upgrading users immediately receive credit for everything they've already logged!
 */
export function computeGamification(state) {
  const checkInCount = (state.checkIns || []).length;
  const thoughtCount = (state.thoughtRecords || []).length;
  const journalCount = (state.journalEntries || []).length;
  const calmCount = state.calm?.sessionsCompleted || 0;
  const careMoments = countTotalCareMoments(state.care);
  const restDaysCount = (state.care?.restDays || []).length;
  const completedSteps = (state.fearLadders || []).reduce(
    (sum, lad) => sum + (lad.steps || []).filter((s) => s.completed).length,
    0
  );
  const safetyChipsCount =
    (state.safetyPlan?.warningSigns?.length || 0) +
    (state.safetyPlan?.copingTools?.length || 0) +
    (state.safetyPlan?.safeSpaces?.length || 0) +
    (state.safetyPlan?.reasonsToStay?.length || 0) +
    (state.safetyPlan?.trustedContacts?.length || 0);

  const bonusDewdrops = Number(state.gamification?.bonusDewdrops) || 0;

  const dewdrops =
    checkInCount * DEWDROP_REWARDS.checkIn +
    thoughtCount * DEWDROP_REWARDS.thoughtDetective +
    journalCount * DEWDROP_REWARDS.dayCard +
    calmCount * DEWDROP_REWARDS.calmSession +
    Math.max(0, careMoments - restDaysCount) * DEWDROP_REWARDS.careAction +
    restDaysCount * DEWDROP_REWARDS.restDay +
    completedSteps * DEWDROP_REWARDS.ladderStep +
    bonusDewdrops;

  const levelInfo = getSanctuaryLevel(dewdrops);

  const unlockChecks = {
    'first-ripple': checkInCount >= 1,
    'cloud-spotter': thoughtCount >= 1,
    'memory-keeper': journalCount >= 1,
    'reset-master': calmCount >= 1,
    'pattern-spotter': checkInCount >= 4,
    'gentle-boundary': safetyChipsCount >= 1,
    'night-owl-calm': restDaysCount >= 1,
    'tiny-steps': completedSteps >= 1,
    'sunlit-keeper': dewdrops >= 100,
  };

  const cards = DISCOVERY_CARDS.map((card) => ({
    ...card,
    unlocked: Boolean(unlockChecks[card.id]),
  }));

  return {
    dewdrops,
    levelInfo,
    cards,
    unlockedCount: cards.filter((c) => c.unlocked).length,
    totalCards: cards.length,
    restDaysCount,
    completedSteps,
  };
}
