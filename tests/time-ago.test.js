import { test } from 'vitest';
import assert from 'node:assert/strict';
import { timeAgo } from '../src/time-ago.js';

test('timeAgo formata intervalos', () => {
  const now = Date.parse('2026-01-10T12:00:00Z');
  const ago = (s) => new Date(now - s * 1000).toISOString();
  assert.equal(timeAgo(ago(30), now), 'agora');
  assert.equal(timeAgo(ago(5 * 60), now), '5 min atrás');
  assert.equal(timeAgo(ago(3 * 3600), now), '3h atrás');
  assert.equal(timeAgo(ago(2 * 86400), now), '2d atrás');
});
