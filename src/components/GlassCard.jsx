import { glass, tactile } from './glass.js';

export function GlassCard({ className = '', children, ...props }) {
  return (
    <section className={`${glass} ${tactile} p-6 ${className}`} {...props}>
      {children}
    </section>
  );
}
