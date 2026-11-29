import { test } from 'vitest';
import assert from 'node:assert/strict';
import { createSupabaseStore } from '../src/store.js';

function fakeClient(result) {
  const calls = [];
  const chain = new Proxy(
    {},
    {
      get(_, method) {
        if (method === 'then') return (resolve) => resolve(result);
        return (...args) => {
          calls.push([method, ...args]);
          return chain;
        };
      },
    },
  );
  return { client: { from: (table) => (calls.push(['from', table]), chain) }, calls };
}

test('remove devolve false quando o RLS apaga zero linhas (sem erro)', async () => {
  const { client, calls } = fakeClient({ data: [], error: null });
  assert.equal(await createSupabaseStore(client).guestbook.remove('x'), false);
  assert.ok(
    calls.some(([m]) => m === 'select'),
    'precisa pedir as linhas apagadas',
  );
});

test('remove devolve true quando apagou a linha', async () => {
  const { client } = fakeClient({ data: [{ id: 'x' }], error: null });
  assert.equal(await createSupabaseStore(client).guestbook.remove('x'), true);
});

test('remove e list lançam quando o Supabase devolve erro', async () => {
  const { client } = fakeClient({ data: null, error: new Error('rede') });
  const store = createSupabaseStore(client);
  await assert.rejects(store.guestbook.remove('x'), /rede/);
  await assert.rejects(store.guestbook.list(30), /rede/);
});

test('insert lança quando não volta nenhuma linha', async () => {
  const { client } = fakeClient({ data: null, error: null });
  await assert.rejects(createSupabaseStore(client).guestbook.insert({ name: 'a', message: 'b' }));
});

test('list normaliza data nulo para lista vazia', async () => {
  const { client } = fakeClient({ data: null, error: null });
  assert.deepEqual(await createSupabaseStore(client).guestbook.list(30), []);
});

test('counters.list renomeia button_name para name', async () => {
  const { client } = fakeClient({ data: [{ button_name: 'github', count: 3 }], error: null });
  assert.deepEqual(await createSupabaseStore(client).counters.list(), [
    { name: 'github', count: 3 },
  ]);
});

test('counters.increment chama o RPC e lança quando ele devolve erro', async () => {
  const calls = [];
  const ok = { rpc: async (...args) => (calls.push(args), { error: null }) };
  await createSupabaseStore(ok).counters.increment('github');
  assert.deepEqual(calls, [['increment_click', { btn: 'github' }]]);

  const failing = { rpc: async () => ({ error: new Error('rpc') }) };
  await assert.rejects(createSupabaseStore(failing).counters.increment('github'), /rpc/);
});

test('contact.insert grava os três campos e lança em erro', async () => {
  const { client, calls } = fakeClient({ error: null });
  await createSupabaseStore(client).contact.insert({ name: 'a', email: 'b', message: 'c' });
  assert.deepEqual(calls, [
    ['from', 'contact_messages'],
    ['insert', { name: 'a', email: 'b', message: 'c' }],
  ]);

  const failing = fakeClient({ error: new Error('rls') });
  await assert.rejects(
    createSupabaseStore(failing.client).contact.insert({ name: 'a', email: 'b', message: 'c' }),
    /rls/,
  );
});
