import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { cn, formatPrice, formatVolume, formatPercent } from "@/lib/utils"

export function TickerBar({ ticker, status }) {
  if (!ticker) {
    return <div className="h-10 border-b bg-card flex items-center px-4"><span className="text-xs text-muted-foreground font-mono">{status === "connecting" ? "Connecting to Binance..." : status === "error" ? "Connection error" : "Disconnected"}</span></div>
  }
  const price = parseFloat(ticker.lastPrice)
  const priceChange = parseFloat(ticker.priceChangePercent)
  const high = parseFloat(ticker.highPrice)
  const low = parseFloat(ticker.lowPrice)
  const volume = parseFloat(ticker.volume)
  const quoteVolume = parseFloat(ticker.quoteVolume)
  const bid = parseFloat(ticker.bidPrice)
  const ask = parseFloat(ticker.askPrice)
  const spreadPercent = ((ask - bid) / ask) * 100
  const isPositive = priceChange >= 0
  return (
    <div className="h-10 border-b bg-card flex items-center px-4 gap-6 overflow-x-auto">
      <div className="flex items-center gap-2 shrink-0">
        <span className="text-xs font-bold font-mono">BTC/USDT</span>
        <Badge variant={status === "connected" ? "success" : status === "connecting" ? "warning" : "destructive"} className="text-[9px] h-4">{status === "connected" ? "LIVE" : status.toUpperCase()}</Badge>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <span className={cn("text-sm font-mono font-bold", isPositive ? "text-green-400" : "text-red-400")}>{formatPrice(price)}</span>
        <span className={cn("text-xs font-mono", isPositive ? "text-green-400" : "text-red-400")}>{formatPercent(priceChange)}</span>
      </div>
      <div className="flex items-center gap-4 shrink-0 text-[11px] font-mono">
        <div><span className="text-[9px] text-muted-foreground uppercase">High</span><div>{formatPrice(high)}</div></div>
        <div><span className="text-[9px] text-muted-foreground uppercase">Low</span><div>{formatPrice(low)}</div></div>
        <div><span className="text-[9px] text-muted-foreground uppercase">Vol</span><div>{formatVolume(volume)} BTC</div></div>
        <div><span className="text-[9px] text-muted-foreground uppercase">Quote</span><div>${formatVolume(quoteVolume)}</div></div>
        <div><span className="text-[9px] text-muted-foreground uppercase">Bid</span><div className="text-green-400">{formatPrice(bid)}</div></div>
        <div><span className="text-[9px] text-muted-foreground uppercase">Ask</span><div className="text-red-400">{formatPrice(ask)}</div></div>
        <div><span className="text-[9px] text-muted-foreground uppercase">Spread</span><div>{spreadPercent.toFixed(3)}%</div></div>
      </div>
    </div>
  )
}
