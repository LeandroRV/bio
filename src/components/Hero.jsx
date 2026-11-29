import { MapPin } from 'lucide-react';
import { GlassCard } from './GlassCard.jsx';

export function Hero({ className = '' }) {
  return (
    <GlassCard
      className={`flex flex-col gap-5 sm:flex-row sm:items-center ${className}`}
      aria-labelledby="hero-name"
    >
      <img
        src={`${import.meta.env.BASE_URL}assets/images/avatar-leandro.jpg`}
        alt="Foto de Leandro Ribeiro Vieira"
        width="600"
        height="600"
        decoding="async"
        className="h-24 w-24 shrink-0 rounded-full border-4 border-white/80 object-cover shadow-[0_14px_40px_-12px_rgba(0,0,0,0.45)] ring-1 ring-black/5 sm:h-28 sm:w-28"
      />
      <div className="min-w-0">
        <h1 id="hero-name" className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Leandro Ribeiro Vieira
        </h1>
        <p className="mt-1 text-[15px] tracking-tight text-zinc-500">
          Analista de Sistemas · Engenheiro de Software
        </p>
        <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-zinc-500">
          <MapPin size={14} strokeWidth={1.75} aria-hidden="true" />
          Florianópolis · SC
        </p>
      </div>
    </GlassCard>
  );
}
