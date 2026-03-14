import { useMemo, useCallback, useEffect, useState, useRef } from "react"
import { Group, Panel, Separator } from "react-resizable-panels"
import { TooltipProvider } from "@/components/ui/tooltip"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { TickerBar } from "@/components/TickerBar"
import { Toolbar } from "@/components/Toolbar"
import { CandlestickChart, VolumeChart } from "@/components/CandlestickChart"
import { OrderBook } from "@/components/OrderBook"
import { RecentTrades } from "@/components/RecentTrades"
import { PredictionPanel } from "@/components/PredictionPanel"
import { ScriptManager } from "@/components/ScriptManager"
import { AnalysisGrid } from "@/components/AnalysisGrid"
import { StatusBar } from "@/components/StatusBar"
import { useTicker, useOrderBook, useKlines, useTrades, useConnectionMonitor, useLocalStorage } from "@/hooks/useMarketData"
import { defaultScripts, generatePrediction } from "@/scripts/analysis-engine"
import type { ScriptDefinition } from "@/scripts/analysis-engine"
import { binanceWS } from "@/services/binance-ws"

function App() {
  const [interval, setInterval] = useState('1m')
  const [scripts, setScripts] = useLocalStorage<ScriptDefinition[]>('ebebquant-scripts', defaultScripts)
  const [rightPanelTab, setRightPanelTab] = useState('orderbook')
  const [bottomPanelTab, setBottomPanelTab] = useState('scripts')
  const frameRef = useRef(0)
  const lastFrameTime = useRef(performance.now())
  const [fps, setFps] = useState(60)

  const { ticker, status } = useTicker('btcusdt')
  const { klines, isHistoryLoaded } = useKlines('btcusdt', interval)
  const depth = useOrderBook('btcusdt')
  const trades = useTrades('btcusdt')
  const { status: connStatus, lastUpdate } = useConnectionMonitor()

  useEffect(() => {
    let running = true
    const measureFps = () => {
      if (!running) return
      frameRef.current++
      const now = performance.now()
      if (now - lastFrameTime.current >= 1000) {
        setFps(frameRef.current)
        frameRef.current = 0
        lastFrameTime.current = now
      }
      requestAnimationFrame(measureFps)
    }
    requestAnimationFrame(measureFps)
    return () => { running = false }
  }, [])

  const prediction = useMemo(() => {
    if (!isHistoryLoaded || klines.length < 50) return null
    return generatePrediction(klines, scripts)
  }, [klines, isHistoryLoaded, scripts])

  const handleToggleScript = useCallback((id: string) => {
    setScripts((prev: ScriptDefinition[]) => prev.map(s => s.id === id ? { ...s, enabled: !s.enabled } : s))
  }, [setScripts])

  const handleWeightChange = useCallback((id: string, weight: number) => {
    setScripts((prev: ScriptDefinition[]) => prev.map(s => s.id === id ? { ...s, weight } : s))
  }, [setScripts])

  const handleParamChange = useCallback((scriptId: string, param: string, value: number) => {
    setScripts((prev: ScriptDefinition[]) => prev.map(s => s.id === scriptId ? { ...s, params: { ...s.params, [param]: value } } : s))
  }, [setScripts])

  const handleScriptUpdate = useCallback((id: string, updates: Partial<ScriptDefinition>) => {
    setScripts((prev: ScriptDefinition[]) => prev.map(s => s.id === id ? { ...s, ...updates } : s))
  }, [setScripts])

  const handleAddScript = useCallback((script: ScriptDefinition) => {
    setScripts((prev: ScriptDefinition[]) => [...prev, script])
  }, [setScripts])

  const handleRemoveScript = useCallback((id: string) => {
    setScripts((prev: ScriptDefinition[]) => prev.filter(s => s.id !== id))
  }, [setScripts])

  const handleRefresh = useCallback(() => {
    binanceWS.disconnect()
    setTimeout(() => binanceWS.connect('btcusdt'), 100)
  }, [])

  const currentPrice = ticker ? parseFloat(ticker.lastPrice) : 0
  const latency = Date.now() - lastUpdate

  return (
    <TooltipProvider>
      <div className="h-screen w-screen flex flex-col bg-background text-foreground overflow-hidden">
        <TickerBar ticker={ticker} status={status} />
        <Toolbar interval={interval} onIntervalChange={setInterval} onRefresh={handleRefresh} />
        <div className="flex-1 min-h-0">
          <Group orientation="horizontal">
            <Panel id="main-chart" defaultSize={70} minSize={40}>
              <Group orientation="vertical">
                <Panel id="candles" defaultSize={75} minSize={30}>
                  <div className="h-full flex flex-col">
                    <div className="flex-1 min-h-0">
                      <CandlestickChart data={klines} />
                    </div>
                  </div>
                </Panel>
                <Separator className="h-1 bg-border hover:bg-primary/50 transition-colors" />
                <Panel id="volume" defaultSize={25} minSize={10}>
                  <div className="h-full">
                    <VolumeChart data={klines} />
                  </div>
                </Panel>
              </Group>
            </Panel>
            <Separator className="w-1 bg-border hover:bg-primary/50 transition-colors" />
            <Panel id="right-panel" defaultSize={30} minSize={20} maxSize={45}>
              <Tabs value={rightPanelTab} onValueChange={setRightPanelTab} className="h-full flex flex-col">
                <div className="border-b bg-card px-2">
                  <TabsList className="h-7 bg-transparent p-0">
                    <TabsTrigger value="orderbook" className="text-[10px] h-7 px-2">Order Book</TabsTrigger>
                    <TabsTrigger value="trades" className="text-[10px] h-7 px-2">Trades</TabsTrigger>
                    <TabsTrigger value="prediction" className="text-[10px] h-7 px-2">Prediction</TabsTrigger>
                    <TabsTrigger value="signals" className="text-[10px] h-7 px-2">Signals</TabsTrigger>
                  </TabsList>
                </div>
                <div className="flex-1 min-h-0">
                  <TabsContent value="orderbook" className="h-full m-0 p-0 data-[state=active]:flex data-[state=active]:flex-col">
                    <div className="flex-1 min-h-0"><OrderBook depth={depth} /></div>
                  </TabsContent>
                  <TabsContent value="trades" className="h-full m-0 p-0 data-[state=active]:flex data-[state=active]:flex-col">
                    <div className="flex-1 min-h-0"><RecentTrades trades={trades} /></div>
                  </TabsContent>
                  <TabsContent value="prediction" className="h-full m-0 p-0 data-[state=active]:flex data-[state=active]:flex-col">
                    <div className="flex-1 min-h-0"><PredictionPanel prediction={prediction} currentPrice={currentPrice} /></div>
                  </TabsContent>
                  <TabsContent value="signals" className="h-full m-0 p-0 data-[state=active]:flex data-[state=active]:flex-col">
                    <div className="flex-1 min-h-0"><AnalysisGrid signals={prediction?.signals || []} /></div>
                  </TabsContent>
                </div>
              </Tabs>
            </Panel>
          </Group>
        </div>
        <Separator className="h-1 bg-border hover:bg-primary/50 transition-colors" />
        <div className="h-[280px] min-h-[100px] shrink-0">
          <Tabs value={bottomPanelTab} onValueChange={setBottomPanelTab} className="h-full flex flex-col">
            <div className="border-b bg-card px-2">
              <TabsList className="h-7 bg-transparent p-0">
                <TabsTrigger value="scripts" className="text-[10px] h-7 px-2">Analysis Scripts</TabsTrigger>
                <TabsTrigger value="prediction" className="text-[10px] h-7 px-2">Prediction Details</TabsTrigger>
                <TabsTrigger value="logs" className="text-[10px] h-7 px-2">Output Log</TabsTrigger>
              </TabsList>
            </div>
            <div className="flex-1 min-h-0">
              <TabsContent value="scripts" className="h-full m-0 p-0 data-[state=active]:flex data-[state=active]:flex-col">
                <div className="flex-1 min-h-0">
                  <ScriptManager
                    scripts={scripts}
                    onToggle={handleToggleScript}
                    onWeightChange={handleWeightChange}
                    onParamChange={handleParamChange}
                    
                    onAddScript={handleAddScript}
                    onRemoveScript={handleRemoveScript}
                    sampleData={klines.slice(-100)}
                  />
                </div>
              </TabsContent>
              <TabsContent value="prediction" className="h-full m-0 p-0 data-[state=active]:flex data-[state=active]:flex-col">
                <div className="flex-1 min-h-0 overflow-y-auto p-3">
                  {prediction ? (
                    <div className="space-y-3 font-mono text-xs">
                      <div className="grid grid-cols-4 gap-3">
                        <div className="rounded-md border p-2">
                          <div className="text-[10px] text-muted-foreground">Direction</div>
                          <div className={prediction.direction === 'up' ? 'text-lg font-bold uppercase text-green-400' : prediction.direction === 'down' ? 'text-lg font-bold uppercase text-red-400' : 'text-lg font-bold uppercase text-yellow-400'}>{prediction.direction}</div>
                        </div>
                        <div className="rounded-md border p-2">
                          <div className="text-[10px] text-muted-foreground">Confidence</div>
                          <div className="text-lg font-bold">{prediction.confidence}%</div>
                        </div>
                        <div className="rounded-md border p-2">
                          <div className="text-[10px] text-muted-foreground">Expected Move</div>
                          <div className="text-lg font-bold">±{prediction.expectedMovePercent.toFixed(3)}%</div>
                        </div>
                        <div className="rounded-md border p-2">
                          <div className="text-[10px] text-muted-foreground">Risk Level</div>
                          <div className={prediction.riskLevel === 'low' ? 'text-lg font-bold uppercase text-green-400' : prediction.riskLevel === 'medium' ? 'text-lg font-bold uppercase text-yellow-400' : 'text-lg font-bold uppercase text-red-400'}>{prediction.riskLevel}</div>
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-3">
                        <div className="rounded-md border p-2"><div className="text-[10px] text-muted-foreground">Entry</div><div className="font-bold">{prediction.entryPrice?.toFixed(2)}</div></div>
                        <div className="rounded-md border p-2"><div className="text-[10px] text-muted-foreground">Target</div><div className="font-bold text-green-400">{prediction.targetPrice?.toFixed(2)}</div></div>
                        <div className="rounded-md border p-2"><div className="text-[10px] text-muted-foreground">Stop Loss</div><div className="font-bold text-red-400">{prediction.stopLoss?.toFixed(2)}</div></div>
                      </div>
                    </div>
                  ) : (<div className="text-xs text-muted-foreground text-center py-8">Loading prediction data...</div>)}
                </div>
              </TabsContent>
              <TabsContent value="logs" className="h-full m-0 p-0 data-[state=active]:flex data-[state=active]:flex-col">
                <div className="flex-1 min-h-0 overflow-y-auto p-3 font-mono text-[10px] space-y-0.5">
                  <div className="text-muted-foreground">ebebquant initialized</div>
                  <div className="text-green-400">WebSocket connected to Binance</div>
                  <div className="text-muted-foreground">{klines.length} candles loaded, {scripts.filter(s => s.enabled).length}/{scripts.length} scripts active</div>
                  {prediction && <div className="text-blue-400">Prediction: {prediction.direction} ({prediction.confidence}% confidence, {prediction.riskLevel} risk)</div>}
                </div>
              </TabsContent>
            </div>
          </Tabs>
        </div>
        <StatusBar status={connStatus} latency={latency} ohlcvCount={klines.length} signalCount={prediction?.signals.length || 0} frameRate={fps} />
      </div>
    </TooltipProvider>
  )
}

export default App
