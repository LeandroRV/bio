import { test } from 'vitest';
import assert from 'node:assert/strict';
import { createGuestbook } from '../src/guestbook.js';
import { createMemoryStore } from '../src/memory-store.js';

function setup() {
  const clock = { t: Date.parse('2026-01-10T12:00:00Z') };
  const now = () => clock.t;
  const store = createMemoryStore({ now });
  const guestbook = createGuestbook({ store, now, listLimit: 3 });
  return { clock, store, guestbook };
}

test('list devolve os recados mais novos primeiro e respeita o limite', async () => {
  const { guestbook, clock } = setup();
  for (const text of ['a', 'b', 'c', 'd']) {
    await guestbook.publish('Ana', text);
    clock.t += 1000;
  }
  const { ok, posts } = await guestbook.list();
  assert.equal(ok, true);
  assert.deepEqual(
    posts.map((p) => p.message),
    ['d', 'c', 'b'],
  );
});

test('publish recusa nome ou recado vazio sem chamar o store', async () => {
  const { guestbook, store } = setup();
  store.failOn('guestbook.insert');
  assert.deepEqual(await guestbook.publish('  ', 'oi'), { ok: false, reason: 'empty' });
  assert.deepEqual(await guestbook.publish('Ana', ''), { ok: false, reason: 'empty' });
});

test('publish remove espaços e informa até quando o recado pode ser retirado', async () => {
  const { guestbook, clock } = setup();
  const result = await guestbook.publish('  Ana ', ' oi ');
  assert.equal(result.ok, true);
  assert.equal(result.post.name, 'Ana');
  assert.equal(result.post.message, 'oi');
  assert.equal(result.retractableUntil, clock.t + 60_000);
});

test('publish informa falha do store', async () => {
  const { guestbook, store } = setup();
  store.failOn('guestbook.insert');
  assert.deepEqual(await guestbook.publish('Ana', 'oi'), { ok: false, reason: 'failed' });
});

test('retract dentro da janela remove o recado', async () => {
  const { guestbook, clock } = setup();
  const { post } = await guestbook.publish('Ana', 'oi');
  clock.t += 59_000;
  assert.deepEqual(await guestbook.retract(post.id), { ok: true });
  assert.deepEqual((await guestbook.list()).posts, []);
});

test('retract depois da janela é recusado e o recado permanece', async () => {
  const { guestbook, clock } = setup();
  const { post } = await guestbook.publish('Ana', 'oi');
  clock.t += 60_000;
  assert.deepEqual(await guestbook.retract(post.id), { ok: false, reason: 'expired' });
  assert.equal((await guestbook.list()).posts.length, 1);
});

test('retract de recado inexistente conta como expirado', async () => {
  const { guestbook } = setup();
  assert.deepEqual(await guestbook.retract(999), { ok: false, reason: 'expired' });
});

test('retract e list informam falha do store', async () => {
  const { guestbook, store } = setup();
  store.failOn('guestbook.remove');
  store.failOn('guestbook.list');
  assert.deepEqual(await guestbook.retract(1), { ok: false, reason: 'failed' });
  assert.deepEqual(await guestbook.list(), { ok: false, reason: 'failed', posts: [] });
});
