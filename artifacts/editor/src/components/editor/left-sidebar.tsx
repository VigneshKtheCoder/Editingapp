import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  MousePointer2, Crop, Scissors, Type, Sparkles, 
  Palette, Music, Library, Image as ImageIcon, Video,
  Wand2, Search, Upload, Plus, FileVideo
} from "lucide-react";
import { useListMedia, useGetAiSuggestions, useListEffects, getGetAiSuggestionsQueryKey } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface LeftSidebarProps {
  projectId: number;
  activeTool: string;
  setActiveTool: (tool: string) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const TOOLS = [
  { id: "selection", icon: MousePointer2, label: "Selection (V)" },
  { id: "crop", icon: Crop, label: "Crop (C)" },
  { id: "mask", icon: Scissors, label: "Mask (M)" },
  { id: "text", icon: Type, label: "Text (T)" },
  { id: "transitions", icon: Sparkles, label: "Transitions" },
  { id: "color", icon: Palette, label: "Color Grade" },
  { id: "audio", icon: Music, label: "Audio Tools" },
];

export function LeftSidebar({ projectId, activeTool, setActiveTool, activeTab, setActiveTab }: LeftSidebarProps) {
  const { data: mediaAssets, isLoading: isLoadingMedia } = useListMedia({ projectId });
  const { data: effects, isLoading: isLoadingEffects } = useListEffects();
  const { data: suggestions, isLoading: isLoadingSuggestions } = useGetAiSuggestions(projectId, {
    query: { enabled: !!projectId, queryKey: getGetAiSuggestionsQueryKey(projectId) }
  });

  return (
    <div className="flex w-full h-full">
      {/* Tool Column */}
      <div className="w-12 border-r bg-background flex flex-col items-center py-2 gap-2 shrink-0 z-10 shadow-[2px_0_10px_rgba(0,0,0,0.2)]">
        {TOOLS.map((tool) => (
          <Button
            key={tool.id}
            variant="ghost"
            size="icon"
            className={cn(
              "w-9 h-9 rounded-md transition-colors",
              activeTool === tool.id 
                ? "bg-primary/20 text-primary hover:bg-primary/30" 
                : "text-muted-foreground hover:text-foreground"
            )}
            onClick={() => setActiveTool(tool.id)}
            title={tool.label}
          >
            <tool.icon className="w-4 h-4" />
          </Button>
        ))}
      </div>

      {/* Panel Area */}
      <div className="flex-1 flex flex-col min-w-0 bg-sidebar">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col w-full h-full">
          <TabsList className="w-full justify-start rounded-none border-b bg-transparent p-0 h-10 px-2 shrink-0">
            <TabsTrigger 
              value="media" 
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-3 py-2 text-xs"
            >
              <Library className="w-3.5 h-3.5 mr-1.5" /> Media
            </TabsTrigger>
            <TabsTrigger 
              value="effects" 
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-3 py-2 text-xs"
            >
              <Sparkles className="w-3.5 h-3.5 mr-1.5" /> Effects
            </TabsTrigger>
            <TabsTrigger 
              value="ai" 
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-3 py-2 text-xs"
            >
              <Wand2 className="w-3.5 h-3.5 mr-1.5" /> Assistant
            </TabsTrigger>
          </TabsList>

          <div className="flex-1 overflow-hidden relative">
            <TabsContent value="media" className="h-full w-full absolute inset-0 m-0 p-3 flex flex-col gap-3 outline-none data-[state=inactive]:hidden">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="w-3 h-3 absolute left-2 top-2.5 text-muted-foreground" />
                  <Input placeholder="Search media..." className="h-8 pl-7 text-xs bg-black/20 border-border/50" />
                </div>
                <Button size="icon" variant="secondary" className="h-8 w-8 shrink-0">
                  <Upload className="w-3.5 h-3.5" />
                </Button>
              </div>

              <ScrollArea className="flex-1 -mx-3 px-3">
                <div className="grid grid-cols-2 gap-2 pb-4">
                  {isLoadingMedia ? (
                    Array.from({ length: 6 }).map((_, i) => (
                      <div key={i} className="aspect-video bg-muted/20 animate-pulse rounded-md border border-border/50" />
                    ))
                  ) : mediaAssets?.length ? (
                    mediaAssets.map(asset => (
                      <div key={asset.id} className="group relative aspect-video bg-black rounded-md overflow-hidden border border-border/50 hover:border-primary/50 transition-colors cursor-pointer">
                        {asset.thumbnailUrl ? (
                          <img src={asset.thumbnailUrl} alt={asset.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-secondary/50">
                            {asset.type === 'video' ? <Video className="w-6 h-6 text-muted-foreground/50" /> : 
                             asset.type === 'photo' ? <ImageIcon className="w-6 h-6 text-muted-foreground/50" /> : 
                             <Music className="w-6 h-6 text-muted-foreground/50" />}
                          </div>
                        )}
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <Button size="icon" variant="ghost" className="h-7 w-7 text-white hover:bg-primary/80 hover:text-white rounded-full bg-black/50">
                            <Plus className="w-4 h-4" />
                          </Button>
                        </div>
                        <div className="absolute bottom-0 left-0 right-0 p-1 bg-gradient-to-t from-black/80 to-transparent">
                          <div className="text-[10px] text-white truncate px-1">{asset.name}</div>
                        </div>
                        {asset.duration && (
                          <div className="absolute top-1 right-1 bg-black/70 text-[9px] px-1 rounded text-white font-mono">
                            {Math.floor(asset.duration / 60)}:{(asset.duration % 60).toString().padStart(2, '0')}
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="col-span-2 text-center py-10 text-muted-foreground">
                      <FileVideo className="w-8 h-8 mx-auto mb-2 opacity-20" />
                      <p className="text-xs">No media found.</p>
                      <p className="text-[10px] opacity-70 mt-1">Upload files to get started.</p>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="effects" className="h-full w-full absolute inset-0 m-0 p-3 flex flex-col gap-3 outline-none data-[state=inactive]:hidden">
              <div className="relative">
                <Search className="w-3 h-3 absolute left-2 top-2.5 text-muted-foreground" />
                <Input placeholder="Search effects..." className="h-8 pl-7 text-xs bg-black/20 border-border/50" />
              </div>
              <ScrollArea className="flex-1 -mx-3 px-3">
                <div className="space-y-4 pb-4">
                  {["Color", "Filters", "Transitions"].map(category => (
                    <div key={category}>
                      <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">{category}</h4>
                      <div className="grid grid-cols-2 gap-2">
                        {effects?.filter(e => e.category === category.toLowerCase().replace(/s$/, '')).map(effect => (
                          <div key={effect.id} className="relative aspect-video bg-secondary/30 rounded-md border border-border/50 hover:border-primary/50 transition-colors cursor-pointer group overflow-hidden">
                            {effect.thumbnailUrl && <img src={effect.thumbnailUrl} className="absolute inset-0 w-full h-full object-cover opacity-50 group-hover:opacity-80 transition-opacity" alt="" />}
                            <div className="absolute inset-0 flex items-center justify-center p-2">
                              <span className="text-[10px] font-medium text-center shadow-black drop-shadow-md z-10">{effect.name}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="ai" className="h-full w-full absolute inset-0 m-0 p-3 flex flex-col outline-none data-[state=inactive]:hidden">
              <h3 className="font-medium text-sm mb-3 flex items-center">
                <Wand2 className="w-4 h-4 mr-2 text-primary" /> Suggested Edits
              </h3>
              <ScrollArea className="flex-1 -mx-3 px-3">
                <div className="space-y-2 pb-4">
                  {isLoadingSuggestions ? (
                    Array.from({ length: 4 }).map((_, i) => (
                      <div key={i} className="h-20 bg-muted/20 animate-pulse rounded-md border border-border/50" />
                    ))
                  ) : suggestions?.length ? (
                    suggestions.map(suggestion => (
                      <div key={suggestion.id} className="bg-black/20 border border-border/50 rounded-md p-3 hover:border-primary/50 transition-colors cursor-pointer group">
                        <div className="flex justify-between items-start mb-1">
                          <span className="text-xs font-medium group-hover:text-primary transition-colors">{suggestion.title}</span>
                          {suggestion.confidence && (
                            <span className="text-[9px] bg-primary/20 text-primary px-1.5 py-0.5 rounded font-mono">
                              {Math.round(suggestion.confidence * 100)}%
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-muted-foreground line-clamp-2 leading-relaxed">
                          {suggestion.description}
                        </p>
                        <Button size="sm" variant="secondary" className="w-full mt-2 h-6 text-[10px]">
                          Preview Edit
                        </Button>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-10 text-muted-foreground">
                      <p className="text-xs">No suggestions available.</p>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </div>
  );
}
