import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import { ChevronDown, ChevronRight, Plus, Trash2 } from "lucide-react"

export function ScriptManager({ scripts, onToggle, onWeightChange, onParamChange, onAddScript, onRemoveScript, sampleData }) {
  const [expandedScript, setExpandedScript] = useState(null)
  const [newScriptDialog, setNewScriptDialog] = useState(false)
  const [customCode, setCustomCode] = `const closes = ohlcv.map(c => c.close);
const lastPrice = closes[closes.length - 1];
const prevPrice = closes[closes.length - 2] || lastPrice;
const change = ((lastPrice - prevPrice) / prevPrice) * 100;
let signal = "neutral";
if (change > 0.05) signal = "bullish";
else if (change < -0.05) signal = "bearish";
return { name: "Custom", category: "Custom", signal, strength: Math.min(Math.abs(change) / 0.5, 1), value: change, description: "Change: " + change.toFixed(4) + "%" };`

  const handleAddCustom = () => {
    try {
      const result = new Function("ohlcv", customCode)(sampleData)
      onAddScript({ id: "custom-" + Date.now(), name: result.name || "Custom", category: result.category || "Custom", description: "User-defined script", enabled: true, weight: 1.0, params: {}, compute: (ohlcv) => new Function("ohlcv", customCode)(ohlcv) })
      setNewScriptDialog(false)
    } catch(e) { console.error(e) }
  }

  const categories = [...new Set(scripts.map(s => s.category))]

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-2 shrink-0">
        <div className="flex items-center justify-between">
          <CardTitle className="text-xs font-mono">Analysis Scripts</CardTitle>
          <Dialog open={newScriptDialog} onOpenChange={setNewScriptDialog}>
            <DialogTrigger asChild><Button variant="ghost" size="sm" className="h-6 px-2"><Plus className="h-3 w-3 mr-1" /><span className="text-[10px]">Add</span></Button></DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader><DialogTitle className="text-sm font-mono">Create Custom Script</DialogTitle></DialogHeader>
              <div className="space-y-3">
                <div className="text-[10px] text-muted-foreground">Write JavaScript that receives an ohlcv array and returns an analysis result.</div>
                <Textarea value={customCode} onChange={(e) => setCustomCode(e.target.value)} className="font-mono text-xs h-64 resize-none" spellCheck={false} />
                <div className="flex justify-end gap-2">
                  <Button variant="outline" size="sm" onClick={() => setNewScriptDialog(false)}>Cancel</Button>
                  <Button size="sm" onClick={handleAddCustom}>Test & Add</Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent className="flex-1 min-h-0 p-0">
        <ScrollArea className="h-full">
          <div className="px-3 pb-3 space-y-3">
            {categories.map(category => {
              const categoryScripts = scripts.filter(s => s.category === category)
              return (
                <div key={category}>
                  <div className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">{category}</div>
                  <div className="space-y-1">
                    {categoryScripts.map(script => (
                      <Collapsible key={script.id} open={expandedScript === script.id} onOpenChange={(open) => setExpandedScript(open ? script.id : null)}>
                        <div className="rounded-md border border-border/50">
                          <div className="flex items-center justify-between px-2 py-1.5">
                            <div className="flex items-center gap-2 min-w-0">
                              <CollapsibleTrigger asChild><Button variant="ghost" size="icon" className="h-4 w-4 shrink-0">{expandedScript === script.id ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}</Button></CollapsibleTrigger>
                              <Switch checked={script.enabled} onCheckedChange={() => onToggle(script.id)} />
                              <span className="text-xs font-mono truncate">{script.name}</span>
                            </div>
                            <Badge variant="outline" className="text-[9px] h-4 px-1 font-mono">w:{script.weight.toFixed(1)}</Badge>
                          </div>
                          <CollapsibleContent>
                            <div className="px-3 pb-2 pt-1 border-t border-border/50 space-y-2">
                              <div className="text-[10px] text-muted-foreground">{script.description}</div>
                              <div className="flex items-center gap-2">
                                <Label className="text-[10px] w-16">Weight</Label>
                                <Input type="number" value={script.weight} onChange={(e) => onWeightChange(script.id, parseFloat(e.target.value) || 1)} className="h-6 text-[10px] w-20" step="0.1" min="0" max="5" />
                              </div>
                              {Object.entries(script.params).map(([key, value]) => (
                                <div key={key} className="flex items-center gap-2">
                                  <Label className="text-[10px] w-16 capitalize">{key}</Label>
                                  <Input type="number" value={value} onChange={(e) => onParamChange(script.id, key, parseFloat(e.target.value) || 0)} className="h-6 text-[10px] w-20" />
                                </div>
                              ))}
                              {script.id.startsWith("custom-") && (
                                <Button variant="ghost" size="sm" className="h-6 text-[10px] px-2 text-destructive" onClick={() => onRemoveScript(script.id)}><Trash2 className="h-3 w-3 mr-1" />Remove</Button>
                              )}
                            </div>
                          </CollapsibleContent>
                        </div>
                      </Collapsible>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
