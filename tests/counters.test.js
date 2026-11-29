import { test } from 'vitest';
import assert from 'node:assert/strict';
import { createCounters } from '../src/counters.js';
import { createMemoryStore } from '../src/memory-store.js';

function setup(initial = { github: 12 }) {
  const store = createMemoryStore({ counters: initial });
  const changes = [];
  const counters = createCounters({
    store,
    onChange: (name, count) => changes.push([name, count]),
  });
  return { store, counters, changes };
}

test('load publica a contagem de cada botão', async () => {
  const { counters, changes } = setup({ github: 12, linkedin: 0 });
  await counters.load();
  assert.deepEqual(changes, [
    ['github', 12],
    ['linkedin', 0],
  ]);
});

test('load com falha não publica nada', async () => {
  const { counters, changes, store } = setup();
  store.failOn('counters.list');
  await counters.load();
  assert.deepEqual(changes, []);
});

test('register soma 1 e mantém quando o banco registra', async () => {
  const { counters, changes, store } = setup();
  await counters.load();
  await counters.register('github');
  assert.deepEqual(changes.at(-1), ['github', 13]);
  assert.deepEqual(await store.counters.list(), [{ name: 'github', count: 13 }]);
});

test('register reverte quando o banco falha', async () => {
  const { counters, changes, store } = setup();
  await counters.load();
  store.failOn('counters.increment');
  await counters.register('github');
  assert.deepEqual(changes.slice(1), [
    ['github', 13],
    ['github', 12],
  ]);
});

test('register antes do load começa do zero', async () => {
  const { counters, changes } = setup();
  await counters.register('github');
  assert.deepEqual(changes, [['github', 1]]);
});

test('cliques simultâneos: só o clique que falhou é desfeito', async () => {
  const pending = [];
  const store = {
    counters: {
      list: async () => [{ name: 'github', count: 12 }],
      increment: () => new Promise((resolve, reject) => pending.push({ resolve, reject })),
    },
  };
  const changes = [];
  const counters = createCounters({ store, onChange: (n, c) => changes.push(c) });
  await counters.load();
  const first = counters.register('github');
  const second = counters.register('github');
  pending[0].reject(new Error('rede'));
  pending[1].resolve();
  await Promise.all([first, second]);
  assert.deepEqual(changes, [12, 13, 14, 13]);
});
