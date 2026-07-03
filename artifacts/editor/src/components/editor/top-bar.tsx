import { ProjectDetail } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Film, Play, Pause, SkipBack, SkipForward, Undo, Redo, Download, Settings, Share2 } from "lucide-react";
import { Link } from "wouter";
import { useState, useRef, useEffect } from "react";
import { useUpdateProject } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

interface TopBarProps {
  project: ProjectDetail;
  currentTime: number;
  isPlaying: boolean;
  setIsPlaying: (playing: boolean) => void;
}

export function TopBar({ project, currentTime, isPlaying, setIsPlaying }: TopBarProps) {
  const [isEditingName, setIsEditingName] = useState(false);
  const [projectName, setProjectName] = useState(project.name);
  const inputRef = useRef<HTMLInputElement>(null);
  const queryClient = useQueryClient();
  
  const updateProject = useUpdateProject({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["project", project.id] });
      }
    }
  });

  const handleNameSave = () => {
    setIsEditingName(false);
    if (projectName !== project.name && projectName.trim()) {
      updateProject.mutate({ id: project.id, data: { name: projectName } });
    } else {
      setProjectName(project.name);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleNameSave();
    } else if (e.key === "Escape") {
      setIsEditingName(false);
      setProjectName(project.name);
    }
  };

  useEffect(() => {
    if (isEditingName && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isEditingName]);

  const formatTimecode = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    const f = Math.floor((seconds % 1) * (project.fps || 30));
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}:${f.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex h-12 w-full items-center justify-between border-b border-border bg-background px-4 shrink-0">
      <div className="flex items-center gap-4">
        <Link href="/" className="text-primary hover:text-primary/80 transition-colors">
          <Film className="h-5 w-5" />
        </Link>
        <div className="h-4 w-px bg-border mx-1" />
        <div className="flex items-center">
          {isEditingName ? (
            <Input
              ref={inputRef}
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              onBlur={handleNameSave}
              onKeyDown={handleKeyDown}
              className="h-7 w-48 text-sm"
            />
          ) : (
            <div 
              className="px-2 py-1 hover:bg-accent rounded cursor-pointer text-sm font-medium"
              onClick={() => setIsEditingName(true)}
            >
              {project.name}
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-1 items-center justify-center gap-2">
        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground">
          <Undo className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground">
          <Redo className="h-4 w-4" />
        </Button>
        
        <div className="h-4 w-px bg-border mx-2" />
        
        <Button variant="ghost" size="icon" className="h-8 w-8">
          <SkipBack className="h-4 w-4 fill-current" />
        </Button>
        <Button 
          variant="outline" 
          size="icon" 
          className="h-8 w-8 rounded-full border-primary/50 text-primary hover:bg-primary hover:text-primary-foreground"
          onClick={() => setIsPlaying(!isPlaying)}
        >
          {isPlaying ? <Pause className="h-4 w-4 fill-current" /> : <Play className="h-4 w-4 fill-current ml-0.5" />}
        </Button>
        <Button variant="ghost" size="icon" className="h-8 w-8">
          <SkipForward className="h-4 w-4 fill-current" />
        </Button>

        <div className="ml-4 font-mono text-sm tracking-wider bg-black/40 px-2 py-1 rounded text-primary">
          {formatTimecode(currentTime)}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" className="h-8 text-muted-foreground">
          <Share2 className="h-4 w-4 mr-2" /> Share
        </Button>
        <Button variant="ghost" size="icon" className="h-8 w-8">
          <Settings className="h-4 w-4" />
        </Button>
        <Button size="sm" className="h-8 ml-2">
          <Download className="h-4 w-4 mr-2" /> Export
        </Button>
      </div>
    </div>
  );
}
