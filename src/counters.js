export function createCounters({ store, onChange }) {
  const counts = new Map();

  const set = (name, count) => {
    counts.set(name, count);
    onChange(name, count);
  };

  return {
    async load() {
      let items;
      try {
        items = await store.counters.list();
      } catch {
        return;
      }
      items.forEach(({ name, count }) => set(name, count));
    },

    // Otimista: mostra +1 na hora e desfaz só este clique se o banco recusar.
    async register(name) {
      set(name, (counts.get(name) ?? 0) + 1);
      try {
        await store.counters.increment(name);
      } catch {
        set(name, counts.get(name) - 1);
      }
    },
  };
}
