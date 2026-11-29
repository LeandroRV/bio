const DEFAULT_RETRACT_WINDOW_SECONDS = 60;
const DEFAULT_LIST_LIMIT = 30;

export function createGuestbook({
  store,
  now = Date.now,
  retractWindowSeconds = DEFAULT_RETRACT_WINDOW_SECONDS,
  listLimit = DEFAULT_LIST_LIMIT,
}) {
  return {
    async list() {
      try {
        return { ok: true, posts: await store.guestbook.list(listLimit) };
      } catch {
        return { ok: false, reason: 'failed', posts: [] };
      }
    },

    async publish(name, message) {
      const cleanName = name.trim();
      const cleanMessage = message.trim();
      if (!cleanName || !cleanMessage) return { ok: false, reason: 'empty' };

      try {
        const post = await store.guestbook.insert({ name: cleanName, message: cleanMessage });
        return { ok: true, post, retractableUntil: now() + retractWindowSeconds * 1000 };
      } catch {
        return { ok: false, reason: 'failed' };
      }
    },

    async retract(id) {
      try {
        return (await store.guestbook.remove(id)) ? { ok: true } : { ok: false, reason: 'expired' };
      } catch {
        return { ok: false, reason: 'failed' };
      }
    },
  };
}
