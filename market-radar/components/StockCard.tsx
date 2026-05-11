import { StockBrief, StockLabel } from '@/lib/types';

const LABEL = {
  research: {
    ring: 'ring-emerald-500/25',
    bg: 'bg-emerald-500/10',
    text: 'text-emerald-400',
    badge: 'bg-emerald-500/20 text-emerald-300 ring-emerald-500/30',
    bar: 'bg-emerald-500',
    icon: (
      <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
      </svg>
    ),
    label: 'RESEARCH',
  },
  watch: {
    ring: 'ring-amber-500/25',
    bg: 'bg-amber-500/10',
    text: 'text-amber-400',
    badge: 'bg-amber-500/20 text-amber-300 ring-amber-500/30',
    bar: 'bg-amber-500',
    icon: (
      <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" />
      </svg>
    ),
    label: 'WATCH',
  },
  avoid: {
    ring: 'ring-red-500/25',
    bg: 'bg-red-500/10',
    text: 'text-red-400',
    badge: 'bg-red-500/20 text-red-300 ring-red-500/30',
    bar: 'bg-red-500',
    icon: (
      <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" /><line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
      </svg>
    ),
    label: 'AVOID',
  },
} satisfies Record<StockLabel, unknown>;

function fmt(n: number) {
  return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function fmtMcap(mcapM: number) {
  if (mcapM >= 1_000_000) return `$${(mcapM / 1_000_000).toFixed(1)}T`;
  if (mcapM >= 1_000) return `$${(mcapM / 1_000).toFixed(1)}B`;
  return `$${mcapM.toFixed(0)}M`;
}

interface Props {
  stock: StockBrief;
  rank: number;
}

export function StockCard({ stock, rank }: Props) {
  const cfg = LABEL[stock.label] ?? LABEL.watch;
  const isUp = stock.priceChangePct >= 0;

  return (
    <article
      className={`rounded-2xl border border-white/[0.07] bg-[#13131a] ring-1 ${cfg.ring} p-5 space-y-4`}
    >
      {/* ── Top row: rank + ticker + price ── */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 text-base font-black text-white/15 tabular-nums">
            {rank}
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-extrabold tracking-tight text-white">
                {stock.ticker}
              </h2>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ring-1 ${cfg.badge}`}
              >
                {cfg.icon}
                {cfg.label}
              </span>
            </div>
            <p className="mt-0.5 truncate text-sm text-gray-400">{stock.companyName}</p>
          </div>
        </div>

        <div className="shrink-0 text-right">
          <p className="text-lg font-bold text-white">${fmt(stock.currentPrice)}</p>
          <p
            className={`text-sm font-semibold tabular-nums ${
              isUp ? 'text-emerald-400' : 'text-red-400'
            }`}
          >
            {isUp ? '▲' : '▼'} {Math.abs(stock.priceChangePct).toFixed(2)}%
          </p>
        </div>
      </div>

      {/* ── Meta pills ── */}
      <div className="flex flex-wrap gap-1.5">
        <span className="rounded-full bg-white/[0.05] px-2.5 py-1 text-[11px] text-gray-400">
          {stock.sector}
        </span>
        <span className="rounded-full bg-white/[0.05] px-2.5 py-1 text-[11px] text-gray-400">
          {fmtMcap(stock.marketCap)} mkt cap
        </span>
        <span className="rounded-full bg-white/[0.05] px-2.5 py-1 text-[11px] text-gray-400">
          {stock.newsCount} article{stock.newsCount !== 1 ? 's' : ''}
        </span>
        <span className="rounded-full bg-white/[0.05] px-2.5 py-1 text-[11px] text-gray-400">
          score {stock.totalScore}/80
        </span>
      </div>

      {/* ── Why it surfaced ── */}
      <div className={`rounded-xl p-3.5 ${cfg.bg}`}>
        <p className={`mb-1.5 text-[10px] font-bold uppercase tracking-widest ${cfg.text}`}>
          Why it surfaced
        </p>
        <p className="text-sm leading-relaxed text-gray-200">{stock.whySurfaced}</p>
      </div>

      {/* ── Bull / Bear ── */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-xl bg-white/[0.04] p-3.5">
          <p className="mb-1.5 text-[10px] font-bold uppercase tracking-widest text-emerald-400">
            Bull Case
          </p>
          <p className="text-sm leading-relaxed text-gray-300">{stock.bullCase}</p>
        </div>
        <div className="rounded-xl bg-white/[0.04] p-3.5">
          <p className="mb-1.5 text-[10px] font-bold uppercase tracking-widest text-red-400">
            Bear Case
          </p>
          <p className="text-sm leading-relaxed text-gray-300">{stock.bearCase}</p>
        </div>
      </div>

      {/* ── Confidence bar ── */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <p className="text-[10px] font-bold uppercase tracking-widest text-gray-600">
            Research Confidence
          </p>
          <p className={`text-sm font-bold tabular-nums ${cfg.text}`}>
            {stock.confidenceScore}
            <span className="text-xs font-normal text-gray-600">/100</span>
          </p>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.07]">
          <div
            className={`h-full rounded-full ${cfg.bar} transition-[width] duration-700 ease-out`}
            style={{ width: `${stock.confidenceScore}%` }}
          />
        </div>
      </div>

      {/* ── Disclaimer ── */}
      <p className="text-[11px] italic text-gray-700">
        Not financial advice — this is a research starting point only. Conduct your own due diligence.
      </p>
    </article>
  );
}
