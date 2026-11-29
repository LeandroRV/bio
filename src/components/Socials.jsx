import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, MessageCircle } from 'lucide-react';
import { GlassCard } from './GlassCard.jsx';
import { sectionLabel } from './glass.js';
import { GithubIcon, InstagramIcon, LinkedinIcon } from './BrandIcons.jsx';
import { createCounters } from '../counters.js';

const LINKS = [
  {
    key: 'github',
    name: 'GitHub',
    handle: '@LeandroRV',
    href: 'https://github.com/LeandroRV',
    Icon: GithubIcon,
  },
  {
    key: 'linkedin',
    name: 'LinkedIn',
    handle: 'leandro-ribeiro-vieira',
    href: 'https://www.linkedin.com/in/leandro-ribeiro-vieira-88965a80/',
    Icon: LinkedinIcon,
  },
  {
    key: 'instagram',
    name: 'Instagram',
    handle: '@lrv_leandro',
    href: 'https://www.instagram.com/lrv_leandro/',
    Icon: InstagramIcon,
  },
  {
    key: 'whatsapp',
    name: 'WhatsApp',
    handle: 'Enviar mensagem',
    href: 'https://wa.me/+5548988118272',
    Icon: MessageCircle,
    highlight: true,
  },
];

const base =
  'group flex items-center gap-3 rounded-2xl border p-3 transition-all duration-200 active:scale-[0.98] motion-reduce:transition-none';
const normal =
  'border-black/5 bg-white/60 hover:bg-white dark:border-white/5 dark:bg-white/[0.04] dark:hover:bg-white/[0.08]';
const green = 'border-transparent bg-ios-green text-white hover:brightness-105';

export function Socials({ store, className = '' }) {
  const [counts, setCounts] = useState({});
  const counters = useMemo(
    () =>
      createCounters({
        store,
        onChange: (name, count) => setCounts((current) => ({ ...current, [name]: count })),
      }),
    [store],
  );

  useEffect(() => {
    counters.load();
  }, [counters]);

  return (
    <GlassCard className={className} aria-labelledby="socials-title">
      <h2 id="socials-title" className={sectionLabel}>
        Contato &amp; redes
      </h2>
      <nav className="mt-4 grid gap-3 sm:grid-cols-2" aria-label="Redes sociais e contato">
        {LINKS.map(({ key, name, handle, href, Icon, highlight }) => (
          <a
            key={key}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            data-track={key}
            onClick={() => counters.register(key)}
            className={`${base} ${highlight ? green : normal}`}
          >
            <span
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                highlight ? 'bg-white/20' : 'bg-black/[0.05] dark:bg-white/10'
              }`}
            >
              <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[15px] font-medium tracking-tight">{name}</span>
              <span
                className={`block truncate text-[13px] ${
                  highlight ? 'text-white/85' : 'text-zinc-500 dark:text-zinc-400'
                }`}
              >
                {handle}
              </span>
            </span>
            <span
              id={`count-${key}`}
              className={`text-[13px] tabular-nums ${highlight ? 'text-white/85' : 'text-zinc-400'}`}
              title="cliques"
            >
              {counts[key] ?? '—'}
            </span>
            <ArrowUpRight
              size={16}
              strokeWidth={1.75}
              aria-hidden="true"
              className="opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
            />
          </a>
        ))}
      </nav>
    </GlassCard>
  );
}
