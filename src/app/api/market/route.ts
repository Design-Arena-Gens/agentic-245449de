import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

const QuerySchema = z.object({
  symbol: z.string().min(1),
  market: z.enum(['stock', 'forex', 'crypto', 'commodity']).default('stock'),
  interval: z.enum(['1min','5min','15min','30min','1h','4h','1day']).default('15min'),
  outputsize: z.coerce.number().min(50).max(500).default(300),
});

function mapIntervalToTwelve(interval: string) {
  const map: Record<string,string> = { '1min':'1min','5min':'5min','15min':'15min','30min':'30min','1h':'1h','4h':'4h','1day':'1day' };
  return map[interval] ?? '15min';
}

function normalizeSymbol(market: string, symbol: string) {
  // Normalize common Arabic/space inputs
  const s = symbol.replace(/\s+/g, '').toUpperCase();
  if (market === 'forex' || market === 'crypto' || market === 'commodity') return s;
  return s; // stocks as-is
}

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const parsed = QuerySchema.safeParse({
    symbol: url.searchParams.get('symbol') ?? '',
    market: url.searchParams.get('market') ?? 'stock',
    interval: url.searchParams.get('interval') ?? '15min',
    outputsize: url.searchParams.get('outputsize') ?? '300',
  });
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const { symbol, market, interval, outputsize } = parsed.data;
  const normSymbol = normalizeSymbol(market, symbol);

  // Use Twelve Data with demo API key as fallback
  const tdKey = process.env.TWELVEDATA_API_KEY || 'demo';
  const tdUrl = new URL('https://api.twelvedata.com/time_series');
  tdUrl.searchParams.set('symbol', normSymbol);
  tdUrl.searchParams.set('interval', mapIntervalToTwelve(interval));
  tdUrl.searchParams.set('outputsize', String(outputsize));
  tdUrl.searchParams.set('format', 'JSON');
  tdUrl.searchParams.set('apikey', tdKey);

  try {
    const res = await fetch(tdUrl.toString(), { next: { revalidate: 5 } });
    const data = await res.json();
    if (!data || !data.values) {
      return NextResponse.json({ error: 'No data', providerResponse: data }, { status: 502 });
    }
    // values come descending by time; map to ascending and to candles
    const values = (data.values as any[]).slice().reverse();
    const candles = values.map(v => ({
      time: Math.floor(new Date(v.datetime).getTime() / 1000),
      open: Number(v.open),
      high: Number(v.high),
      low: Number(v.low),
      close: Number(v.close),
      volume: v.volume ? Number(v.volume) : undefined,
    }));

    return NextResponse.json({ symbol: normSymbol, market, interval, candles });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Failed to fetch' }, { status: 500 });
  }
}
