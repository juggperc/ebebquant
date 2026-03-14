import { cn } from "@/lib/utils"

export function StatusBar({ status, latency, ohlcvCount, signalCount, frameRate }) {
  const statusColor = status === "connected" ? "bg-green-500" : status === "connecting" ? "bg-yellow-500 animate-pulse" : "bg-red-500"
  return (
    <div className="h-6 border-t bg-card flex items-center px-4 gap-6 text-[10px] font-mono text-muted-foreground">
      <div className="flex items-center gap-1.5"><div className={cn("w-1.5 h-1.5 rounded-full", statusColor)} /><span>Binance {status}</span></div>
      <div>Latency: {latency < 1000 ? latency + "ms" : (latency / 1000).toFixed(1) + "s"}</div>
      <div>Candles: {ohlcvCount}</div>
      <div>Signals: {signalCount}</div>
      {frameRate && <div>FPS: {frameRate}</div>}
      <div className="ml-auto">ebebquant v0.1.0</div>
    </div>
  )
}
