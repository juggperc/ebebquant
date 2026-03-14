import { simpleMovingAverage, exponentialMovingAverage, relativeStrengthIndex, bollingerBands, macd, atr, stochasticOscillator, onBalanceVolume, ichimokuCloud, moneyFlowIndex, averageDirectionalIndex, standardDeviation } from "@/lib/utils"

function getReturns(closes) {
  const returns = []
  for (let i = 1; i < closes.length; i++) returns.push((closes[i] - closes[i - 1]) / closes[i - 1])
  return returns
}

function hurstExponent(values) {
  const n = values.length
  if (n < 20) return 0.5
  const maxLag = Math.min(Math.floor(n / 2), 50)
  const logLags = [], logRS = []
  for (let lag = 10; lag <= maxLag; lag += 5) {
    const numSegments = Math.floor(n / lag)
    let avgRS = 0
    for (let s = 0; s < numSegments; s++) {
      const segment = values.slice(s * lag, (s + 1) * lag)
      const mean = segment.reduce((a, b) => a + b, 0) / segment.length
      let cumulativeDeviate = 0, maxDeviate = -Infinity, minDeviate = Infinity
      for (const val of segment) {
        cumulativeDeviate += val - mean
        maxDeviate = Math.max(maxDeviate, cumulativeDeviate)
        minDeviate = Math.min(minDeviate, cumulativeDeviate)
      }
      const range = maxDeviate - minDeviate
      const deviations = []
      cumulativeDeviate = 0
      for (const val of segment) { cumulativeDeviate += val - mean; deviations.push(cumulativeDeviate) }
      const std = Math.sqrt(deviations.reduce((a, b) => a + b * b, 0) / deviations.length)
      if (std > 0) avgRS += range / std
    }
    avgRS /= numSegments
    if (avgRS > 0) { logLags.push(Math.log(lag)); logRS.push(Math.log(avgRS)) }
  }
  if (logLags.length < 2) return 0.5
  const n2 = logLags.length
  const sumX = logLags.reduce((a, b) => a + b, 0)
  const sumY = logRS.reduce((a, b) => a + b, 0)
  const sumXY = logLags.reduce((a, b, i) => a + b * logRS[i], 0)
  const sumX2 = logLags.reduce((a, b) => a + b * b, 0)
  const slope = (n2 * sumXY - sumX * sumY) / (n2 * sumX2 - sumX * sumX)
  return Math.min(Math.max(slope, 0), 1)
}

function momentumScore(closes, periods) {
  let score = 0
  const weights = [0.4, 0.3, 0.2, 0.1]
  for (let i = 0; i < periods.length && i < weights.length; i++) {
    const p = periods[i]
    if (closes.length > p) {
      const m = (closes[closes.length - 1] - closes[closes.length - 1 - p]) / closes[closes.length - 1 - p]
      score += m * weights[i] * 100
    }
  }
  return score
}

function priceAcceleration(closes, period) {
  if (closes.length < period * 2 + 1) return 0
  const fh = [], sh = []
  for (let i = closes.length - period * 2; i < closes.length; i++) {
    const r = (closes[i] - closes[i - 1]) / closes[i - 1]
    if (i < closes.length - period) fh.push(r); else sh.push(r)
  }
  return ((sh.reduce((a, b) => a + b, 0) / sh.length) - (fh.reduce((a, b) => a + b, 0) / fh.length)) * 10000
}

function orderFlowImbalance(prices, volumes, period) {
  let bv = 0, sv = 0
  const start = Math.max(0, prices.length - period)
  for (let i = start + 1; i < prices.length; i++) {
    if (prices[i] > prices[i - 1]) bv += volumes[i]; else sv += volumes[i]
  }
  const t = bv + sv
  return t > 0 ? (bv - sv) / t : 0
}


export const defaultScripts = [
  {id:"rsi",name:"RSI (14)",category:"Momentum",description:"RSI",enabled:true,weight:1.0,params:{period:14,overbought:70,oversold:30},compute:(c,p)=>{const cls=c.map(x=>x.close);const r=relativeStrengthIndex(cls,p.period);const v=r[r.length-1]||50;let s="neutral";if(v<p.oversold)s="bullish";else if(v>p.overbought)s="bearish";return{name:"RSI",category:"Momentum",signal:s,strength:Math.abs(50-v)/50,value:v,description:"RSI "+v.toFixed(1)}}},
  {id:"macd",name:"MACD",category:"Momentum",description:"MACD",enabled:true,weight:1.2,params:{fast:12,slow:26,signal:9},compute:(c,p)=>{const cls=c.map(x=>x.close);const r=macd(cls,p.fast,p.slow,p.signal);const h=r.histogram[r.histogram.length-1]||0;return{name:"MACD",category:"Momentum",signal:h>0?"bullish":h<0?"bearish":"neutral",strength:Math.min(Math.abs(h)/100,1),value:h,description:"MACD "+h.toFixed(2)}}},
  {id:"bollinger",name:"Bollinger Bands",category:"Volatility",description:"BB",enabled:true,weight:1.0,params:{period:20,multiplier:2},compute:(c,p)=>{const cls=c.map(x=>x.close);const bb=bollingerBands(cls,p.period,p.multiplier);const cur=cls[cls.length-1];const u=bb.upper[bb.upper.length-1]||cur;const l=bb.lower[bb.lower.length-1]||cur;const pb=(cur-l)/(u-l);return{name:"Bollinger",category:"Volatility",signal:pb<0.2?"bullish":pb>0.8?"bearish":"neutral",strength:Math.abs(pb-0.5)*2,value:pb,description:"%B "+(pb*100).toFixed(1)+"%"}}},
  {id:"vwap",name:"VWAP",category:"Volume",description:"VWAP",enabled:true,weight:1.1,params:{},compute:(c)=>{const cls=c.map(x=>x.close);const vols=c.map(x=>x.volume);let tpv=0,tv=0;for(let i=0;i<cls.length;i++){tpv+=cls[i]*vols[i];tv+=vols[i]}const vw=tv>0?tpv/tv:cls[cls.length-1];const cur=cls[cls.length-1];const d=((cur-vw)/vw)*100;return{name:"VWAP",category:"Volume",signal:cur>vw?"bullish":cur<vw?"bearish":"neutral",strength:Math.min(Math.abs(d)/2,1),value:d,description:"VWAP "+Math.abs(d).toFixed(2)+"%"}}},
  {id:"obv",name:"OBV",category:"Volume",description:"OBV",enabled:true,weight:0.8,params:{period:20},compute:(c,p)=>{const cls=c.map(x=>x.close);const vols=c.map(x=>x.volume);const o=onBalanceVolume(cls,vols);const sm=simpleMovingAverage(o,p.period);const co=o[o.length-1];const cs=sm[sm.length-1]||co;return{name:"OBV",category:"Volume",signal:co>cs?"bullish":co<cs?"bearish":"neutral",strength:Math.min(Math.abs(co-cs)/(Math.abs(cs)||1),1),value:co,description:"OBV "+(co>cs?"up":"down")}}},
  {id:"stochastic",name:"Stochastic",category:"Momentum",description:"Stoch",enabled:true,weight:0.9,params:{kPeriod:14,dPeriod:3},compute:(c,p)=>{const st=stochasticOscillator(c.map(x=>x.high),c.map(x=>x.low),c.map(x=>x.close),p.kPeriod,p.dPeriod);const k=st.k[st.k.length-1]||50;const d=st.d[st.d.length-1]||50;return{name:"Stochastic",category:"Momentum",signal:k<20&&d<20?"bullish":k>80&&d>80?"bearish":"neutral",strength:Math.abs(50-k)/50,value:k,description:"%K "+k.toFixed(1)+" %D "+d.toFixed(1)}}},
  {id:"atr",name:"ATR",category:"Volatility",description:"ATR",enabled:true,weight:0.7,params:{period:14},compute:(c,p)=>{const a=atr(c.map(x=>x.high),c.map(x=>x.low),c.map(x=>x.close),p.period);const ca=a[a.length-1]||0;const cp=c[c.length-1].close;return{name:"ATR",category:"Volatility",signal:"neutral",strength:Math.min((ca/cp*100)/2,1),value:ca,description:"ATR "+ca.toFixed(2)}}},
  {id:"ichimoku",name:"Ichimoku",category:"Trend",description:"Ichimoku",enabled:true,weight:1.3,params:{tenkan:9,kijun:26,senkouB:52},compute:(c,p)=>{const ic=ichimokuCloud(c.map(x=>x.high),c.map(x=>x.low),c.map(x=>x.close),p.tenkan,p.kijun,p.senkouB);const cur=c[c.length-1].close;const t=ic.tenkanSen[ic.tenkanSen.length-1]||cur;const k=ic.kijunSen[ic.kijunSen.length-1]||cur;const sa=ic.senkouSpanA[ic.senkouSpanA.length-1]||cur;const sb=ic.senkouSpanB[ic.senkouSpanB.length-1]||cur;const ct=Math.max(sa,sb);const cb=Math.min(sa,sb);return{name:"Ichimoku",category:"Trend",signal:cur>ct&&t>k?"bullish":cur<cb&&t<k?"bearish":"neutral",strength:Math.min(Math.abs(cur-(ct+cb)/2)/cur*10,1),value:cur>ct?1:cur<cb?-1:0,description:"Cloud "+(cur>ct?"above":cur<cb?"below":"in")}}},
  {id:"mfi",name:"MFI",category:"Volume",description:"MFI",enabled:true,weight:0.9,params:{period:14,overbought:80,oversold:20},compute:(c,p)=>{const m=moneyFlowIndex(c.map(x=>x.high),c.map(x=>x.low),c.map(x=>x.close),c.map(x=>x.volume),p.period);const v=m[m.length-1]||50;return{name:"MFI",category:"Volume",signal:v<p.oversold?"bullish":v>p.overbought?"bearish":"neutral",strength:Math.abs(50-v)/50,value:v,description:"MFI "+v.toFixed(1)}}},
  {id:"adx",name:"ADX",category:"Trend",description:"ADX",enabled:true,weight:1.0,params:{period:14},compute:(c,p)=>{const a=averageDirectionalIndex(c.map(x=>x.high),c.map(x=>x.low),c.map(x=>x.close),p.period);const v=a[a.length-1]||0;const r=c.slice(-5).map(x=>x.close);return{name:"ADX",category:"Trend",signal:v>25?(r[r.length-1]>r[0]?"bullish":"bearish"):"neutral",strength:Math.min(v/50,1),value:v,description:"ADX "+v.toFixed(1)}}},
  {id:"orderflow",name:"Order Flow",category:"Microstructure",description:"OFI",enabled:true,weight:1.2,params:{period:50},compute:(c,p)=>{const im=orderFlowImbalance(c.map(x=>x.close),c.map(x=>x.volume),p.period);return{name:"Order Flow",category:"Microstructure",signal:im>0.15?"bullish":im<-0.15?"bearish":"neutral",strength:Math.abs(im),value:im*100,description:"OFI "+(im*100).toFixed(1)+"%"}}},
  {id:"hurst",name:"Hurst",category:"Microstructure",description:"Hurst",enabled:true,weight:0.8,params:{},compute:(c)=>{const h=hurstExponent(c.map(x=>x.close));return{name:"Hurst",category:"Microstructure",signal:h>0.6?"bullish":"neutral",strength:Math.abs(h-0.5)*2,value:h,description:"H="+h.toFixed(3)}}},
  {id:"momentum",name:"Momentum",category:"Momentum",description:"MTF",enabled:true,weight:1.1,params:{},compute:(c)=>{const cls=c.map(x=>x.close);const sc=momentumScore(cls,[5,10,20,50]);return{name:"Momentum",category:"Momentum",signal:sc>0.5?"bullish":sc<-0.5?"bearish":"neutral",strength:Math.min(Math.abs(sc)/3,1),value:sc,description:"Score "+sc.toFixed(2)+"%"}}},
  {id:"acceleration",name:"Acceleration",category:"Microstructure",description:"Accel",enabled:true,weight:0.9,params:{period:10},compute:(c,p)=>{const a=priceAcceleration(c.map(x=>x.close),p.period);return{name:"Acceleration",category:"Microstructure",signal:a>5?"bullish":a<-5?"bearish":"neutral",strength:Math.min(Math.abs(a)/20,1),value:a,description:"Accel "+a.toFixed(2)}}},
  {id:"volregime",name:"Vol Regime",category:"Volatility",description:"VR",enabled:true,weight:0.8,params:{shortPeriod:10,longPeriod:50},compute:(c,p)=>{const cls=c.map(x=>x.close);const r1=getReturns(cls.slice(-p.shortPeriod));const r2=getReturns(cls.slice(-p.longPeriod));const sv=standardDeviation(r1);const lv=standardDeviation(r2);const r=lv>0?sv/lv:1;return{name:"Vol Regime",category:"Volatility",signal:r>1.5?"bearish":"neutral",strength:Math.min(Math.abs(r-1),1),value:r,description:"VR "+r.toFixed(2)+"x"}}},
]

export function generatePrediction(ohlcv, scripts) {
  const activeScripts = scripts.filter(s => s.enabled)
  const results = []
  let bullishScore = 0, bearishScore = 0, totalWeight = 0
  for (const script of activeScripts) {
    try {
      const result = script.compute(ohlcv, script.params)
      results.push(result)
      const weight = script.weight * result.strength
      totalWeight += weight
      if (result.signal === "bullish") bullishScore += weight
      else if (result.signal === "bearish") bearishScore += weight
    } catch(e) {}
  }
  const netScore = bullishScore - bearishScore
  const totalScore = bullishScore + bearishScore
  const confidence = totalScore > 0 ? Math.abs(netScore) / totalScore : 0
  const currentPrice = ohlcv[ohlcv.length - 1]?.close || 0
  const recentAtr = atr(ohlcv.map(c => c.high), ohlcv.map(c => c.low), ohlcv.map(c => c.close), 14)
  const currentAtr = recentAtr[recentAtr.length - 1] || currentPrice * 0.002
  const expectedMove = currentAtr * 0.5
  const expectedMovePercent = (expectedMove / currentPrice) * 100
  let direction
  if (netScore > 0.1 && confidence > 0.4) direction = "up"
  else if (netScore < -0.1 && confidence > 0.4) direction = "down"
  else direction = "sideways"
  const riskLevel = confidence > 0.65 ? "low" : confidence > 0.4 ? "medium" : "high"
  return {
    direction, confidence: Math.round(confidence * 100), expectedMove, expectedMovePercent, timeHorizon: "5m",
    signals: results, riskLevel, entryPrice: currentPrice,
    targetPrice: direction === "up" ? currentPrice + expectedMove : direction === "down" ? currentPrice - expectedMove : currentPrice,
    stopLoss: direction === "up" ? currentPrice - expectedMove * 1.5 : direction === "down" ? currentPrice + expectedMove * 1.5 : currentPrice,
  }
}
