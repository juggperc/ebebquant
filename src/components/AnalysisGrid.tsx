import { useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

export function AnalysisGrid({ signals }) {
  const sorted = useMemo(() => [...signals].sort((a, b) => b.strength - a.strength), [signals])
  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-2 shrink-0"><CardTitle className="text-xs font-mono">Signal Matrix</CardTitle></CardHeader>
      <CardContent className="flex-1 min-h-0 p-0">
        <div className="grid grid-cols-[1fr_60px_50px_50px] px-3 py-1 text-[10px] text-muted-foreground font-mono border-b"><span>Indicator</span><span className="text-right">Value</span><span className="text-center">Signal</span><span className="text-right">Str.</span></div>
        <div className="overflow-y-auto" style={{ maxHeight: "calc(100% - 24px)" }}>
          {sorted.map((signal, i) => (
            <div key={i} className={cn("grid grid-cols-[1fr_60px_50px_50px] px-3 py-1 text-[10px] font-mono border-b border-border/30 hover:bg-muted/30 transition-colors")}>
              <span className="truncate pr-2">{signal.name}</span>
              <span className="text-right text-muted-foreground">{signal.value.toFixed(2)}</span>
              <span className="text-center">
                <Badge variant={signal.signal === "bullish" ? "success" : signal.signal === "bearish" ? "destructive" : "secondary"} className="text-[9px] h-4 px-1">
                  {signal.signal === "bullish" ? "B" : signal.signal === "bearish" ? "S" : "-"}
                </Badge>
              </span>
              <span className="text-right text-muted-foreground">{(signal.strength * 100).toFixed(0)}%</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
