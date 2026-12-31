import { test } from 'node:test';
import assert from 'node:assert/strict';
import { streaks } from './activity.mjs';

const yearEnd = new Map([['2025-12-31', 3], ['2026-01-01', 2], ['2026-01-02', 0]]);
test('activity on both sides of New Year is one streak', () => {
  const stats = streaks(yearEnd,'2026-01-01');
  assert.equal(stats.current,2);
  assert.equal(stats.total,5);
  assert.equal(stats.longest,2);
});
test('a quiet morning still counts yesterday, a full gap ends the streak', () => {
  assert.equal(streaks(yearEnd,'2026-01-02').current,2);
  assert.equal(streaks(yearEnd,'2026-01-03').current,0);
});
test('counts separate runs, including leap day', () => {
  const stats = streaks(new Map([['2024-02-28',1],['2024-02-29',1],['2024-03-01',3],['2024-03-05',2]]),'2024-03-05');
  assert.equal(stats.longest,3);
  assert.equal(stats.current,1);
  assert.equal(stats.bestEnd,'2024-03-01');
});
test('empty and future dates give no streak', () => {
  assert.equal(streaks(new Map(),'2025-04-02').longest,0);
  assert.equal(streaks(yearEnd,'2025-12-30').current,0);
});
