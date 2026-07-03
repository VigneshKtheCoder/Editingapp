import { ProjectDetail, Clip } from "@workspace/api-client-react";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { 
  ZoomIn, ZoomOut, Scissors, Copy, ClipboardPaste, 
  Trash2, Eye, EyeOff, Lock, Unlock, Volume2, VolumeX,
  MessageSquareText
} from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { cn } from "@/lib/utils";
import { AiChatPanel } from "./ai-chat-panel";
import { Slider } from "@/components/ui/slider";

interface TimelineProps {
  project: ProjectDetail;
  currentTime: number;
  setCurrentTime: React.Dispatch<React.SetStateAction<number>>;
  isPlaying: boolean;
  setIsPlaying: (playing: boolean) => void;
  selectedClipId: number | null;
  setSelectedClipId: (id: number | null) => void;
  zoom: number;
  setZoom: (zoom: number) => void;
  showAiChat: boolean;
  setShowAiChat: (show: boolean) => void;
}

export function Timeline({ 
  project, currentTime, setCurrentTime, isPlaying, 
  setIsPlaying, selectedClipId, setSelectedClipId,
  zoom, setZoom, showAiChat, setShowAiChat
}: TimelineProps) {
  const timelineRef = useRef<HTMLDivElement>(null);
  
  // Track configurations
  const tracks = [
    { id: 'v2', type: 'video', name: 'V2', color: 'bg-blue-500/20 border-blue-500/50' },
    { id: 'v1', type: 'video', name: 'V1', color: 'bg-blue-500/20 border-blue-500/50' },
    { id: 'a1', type: 'audio', name: 'A1', color: 'bg-emerald-500/20 border-emerald-500/50' },
    { id: 'a2', type: 'audio', name: 'A2', color: 'bg-emerald-500/20 border-emerald-500/50' },
  ];

  // Base pixels per second based on zoom level
  const PIXELS_PER_SECOND = 50 * zoom;
  const TIMELINE_DURATION = project.duration || 300; // default 5 mins if not set

  // Simulated playback
  useEffect(() => {
    let animationFrameId: number;
    let lastTime = performance.now();

    const loop = (time: number) => {
      if (isPlaying) {
        const delta = (time - lastTime) / 1000; // convert to seconds
        setCurrentTime(prev => {
          const next = prev + delta;
          if (next >= TIMELINE_DURATION) {
            setIsPlaying(false);
            return 0;
          }
          return next;
        });
      }
      lastTime = time;
      animationFrameId = requestAnimationFrame(loop);
    };

    if (isPlaying) {
      animationFrameId = requestAnimationFrame(loop);
    }

    return () => cancelAnimationFrame(animationFrameId);
  }, [isPlaying, TIMELINE_DURATION, setCurrentTime, setIsPlaying]);

  const handleTimelineClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!timelineRef.current) return;
    const rect = timelineRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left + timelineRef.current.scrollLeft;
    const newTime = Math.max(0, x / PIXELS_PER_SECOND);
    setCurrentTime(newTime);
  };

  const getClipStyle = (clip: Clip) => {
    return {
      left: `${clip.startTime * PIXELS_PER_SECOND}px`,
      width: `${(clip.endTime - clip.startTime) * PIXELS_PER_SECOND}px`,
    };
  };

  return (
    <div className="flex flex-col h-full bg-background relative">
      {/* Timeline Toolbar */}
      <div className="h-10 border-b border-border flex items-center justify-between px-2 shrink-0 bg-sidebar">
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-foreground">
            <Scissors className="h-3.5 w-3.5" />
          </Button>
          <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-foreground">
            <Copy className="h-3.5 w-3.5" />
          </Button>
          <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-foreground">
            <ClipboardPaste className="h-3.5 w-3.5" />
          </Button>
          <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-foreground">
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <Button 
            variant={showAiChat ? "secondary" : "ghost"} 
            size="sm" 
            className="h-7 px-2 text-xs mr-4"
            onClick={() => setShowAiChat(!showAiChat)}
          >
            <MessageSquareText className="h-3.5 w-3.5 mr-1.5 text-primary" />
            AI Assistant
          </Button>

          <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground" onClick={() => setZoom(Math.max(0.1, zoom - 0.2))}>
            <ZoomOut className="h-3.5 w-3.5" />
          </Button>
          <Slider 
            value={[zoom]} 
            onValueChange={([v]: number[]) => setZoom(v)} 
            min={0.1} max={5} step={0.1} 
            className="w-24"
          />
          <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground" onClick={() => setZoom(Math.min(5, zoom + 0.2))}>
            <ZoomIn className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Track Headers */}
        <div className="w-24 border-r border-border flex flex-col shrink-0 bg-sidebar/50 z-20">
          <div className="h-6 border-b border-border/50 shrink-0" /> {/* Time ruler spacer */}
          <ScrollArea className="flex-1">
            {tracks.map(track => (
              <div key={track.id} className="h-16 border-b border-border/50 flex flex-col justify-center px-2 group">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium font-mono text-muted-foreground group-hover:text-foreground">{track.name}</span>
                  <div className="flex gap-0.5 opacity-50 group-hover:opacity-100 transition-opacity">
                    {track.type === 'video' ? (
                      <Button variant="ghost" size="icon" className="h-5 w-5">
                        <Eye className="h-3 w-3" />
                      </Button>
                    ) : (
                      <Button variant="ghost" size="icon" className="h-5 w-5">
                        <Volume2 className="h-3 w-3" />
                      </Button>
                    )}
                    <Button variant="ghost" size="icon" className="h-5 w-5">
                      <Lock className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </ScrollArea>
        </div>

        {/* Timeline Tracks Area */}
        <div className="flex-1 relative overflow-hidden flex flex-col">
          <ScrollArea className="flex-1">
            <div 
              ref={timelineRef}
              className="relative min-w-full"
              style={{ width: `${Math.max(100, TIMELINE_DURATION * PIXELS_PER_SECOND)}px` }}
              onClick={handleTimelineClick}
            >
              {/* Time Ruler */}
              <div className="h-6 border-b border-border/50 bg-background/95 sticky top-0 z-10 select-none">
                {Array.from({ length: Math.ceil(TIMELINE_DURATION) }).map((_, i) => (
                  i % 5 === 0 ? (
                    <div 
                      key={i} 
                      className="absolute top-0 bottom-0 border-l border-border/80 flex items-end pb-0.5 pl-1 text-[10px] text-muted-foreground font-mono"
                      style={{ left: `${i * PIXELS_PER_SECOND}px` }}
                    >
                      00:{(i).toString().padStart(2, '0')}
                    </div>
                  ) : (
                    <div 
                      key={i} 
                      className="absolute top-3 bottom-0 border-l border-border/40"
                      style={{ left: `${i * PIXELS_PER_SECOND}px` }}
                    />
                  )
                ))}
              </div>

              {/* Tracks Background */}
              {tracks.map((track, i) => (
                <div key={track.id} className="h-16 border-b border-border/20 relative w-full bg-black/10 hover:bg-black/20 transition-colors">
                  {/* Grid lines inside track */}
                  <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjEwMCI+PHJlY3QgeD0iMCIgeT0iMCIgd2lkdGg9IjEiIGhlaWdodD0iMTAwIiBmaWxsPSJyZ2JhKDI1NSwgMjU1LCAyNTUsIDAuMDMpIi8+PC9zdmc+')] pointer-events-none" />
                  
                  {/* Render Clips for this track */}
                  {project.clips?.filter(c => c.trackIndex === i).map(clip => (
                    <div
                      key={clip.id}
                      className={cn(
                        "absolute top-1 bottom-1 rounded border overflow-hidden cursor-pointer transition-all",
                        track.color,
                        selectedClipId === clip.id ? "ring-2 ring-primary border-primary z-10 brightness-110" : "hover:brightness-110",
                        clip.type === 'video' || clip.type === 'photo' ? 'bg-blue-500/20 border-blue-500/50' :
                        clip.type === 'audio' ? 'bg-emerald-500/20 border-emerald-500/50' :
                        'bg-purple-500/20 border-purple-500/50'
                      )}
                      style={getClipStyle(clip)}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedClipId(clip.id);
                      }}
                    >
                      <div className="px-1 py-0.5 text-[10px] font-medium text-white truncate drop-shadow-md">
                        {clip.label || `${clip.type} Clip`}
                      </div>
                      
                      {/* Placeholder for thumbnails/waveform */}
                      {clip.type === 'video' && clip.thumbnailUrl && (
                        <div className="absolute inset-x-0 bottom-0 top-4 opacity-50 bg-repeat-x" style={{ backgroundImage: `url(${clip.thumbnailUrl})`, backgroundSize: 'auto 100%' }} />
                      )}
                      {clip.type === 'audio' && (
                        <div className="absolute inset-x-0 bottom-1 top-4 flex items-center justify-around px-1 opacity-50">
                          {Array.from({ length: 20 }).map((_, i) => (
                            <div key={i} className="w-[1px] bg-emerald-400" style={{ height: `${Math.random() * 80 + 10}%` }} />
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ))}

              {/* Playhead */}
              <div 
                className="absolute top-0 bottom-0 w-px bg-red-500 z-30 pointer-events-none"
                style={{ left: `${currentTime * PIXELS_PER_SECOND}px` }}
              >
                <div className="absolute -top-1 -left-2 w-0 h-0 border-l-[8px] border-l-transparent border-r-[8px] border-r-transparent border-t-[8px] border-t-red-500" />
              </div>
            </div>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>
        </div>
      </div>

      {/* Floating AI Chat Panel */}
      {showAiChat && (
        <div className="absolute bottom-4 left-4 z-40 w-80 shadow-2xl animate-in slide-in-from-bottom-4">
          <AiChatPanel projectId={project.id} onClose={() => setShowAiChat(false)} />
        </div>
      )}
    </div>
  );
}
