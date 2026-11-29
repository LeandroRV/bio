export function AmbientBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute -top-48 -left-40 h-[36rem] w-[36rem] rounded-full bg-sky-300/25 blur-3xl dark:bg-sky-500/15" />
      <div className="absolute top-1/3 -right-48 h-[32rem] w-[32rem] rounded-full bg-violet-300/20 blur-3xl dark:bg-violet-600/15" />
      <div className="absolute -bottom-48 left-1/4 h-[30rem] w-[30rem] rounded-full bg-emerald-200/20 blur-3xl dark:bg-emerald-500/10" />
    </div>
  );
}
