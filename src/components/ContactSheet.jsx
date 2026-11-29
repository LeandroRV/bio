import { useEffect, useId, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { field, glass, primaryButton } from './glass.js';

const EMPTY = { name: '', email: '', message: '' };
const FOCUSABLE = 'button, input, textarea, [href], [tabindex]:not([tabindex="-1"])';

export function ContactSheet({ open, onClose, store }) {
  const titleId = useId();
  const panelRef = useRef(null);
  const firstFieldRef = useRef(null);
  const [values, setValues] = useState(EMPTY);
  const [feedback, setFeedback] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    firstFieldRef.current?.focus();

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
        return;
      }
      if (event.key !== 'Tab') return;
      const items = [...panelRef.current.querySelectorAll(FOCUSABLE)].filter((el) => !el.disabled);
      const first = items[0];
      const last = items.at(-1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;

  const update = (key) => (event) => setValues((v) => ({ ...v, [key]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    const payload = {
      name: values.name.trim(),
      email: values.email.trim(),
      message: values.message.trim(),
    };
    if (!payload.name || !payload.email || !payload.message) {
      setFeedback({ kind: 'error', text: 'Preencha todos os campos.' });
      return;
    }

    setFeedback(null);
    setBusy(true);
    try {
      await store.contact.insert(payload);
      setValues(EMPTY);
      setFeedback({ kind: 'success', text: 'Mensagem enviada! Responderei em breve.' });
    } catch {
      setFeedback({ kind: 'error', text: 'Erro ao enviar. Tente novamente.' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6">
      <div
        aria-hidden="true"
        onClick={onClose}
        className="absolute inset-0 animate-fade-in bg-black/30 backdrop-blur-sm motion-reduce:animate-none"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`${glass} relative w-full max-w-md animate-sheet-in rounded-b-none p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:rounded-3xl motion-reduce:animate-none`}
      >
        <div
          aria-hidden="true"
          className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-zinc-300 sm:hidden dark:bg-zinc-600"
        />
        <div className="flex items-center justify-between gap-4">
          <h2 id={titleId} className="text-xl font-semibold tracking-tight">
            Formulário de contato
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="rounded-full bg-black/5 p-1.5 text-zinc-500 transition hover:bg-black/10 dark:bg-white/10 dark:text-zinc-300 dark:hover:bg-white/15"
          >
            <X size={18} strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={submit} noValidate className="mt-5 space-y-3">
          <input
            ref={firstFieldRef}
            type="text"
            aria-label="Seu nome"
            placeholder="Seu nome"
            maxLength={100}
            autoComplete="name"
            value={values.name}
            onChange={update('name')}
            className={field}
          />
          <input
            type="email"
            aria-label="Seu e-mail"
            placeholder="Seu e-mail"
            maxLength={200}
            autoComplete="email"
            value={values.email}
            onChange={update('email')}
            className={field}
          />
          <textarea
            aria-label="Sua mensagem"
            placeholder="Sua mensagem..."
            maxLength={1000}
            rows={4}
            value={values.message}
            onChange={update('message')}
            className={`${field} resize-none`}
          />
          <button type="submit" disabled={busy} className={`${primaryButton} w-full`}>
            {busy ? 'Enviando...' : 'Enviar mensagem'}
          </button>
          <p
            role="status"
            aria-live="polite"
            data-kind={feedback?.kind}
            className={`min-h-5 text-center text-[13px] ${
              feedback?.kind === 'error' ? 'text-red-500' : 'text-emerald-600 dark:text-emerald-400'
            }`}
          >
            {feedback?.text}
          </p>
        </form>
      </div>
    </div>
  );
}
