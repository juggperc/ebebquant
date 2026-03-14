import { useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn, formatPrice, formatTime } from "@/lib/utils"

export function RecentTrades({ trades }) {
  const displayTrades = useMemo(() => trades.slice(0, 50).map(t => ({ price: parseFloat(t.p), qty: parseFloat(t.q), time: t.T, isBuy: !t.m, total: parseFloat(t.p) * parseFloat(t.q) })), [trades])
  const buyVolume = displayTrades.filter(t => t.isBuy).reduce((s, t) => s + t.qty, 0)
  const sellVolume = displayTrades.filter(t => !t.isBuy).reduce((s, t) => s + t.qty, 0)
  const totalVolume = buyVolume + sellVolume
  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-2 shrink-0">
        <div className="flex items-center justify-between">
          <CardTitle className="text-xs font-mono">Recent Trades</CardTitle>
          <Badge variant="outline" className="text-[10px] font-mono">
            <span className="text-green-400 mr-1">{totalVolume > 0 ? ((buyVolume / totalVolume) * 100).toFixed(0) : 0}%</span>
            <span className="text-muted-foreground">/</span>
            <span className="text-red-400 ml-1">{totalVolume > 0 ? ((sellVolume / totalVolume) * 100).toFixed(0) : 0}%</span>
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="flex-1 min-h-0 p-0">
        <div className="grid grid-cols-4 px-3 py-1 text-[10px] text-muted-foreground font-mono border-b">
          <span>Price</span><span className="text-right">Size</span><span className="text-right">Total</span><span className="text-right">Time</span>
        </div>
        <ScrollArea className="h-[200px]">
          {displayTrades.map((t, i) => (
            <div key={i} className="grid grid-cols-4 px-3 py-0.5 text-[10px] font-mono hover:bg-muted/30 transition-colors">
              <span className={cn(t.isBuy ? "text-green-400" : "text-red-400")}>{formatPrice(t.price)}</span>
              <span className="text-right">{t.qty.toFixed(5)}</span>
              <span className="text-right text-muted-foreground">{t.total.toFixed(2)}</span>
              <span className="text-right text-muted-foreground">{formatTime(t.time)}</span>
            </div>
          ))}
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
