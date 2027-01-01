import { getTagLabel } from '../data/emotions.js';
import { getTimeBucket, isWithinDays, toLocalDateKey } from '../utils/date.js';

export const MIN_CHECKINS_FOR_PATTERNS = 4;
export const MIN_TAG_SAMPLES = 2;

function average(nums) {
  if (!nums.length) return 0;
  return nums.reduce((sum, n) => sum + n, 0) / nums.length;
}

/**
 * Computes calm, honest mood & energy patterns from local check-ins.
 * Pure JS — never claims causation, gates findings behind minimum sample sizes.
 */
export function computeInsights(checkIns, { days = 30, now = new Date() } = {}) {
  const safeList = Array.isArray(checkIns) ? checkIns : [];
  const filtered =
    days === 'all'
      ? safeList
      : safeList.filter((entry) => isWithinDays(entry.createdAt, Number(days), now));

  const sorted = [...filtered].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  );

  const count = sorted.length;
  const hasEnoughData = count >= MIN_CHECKINS_FOR_PATTERNS;

  const avgValence = count ? average(sorted.map((c) => c.valence)) : 0;
  const avgEnergy = count ? average(sorted.map((c) => c.energy)) : 0;

  // Daily series for trend line
  const byDay = new Map();
  for (const entry of sorted) {
    const key = toLocalDateKey(entry.createdAt);
    if (!byDay.has(key)) byDay.set(key, []);
    byDay.get(key).push(entry);
  }
  const dailySeries = [...byDay.entries()].map(([dateKey, entries]) => ({
    dateKey,
    valence: Number(average(entries.map((e) => e.valence)).toFixed(2)),
    energy: Number(average(entries.map((e) => e.energy)).toFixed(2)),
    count: entries.length,
    topEmoji: entries[entries.length - 1].emoji,
  }));

  // Most frequent moods
  const moodCounts = new Map();
  for (const entry of sorted) {
    const prev = moodCounts.get(entry.moodId) || {
      moodId: entry.moodId,
      label: entry.label,
      emoji: entry.emoji,
      count: 0,
    };
    prev.count += 1;
    moodCounts.set(entry.moodId, prev);
  }
  const topMoods = [...moodCounts.values()]
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  // Factor correlations (compare average valence WITH tag vs overall average)
  const tagBuckets = new Map();
  for (const entry of sorted) {
    for (const tag of entry.tags || []) {
      if (!tagBuckets.has(tag)) tagBuckets.set(tag, []);
      tagBuckets.get(tag).push(entry);
    }
  }

  const tagImpacts = [];
  if (hasEnoughData) {
    for (const [tag, entries] of tagBuckets.entries()) {
      if (entries.length < MIN_TAG_SAMPLES) continue;
      const tagValence = average(entries.map((e) => e.valence));
      const tagEnergy = average(entries.map((e) => e.energy));
      const deltaValence = Number((tagValence - avgValence).toFixed(2));
      tagImpacts.push({
        tag,
        label: getTagLabel(tag),
        count: entries.length,
        avgValence: Number(tagValence.toFixed(2)),
        avgEnergy: Number(tagEnergy.toFixed(2)),
        deltaValence,
      });
    }
    tagImpacts.sort((a, b) => Math.abs(b.deltaValence) - Math.abs(a.deltaValence));
  }

  // Time-of-day buckets
  const bucketMap = new Map();
  for (const entry of sorted) {
    const bucket = getTimeBucket(entry.createdAt);
    if (!bucketMap.has(bucket)) bucketMap.set(bucket, []);
    bucketMap.get(bucket).push(entry);
  }
  const timeOfDay = ['Morning', 'Afternoon', 'Evening', 'Night']
    .filter((name) => bucketMap.has(name))
    .map((name) => {
      const items = bucketMap.get(name);
      return {
        bucket: name,
        count: items.length,
        avgValence: Number(average(items.map((e) => e.valence)).toFixed(2)),
        avgEnergy: Number(average(items.map((e) => e.energy)).toFixed(2)),
      };
    });

  // Honest plain-language notes (only when enough data)
  const observations = [];
  if (hasEnoughData) {
    const supportive = tagImpacts.find((t) => t.deltaValence >= 0.12);
    if (supportive) {
      observations.push(
        `Check-ins tagged "${supportive.label}" (${supportive.count}×) tended to feel noticeably lighter than your overall average (pattern noticed, not causation).`
      );
    }
    const draining = tagImpacts.find((t) => t.deltaValence <= -0.12);
    if (draining) {
      observations.push(
        `Check-ins tagged "${draining.label}" (${draining.count}×) leaned heavier than your average (pattern noticed, not causation).`
      );
    }
    if (timeOfDay.length >= 2) {
      const eligible = timeOfDay
        .filter((t) => t.count >= 2)
        .sort((a, b) => b.avgValence - a.avgValence);
      if (
        eligible.length >= 2 &&
        eligible[0].avgValence - eligible[eligible.length - 1].avgValence >= 0.1
      ) {
        observations.push(
          `${eligible[0].bucket} check-ins tended to show your steadiest pleasantness in this window (pattern noticed, not causation).`
        );
      }
    }
  }

  return {
    count,
    hasEnoughData,
    avgValence: Number(avgValence.toFixed(2)),
    avgEnergy: Number(avgEnergy.toFixed(2)),
    dailySeries,
    topMoods,
    tagImpacts,
    timeOfDay,
    observations,
  };
}

export function computeThoughtDelta(initialIntensity, finalIntensity) {
  const start = Number(initialIntensity) || 0;
  const end = Number(finalIntensity) || 0;
  return start - end;
}

/**
 * Computes a playful, non-clinical Mood DNA Archetype from check-in patterns.
 * Explicitly framed as a gentle reflection — never a diagnosis or personality label.
 */
export function computeMoodArchetype(checkIns = []) {
  if (!Array.isArray(checkIns) || checkIns.length < 3) {
    return {
      unlocked: false,
      needed: Math.max(0, 3 - (Array.isArray(checkIns) ? checkIns.length : 0)),
      title: 'Emerging Sanctuary',
      emoji: '🌱',
      summary: 'Log 3 check-ins to reveal your playful Mood DNA card.',
    };
  }

  const avgValence = average(checkIns.map((c) => Number(c.valence) || 0));
  const avgEnergy = average(checkIns.map((c) => Number(c.energy) || 0));
  const lateCount = checkIns.filter((c) => {
    const b = getTimeBucket(c.createdAt);
    return b === 'Evening' || b === 'Night';
  }).length;
  const nightRatio = lateCount / checkIns.length;

  if (nightRatio >= 0.55 && avgValence < 0.25) {
    return {
      unlocked: true,
      title: 'Night-Bloom Thinker',
      emoji: '🌙',
      summary: 'You often check in during quieter evening hours when thoughts feel louder. Gentle wind-down rituals may feel extra soothing.',
    };
  }
  if (avgValence >= 0.35 && avgEnergy >= 0.15) {
    return {
      unlocked: true,
      title: 'Sunlit Momentum Maker',
      emoji: '☀️',
      summary: 'Your recent logs lean bright and active. Channeling sparks into tiny joyful steps keeps things feeling light.',
    };
  }
  if (avgValence >= 0.25 && avgEnergy < 0.15) {
    return {
      unlocked: true,
      title: 'Steady Harbor Keeper',
      emoji: '🍵',
      summary: 'You lean calm, cozy, and grounded, savoring slower rhythms and gentle comfort.',
    };
  }
  if (avgValence < 0.25 && avgEnergy >= 0.15) {
    return {
      unlocked: true,
      title: 'Electric Storm-Watcher',
      emoji: '⚡',
      summary: 'Your mind has been running fast and carrying extra tension. Short exhales and Calm Campfire pauses can help take the edge off.',
    };
  }
  return {
    unlocked: true,
    title: 'Quiet Recharger',
    emoji: '🫧',
    summary: 'Your battery has been running soft lately. Honoring guilt-free rest days and tiny body-care steps fits this season.',
  };
}

/**
 * Builds day-by-day heatmap tiles for the Mood Weather Calendar.
 */
export function buildHeatmapDays(checkIns = [], journalEntries = [], days = 28, now = new Date()) {
  const result = [];
  const checkInByDay = new Map();
  const journalByDay = new Map();

  for (const c of checkIns) {
    const key = toLocalDateKey(c.createdAt);
    if (!checkInByDay.has(key)) checkInByDay.set(key, []);
    checkInByDay.get(key).push(c);
  }
  for (const j of journalEntries) {
    const key = toLocalDateKey(j.createdAt);
    if (!journalByDay.has(key)) journalByDay.set(key, []);
    journalByDay.get(key).push(j);
  }

  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(now);
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() - i);
    const dateKey = toLocalDateKey(d);
    const entries = checkInByDay.get(dateKey) || [];
    const journals = journalByDay.get(dateKey) || [];
    const avgValence = entries.length ? average(entries.map((e) => e.valence)) : null;
    const avgEnergy = entries.length ? average(entries.map((e) => e.energy)) : null;
    const latest = entries[0] || null;
    result.push({
      dateKey,
      dayLabel: d.getDate(),
      checkInCount: entries.length,
      journalCount: journals.length,
      avgValence: avgValence === null ? null : Number(avgValence.toFixed(2)),
      avgEnergy: avgEnergy === null ? null : Number(avgEnergy.toFixed(2)),
      emoji: latest?.emoji || null,
      moodLabel: latest?.label || null,
      entries,
      journals,
    });
  }
  return result;
}
