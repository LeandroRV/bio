import { GlassCard } from './GlassCard.jsx';
import { sectionLabel } from './glass.js';

const STACK = ['SQL Server', 'Azure DevOps', 'REST APIs'];

export function StackCard({ className = '' }) {
  return (
    <GlassCard className={className} aria-labelledby="stack-title">
      <h2 id="stack-title" className={sectionLabel}>
        Stack principal
      </h2>
      <ul className="mt-4 flex flex-wrap gap-2" aria-label="Tecnologias principais">
        {STACK.map((item) => (
          <li
            key={item}
            className="rounded-full border border-black/5 bg-black/[0.04] px-3.5 py-1.5 text-sm font-medium tracking-tight text-zinc-800 dark:border-white/5 dark:bg-white/[0.08] dark:text-zinc-200"
          >
            {item}
          </li>
        ))}
      </ul>
    </GlassCard>
  );
}
