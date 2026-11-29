import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { ChevronDown, PenLine } from 'lucide-react';
import { GlassCard } from './GlassCard.jsx';
import { field, primaryButton, sectionLabel } from './glass.js';
import { timeAgo } from '../time-ago.js';

const notify = (message) => window.alert(message);

export function Guestbook({ guestbook, className = '' }) {
  const drawerId = useId();
  const nameRef = useRef(null);
  const [posts, setPosts] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [own, setOwn] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [now, setNow] = useState(Date.now);

  const load = useCallback(async () => {
    const result = await guestbook.list();
    setPosts(result.posts);
  }, [guestbook]);

  useEffect(() => {
    let active = true;
    guestbook.list().then((result) => {
      if (active) setPosts(result.posts);
    });
    return () => {
      active = false;
    };
  }, [guestbook]);

  useEffect(() => {
    if (drawerOpen) nameRef.current?.focus({ preventScroll: true });
  }, [drawerOpen]);

  useEffect(() => {
    if (!own) return undefined;
    const timer = setInterval(() => {
      const t = Date.now();
      if (t >= own.until) setOwn(null);
      else setNow(t);
    }, 1000);
    return () => clearInterval(timer);
  }, [own]);

  const publish = async (event) => {
    event.preventDefault();
    if (!name.trim() || !message.trim()) {
      notify('Preencha nome e recado antes de publicar.');
      return;
    }

    setBusy(true);
    const result = await guestbook.publish(name, message);
    setBusy(false);

    if (!result.ok) {
      notify('Erro ao publicar. Tente novamente.');
      return;
    }

    setName('');
    setMessage('');
    setDrawerOpen(false);
    await load();
    setNow(Date.now());
    setOwn({ id: result.post.id, until: result.retractableUntil });
  };

  const retract = async (id) => {
    setDeleting(true);
    const result = await guestbook.retract(id);
    setDeleting(false);

    if (result.ok) {
      setOwn(null);
      setPosts((current) => current.filter((p) => p.id !== id));
      return;
    }
    if (result.reason === 'expired') setOwn(null);
    notify('Tempo esgotado para deletar.');
  };

  const remaining = own ? Math.ceil((own.until - now) / 1000) : 0;

  return (
    <GlassCard className={className} aria-labelledby="guestbook-title">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="guestbook-title" className={sectionLabel}>
          Mural de mensagens
        </h2>
        <button
          type="button"
          onClick={() => setDrawerOpen((v) => !v)}
          aria-expanded={drawerOpen}
          aria-controls={drawerId}
          className="inline-flex items-center gap-1.5 rounded-full bg-apple-blue/10 px-4 py-2 text-sm font-medium text-apple-blue transition hover:bg-apple-blue/15 active:scale-[0.98] dark:bg-apple-blue/20"
        >
          <PenLine size={15} strokeWidth={1.75} aria-hidden="true" />
          Deixar recado
          <ChevronDown
            size={15}
            strokeWidth={1.75}
            aria-hidden="true"
            className={`transition-transform duration-300 ${drawerOpen ? 'rotate-180' : ''}`}
          />
        </button>
      </div>

      <div
        id={drawerId}
        inert={!drawerOpen}
        className={`grid transition-[grid-template-rows] duration-300 ease-ios motion-reduce:transition-none ${
          drawerOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
        }`}
      >
        {/* overflow-clip não cria contêiner rolável: focar um campo durante a animação não o desloca. */}
        <div className="overflow-clip">
          <form onSubmit={publish} noValidate className="-mx-1 space-y-3 px-1 pt-4 pb-4">
            <input
              ref={nameRef}
              type="text"
              aria-label="Seu nome"
              placeholder="Seu nome"
              maxLength={100}
              autoComplete="off"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={field}
            />
            <textarea
              aria-label="Seu recado"
              placeholder="Deixe um recado..."
              maxLength={500}
              rows={2}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className={`${field} resize-none`}
            />
            <div className="flex flex-col-reverse items-stretch gap-2 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[12px] text-zinc-500 dark:text-zinc-400">
                Você terá 60 segundos para deletar após publicar.
              </p>
              <button type="submit" disabled={busy} className={primaryButton}>
                {busy ? 'Publicando...' : 'Publicar recado'}
              </button>
            </div>
          </form>
        </div>
      </div>

      <div className="mt-5" aria-live="polite">
        {posts === null && (
          <p className="text-sm text-zinc-500 dark:text-zinc-400">Carregando recados...</p>
        )}
        {posts?.length === 0 && (
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Nenhum recado ainda. Seja o primeiro!
          </p>
        )}
        {posts?.length > 0 && (
          <ul className="grid gap-3 sm:grid-cols-2" aria-label="Recados">
            {posts.map((post) => (
              <li
                key={post.id}
                data-post-id={post.id}
                className="rounded-2xl border border-black/5 bg-white/55 p-4 backdrop-blur-xl dark:border-white/5 dark:bg-white/[0.04]"
              >
                <div className="flex items-baseline justify-between gap-3">
                  <span className="truncate text-[14px] font-medium tracking-tight">
                    {post.name}
                  </span>
                  <span className="shrink-0 text-[12px] text-zinc-400">
                    {timeAgo(post.created_at)}
                  </span>
                </div>
                <p className="mt-1 break-words text-[14px] leading-relaxed text-zinc-700 dark:text-zinc-300">
                  {post.message}
                </p>
                {own?.id === post.id && remaining > 0 && (
                  <button
                    type="button"
                    disabled={deleting}
                    onClick={() => retract(post.id)}
                    className="mt-3 rounded-full border border-red-500/30 px-3 py-1 text-[12px] font-medium text-red-500 transition hover:bg-red-500/10 disabled:opacity-60"
                  >
                    Deletar ({remaining}s)
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </GlassCard>
  );
}
