"use client";
import { useEffect, useMemo, useState } from 'react';
import useSWR from 'swr';
import CandlestickChart from '@/components/CandlestickChart';
import AnalysisPanel from '@/components/AnalysisPanel';
import { ema } from '@/lib/indicators';

const fetcher = (url: string) => fetch(url).then(r => r.json());

const DEFAULTS = {
  symbol: 'BTC/USD',
  market: 'crypto' as const,
  interval: '15min'
};

type Market = 'stock'|'forex'|'crypto'|'commodity';

export default function Home() {
  const [symbol, setSymbol] = useState(DEFAULTS.symbol);
  const [market, setMarket] = useState<Market>(DEFAULTS.market);
  const [interval, setInterval] = useState('15min');

  const query = useMemo(() => `/api/market?symbol=${encodeURIComponent(symbol)}&market=${market}&interval=${interval}&outputsize=300`, [symbol, market, interval]);
  const { data, isLoading, mutate } = useSWR(query, fetcher, { refreshInterval: 15_000 });

  useEffect(() => {
    const id = setInterval(() => mutate(), 15_000);
    return () => clearInterval(id);
  }, [mutate]);

  const candles = (data?.candles || []) as { time: number; open: number; high: number; low: number; close: number; }[];
  const closes = candles.map(c => c.close);
  const ema20 = closes.length ? ema(closes, 20) : [];
  const ema50 = closes.length ? ema(closes, 50) : [];

  return (
    <div>
      <div className="header">
        <div className="container">
          <div className="title">???? ??????? ????? ???????</div>
          <div className="subtitle">???? ? ????? ? ????? ????? ? ??? ? ????? ????</div>
        </div>
      </div>

      <div className="container" style={{ marginTop: 12 }}>
        <div className="card">
          <div className="row" style={{ gap: 10, flexWrap: 'wrap' }}>
            <div className="col" style={{ flex: 2 }}>
              <div className="label">?????</div>
              <input className="input" value={symbol} onChange={e => setSymbol(e.target.value)} placeholder="??? AAPL ?? EUR/USD ?? XAU/USD ?? BTC/USD" />
            </div>
            <div className="col" style={{ flex: 1 }}>
              <div className="label">?????</div>
              <select className="select" value={market} onChange={e => setMarket(e.target.value as Market)}>
                <option value="stock">????</option>
                <option value="forex">?????</option>
                <option value="crypto">????? ?????</option>
                <option value="commodity">???/???</option>
              </select>
            </div>
            <div className="col" style={{ width: 140 }}>
              <div className="label">??????</div>
              <select className="select" value={interval} onChange={e => setInterval(e.target.value)}>
                <option value="1min">1 ?????</option>
                <option value="5min">5 ?????</option>
                <option value="15min">15 ?????</option>
                <option value="30min">30 ?????</option>
                <option value="1h">1 ????</option>
                <option value="4h">4 ?????</option>
                <option value="1day">????</option>
              </select>
            </div>
            <div className="col" style={{ width: 120, justifyContent: 'flex-end' }}>
              <div className="label">&nbsp;</div>
              <button className="button" onClick={() => mutate()}>????? ????</button>
            </div>
          </div>
        </div>

        <div className="grid" style={{ marginTop: 12 }}>
          <div className="card">
            <div className="row" style={{ justifyContent: 'space-between', marginBottom: 8 }}>
              <div className="panel-title">????? ???????</div>
              <div className="row" style={{ gap: 6 }}>
                <span className="badge">EMA20</span>
                <span className="badge">EMA50</span>
              </div>
            </div>
            {isLoading ? (
              <div className="small">???? ????? ????????...</div>
            ) : candles.length ? (
              <CandlestickChart candles={candles} ema20={ema20} ema50={ema50} />
            ) : (
              <div className="small">?? ???? ??????. ??? ????? ??? ?? ????? ???????.</div>
            )}
          </div>

          <div className="col" style={{ gap: 12 }}>
            <div className="card">
              <div className="panel-title">???? ?????</div>
              <div className="sep" />
              <div className="indicator">??? ???: {candles.at(-1)?.close?.toFixed?.(5) ?? '?'}</div>
              <div className="indicator">EMA20: {ema20.at(-1)?.toFixed?.(5) ?? '?'}</div>
              <div className="indicator">EMA50: {ema50.at(-1)?.toFixed?.(5) ?? '?'}</div>
              <div className="indicator">??????: {ema20.at(-1) && ema50.at(-1) ? (ema20.at(-1)! > ema50.at(-1)! ? <span className="positive">????</span> : <span className="negative">????</span>) : '?'}</div>
            </div>

            <AnalysisPanel symbol={symbol} market={market} candles={candles} />
          </div>
        </div>
      </div>
    </div>
  );
}
