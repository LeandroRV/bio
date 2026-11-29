import { MapPin } from 'lucide-react';
import { GlassCard } from './GlassCard.jsx';

export function Hero({ className = '' }) {
  return (
    <GlassCard className={`flex flex-col gap-5 ${className}`} aria-labelledby="hero-name">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <img
          src="/assets/images/avatar-leandro.jpg"
          alt="Foto de Leandro Ribeiro Vieira"
          width="600"
          height="600"
          decoding="async"
          className="h-24 w-24 shrink-0 rounded-full border-4 border-white/80 object-cover shadow-[0_14px_40px_-12px_rgba(0,0,0,0.45)] ring-1 ring-black/5 sm:h-28 sm:w-28 dark:border-white/10 dark:ring-white/10"
        />
        <div className="min-w-0">
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300">
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ios-green opacity-75 motion-reduce:animate-none" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-ios-green" />
            </span>
            Disponível para projetos
          </span>
          <h1 id="hero-name" className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
            Leandro Ribeiro Vieira
          </h1>
          <p className="mt-1 text-[15px] tracking-tight text-zinc-500 dark:text-zinc-400">
            Analista de Sistemas · Engenheiro de Software
          </p>
          <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-zinc-500 dark:text-zinc-400">
            <MapPin size={14} strokeWidth={1.75} aria-hidden="true" />
            Florianópolis · SC
          </p>
        </div>
      </div>
      <p className="rounded-2xl bg-black/[0.03] px-4 py-3 text-[15px] leading-relaxed text-zinc-700 dark:bg-white/[0.06] dark:text-zinc-300">
        construindo sistemas que desconectam pessoas de processos.
      </p>
    </GlassCard>
  );
}
