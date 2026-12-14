export default function GlobalLoading() {
  return (
    <div className="mx-auto max-w-md space-y-4 px-4 pt-6">
      <div className="flex items-center gap-3">
        <div className="h-11 w-11 animate-pulse rounded-full bg-brand-light" />
        <div className="space-y-2">
          <div className="h-4 w-32 animate-pulse rounded-lg bg-brand-light" />
          <div className="h-3 w-24 animate-pulse rounded-lg bg-fujing-surfaceSecondary" />
        </div>
      </div>
      <div className="h-44 animate-pulse rounded-[24px] bg-brand-light/70" />
      <div className="grid grid-cols-4 gap-3">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="h-20 animate-pulse rounded-2xl bg-white/80" />
        ))}
      </div>
      <div className="h-28 animate-pulse rounded-[22px] bg-white/80" />
    </div>
  );
}
