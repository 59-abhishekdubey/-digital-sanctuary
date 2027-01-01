import { getDistortionName } from '../data/cbt.js';
import { getTagLabel } from '../data/emotions.js';
import { getJournalPromptById } from '../data/journalPrompts.js';
import { formatShortDate, isWithinDays, toLocalDateKey } from '../utils/date.js';

/**
 * Builds a private, local-only Therapy / Check-In Prep Summary for 7 or 30 days.
 */
export function buildSessionPrepSummary(state, { days = 7, now = new Date() } = {}) {
  const periodDays = days === 30 ? 30 : 7;
  const checkIns = (state.checkIns || []).filter((c) =>
    isWithinDays(c.createdAt, periodDays, now)
  );
  const thoughtRecords = (state.thoughtRecords || []).filter((t) =>
    isWithinDays(t.createdAt, periodDays, now)
  );
  const journals = (state.journalEntries || []).filter((j) =>
    isWithinDays(j.createdAt, periodDays, now)
  );

  // Mood counts
  const moodCounts = new Map();
  const tagCounts = new Map();
  let valenceSum = 0;

  for (const c of checkIns) {
    valenceSum += Number(c.valence) || 0;
    const prev = moodCounts.get(c.label) || { label: c.label, emoji: c.emoji, count: 0 };
    prev.count += 1;
    moodCounts.set(c.label, prev);
    for (const tag of c.tags || []) {
      tagCounts.set(tag, (tagCounts.get(tag) || 0) + 1);
    }
  }

  const topMoods = [...moodCounts.values()]
    .sort((a, b) => b.count - a.count)
    .slice(0, 4);

  const topTags = [...tagCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([tag, count]) => ({ label: getTagLabel(tag), count }));

  // Recurring distortions
  const distortionCounts = new Map();
  let totalShift = 0;
  let shiftCount = 0;
  for (const r of thoughtRecords) {
    if (typeof r.initialIntensity === 'number' && typeof r.finalIntensity === 'number') {
      totalShift += r.initialIntensity - r.finalIntensity;
      shiftCount += 1;
    }
    for (const d of r.distortions || []) {
      distortionCounts.set(d, (distortionCounts.get(d) || 0) + 1);
    }
  }

  const topDistortions = [...distortionCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([id, count]) => ({ name: getDistortionName(id), count }));

  // Care moments in period
  let careCompleted = 0;
  let restDaysCount = 0;
  const startDate = new Date(now.getTime() - periodDays * 24 * 60 * 60 * 1000);
  const startKey = toLocalDateKey(startDate);
  const endKey = toLocalDateKey(now);

  for (const [dateKey, list] of Object.entries(state.care?.completions || {})) {
    if (dateKey >= startKey && dateKey <= endKey && Array.isArray(list)) {
      careCompleted += list.length;
    }
  }
  for (const dateKey of state.care?.restDays || []) {
    if (dateKey >= startKey && dateKey <= endKey) {
      restDaysCount += 1;
    }
  }

  // Completed fear ladder steps
  const ladderWins = [];
  for (const ladder of state.fearLadders || []) {
    for (const step of ladder.steps || []) {
      if (step.completed) {
        ladderWins.push(`${step.label} (${ladder.goal})`);
      }
    }
  }

  // Highlight snippets from journal (newest first, code-point safe truncation)
  const sortedJournals = [...journals].sort(
    (a, b) =>
      new Date(b.updatedAt || b.createdAt).getTime() -
      new Date(a.updatedAt || a.createdAt).getTime()
  );
  const journalHighlights = sortedJournals.slice(0, 5).map((entry) => {
    const selectionParts = Object.entries(entry.selections || {})
      .filter(([, vals]) => Array.isArray(vals) && vals.length > 0)
      .map(([, vals]) => vals.join(', '));
    const combinedText = entry.body || selectionParts.join(' · ') || 'Visual Day Card logged';
    const chars = Array.from(combinedText);
    const snippet = chars.length > 180 ? `${chars.slice(0, 180).join('').trim()}…` : combinedText;
    return {
      date: formatShortDate(entry.createdAt),
      title: entry.title || getJournalPromptById(entry.promptId).label,
      snippet,
    };
  });

  const avgValence = checkIns.length ? Number((valenceSum / checkIns.length).toFixed(2)) : null;
  const avgIntensityDrop = shiftCount ? Math.round(totalShift / shiftCount) : null;

  // Build Markdown string
  const lines = [
    `# Digital Sanctuary: ${periodDays}-Day Check-In Prep Summary`,
    `Generated locally on ${now.toLocaleDateString()} · Not a clinical diagnosis`,
    '',
    '## Snapshot',
    `- Emotion check-ins logged: **${checkIns.length}**`,
    `- Average pleasantness: **${avgValence === null ? 'Not enough data' : `${avgValence >= 0 ? '+' : ''}${avgValence} (scale -1 to +1)`}**`,
    `- Thought records completed: **${thoughtRecords.length}**${avgIntensityDrop !== null ? ` (avg intensity shift: ${avgIntensityDrop >= 0 ? `-${avgIntensityDrop}` : `+${Math.abs(avgIntensityDrop)}`}% after reframing)` : ''}`,
    `- Journal reflections written: **${journals.length}**`,
    `- Gentle care actions: **${careCompleted}** · Rest days honored: **${restDaysCount}**`,
    '',
    '## Frequent Emotions',
    ...(topMoods.length
      ? topMoods.map((m) => `- ${m.emoji} ${m.label} (${m.count}×)`)
      : ['- No emotion check-ins logged in this window.']),
    '',
    '## Common Context Tags / Potential Triggers',
    ...(topTags.length
      ? topTags.map((t) => `- ${t.label} (${t.count}×)`)
      : ['- No context tags logged yet.']),
    '',
    '## Recurring Thought Patterns Noticed',
    ...(topDistortions.length
      ? topDistortions.map((d) => `- ${d.name} (${d.count}×)`)
      : ['- No thought records with patterns tagged in this window.']),
    '',
    '## Small Wins & Gentle Progress',
    ...(ladderWins.length
      ? ladderWins.slice(0, 6).map((w) => `- Completed micro-step: ${w}`)
      : careCompleted > 0 || restDaysCount > 0
        ? [`- Practiced ${careCompleted} small care action(s) and respected ${restDaysCount} rest day(s).`]
        : ['- Showing up to reflect counts as a win.']),
    '',
    '## Recent Journal Highlights',
    ...(journalHighlights.length
      ? journalHighlights.map((h) => `- **${h.date} · ${h.title}:** ${h.snippet}`)
      : ['- No journal entries in this window.']),
    '',
    '---',
    '_Prepared privately on-device with Digital Sanctuary. Share only with people or professionals you choose._',
  ];

  return {
    periodDays,
    checkInCount: checkIns.length,
    thoughtRecordCount: thoughtRecords.length,
    journalCount: journals.length,
    careCompleted,
    restDaysCount,
    avgValence,
    avgIntensityDrop,
    topMoods,
    topTags,
    topDistortions,
    ladderWins: ladderWins.slice(0, 6),
    journalHighlights,
    markdown: lines.join('\n'),
  };
}
