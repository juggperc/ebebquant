import { useCallback, useEffect, useState } from 'react';
import { binanceWS } from '@/services/binance-ws';

export function useTicker(symbol: string = 'btcusdt') {
  const [ticker, setTicker] = useState<Record<string, string> | null>(null);
  const [status, setStatus] = useState<string>('disconnected');
  useEffect(() => {
    const u1 = binanceWS.onTicker((d: unknown) => setTicker(d as Record<string, string>));
    const u2 = binanceWS.onStatus(setStatus);
    if (binanceWS.status === 'disconnected') binanceWS.connect(symbol);
    return () => { u1(); u2(); };
  }, [symbol]);
  return { ticker, status };
}

export function useKlines(symbol: string = 'btcusdt', interval: string = '1m') {
  const [klines, setKlines] = useState<Array<{time: number; open: number; high: number; low: number; close: number; volume: number}>>([]);
  const [isHistoryLoaded, setIsHistoryLoaded] = useState(false);
  useEffect(() => {
    setIsHistoryLoaded(false);
    fetch('https://api.binance.com/api/v3/klines?symbol=' + symbol.toUpperCase() + '&interval=' + interval + '&limit=500')
      .then(r => r.json())
      .then((data: unknown[]) => {
        setKlines((data as [number, string, string, string, string, string, ...unknown[]][]).map(k => ({ time: k[0] / 1000, open: parseFloat(k[1]), high: parseFloat(k[2]), low: parseFloat(k[3]), close: parseFloat(k[4]), volume: parseFloat(k[5]) })));
        setIsHistoryLoaded(true);
      })
      .catch(() => setIsHistoryLoaded(true));
  }, [symbol, interval]);
  useEffect(() => {
    const unsub = binanceWS.onKline((kline: unknown) => {
      const k = kline as { i: string; t: number; o: string; h: string; l: string; c: string; v: string };
      if (k.i !== interval) return;
      setKlines(prev => {
        const candle = { time: k.t / 1000, open: parseFloat(k.o), high: parseFloat(k.h), low: parseFloat(k.l), close: parseFloat(k.c), volume: parseFloat(k.v) };
        const last = prev[prev.length - 1];
        if (last && last.time === candle.time) return [...prev.slice(0, -1), candle];
        return [...prev, candle];
      });
    });
    return unsub;
  }, [interval]);
  return { klines, isHistoryLoaded };
}

export function useOrderBook(symbol: string = 'btcusdt') {
  const [depth, setDepth] = useState<{ lastUpdateId: number; bids: [string, string][]; asks: [string, string][] } | null>(null);
  useEffect(() => {
    const unsub = binanceWS.onDepth((d: unknown) => setDepth(d as { lastUpdateId: number; bids: [string, string][]; asks: [string, string][] }));
    return unsub;
  }, [symbol]);
  return depth;
}

export function useTrades(symbol: string = 'btcusdt', maxTrades: number = 50) {
  const [trades, setTrades] = useState<Array<{ p: string; q: string; T: number; m: boolean }>>([]);
  useEffect(() => {
    const unsub = binanceWS.onTrade((trade: unknown) => {
      setTrades(prev => [trade as { p: string; q: string; T: number; m: boolean }, ...prev].slice(0, maxTrades));
    });
    return unsub;
  }, [maxTrades, symbol]);
  return trades;
}

export function useConnectionMonitor() {
  const [status, setStatus] = useState('disconnected');
  const [lastUpdate, setLastUpdate] = useState(0);
  useEffect(() => {
    const u1 = binanceWS.onStatus(setStatus);
    const u2 = binanceWS.onTicker(() => setLastUpdate(Date.now()));
    return () => { u1(); u2(); };
  }, []);
  return { status, lastUpdate, latency: Date.now() - lastUpdate };
}

export function useLocalStorage<T>(key: string, initialValue: T) {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try { const item = window.localStorage.getItem(key); return item ? JSON.parse(item) : initialValue; }
    catch { return initialValue; }
  });
  const setValue = useCallback((value: T | ((val: T) => T)) => {
    try {
      const v = value instanceof Function ? value(storedValue) : value;
      setStoredValue(v);
      window.localStorage.setItem(key, JSON.stringify(v));
    } catch { /* ignore */ }
  }, [key, storedValue]);
  return [storedValue, setValue] as const;
}
