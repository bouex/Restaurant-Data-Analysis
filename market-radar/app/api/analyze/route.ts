import { NextRequest, NextResponse } from 'next/server';
import { getMarketNews, getQuote, getProfile } from '@/lib/finnhub';
import { extractTickers, scoreTicker } from '@/lib/scoring';
import { generateBrief } from '@/lib/openai';
import { supabase } from '@/lib/supabase';
import {
  StockBrief,
  DailyAnalysisRow,
  rowToStockBrief,
  stockBriefToRow,
} from '@/lib/types';

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function todayStr() {
  return new Date().toISOString().split('T')[0];
}

async function getCachedResults(date: string): Promise<StockBrief[] | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('daily_analyses')
    .select('*')
    .eq('date', date)
    .order('confidence_score', { ascending: false })
    .limit(5);

  if (error || !data || data.length < 5) return null;
  return (data as DailyAnalysisRow[]).map(rowToStockBrief);
}

async function saveResults(briefs: StockBrief[]): Promise<void> {
  if (!supabase || briefs.length === 0) return;
  const rows = briefs.map(stockBriefToRow);
  // Upsert so a forced refresh overwrites the day's records
  await supabase
    .from('daily_analyses')
    .upsert(rows, { onConflict: 'date,ticker' });
}

async function runAnalysis(): Promise<StockBrief[]> {
  // 1. Fetch general market news
  const news = await getMarketNews();
  if (!news.length) throw new Error('No news returned from Finnhub');

  // 2. Extract and deduplicate tickers (sorted by mention frequency)
  const tickers = extractTickers(news).slice(0, 28);
  if (!tickers.length) throw new Error('No tickers extracted from news');

  // 3. Fetch quote + profile for each ticker
  const scored = [];
  for (const ticker of tickers) {
    try {
      const [quote, profile] = await Promise.all([
        getQuote(ticker),
        getProfile(ticker),
      ]);

      // Skip tickers with no usable data
      if (!quote.c || !profile.name) continue;

      scored.push(scoreTicker(ticker, quote, profile, news));
    } catch {
      // Individual ticker failures are non-fatal
    }
    await sleep(80); // stay within Finnhub free-tier 60 req/min
  }

  if (!scored.length) throw new Error('Could not fetch data for any ticker');

  // 4. Take top 12 by composite score and generate AI briefs
  const top12 = [...scored].sort((a, b) => b.totalScore - a.totalScore).slice(0, 12);
  const date = todayStr();
  const briefs: StockBrief[] = [];

  for (const stock of top12) {
    try {
      const ai = await generateBrief(stock);
      briefs.push({
        ticker: stock.ticker,
        companyName: stock.profile.name,
        currentPrice: stock.quote.c,
        priceChangePct: stock.quote.dp ?? 0,
        marketCap: stock.profile.marketCapitalization ?? 0,
        sector: stock.profile.finnhubIndustry || 'Unknown',
        totalScore: stock.totalScore,
        newsCount: stock.newsCount,
        date,
        ...ai,
      });
    } catch {
      // If OpenAI fails for one stock, continue with the rest
    }
    await sleep(150);
  }

  // 5. Sort by AI confidence, return top 5
  return briefs.sort((a, b) => b.confidenceScore - a.confidenceScore).slice(0, 5);
}

export async function GET(req: NextRequest) {
  try {
    const date = todayStr();
    const forceRefresh = req.nextUrl.searchParams.get('refresh') === 'true';

    // Return cached results unless a refresh is requested
    if (!forceRefresh) {
      const cached = await getCachedResults(date);
      if (cached) {
        return NextResponse.json({
          results: cached,
          cached: true,
          generatedAt: new Date().toISOString(),
        });
      }
    }

    const results = await runAnalysis();
    await saveResults(results);

    return NextResponse.json({
      results,
      cached: false,
      generatedAt: new Date().toISOString(),
    });
  } catch (err) {
    console.error('[Market Radar] Analysis error:', err);
    return NextResponse.json(
      { error: 'Analysis failed', detail: String(err) },
      { status: 500 },
    );
  }
}
