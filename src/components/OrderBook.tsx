import { useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { formatPrice } from "@/lib/utils"

export function OrderBook({ depth, levels = 15 }) {
  const { bids, asks, maxTotal } = useMemo(() => {
    if (!depth) return { bids: [], asks: [], maxTotal: 0 }
    const parsedBids = depth.bids.slice(0, levels).map(([p, q]) => ({ price: parseFloat(p), qty: parseFloat(q), total: 0 }))
    const parsedAsks = depth.asks.slice(0, levels).map(([p, q]) => ({ price: parseFloat(p), qty: parseFloat(q), total: 0 }))
    let bt = 0; for (const b of parsedBids) { bt += b.qty; b.total = bt }
    let at = 0; for (const a of parsedAsks) { at += a.qty; a.total = at }
    return { bids: parsedBids, asks: parsedAsks, maxTotal: Math.max(bt, at) }
  }, [depth, levels])

  if (!depth) return <Card className="h-full"><CardHeader className="pb-2"><CardTitle className="text-xs font-mono">Order Book</CardTitle></CardHeader><CardContent><div className="text-xs text-muted-foreground text-center py-4">Waiting for data...</div></CardContent></Card>

  const spread = asks.length > 0 && bids.length > 0 ? asks[0].price - bids[0].price : 0
  const spreadPercent = asks.length > 0 && bids.length > 0 ? (spread / asks[0].price) * 100 : 0
  const midPrice = asks.length > 0 && bids.length > 0 ? (asks[0].price + bids[0].price) / 2 : 0

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-2 shrink-0">
        <div className="flex items-center justify-between">
          <CardTitle className="text-xs font-mono">Order Book</CardTitle>
          <Badge variant="outline" className="text-[10px] font-mono">Spread: {formatPrice(spread)} ({spreadPercent.toFixed(3)}%)</Badge>
        </div>
      </CardHeader>
      <CardContent className="flex-1 min-h-0 p-0">
        <div className="grid grid-cols-3 px-3 py-1 text-[10px] text-muted-foreground font-mono border-b"><span>Price</span><span className="text-right">Size</span><span className="text-right">Total</span></div>
        <ScrollArea className="h-[200px]">
          <div>
            {asks.slice().reverse().map((ask, i) => (
              <div key={"ask-"+i} className="grid grid-cols-3 px-3 py-0.5 text-[10px] font-mono relative">
                <div className="absolute inset-0 bg-red-500/10" style={{ width: (ask.total / maxTotal * 100) + "%", right: 0, left: "auto" }} />
                <span className="text-red-400 relative z-10">{formatPrice(ask.price)}</span>
                <span className="text-right relative z-10">{ask.qty.toFixed(5)}</span>
                <span className="text-right text-muted-foreground relative z-10">{ask.total.toFixed(5)}</span>
              </div>
            ))}
            <div className="px-3 py-1.5 text-center border-y border-border/50 my-0.5"><span className="text-sm font-mono font-bold">{formatPrice(midPrice)}</span></div>
            {bids.map((bid, i) => (
              <div key={"bid-"+i} className="grid grid-cols-3 px-3 py-0.5 text-[10px] font-mono relative">
                <div className="absolute inset-0 bg-green-500/10" style={{ width: (bid.total / maxTotal * 100) + "%", right: 0, left: "auto" }} />
                <span className="text-green-400 relative z-10">{formatPrice(bid.price)}</span>
                <span className="text-right relative z-10">{bid.qty.toFixed(5)}</span>
                <span className="text-right text-muted-foreground relative z-10">{bid.total.toFixed(5)}</span>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
