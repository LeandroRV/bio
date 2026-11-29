export function createMemoryStore({
  now = Date.now,
  retractWindowMs = 60_000,
  counters = {},
  posts: initialPosts = [],
} = {}) {
  const posts = [...initialPosts];
  const counts = new Map(Object.entries(counters));
  const contactMessages = [];
  const failing = new Set();
  let seq = posts.length;

  const guard = (op) => {
    if (failing.has(op)) throw new Error(`${op} failed`);
  };

  return {
    failOn: (op) => failing.add(op),
    recover: (op) => failing.delete(op),

    guestbook: {
      async list(limit) {
        guard('guestbook.list');
        return posts.slice().reverse().slice(0, limit);
      },

      async insert({ name, message }) {
        guard('guestbook.insert');
        const post = { id: ++seq, name, message, created_at: new Date(now()).toISOString() };
        posts.push(post);
        return post;
      },

      async remove(id) {
        guard('guestbook.remove');
        const index = posts.findIndex((p) => p.id === id);
        if (index === -1) return false;
        if (now() - Date.parse(posts[index].created_at) >= retractWindowMs) return false;
        posts.splice(index, 1);
        return true;
      },
    },

    counters: {
      async list() {
        guard('counters.list');
        return [...counts].map(([name, count]) => ({ name, count }));
      },

      async increment(name) {
        guard('counters.increment');
        if (counts.has(name)) counts.set(name, counts.get(name) + 1);
      },
    },

    contact: {
      messages: contactMessages,
      async insert(message) {
        guard('contact.insert');
        contactMessages.push(message);
      },
    },
  };
}
