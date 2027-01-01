import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MIN_CHECKINS_FOR_PATTERNS,
  computeInsights,
  computeThoughtDelta,
} from '../src/services/insightsEngine.js';
import { buildSessionPrepSummary } from '../src/services/summaryBuilder.js';
import { createDefaultState } from '../src/services/storage.js';

test('computeInsights suppresses factor correlations when below threshold', () => {
  const now = new Date('2026-12-24T12:00:00.000Z');
  const checkIns = [
    {
      id: '1',
      createdAt: '2026-12-24T09:00:00.000Z',
      moodId: 'calm',
      label: 'Calm',
      emoji: '😌',
      valence: 0.7,
      energy: -0.4,
      tags: ['sleep'],
    },
    {
      id: '2',
      createdAt: '2026-12-23T09:00:00.000Z',
      moodId: 'calm',
      label: 'Calm',
      emoji: '😌',
      valence: 0.7,
      energy: -0.4,
      tags: ['sleep'],
    },
  ];
  const result = computeInsights(checkIns, { days: 30, now });
  assert.equal(result.count, 2);
  assert.equal(result.count < MIN_CHECKINS_FOR_PATTERNS, true);
  assert.equal(result.hasEnoughData, false);
  assert.equal(result.tagImpacts.length, 0);
  assert.equal(result.observations.length, 0);
});

test('computeInsights computes honest correlations with non-causation phrasing', () => {
  const now = new Date('2026-12-24T12:00:00.000Z');
  const checkIns = [
    {
      id: '1',
      createdAt: '2026-12-24T08:00:00.000Z',
      moodId: 'joyful',
      label: 'Joyful',
      emoji: '😀',
      valence: 0.9,
      energy: 0.6,
      tags: ['exercise'],
    },
    {
      id: '2',
      createdAt: '2026-12-23T08:30:00.000Z',
      moodId: 'calm',
      label: 'Calm',
      emoji: '😌',
      valence: 0.7,
      energy: -0.3,
      tags: ['exercise'],
    },
    {
      id: '3',
      createdAt: '2026-12-22T22:00:00.000Z',
      moodId: 'anxious',
      label: 'Anxious',
      emoji: '😰',
      valence: -0.7,
      energy: 0.7,
      tags: ['screen_time'],
    },
    {
      id: '4',
      createdAt: '2026-12-21T23:00:00.000Z',
      moodId: 'overwhelmed',
      label: 'Overwhelmed',
      emoji: '🤯',
      valence: -0.8,
      energy: 0.8,
      tags: ['screen_time'],
    },
  ];
  const result = computeInsights(checkIns, { days: 30, now });
  assert.equal(result.hasEnoughData, true);
  assert.equal(result.tagImpacts.length, 2);
  assert.ok(result.observations.every((line) => line.includes('not causation')));
});

test('computeThoughtDelta calculates positive relief shift', () => {
  assert.equal(computeThoughtDelta(80, 45), 35);
  assert.equal(computeThoughtDelta(40, 55), -15);
});

test('buildSessionPrepSummary builds local Markdown summary for 7-day window', () => {
  const now = new Date('2026-12-24T12:00:00.000Z');
  const state = createDefaultState();
  state.checkIns.push({
    id: 'c1',
    createdAt: '2026-12-23T10:00:00.000Z',
    moodId: 'calm',
    label: 'Calm',
    emoji: '😌',
    valence: 0.7,
    energy: -0.4,
    intensity: 50,
    tags: ['outdoors'],
    note: '',
  });
  state.thoughtRecords.push({
    id: 't1',
    createdAt: '2026-12-22T10:00:00.000Z',
    situation: 'Big deadline',
    automaticThought: 'I will ruin everything',
    emotionLabel: 'Anxious',
    initialIntensity: 80,
    distortions: ['catastrophizing'],
    balancedReframe: 'I can break this into smaller steps.',
    finalIntensity: 40,
  });
  state.journalEntries.push({
    id: 'j1',
    createdAt: '2026-12-21T10:00:00.000Z',
    updatedAt: '2026-12-21T10:00:00.000Z',
    promptId: 'gratitude',
    title: 'Evening pause',
    body: 'Warm tea by the window helped me slow down.',
    tags: [],
  });

  const summary = buildSessionPrepSummary(state, { days: 7, now });
  assert.equal(summary.checkInCount, 1);
  assert.equal(summary.thoughtRecordCount, 1);
  assert.equal(summary.avgIntensityDrop, 40);
  assert.ok(summary.markdown.includes('Not a clinical diagnosis'));
  assert.ok(summary.markdown.includes('Catastrophizing'));
  assert.ok(summary.markdown.includes('Evening pause'));
});
