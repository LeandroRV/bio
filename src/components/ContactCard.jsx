import { Mail } from 'lucide-react';
import { GlassCard } from './GlassCard.jsx';
import { primaryButton, sectionLabel } from './glass.js';

export function ContactCard({ onOpen, className = '' }) {
  return (
    <GlassCard
      className={`flex flex-col justify-between gap-6 ${className}`}
      aria-labelledby="contact-title"
    >
      <div>
        <h2 id="contact-title" className={sectionLabel}>
          Formulário de contato
        </h2>
        <span className="mt-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-apple-blue/10 text-apple-blue">
          <Mail size={22} strokeWidth={1.75} aria-hidden="true" />
        </span>
      </div>
      <button
        type="button"
        onClick={onOpen}
        aria-haspopup="dialog"
        className={`${primaryButton} w-full`}
      >
        Enviar mensagem
      </button>
    </GlassCard>
  );
}
