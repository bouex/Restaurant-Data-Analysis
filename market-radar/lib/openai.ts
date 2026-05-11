import OpenAI from 'openai';
import { ScoredTicker, StockLabel } from './types';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY ?? '' });

interface AIBrief {
  whySurfaced: string;
  bullCase: string;
  bearCase: string;
  confidenceScore: number;
  label: StockLabel;
}

export async function generateBrief(stock: ScoredTicker): Promise<AIBrief> {
  const sign = (stock.quote.dp ?? 0) >= 0 ? '+' : '';
  const mcapB = ((stock.profile.marketCapitalization ?? 0) / 1_000).toFixed(1);
  const headlines = stock.newsItems
    .slice(0, 6)
    .map((n) => `• ${n.headline}`)
    .join('\n') || '• No specific headlines captured';

  const prompt = `You are a quantitative equity analyst writing a concise morning research briefing.

Stock: ${stock.ticker} — ${stock.profile.name ?? stock.ticker}
Sector / Industry: ${stock.profile.finnhubIndustry ?? 'Unknown'}
Price: $${(stock.quote.c ?? 0).toFixed(2)} (${sign}${(stock.quote.dp ?? 0).toFixed(2)}% today)
Market Cap: ~$${mcapB}B
News articles captured: ${stock.newsCount}
Scoring breakdown: news catalyst ${stock.newsCatalystScore}/30 · price move ${stock.priceMovementScore}/20 · mkt-cap fit ${stock.marketCapScore}/15 · earnings signal ${stock.earningsScore}/15

Recent headlines:
${headlines}

Return ONLY a JSON object — no markdown, no prose — with these exact keys:
{
  "whySurfaced": "<1–2 sentences: what quantitative signals and news triggered this alert>",
  "bullCase": "<2–3 sentences: upside catalysts and thesis threads worth researching>",
  "bearCase": "<2–3 sentences: key risk factors and concerns an investor should examine>",
  "confidenceScore": <integer 1–100: conviction that this is worth researching RIGHT NOW>,
  "label": <"research" | "watch" | "avoid">
}

Label guide:
• "research" — strong, time-sensitive catalyst; warrants immediate deeper investigation
• "watch"    — promising setup but needs more data, a pullback, or a catalyst to confirm
• "avoid"    — risks outweigh opportunities; not worth allocating research time now

⚠️ Do NOT give buy/sell advice. Frame everything as topics for further independent research.`;

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.25,
    max_tokens: 600,
    response_format: { type: 'json_object' },
  });

  const raw = response.choices[0].message.content ?? '{}';
  let parsed: Record<string, unknown>;
  try {
    parsed = JSON.parse(raw);
  } catch {
    parsed = {};
  }

  const validLabels: StockLabel[] = ['research', 'watch', 'avoid'];
  const label: StockLabel = validLabels.includes(parsed.label as StockLabel)
    ? (parsed.label as StockLabel)
    : 'watch';

  return {
    whySurfaced: String(parsed.whySurfaced ?? 'Surfaced due to elevated news activity today.'),
    bullCase: String(parsed.bullCase ?? 'Potential catalysts identified; further research required.'),
    bearCase: String(parsed.bearCase ?? 'Risk factors present; further due diligence recommended.'),
    confidenceScore: Math.min(100, Math.max(1, Number(parsed.confidenceScore) || 50)),
    label,
  };
}
