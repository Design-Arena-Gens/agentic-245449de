"use client";
import { useEffect, useRef } from 'react';
import { createChart, ISeriesApi, Time } from 'lightweight-charts';

export type Candle = { time: number; open: number; high: number; low: number; close: number; };

export default function CandlestickChart({ candles, ema20, ema50 }: { candles: Candle[]; ema20?: number[]; ema50?: number[]; }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const seriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null);
  const ema20Ref = useRef<ISeriesApi<'Line'> | null>(null);
  const ema50Ref = useRef<ISeriesApi<'Line'> | null>(null);

  useEffect(() => {
    if (!ref.current) return;
    const chart = createChart(ref.current, {
      autoSize: true,
      layout: { background: { color: '#0b0f19' }, textColor: '#e6e6e6' },
      grid: { horzLines: { color: '#1e293b' }, vertLines: { color: '#1e293b' } },
      crosshair: { mode: 0 },
      rightPriceScale: { borderColor: '#1e293b' },
      timeScale: { borderColor: '#1e293b' },
    });

    const candle = chart.addCandlestickSeries({ upColor: '#28c76f', downColor: '#ea5455', wickUpColor: '#28c76f', wickDownColor: '#ea5455', borderVisible: false });
    seriesRef.current = candle;

    if (ema20) {
      ema20Ref.current = chart.addLineSeries({ color: '#00B3FF', lineWidth: 2 });
    }
    if (ema50) {
      ema50Ref.current = chart.addLineSeries({ color: '#FFD166', lineWidth: 2 });
    }

    const resizeObserver = new ResizeObserver(() => chart.timeScale().fitContent());
    resizeObserver.observe(ref.current);

    return () => {
      resizeObserver.disconnect();
      chart.remove();
      seriesRef.current = null;
      ema20Ref.current = null;
      ema50Ref.current = null;
    };
  }, []);

  useEffect(() => {
    if (!seriesRef.current) return;
    const mapped = candles.map(c => ({ time: c.time as Time, open: c.open, high: c.high, low: c.low, close: c.close }));
    seriesRef.current.setData(mapped);

    if (ema20 && ema20Ref.current) {
      const line = candles.map((c, i) => ({ time: c.time as Time, value: ema20[i] ?? NaN })).filter(p => Number.isFinite(p.value));
      ema20Ref.current.setData(line as any);
    }
    if (ema50 && ema50Ref.current) {
      const line = candles.map((c, i) => ({ time: c.time as Time, value: ema50[i] ?? NaN })).filter(p => Number.isFinite(p.value));
      ema50Ref.current.setData(line as any);
    }
  }, [candles, ema20, ema50]);

  return <div className="chart" ref={ref} />;
}
