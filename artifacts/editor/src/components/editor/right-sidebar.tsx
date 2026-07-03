import { ProjectDetail } from "@workspace/api-client-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SlidersHorizontal, Image as ImageIcon, Sparkles, Key, Volume2, Type } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";

interface RightSidebarProps {
  projectId: number;
  selectedClipId: number | null;
}

export function RightSidebar({ projectId, selectedClipId }: RightSidebarProps) {
  if (!selectedClipId) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground text-sm p-6 text-center">
        Select a clip in the timeline to view its properties.
      </div>
    );
  }

  // Placeholder property state until hooked up to actual clip data
  return (
    <div className="flex flex-col h-full bg-sidebar border-l border-border">
      <div className="h-10 border-b border-border flex items-center px-4 shrink-0 bg-sidebar/50">
        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Inspector</span>
      </div>
      
      <Tabs defaultValue="transform" className="flex-1 flex flex-col w-full">
        <TabsList className="w-full justify-start rounded-none border-b border-border bg-transparent p-0 h-10 px-2 shrink-0">
          <TabsTrigger value="transform" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-3 py-2 text-xs" title="Transform">
            <ImageIcon className="w-3.5 h-3.5" />
          </TabsTrigger>
          <TabsTrigger value="color" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-3 py-2 text-xs" title="Color Grade">
            <SlidersHorizontal className="w-3.5 h-3.5" />
          </TabsTrigger>
          <TabsTrigger value="audio" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-3 py-2 text-xs" title="Audio">
            <Volume2 className="w-3.5 h-3.5" />
          </TabsTrigger>
          <TabsTrigger value="effects" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-3 py-2 text-xs" title="Effects">
            <Sparkles className="w-3.5 h-3.5" />
          </TabsTrigger>
          <TabsTrigger value="keyframes" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-3 py-2 text-xs" title="Keyframes">
            <Key className="w-3.5 h-3.5" />
          </TabsTrigger>
        </TabsList>

        <ScrollArea className="flex-1">
          <div className="p-4 space-y-6">
            
            <TabsContent value="transform" className="m-0 space-y-6 outline-none">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-medium">Transform</h4>
                  <div className="flex gap-1">
                    <div className="h-1.5 w-1.5 rounded-full bg-primary/20" />
                  </div>
                </div>
                
                <div className="space-y-3">
                  <div className="grid grid-cols-[60px_1fr_40px] items-center gap-2">
                    <Label className="text-xs text-muted-foreground">Scale</Label>
                    <Slider defaultValue={[100]} max={400} step={1} className="w-full" />
                    <Input type="number" defaultValue="100" className="h-6 px-1 text-xs text-right font-mono" />
                  </div>
                  
                  <div className="grid grid-cols-[60px_1fr_40px] items-center gap-2">
                    <Label className="text-xs text-muted-foreground">Position X</Label>
                    <Slider defaultValue={[0]} min={-1920} max={1920} step={1} className="w-full" />
                    <Input type="number" defaultValue="0" className="h-6 px-1 text-xs text-right font-mono" />
                  </div>
                  
                  <div className="grid grid-cols-[60px_1fr_40px] items-center gap-2">
                    <Label className="text-xs text-muted-foreground">Position Y</Label>
                    <Slider defaultValue={[0]} min={-1080} max={1080} step={1} className="w-full" />
                    <Input type="number" defaultValue="0" className="h-6 px-1 text-xs text-right font-mono" />
                  </div>
                  
                  <div className="grid grid-cols-[60px_1fr_40px] items-center gap-2">
                    <Label className="text-xs text-muted-foreground">Rotation</Label>
                    <Slider defaultValue={[0]} min={-180} max={180} step={1} className="w-full" />
                    <Input type="number" defaultValue="0" className="h-6 px-1 text-xs text-right font-mono" />
                  </div>
                  
                  <div className="grid grid-cols-[60px_1fr_40px] items-center gap-2">
                    <Label className="text-xs text-muted-foreground">Opacity</Label>
                    <Slider defaultValue={[100]} max={100} step={1} className="w-full" />
                    <Input type="number" defaultValue="100" className="h-6 px-1 text-xs text-right font-mono" />
                  </div>
                </div>
              </div>

              <Separator className="bg-border/50" />

              <div className="space-y-4">
                <h4 className="text-sm font-medium">Compositing</h4>
                <div className="space-y-3">
                  <div className="grid grid-cols-[80px_1fr] items-center gap-2">
                    <Label className="text-xs text-muted-foreground">Blend Mode</Label>
                    <select className="flex h-7 w-full rounded-md border border-input bg-background/50 px-2 py-0 text-xs ring-offset-background focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring">
                      <option>Normal</option>
                      <option>Multiply</option>
                      <option>Screen</option>
                      <option>Overlay</option>
                      <option>Soft Light</option>
                    </select>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="color" className="m-0 space-y-6 outline-none">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-medium text-primary">Primary Wheels</h4>
                  <div className="flex gap-1">
                    <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                  </div>
                </div>
                
                {/* Simplified representation of color wheels */}
                <div className="flex justify-between px-2 py-4">
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-12 h-12 rounded-full border-2 border-border relative overflow-hidden bg-gradient-to-tr from-blue-900 via-gray-800 to-red-900">
                      <div className="absolute top-1/2 left-1/2 w-1.5 h-1.5 bg-white rounded-full -translate-x-1/2 -translate-y-1/2 shadow" />
                    </div>
                    <span className="text-[10px] text-muted-foreground">Shadows</span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-12 h-12 rounded-full border-2 border-border relative overflow-hidden bg-gradient-to-tr from-green-900 via-gray-700 to-purple-900">
                      <div className="absolute top-1/2 left-1/2 w-1.5 h-1.5 bg-white rounded-full -translate-x-1/2 -translate-y-1/2 shadow" />
                    </div>
                    <span className="text-[10px] text-muted-foreground">Midtones</span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-12 h-12 rounded-full border-2 border-border relative overflow-hidden bg-gradient-to-tr from-yellow-700 via-gray-600 to-blue-700">
                      <div className="absolute top-1/2 left-1/2 w-1.5 h-1.5 bg-white rounded-full -translate-x-1/2 -translate-y-1/2 shadow" />
                    </div>
                    <span className="text-[10px] text-muted-foreground">Highlights</span>
                  </div>
                </div>
              </div>

              <Separator className="bg-border/50" />

              <div className="space-y-4">
                <h4 className="text-sm font-medium">Basic Adjustments</h4>
                <div className="space-y-3">
                  <div className="grid grid-cols-[60px_1fr_40px] items-center gap-2">
                    <Label className="text-xs text-muted-foreground">Temp</Label>
                    <Slider defaultValue={[0]} min={-100} max={100} step={1} className="w-full" />
                    <Input type="number" defaultValue="0" className="h-6 px-1 text-xs text-right font-mono" />
                  </div>
                  <div className="grid grid-cols-[60px_1fr_40px] items-center gap-2">
                    <Label className="text-xs text-muted-foreground">Tint</Label>
                    <Slider defaultValue={[0]} min={-100} max={100} step={1} className="w-full" />
                    <Input type="number" defaultValue="0" className="h-6 px-1 text-xs text-right font-mono" />
                  </div>
                  <div className="grid grid-cols-[60px_1fr_40px] items-center gap-2">
                    <Label className="text-xs text-muted-foreground">Exposure</Label>
                    <Slider defaultValue={[0]} min={-100} max={100} step={1} className="w-full" />
                    <Input type="number" defaultValue="0" className="h-6 px-1 text-xs text-right font-mono" />
                  </div>
                  <div className="grid grid-cols-[60px_1fr_40px] items-center gap-2">
                    <Label className="text-xs text-muted-foreground">Contrast</Label>
                    <Slider defaultValue={[0]} min={-100} max={100} step={1} className="w-full" />
                    <Input type="number" defaultValue="0" className="h-6 px-1 text-xs text-right font-mono" />
                  </div>
                  <div className="grid grid-cols-[60px_1fr_40px] items-center gap-2">
                    <Label className="text-xs text-muted-foreground">Saturation</Label>
                    <Slider defaultValue={[100]} max={200} step={1} className="w-full" />
                    <Input type="number" defaultValue="100" className="h-6 px-1 text-xs text-right font-mono" />
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="audio" className="m-0 space-y-6 outline-none">
               <div className="space-y-4">
                <h4 className="text-sm font-medium">Volume</h4>
                <div className="space-y-3">
                  <div className="grid grid-cols-[60px_1fr_40px] items-center gap-2">
                    <Label className="text-xs text-muted-foreground">Level</Label>
                    <Slider defaultValue={[0]} min={-48} max={12} step={1} className="w-full" />
                    <Input type="number" defaultValue="0" className="h-6 px-1 text-xs text-right font-mono" />
                  </div>
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="effects" className="m-0 space-y-6 outline-none">
              <div className="text-center py-10 text-muted-foreground text-xs">
                No effects applied to this clip.
              </div>
            </TabsContent>

          </div>
        </ScrollArea>
      </Tabs>
    </div>
  );
}
