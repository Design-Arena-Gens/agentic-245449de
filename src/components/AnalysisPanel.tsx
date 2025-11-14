"use client";
import useSWR from 'swr';

const fetcher = (url: string, body?: any) => fetch(url, body ? { method: 'POST', headers: { 'Content-Type':'application/json' }, body: JSON.stringify(body) } : undefined).then(r => r.json());

export default function AnalysisPanel({ symbol, market, candles }: { symbol: string; market: 'stock'|'forex'|'crypto'|'commodity'; candles: any[] }) {
  const { data } = useSWR(candles.length ? ['/api/analysis', symbol, market, candles.at(-1)?.time] : null, () => fetcher('/api/analysis', { symbol, market, candles }), { refreshInterval: 60_000 });

  return (
    <div className="card">
      <div className="panel-title">????? ?????? ?????????</div>
      <div className="sep" />
      {data ? (
        <div className="col">
          <div className="small" style={{ whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>{data.text}</div>
          <div className="sep" />
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <div>
              <div className="label">???????</div>
              <div className={data.direction === 'long' ? 'positive' : data.direction === 'short' ? 'negative' : ''}>{data.direction === 'long' ? '????' : data.direction === 'short' ? '???' : '?????'}</div>
            </div>
            <div>
              <div className="label">??????</div>
              <div>{data.entry ? Number(data.entry).toFixed(5) : '?'}</div>
            </div>
            <div>
              <div className="label">??? ???????</div>
              <div className="negative">{data.stop ? Number(data.stop).toFixed(5) : '?'}</div>
            </div>
            <div>
              <div className="label">?????</div>
              <div className="positive">{data.takeProfit ? Number(data.takeProfit).toFixed(5) : '?'}</div>
            </div>
            <div>
              <div className="label">??????</div>
              <div className="badge">{data.timeframe}</div>
            </div>
          </div>
        </div>
      ) : (
        <div className="small">???? ???????...</div>
      )}
    </div>
  );
}
