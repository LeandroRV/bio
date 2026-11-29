export function createSupabaseStore(sb) {
  return {
    guestbook: {
      async list(limit) {
        const { data, error } = await sb
          .from('guestbook')
          .select('id, name, message, created_at')
          .order('created_at', { ascending: false })
          .limit(limit);
        if (error) throw error;
        return data ?? [];
      },

      async insert({ name, message }) {
        const { data, error } = await sb
          .from('guestbook')
          .insert({ name, message })
          .select()
          .single();
        if (error || !data) throw error ?? new Error('insert returned no row');
        return data;
      },

      // O RLS devolve sucesso com zero linhas quando a janela de retirada acabou.
      async remove(id) {
        const { data, error } = await sb.from('guestbook').delete().eq('id', id).select('id');
        if (error) throw error;
        return (data ?? []).length > 0;
      },
    },

    counters: {
      async list() {
        const { data, error } = await sb.from('click_counters').select('button_name, count');
        if (error) throw error;
        return (data ?? []).map(({ button_name, count }) => ({ name: button_name, count }));
      },

      async increment(name) {
        const { error } = await sb.rpc('increment_click', { btn: name });
        if (error) throw error;
      },
    },

    contact: {
      async insert({ name, email, message }) {
        const { error } = await sb.from('contact_messages').insert({ name, email, message });
        if (error) throw error;
      },
    },
  };
}
