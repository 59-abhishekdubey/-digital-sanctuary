import test from 'node:test';
import assert from 'node:assert/strict';
import { computeGamification } from '../src/services/gamification.js';
import { getSanctuaryLevel } from '../src/data/sanctuaryWorld.js';
import {
  buildHeatmapDays,
  computeMoodArchetype,
} from '../src/services/insightsEngine.js';
import { createDefaultState, normalizeState } from '../src/services/storage.js';

test('getSanctuaryLevel progresses smoothly from Quiet Clearing to Starlight Haven', () => {
  assert.equal(getSanctuaryLevel(0).name, 'Quiet Clearing');
  assert.equal(getSanctuaryLevel(40).name, 'Sprout Hollow');
  assert.equal(getSanctuaryLevel(100).name, 'Sunlit Grove');
  assert.equal(getSanctuaryLevel(250).name, 'Starlight Haven');
  assert.equal(getSanctuaryLevel(250).progress, 100);
});

test('computeGamification awards Dewdrops, unlocks Discovery Cards, and honors Rest Days', () => {
  const state = createDefaultState();
  state.checkIns.push(
    { id: '1', createdAt: '2026-12-24T10:00:00.000Z', moodId: 'calm', valence: 0.7, energy: -0.4 },
    { id: '2', createdAt: '2026-12-23T10:00:00.000Z', moodId: 'calm', valence: 0.7, energy: -0.4 },
    { id: '3', createdAt: '2026-12-22T10:00:00.000Z', moodId: 'calm', valence: 0.7, energy: -0.4 },
    { id: '4', createdAt: '2026-12-21T10:00:00.000Z', moodId: 'calm', valence: 0.7, energy: -0.4 }
  );
  state.thoughtRecords.push({
    id: 't1',
    createdAt: '2026-12-24T11:00:00.000Z',
    situation: 'Study',
    automaticThought: 'Too behind',
    emotionLabel: 'Overwhelmed',
    initialIntensity: 70,
    distortions: ['all-or-nothing'],
    balancedReframe: 'One tiny step works.',
    finalIntensity: 40,
  });
  state.care.restDays.push('2026-12-20');

  const game = computeGamification(state);
  // 4*10 + 18 + 10 rest = 68
  assert.equal(game.dewdrops, 68);
  assert.equal(game.levelInfo.name, 'Sprout Hollow');
  assert.equal(game.cards.find((c) => c.id === 'first-ripple')?.unlocked, true);
  assert.equal(game.cards.find((c) => c.id === 'pattern-spotter')?.unlocked, true);
  assert.equal(game.cards.find((c) => c.id === 'cloud-spotter')?.unlocked, true);
  assert.equal(game.cards.find((c) => c.id === 'night-owl-calm')?.unlocked, true);
  assert.equal(game.cards.find((c) => c.id === 'sunlit-keeper')?.unlocked, false);
});

test('Iteration 1 saved state migrates seamlessly to Iteration 2 schema', () => {
  const legacyV1 = {
    schemaVersion: 1,
    profile: { displayName: 'Abhishek', theme: 'dark', palette: 'sage' },
    checkIns: [
      {
        id: 'old1',
        createdAt: '2026-12-20T09:00:00.000Z',
        moodId: 'calm',
        label: 'Calm',
        emoji: '😌',
        valence: 0.7,
        energy: -0.4,
        intensity: 50,
        tags: ['sleep'],
        note: 'Legacy check-in',
      },
    ],
    journalEntries: [
      {
        id: 'jold1',
        createdAt: '2026-12-20T10:00:00.000Z',
        title: 'Old note',
        body: 'Still preserved cleanly.',
      },
    ],
  };

  const migrated = normalizeState(legacyV1);
  assert.equal(migrated.checkIns.length, 1);
  assert.equal(migrated.checkIns[0].weatherId, '');
  assert.equal(migrated.journalEntries.length, 1);
  assert.equal(migrated.journalEntries[0].body, 'Still preserved cleanly.');
  assert.deepEqual(migrated.journalEntries[0].selections, {});
  assert.equal(migrated.gamification.bonusDewdrops, 0);
});

test('computeMoodArchetype stays playful and gates below 3 check-ins', () => {
  assert.equal(computeMoodArchetype([]).unlocked, false);
  const bright = computeMoodArchetype([
    { createdAt: '2026-12-24T09:00:00.000Z', valence: 0.8, energy: 0.6 },
    { createdAt: '2026-12-23T10:00:00.000Z', valence: 0.7, energy: 0.4 },
    { createdAt: '2026-12-22T11:00:00.000Z', valence: 0.6, energy: 0.5 },
  ]);
  assert.equal(bright.unlocked, true);
  assert.equal(bright.title, 'Sunlit Momentum Maker');
});

test('buildHeatmapDays returns exact 28-day tile series with matched counts', () => {
  const now = new Date('2026-12-24T12:00:00.000Z');
  const days = buildHeatmapDays(
    [{ id: '1', createdAt: '2026-12-24T09:00:00.000Z', valence: 0.7, energy: 0.2, emoji: '😌', label: 'Calm' }],
    [{ id: 'j1', createdAt: '2026-12-24T10:00:00.000Z', title: 'Day Card', selections: {} }],
    28,
    now
  );
  assert.equal(days.length, 28);
  const todayTile = days[days.length - 1];
  assert.equal(todayTile.checkInCount, 1);
  assert.equal(todayTile.journalCount, 1);
  assert.equal(todayTile.emoji, '😌');
});
