import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { BarChart3, TrendingUp, Grid3X3, Maximize2, RefreshCw, Settings, Download, Layers, Activity } from "lucide-react"

const intervals = [{ value: "1m", label: "1m" }, { value: "3m", label: "3m" }, { value: "5m", label: "5m" }, { value: "15m", label: "15m" }, { value: "30m", label: "30m" }, { value: "1h", label: "1H" }, { value: "4h", label: "4H" }, { value: "1d", label: "1D" }]

export function Toolbar({ interval, onIntervalChange, onRefresh }) {
  return (
    <div className="h-9 border-b bg-card flex items-center px-3 gap-1">
      <div className="flex items-center gap-0.5">
        <Button variant="ghost" size="icon" className="h-7 w-7" title="Chart"><BarChart3 className="h-3.5 w-3.5" /></Button>
        <Button variant="ghost" size="icon" className="h-7 w-7" title="Trend"><TrendingUp className="h-3.5 w-3.5" /></Button>
        <Button variant="ghost" size="icon" className="h-7 w-7" title="Grid"><Grid3X3 className="h-3.5 w-3.5" /></Button>
        <Button variant="ghost" size="icon" className="h-7 w-7" title="Indicators"><Layers className="h-3.5 w-3.5" /></Button>
        <Button variant="ghost" size="icon" className="h-7 w-7" title="Activity"><Activity className="h-3.5 w-3.5" /></Button>
      </div>
      <Separator orientation="vertical" className="h-5 mx-1" />
      <div className="flex items-center gap-0.5">
        {intervals.map(iv => (
          <Button key={iv.value} variant={interval === iv.value ? "secondary" : "ghost"} size="sm" className="h-6 px-2 text-[10px] font-mono" onClick={() => onIntervalChange(iv.value)}>{iv.label}</Button>
        ))}
      </div>
      <Separator orientation="vertical" className="h-5 mx-1" />
      <div className="flex items-center gap-0.5">
        <Button variant="ghost" size="icon" className="h-7 w-7" title="Refresh" onClick={onRefresh}><RefreshCw className="h-3.5 w-3.5" /></Button>
        <Button variant="ghost" size="icon" className="h-7 w-7" title="Export"><Download className="h-3.5 w-3.5" /></Button>
        <Button variant="ghost" size="icon" className="h-7 w-7" title="Fullscreen"><Maximize2 className="h-3.5 w-3.5" /></Button>
        <Button variant="ghost" size="icon" className="h-7 w-7" title="Settings"><Settings className="h-3.5 w-3.5" /></Button>
      </div>
      <div className="ml-auto flex items-center gap-2">
        <span className="text-[10px] text-muted-foreground font-mono">BTC/USDT Perpetual</span>
      </div>
    </div>
  )
}
