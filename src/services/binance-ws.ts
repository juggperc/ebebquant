export class BinanceWebSocket {
  ws: WebSocket | null = null;
  tickerCallbacks = new Set<(data: unknown) => void>();
  tradeCallbacks = new Set<(data: unknown) => void>();
  depthCallbacks = new Set<(data: unknown) => void>();
  klineCallbacks = new Set<(data: unknown) => void>();
  statusCallbacks = new Set<(status: string) => void>();
  _status: string = 'disconnected';
  reconnectAttempts = 0;
  maxReconnectAttempts = 10;
  _isDestroyed = false;

  get status() { return this._status; }

  setStatus(status: string) {
    this._status = status;
    this.statusCallbacks.forEach(cb => cb(status));
  }

  connect(symbol: string = 'btcusdt') {
    if (this._isDestroyed) return;
    const streams = [
      symbol.toLowerCase() + '@ticker',
      symbol.toLowerCase() + '@trade',
      symbol.toLowerCase() + '@depth@100ms',
      symbol.toLowerCase() + '@kline_1m',
      symbol.toLowerCase() + '@kline_5m',
      symbol.toLowerCase() + '@kline_15m',
      symbol.toLowerCase() + '@kline_1h',
    ];
    const url = 'wss://stream.binance.com:9443/stream?streams=' + streams.join('/');
    this.createConnection(url);
  }

  createConnection(url: string) {
    if (this._isDestroyed) return;
    this.setStatus('connecting');
    this.ws = new WebSocket(url);
    this.ws.onopen = () => { this.setStatus('connected'); this.reconnectAttempts = 0; };
    this.ws.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        this.handleMessage(message);
      } catch { /* ignore */ }
    };
    this.ws.onerror = () => { this.setStatus('error'); };
    this.ws.onclose = () => {
      if (!this._isDestroyed) {
        this.setStatus('disconnected');
        this.reconnectAttempts++;
        if (this.reconnectAttempts < this.maxReconnectAttempts) {
          const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts - 1), 30000);
          setTimeout(() => { if (!this._isDestroyed) this.createConnection(url); }, delay);
        }
      }
    };
  }

  handleMessage(message: { stream?: string; data: unknown }) {
    const stream = message.stream || '';
    const data = message.data;
    if (stream.endsWith('@ticker')) this.tickerCallbacks.forEach(cb => cb(data));
    else if (stream.endsWith('@trade')) this.tradeCallbacks.forEach(cb => cb(data));
    else if (stream.includes('@depth')) this.depthCallbacks.forEach(cb => cb(data));
    else if (stream.includes('@kline')) {
      const k = data as { k: unknown };
      if (k && k.k) this.klineCallbacks.forEach(cb => cb(k.k));
    }
  }

  onTicker(cb: (data: unknown) => void) { this.tickerCallbacks.add(cb); return () => this.tickerCallbacks.delete(cb); }
  onTrade(cb: (data: unknown) => void) { this.tradeCallbacks.add(cb); return () => this.tradeCallbacks.delete(cb); }
  onDepth(cb: (data: unknown) => void) { this.depthCallbacks.add(cb); return () => this.depthCallbacks.delete(cb); }
  onKline(cb: (data: unknown) => void) { this.klineCallbacks.add(cb); return () => this.klineCallbacks.delete(cb); }
  onStatus(cb: (status: string) => void) { this.statusCallbacks.add(cb); return () => this.statusCallbacks.delete(cb); }

  disconnect() {
    this._isDestroyed = true;
    if (this.ws) { this.ws.close(); this.ws = null; }
    this.tickerCallbacks.clear(); this.tradeCallbacks.clear(); this.depthCallbacks.clear(); this.klineCallbacks.clear(); this.statusCallbacks.clear();
    this.setStatus('disconnected');
  }
}

export const binanceWS = new BinanceWebSocket();
