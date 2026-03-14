import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn, formatPrice } from "@/lib/utils"

export function PredictionPanel({ prediction, currentPrice }) {
  if (!prediction) return <Card className="h-full"><CardHeader className="pb-2"><CardTitle className="text-xs font-mono">5-Minute Prediction</CardTitle></CardHeader><CardContent><div className="text-xs text-muted-foreground text-center py-4">Loading analysis...</div></CardContent></Card>

  const directionColor = prediction.direction === "up" ? "text-green-400" : prediction.direction === "down" ? "text-red-400" : "text-yellow-400"
  const riskColor = prediction.riskLevel === "low" ? "bg-green-500/15 text-green-500" : prediction.riskLevel === "medium" ? "bg-yellow-500/15 text-yellow-500" : "bg-red-500/15 text-red-500"
  const bullishSignals = prediction.signals.filter(s => s.signal === "bullish")
  const bearishSignals = prediction.signals.filter(s => s.signal === "bearish")
  const neutralSignals = prediction.signals.filter(s => s.signal === "neutral")

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-2 shrink-0">
        <div className="flex items-center justify-between">
          <CardTitle className="text-xs font-mono">5-Minute Prediction</CardTitle>
          <Badge variant="outline" className={cn("text-[10px]", riskColor)}>Risk: {prediction.riskLevel}</Badge>
        </div>
      </CardHeader>
      <CardContent className="flex-1 min-h-0 overflow-hidden">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <span className={cn("text-2xl font-mono font-bold uppercase", directionColor)}>{prediction.direction}</span>
            <span className="text-xs text-muted-foreground font-mono">@ {prediction.confidence}% confidence</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-md border p-2"><div className="text-[10px] text-muted-foreground">Target</div><div className="text-sm font-mono font-medium">{prediction.targetPrice ? formatPrice(prediction.targetPrice) : "---"}</div></div>
            <div className="rounded-md border p-2"><div className="text-[10px] text-muted-foreground">Stop Loss</div><div className="text-sm font-mono font-medium">{prediction.stopLoss ? formatPrice(prediction.stopLoss) : "---"}</div></div>
            <div className="rounded-md border p-2"><div className="text-[10px] text-muted-foreground">Expected Move</div><div className="text-sm font-mono font-medium">+-{formatPrice(prediction.expectedMove)}</div></div>
            <div className="rounded-md border p-2"><div className="text-[10px] text-muted-foreground">Move %</div><div className="text-sm font-mono font-medium">+-{prediction.expectedMovePercent.toFixed(3)}%</div></div>
          </div>
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[10px]"><span className="text-muted-foreground">Confidence</span><span className="font-mono">{prediction.confidence}%</span></div>
            <Progress value={prediction.confidence} className="h-1.5" />
          </div>
          <div className="space-y-1">
            <div className="text-[10px] text-muted-foreground mb-1">Signal Breakdown</div>
            <div className="flex items-center gap-2">
              <div className="flex-1 h-2 rounded-full bg-red-500/20 overflow-hidden"><div className="h-full bg-green-500 transition-all" style={{ width: (bullishSignals.length / prediction.signals.length * 100) + "%" }} /></div>
            </div>
            <div className="flex justify-between text-[10px] font-mono">
              <span className="text-green-400">{bullishSignals.length} bullish</span>
              <span className="text-muted-foreground">{neutralSignals.length} neutral</span>
              <span className="text-red-400">{bearishSignals.length} bearish</span>
            </div>
          </div>
          <div>
            <div className="text-[10px] text-muted-foreground mb-1.5">Active Signals</div>
            <ScrollArea className="h-[120px]">
              <div className="space-y-1">
                {prediction.signals.filter(s => s.signal !== "neutral").sort((a, b) => b.strength - a.strength).map((signal, i) => (
                  <div key={i} className="flex items-center justify-between px-2 py-1 rounded text-[10px] font-mono border border-border/50">
                    <div className="flex items-center gap-2">
                      <div className={cn("w-1.5 h-1.5 rounded-full", signal.signal === "bullish" ? "bg-green-500" : "bg-red-500")} />
                      <span>{signal.name}</span>
                    </div>
                    <span className="text-muted-foreground">{(signal.strength * 100).toFixed(0)}%</span>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
