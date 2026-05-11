function SkeletonCard() {
  return (
    <div className="animate-pulse space-y-4 rounded-2xl border border-white/[0.06] bg-[#13131a] p-5">
      {/* header row */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="h-5 w-5 rounded bg-white/5" />
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="h-5 w-16 rounded bg-white/5" />
              <div className="h-4 w-20 rounded-full bg-white/5" />
            </div>
            <div className="h-3 w-36 rounded bg-white/5" />
          </div>
        </div>
        <div className="space-y-2 text-right">
          <div className="ml-auto h-5 w-16 rounded bg-white/5" />
          <div className="ml-auto h-3 w-10 rounded bg-white/5" />
        </div>
      </div>

      {/* pills */}
      <div className="flex gap-2">
        {[52, 64, 40].map((w) => (
          <div key={w} className={`h-6 w-${w < 50 ? 10 : w < 60 ? 14 : 16} rounded-full bg-white/5`} />
        ))}
      </div>

      {/* why surfaced */}
      <div className="space-y-2 rounded-xl bg-white/[0.03] p-3">
        <div className="h-3 w-24 rounded bg-white/5" />
        <div className="h-3 w-full rounded bg-white/5" />
        <div className="h-3 w-4/5 rounded bg-white/5" />
      </div>

      {/* bull / bear */}
      <div className="grid grid-cols-2 gap-3">
        {[0, 1].map((i) => (
          <div key={i} className="space-y-2 rounded-xl bg-white/[0.03] p-3">
            <div className="h-3 w-16 rounded bg-white/5" />
            <div className="h-3 w-full rounded bg-white/5" />
            <div className="h-3 w-3/4 rounded bg-white/5" />
          </div>
        ))}
      </div>

      {/* confidence bar */}
      <div className="space-y-2">
        <div className="flex justify-between">
          <div className="h-3 w-28 rounded bg-white/5" />
          <div className="h-3 w-12 rounded bg-white/5" />
        </div>
        <div className="h-1.5 rounded-full bg-white/5" />
      </div>
    </div>
  );
}

export function LoadingState() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 5 }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
      <div className="pt-2 text-center">
        <p className="text-sm text-gray-500">Scanning market data &amp; generating briefings…</p>
        <p className="mt-1 text-xs text-gray-700">First run may take 30–60 seconds</p>
      </div>
    </div>
  );
}
