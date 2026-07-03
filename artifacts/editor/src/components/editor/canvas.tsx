import { ProjectDetail } from "@workspace/api-client-react";
import { Maximize, Minimize, Settings2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CanvasProps {
  project: ProjectDetail;
  currentTime: number;
  selectedClipId: number | null;
}

export function Canvas({ project, currentTime, selectedClipId }: CanvasProps) {
  // Finding the clip to display based on currentTime could be complex depending on tracks
  // For this UI, we just render a placeholder canvas that simulates the video player
  
  return (
    <div className="absolute inset-0 flex flex-col">
      {/* Canvas Header / Controls */}
      <div className="h-10 border-b border-white/10 flex items-center justify-between px-4 bg-black/40 z-10 shrink-0">
        <div className="text-xs text-white/70 font-mono">
          {project.resolution || "1920x1080"} • {project.fps || 30}fps
        </div>
        
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="h-7 w-7 text-white/70 hover:text-white hover:bg-white/10">
            <Settings2 className="h-3.5 w-3.5" />
          </Button>
          <div className="h-3 w-px bg-white/20" />
          <Button variant="ghost" size="sm" className="h-7 text-xs text-white/70 hover:text-white hover:bg-white/10 px-2">
            Fit
          </Button>
          <Button variant="ghost" size="sm" className="h-7 text-xs text-white/70 hover:text-white hover:bg-white/10 px-2">
            100%
          </Button>
          <Button variant="ghost" size="icon" className="h-7 w-7 text-white/70 hover:text-white hover:bg-white/10">
            <Maximize className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* Main Canvas Area */}
      <div className="flex-1 relative overflow-hidden bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyMCIgaGVpZ2h0PSIyMCI+PHJlY3Qgd2lkdGg9IjEwIiBoZWlnaHQ9IjEwIiBmaWxsPSIjMWExYTJhIi8+PHJlY3QgeD0iMTAiIHdpZHRoPSIxMCIgaGVpZ2h0PSIxMCIgZmlsbD0iIzEzMTMxYyIvPjxyZWN0IHk9IjEwIiB3aWR0aD0iMTAiIGhlaWdodD0iMTAiIGZpbGw9IiMxMzEzMWMiLz48cmVjdCB4PSIxMCIgeT0iMTAiIHdpZHRoPSIxMCIgaGVpZ2h0PSIxMCIgZmlsbD0iIzFhMWEyYSIvPjwvc3ZnPg==')] flex items-center justify-center p-4">
        
        {/* The actual video/photo preview wrapper */}
        <div 
          className="relative bg-black shadow-2xl ring-1 ring-white/10 max-h-full max-w-full"
          style={{
            aspectRatio: project.resolution ? project.resolution.replace('x', '/') : '16/9',
            height: '100%',
          }}
        >
          {/* This is where the WebGL or Video element would go */}
          <div className="absolute inset-0 flex items-center justify-center">
            {project.thumbnailUrl ? (
              <img src={project.thumbnailUrl} className="w-full h-full object-contain opacity-50" alt="" />
            ) : (
              <div className="text-white/20 flex flex-col items-center">
                <span className="text-4xl mb-2">No Media Rendered</span>
                <span className="text-sm font-mono">{currentTime.toFixed(2)}s</span>
              </div>
            )}
          </div>

          {/* Safe zones overlay (invisible by default) */}
          <div className="absolute inset-[10%] border border-white/20 pointer-events-none opacity-50" />
          <div className="absolute inset-[5%] border border-white/10 pointer-events-none opacity-50" />
          
          {/* Crosshair (invisible by default) */}
          <div className="absolute inset-y-0 left-1/2 w-px bg-white/20 pointer-events-none opacity-50" />
          <div className="absolute inset-x-0 top-1/2 h-px bg-white/20 pointer-events-none opacity-50" />
        </div>
      </div>
    </div>
  );
}
