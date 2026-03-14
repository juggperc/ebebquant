import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatPrice(price: number, decimals: number = 2): string {
  return price.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
}

export function formatVolume(volume: number): string {
  if (volume >= 1e9) return (volume / 1e9).toFixed(2) + 'B'
  if (volume >= 1e6) return (volume / 1e6).toFixed(2) + 'M'
  if (volume >= 1e3) return (volume / 1e3).toFixed(2) + 'K'
  return volume.toFixed(2)
}

export function formatPercent(value: number): string {
  const sign = value >= 0 ? '+' : ''
  return sign + value.toFixed(2) + '%'
}

export function formatTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })
}

export function standardDeviation(values: number[]): number {
  const mean = values.reduce((a, b) => a + b, 0) / values.length
  const squareDiffs = values.map(v => Math.pow(v - mean, 2))
  return Math.sqrt(squareDiffs.reduce((a, b) => a + b, 0) / values.length)
}

export function exponentialMovingAverage(values: number[], period: number): number[] {
  const k = 2 / (period + 1)
  const ema: number[] = [values[0]]
  for (let i = 1; i < values.length; i++) {
    ema.push(values[i] * k + ema[i - 1] * (1 - k))
  }
  return ema
}

export function simpleMovingAverage(values: number[], period: number): number[] {
  const sma: number[] = []
  for (let i = 0; i < values.length; i++) {
    if (i < period - 1) { sma.push(NaN) }
    else { sma.push(values.slice(i - period + 1, i + 1).reduce((a, b) => a + b, 0) / period) }
  }
  return sma
}

export function relativeStrengthIndex(prices: number[], period: number = 14): number[] {
  const rsi: number[] = []
  for (let i = period; i < prices.length; i++) {
    let gains = 0, losses = 0
    for (let j = i - period + 1; j <= i; j++) {
      const change = prices[j] - prices[j - 1]
      if (change > 0) gains += change; else losses += Math.abs(change)
    }
    const avgGain = gains / period
    const avgLoss = losses / period
    const rs = avgLoss === 0 ? 100 : avgGain / avgLoss
    rsi.push(100 - (100 / (1 + rs)))
  }
  return rsi
}

export function bollingerBands(prices: number[], period: number = 20, multiplier: number = 2) {
  const sma = simpleMovingAverage(prices, period)
  const upper: number[] = [], lower: number[] = []
  for (let i = 0; i < prices.length; i++) {
    if (i < period - 1) { upper.push(NaN); lower.push(NaN) }
    else {
      const slice = prices.slice(i - period + 1, i + 1)
      const mean = sma[i]
      const variance = slice.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / period
      const std = Math.sqrt(variance)
      upper.push(mean + multiplier * std)
      lower.push(mean - multiplier * std)
    }
  }
  return { middle: sma, upper, lower }
}

export function macd(prices: number[], fastPeriod: number = 12, slowPeriod: number = 26, signalPeriod: number = 9) {
  const fastEma = exponentialMovingAverage(prices, fastPeriod)
  const slowEma = exponentialMovingAverage(prices, slowPeriod)
  const macdLine = fastEma.map((v, i) => v - slowEma[i])
  const filteredMacd = macdLine.filter(v => !isNaN(v))
  const signalLine = exponentialMovingAverage(filteredMacd, signalPeriod)
  const histogram = macdLine.map((v, i) => v - (signalLine[i] || 0))
  return { macdLine, signalLine, histogram }
}

export function atr(highs: number[], lows: number[], closes: number[], period: number = 14): number[] {
  const trueRanges: number[] = [highs[0] - lows[0]]
  for (let i = 1; i < highs.length; i++) {
    trueRanges.push(Math.max(highs[i] - lows[i], Math.abs(highs[i] - closes[i - 1]), Math.abs(lows[i] - closes[i - 1])))
  }
  return exponentialMovingAverage(trueRanges, period)
}

export function stochasticOscillator(highs: number[], lows: number[], closes: number[], kPeriod: number = 14, dPeriod: number = 3) {
  const k: number[] = []
  for (let i = 0; i < closes.length; i++) {
    if (i < kPeriod - 1) { k.push(NaN) }
    else {
      const highest = Math.max(...highs.slice(i - kPeriod + 1, i + 1))
      const lowest = Math.min(...lows.slice(i - kPeriod + 1, i + 1))
      k.push(highest === lowest ? 50 : ((closes[i] - lowest) / (highest - lowest)) * 100)
    }
  }
  const d = simpleMovingAverage(k.filter(v => !isNaN(v)), dPeriod)
  return { k, d }
}

export function onBalanceVolume(closes: number[], volumes: number[]): number[] {
  const obv: number[] = [volumes[0]]
  for (let i = 1; i < closes.length; i++) {
    if (closes[i] > closes[i - 1]) obv.push(obv[i - 1] + volumes[i])
    else if (closes[i] < closes[i - 1]) obv.push(obv[i - 1] - volumes[i])
    else obv.push(obv[i - 1])
  }
  return obv
}

export function ichimokuCloud(highs: number[], lows: number[], closes: number[], tenkanPeriod: number = 9, kijunPeriod: number = 26, senkouBPeriod: number = 52) {
  const tenkanSen: number[] = [], kijunSen: number[] = [], senkouSpanB: number[] = []
  for (let i = 0; i < closes.length; i++) {
    if (i >= tenkanPeriod - 1) {
      tenkanSen.push((Math.max(...highs.slice(i - tenkanPeriod + 1, i + 1)) + Math.min(...lows.slice(i - tenkanPeriod + 1, i + 1))) / 2)
    } else { tenkanSen.push(NaN) }
    if (i >= kijunPeriod - 1) {
      kijunSen.push((Math.max(...highs.slice(i - kijunPeriod + 1, i + 1)) + Math.min(...lows.slice(i - kijunPeriod + 1, i + 1))) / 2)
    } else { kijunSen.push(NaN) }
    if (i >= senkouBPeriod - 1) {
      senkouSpanB.push((Math.max(...highs.slice(i - senkouBPeriod + 1, i + 1)) + Math.min(...lows.slice(i - senkouBPeriod + 1, i + 1))) / 2)
    } else { senkouSpanB.push(NaN) }
  }
  const senkouSpanA = tenkanSen.map((t, i) => (!isNaN(t) && !isNaN(kijunSen[i])) ? (t + kijunSen[i]) / 2 : NaN)
  return { tenkanSen, kijunSen, senkouSpanA, senkouSpanB }
}

export function moneyFlowIndex(highs: number[], lows: number[], closes: number[], volumes: number[], period: number = 14): number[] {
  const mfi: number[] = []
  const typicalPrices = closes.map((c, i) => (highs[i] + lows[i] + c) / 3)
  for (let i = period; i < closes.length; i++) {
    let positiveMF = 0, negativeMF = 0
    for (let j = i - period + 1; j <= i; j++) {
      const mf = typicalPrices[j] * volumes[j]
      if (typicalPrices[j] > typicalPrices[j - 1]) positiveMF += mf
      else if (typicalPrices[j] < typicalPrices[j - 1]) negativeMF += mf
    }
    mfi.push(negativeMF === 0 ? 100 : 100 - (100 / (1 + positiveMF / negativeMF)))
  }
  return mfi
}

export function averageDirectionalIndex(highs: number[], lows: number[], closes: number[], period: number = 14): number[] {
  const adx: number[] = []
  for (let i = period; i < closes.length; i++) {
    let plusSum = 0, minusSum = 0
    for (let j = i - period + 1; j <= i; j++) {
      const upMove = highs[j] - highs[j - 1]
      const downMove = lows[j - 1] - lows[j]
      plusSum += upMove > downMove && upMove > 0 ? upMove : 0
      minusSum += downMove > upMove && downMove > 0 ? downMove : 0
    }
    const plusDI = plusSum / period
    const minusDI = minusSum / period
    const dx = (plusDI + minusDI) === 0 ? 0 : Math.abs(plusDI - minusDI) / (plusDI + minusDI) * 100
    adx.push(dx)
  }
  return adx
}
