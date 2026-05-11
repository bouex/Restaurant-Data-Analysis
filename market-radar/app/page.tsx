'use client';

import { useCallback, useEffect, useState } from 'react';
import { Header } from '@/components/Header';
import { StockCard } from '@/components/StockCard';
import { LoadingState } from '@/components/LoadingState';
import { StockBrief } from '@/lib/types';

interface AnalysisResponse {
  results: StockBrief[];
  cached: boolean;
  generatedAt: string;
  error?: string;
}

function RefreshIcon({ spinning }: { spinning: boolean }) {
  return (
    <svg
      className={`h-4 w-4 ${spinning ? 'animate-spin' : ''}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="23 4 23 10 17 10" />
      <polyline points="1 20 1 14 7 14" />
      <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
    </svg>
  );
}

function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-8 text-center">
      <div className="mb-3 flex justify-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-500/10">
          <svg className="h-6 w-6 text-red-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
        </div>
      </div>
      <p className="font-semibold text-red-400">{message}</p>
      <p className="mt-1 text-sm text-gray-600">Check your API keys in .env.local and try again.</p>
      <button
        onClick={onRetry}
        className="mt-4 rounded-xl bg-white/5 px-5 py-2 text-sm text-gray-300 ring-1 ring-white/10 transition hover:bg-white/10"
      >
        Try again
      </button>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="py-16 text-center">
      <p className="text-gray-500">No stocks surfaced for today — check back later.</p>
    </div>
  );
}

export default function HomePage() {
  const [stocks, setStocks] = useState<StockBrief[]>([]);
  const [status, setStatus] = useState<'idle' | 'loading' | 'refreshing' | 'done' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [cached, setCached] = useState(false);
  const [generatedAt, setGeneratedAt] = useState('');

  const fetchAnalysis = useCallback(async (force = false) => {
    const isFirstLoad = stocks.length === 0;
    setStatus(isFirstLoad ? 'loading' : 'refreshing');
    setErrorMsg('');

    try {
      const url = force ? '/api/analyze?refresh=true' : '/api/analyze';
      const res = await fetch(url);
      const data: AnalysisResponse = await res.json();

      if (!res.ok || data.error) {
        throw new Error(data.error ?? `HTTP ${res.status}`);
      }

      setStocks(data.results ?? []);
      setCached(data.cached);
      setGeneratedAt(data.generatedAt);
      setStatus('done');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Analysis failed');
      setStatus('error');
    }
  }, [stocks.length]);

  useEffect(() => {
    fetchAnalysis();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const dateLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const timeLabel = generatedAt
    ? new Date(generatedAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
    : '';

  const isLoading = status === 'loading';
  const isRefreshing = status === 'refreshing';

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      <Header />

      <main className="mx-auto max-w-2xl px-4 pb-20 pt-6">
        {/* ── Page title row ── */}
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-gray-600">
              Today&apos;s briefing
            </p>
            <h1 className="text-lg font-bold text-white">{dateLabel}</h1>
            {cached && timeLabel && (
              <p className="mt-0.5 text-[11px] text-gray-600">
                Cached · generated {timeLabel}
              </p>
            )}
          </div>

          <button
            onClick={() => fetchAnalysis(true)}
            disabled={isLoading || isRefreshing}
            className="flex shrink-0 items-center gap-1.5 rounded-xl bg-white/[0.05] px-3.5 py-2 text-sm
                       text-gray-300 ring-1 ring-white/10 transition
                       hover:bg-white/[0.08] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <RefreshIcon spinning={isRefreshing} />
            {isRefreshing ? 'Analyzing…' : 'Refresh'}
          </button>
        </div>

        {/* ── Disclaimer banner ── */}
        <div className="mb-6 rounded-xl border border-blue-500/20 bg-blue-500/[0.07] px-4 py-3">
          <p className="text-xs leading-relaxed text-blue-300/90">
            <span className="font-semibold text-blue-300">Research tool only.</span>{' '}
            Market Radar identifies stocks that may be worth investigating — not stocks to buy or sell.
            Always conduct independent due diligence before making any investment decisions.
          </p>
        </div>

        {/* ── Main content ── */}
        {isLoading ? (
          <LoadingState />
        ) : status === 'error' ? (
          <ErrorState message={errorMsg} onRetry={() => fetchAnalysis()} />
        ) : stocks.length === 0 ? (
          <EmptyState />
        ) : (
          <>
            {isRefreshing && (
              <div className="mb-4 rounded-xl border border-white/[0.06] bg-white/[0.03] px-4 py-3">
                <p className="text-sm text-gray-500">Re-running analysis… results will update shortly.</p>
              </div>
            )}

            <div className="space-y-4">
              {stocks.map((stock, i) => (
                <StockCard key={`${stock.ticker}-${stock.date}`} stock={stock} rank={i + 1} />
              ))}
            </div>

            <p className="mt-8 text-center text-[11px] text-gray-700">
              Data: Finnhub · Analysis: OpenAI · Not financial advice
            </p>
          </>
        )}
      </main>
    </div>
  );
}
