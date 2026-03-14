import { useEffect, useRef, useCallback } from "react"
import { createChart } from "lightweight-charts"

export function CandlestickChart({ data }) {
  const containerRef = useRef(null)
  const chartRef = useRef(null)
  const seriesRef = useRef(null)

  const initChart = useCallback(() => {
    if (!containerRef.current) return
    if (chartRef.current) chartRef.current.remove()
    const rect = containerRef.current.getBoundingClientRect()
    const chart = createChart(containerRef.current, {
      width: rect.width || 800, height: rect.height || 400,
      layout: { background: { color: "transparent" }, textColor: "#a1a1aa", fontFamily: "monospace", fontSize: 10 },
      grid: { vertLines: { color: "#27272a" }, horzLines: { color: "#27272a" } },
      crosshair: { mode: 1, vertLine: { color: "#3f3f46", width: 1, style: 2 }, horzLine: { color: "#3f3f46", width: 1, style: 2 } },
      rightPriceScale: { borderColor: "#27272a", scaleMargins: { top: 0.1, bottom: 0.2 } },
      timeScale: { borderColor: "#27272a", timeVisible: true, barSpacing: 6, rightOffset: 5 },
    })
    const series = chart.addCandlestickSeries({ upColor: "#22c55e", downColor: "#ef4444", borderUpColor: "#22c55e", borderDownColor: "#ef4444", wickUpColor: "#22c55e", wickDownColor: "#ef4444" })
    chartRef.current = chart
    seriesRef.current = series
    const ro = new ResizeObserver(entries => { for (const e of entries) { const { width, height } = e.contentRect; if (width > 0 && height > 0) chart.applyOptions({ width, height }) } })
    ro.observe(containerRef.current)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    const cleanup = initChart()
    return () => { cleanup?.(); if (chartRef.current) { chartRef.current.remove(); chartRef.current = null; seriesRef.current = null } }
  }, [initChart])

  useEffect(() => {
    if (seriesRef.current && data.length > 0) {
      seriesRef.current.setData(data.map(d => ({ time: d.time, open: d.open, high: d.high, low: d.low, close: d.close })))
    }
  }, [data])

  return <div ref={containerRef} className="w-full h-full" />
}

export function VolumeChart({ data }) {
  const containerRef = useRef(null)
  const chartRef = useRef(null)
  const seriesRef = useRef(null)

  const initChart = useCallback(() => {
    if (!containerRef.current) return
    if (chartRef.current) chartRef.current.remove()
    const rect = containerRef.current.getBoundingClientRect()
    const chart = createChart(containerRef.current, {
      width: rect.width || 800, height: rect.height || 100,
      layout: { background: { color: "transparent" }, textColor: "#a1a1aa", fontFamily: "monospace", fontSize: 10 },
      grid: { vertLines: { color: "#27272a" }, horzLines: { color: "#27272a" } },
      rightPriceScale: { borderColor: "#27272a", scaleMargins: { top: 0.1, bottom: 0 } },
      timeScale: { borderColor: "#27272a", timeVisible: true, barSpacing: 6, rightOffset: 5 },
      handleScroll: false, handleScale: false,
    })
    const series = chart.addHistogramSeries({ priceFormat: { type: "volume" }, priceScaleId: "" })
    chartRef.current = chart
    seriesRef.current = series
    const ro = new ResizeObserver(entries => { for (const e of entries) { const { width, height } = e.contentRect; if (width > 0 && height > 0) chart.applyOptions({ width, height }) } })
    ro.observe(containerRef.current)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    const cleanup = initChart()
    return () => { cleanup?.(); if (chartRef.current) { chartRef.current.remove(); chartRef.current = null; seriesRef.current = null } }
  }, [initChart])

  useEffect(() => {
    if (seriesRef.current && data.length > 0) {
      const maxVol = Math.max(...data.map(d => d.volume))
      seriesRef.current.setData(data.map(d => ({ time: d.time, value: d.volume, color: d.close >= d.open ? "rgba(34,197,94," + (0.3 + 0.7 * d.volume / maxVol) + ")" : "rgba(239,68,68," + (0.3 + 0.7 * d.volume / maxVol) + ")" })))
    }
  }, [data])

  return <div ref={containerRef} className="w-full h-full" />
}
