export interface FinnhubNewsItem {
  category: string;
  datetime: number;
  headline: string;
  id: number;
  image: string;
  related: string;
  source: string;
  summary: string;
  url: string;
}

export interface StockQuote {
  c: number;   // current price
  d: number;   // change
  dp: number;  // percent change
  h: number;   // high
  l: number;   // low
  o: number;   // open
  pc: number;  // previous close
  t: number;   // timestamp
}

export interface StockProfile {
  country: string;
  currency: string;
  exchange: string;
  finnhubIndustry: string;
  ipo: string;
  logo: string;
  marketCapitalization: number; // in USD millions
  name: string;
  shareOutstanding: number;
  ticker: string;
  weburl: string;
}

export interface ScoredTicker {
  ticker: string;
  totalScore: number;
  newsCatalystScore: number;
  priceMovementScore: number;
  marketCapScore: number;
  earningsScore: number;
  newsCount: number;
  quote: StockQuote;
  profile: StockProfile;
  newsItems: FinnhubNewsItem[];
}

export type StockLabel = 'research' | 'watch' | 'avoid';

export interface StockBrief {
  ticker: string;
  companyName: string;
  currentPrice: number;
  priceChangePct: number;
  marketCap: number;
  sector: string;
  whySurfaced: string;
  bullCase: string;
  bearCase: string;
  confidenceScore: number;
  label: StockLabel;
  totalScore: number;
  newsCount: number;
  date: string;
}

// Supabase row shape (snake_case)
export interface DailyAnalysisRow {
  id?: string;
  date: string;
  ticker: string;
  company_name: string;
  current_price: number;
  price_change_pct: number;
  market_cap: number;
  sector: string;
  why_surfaced: string;
  bull_case: string;
  bear_case: string;
  confidence_score: number;
  label: StockLabel;
  total_score: number;
  news_count: number;
  created_at?: string;
}

export function rowToStockBrief(row: DailyAnalysisRow): StockBrief {
  return {
    ticker: row.ticker,
    companyName: row.company_name,
    currentPrice: row.current_price,
    priceChangePct: row.price_change_pct,
    marketCap: row.market_cap,
    sector: row.sector,
    whySurfaced: row.why_surfaced,
    bullCase: row.bull_case,
    bearCase: row.bear_case,
    confidenceScore: row.confidence_score,
    label: row.label,
    totalScore: row.total_score,
    newsCount: row.news_count,
    date: row.date,
  };
}

export function stockBriefToRow(brief: StockBrief): Omit<DailyAnalysisRow, 'id' | 'created_at'> {
  return {
    date: brief.date,
    ticker: brief.ticker,
    company_name: brief.companyName,
    current_price: brief.currentPrice,
    price_change_pct: brief.priceChangePct,
    market_cap: brief.marketCap,
    sector: brief.sector,
    why_surfaced: brief.whySurfaced,
    bull_case: brief.bullCase,
    bear_case: brief.bearCase,
    confidence_score: brief.confidenceScore,
    label: brief.label,
    total_score: brief.totalScore,
    news_count: brief.newsCount,
  };
}
