import { FinnhubNewsItem, StockQuote, StockProfile, ScoredTicker } from './types';

const TICKER_RE = /^[A-Z]{1,5}$/;
const DOLLAR_TICKER_RE = /\$([A-Z]{1,5})\b/g;

// Tickers to exclude (common non-stock words that appear in news)
const BLOCKLIST = new Set([
  'A', 'I', 'IT', 'US', 'UK', 'EU', 'AI', 'EV', 'IPO', 'CEO', 'CFO',
  'CTO', 'COO', 'ESG', 'ETF', 'FED', 'GDP', 'IMF', 'IRS', 'NYSE',
  'SEC', 'USD', 'ETF', 'NFT', 'API', 'FAQ', 'TBD', 'N/A',
]);

const EARNINGS_KEYWORDS = [
  'earnings', 'revenue', 'guidance', 'beat', 'miss', 'eps',
  'quarterly', 'quarterly results', 'profit', 'sales', 'outlook',
  'forecast', 'raised guidance', 'q1', 'q2', 'q3', 'q4',
];

export function extractTickers(news: FinnhubNewsItem[]): string[] {
  const counts = new Map<string, number>();

  for (const item of news) {
    const candidates: string[] = [];

    // Primary: use the `related` field Finnhub populates
    if (item.related) {
      item.related
        .split(',')
        .map((t) => t.trim().toUpperCase())
        .forEach((t) => candidates.push(t));
    }

    // Secondary: $TICKER patterns in headlines
    const m = item.headline.matchAll(DOLLAR_TICKER_RE);
    for (const match of m) candidates.push(match[1]);

    for (const t of candidates) {
      if (TICKER_RE.test(t) && !BLOCKLIST.has(t)) {
        counts.set(t, (counts.get(t) ?? 0) + 1);
      }
    }
  }

  // Return sorted by mention frequency, most-mentioned first
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([ticker]) => ticker);
}

function newsForTicker(ticker: string, news: FinnhubNewsItem[]): FinnhubNewsItem[] {
  return news.filter((n) =>
    n.related
      ?.split(',')
      .map((t) => t.trim().toUpperCase())
      .includes(ticker),
  );
}

export function scoreTicker(
  ticker: string,
  quote: StockQuote,
  profile: StockProfile,
  allNews: FinnhubNewsItem[],
): ScoredTicker {
  const related = newsForTicker(ticker, allNews);
  const newsCount = related.length;

  // 1. News catalyst strength (0–30): more articles = stronger catalyst
  const newsCatalystScore = Math.min(30, newsCount * 5);

  // 2. Price movement (0–20): bigger absolute move = more noteworthy
  const absPct = Math.abs(quote.dp ?? 0);
  const priceMovementScore = Math.min(20, absPct * 2);

  // 3. Market cap range (0–15): mid-cap ($2B–$50B) is sweet spot for catalysts
  const mcapM = profile.marketCapitalization ?? 0;
  let marketCapScore = 0;
  if (mcapM >= 2_000 && mcapM <= 50_000) marketCapScore = 15;       // mid-cap
  else if (mcapM >= 500 && mcapM < 2_000) marketCapScore = 10;      // small-cap
  else if (mcapM > 50_000 && mcapM <= 200_000) marketCapScore = 8;  // large-cap
  else if (mcapM > 0) marketCapScore = 4;                            // mega or micro

  // 4. Earnings/news relevance (0–15): earnings catalyst = highest conviction
  const body = related.map((n) => `${n.headline} ${n.summary}`).join(' ').toLowerCase();
  const earningsScore = EARNINGS_KEYWORDS.some((kw) => body.includes(kw)) ? 15 : 0;

  const totalScore =
    newsCatalystScore + priceMovementScore + marketCapScore + earningsScore;

  return {
    ticker,
    totalScore,
    newsCatalystScore,
    priceMovementScore,
    marketCapScore,
    earningsScore,
    newsCount,
    quote,
    profile,
    newsItems: related,
  };
}
