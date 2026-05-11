import { FinnhubNewsItem, StockQuote, StockProfile } from './types';

const BASE = 'https://finnhub.io/api/v1';
const KEY = process.env.FINNHUB_API_KEY ?? '';

async function get<T>(path: string): Promise<T> {
  const sep = path.includes('?') ? '&' : '?';
  const res = await fetch(`${BASE}${path}${sep}token=${KEY}`, {
    cache: 'no-store',
    headers: { 'X-Finnhub-Token': KEY },
  });
  if (!res.ok) {
    throw new Error(`Finnhub ${res.status}: ${path}`);
  }
  return res.json() as Promise<T>;
}

export async function getMarketNews(): Promise<FinnhubNewsItem[]> {
  return get<FinnhubNewsItem[]>('/news?category=general');
}

export async function getCompanyNews(
  ticker: string,
  daysBack = 7,
): Promise<FinnhubNewsItem[]> {
  const to = new Date();
  const from = new Date(to.getTime() - daysBack * 86_400_000);
  const fmt = (d: Date) => d.toISOString().split('T')[0];
  return get<FinnhubNewsItem[]>(
    `/company-news?symbol=${ticker}&from=${fmt(from)}&to=${fmt(to)}`,
  );
}

export async function getQuote(ticker: string): Promise<StockQuote> {
  return get<StockQuote>(`/quote?symbol=${ticker}`);
}

export async function getProfile(ticker: string): Promise<StockProfile> {
  return get<StockProfile>(`/stock/profile2?symbol=${ticker}`);
}
