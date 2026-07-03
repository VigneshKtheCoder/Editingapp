import { useLocation } from "wouter";
import { useGetProject, useUpdateProject } from "@workspace/api-client-react";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { TopBar } from "@/components/editor/top-bar";
import { LeftSidebar } from "@/components/editor/left-sidebar";
import { Canvas } from "@/components/editor/canvas";
import { RightSidebar } from "@/components/editor/right-sidebar";
import { Timeline } from "@/components/editor/timeline";
import { useState, useRef, useCallback } from "react";

export default function Editor({ params }: { params: { id: string } }) {
  const projectId = parseInt(params.id, 10);
  const { data: project, isLoading, error } = useGetProject(projectId, {
    query: {
      enabled: !isNaN(projectId),
      queryKey: ["project", projectId]
    }
  });

  const [activeTool, setActiveTool] = useState("selection");
  const [activeLeftTab, setActiveLeftTab] = useState("media");
  const [selectedClipId, setSelectedClipId] = useState<number | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [timelineZoom, setTimelineZoom] = useState(1);
  const [showAiChat, setShowAiChat] = useState(true);

  if (isLoading) {
    return <div className="h-screen w-full flex items-center justify-center bg-background text-muted-foreground">Loading studio...</div>;
  }

  if (error || !project) {
    return <div className="h-screen w-full flex items-center justify-center bg-background text-destructive">Failed to load project.</div>;
  }

  return (
    <div className="flex flex-col h-screen w-full overflow-hidden bg-background">
      <TopBar 
        project={project} 
        currentTime={currentTime} 
        isPlaying={isPlaying}
        setIsPlaying={setIsPlaying}
      />
      
      <div className="flex-1 overflow-hidden">
        <ResizablePanelGroup direction="horizontal">
          
          <ResizablePanel defaultSize={20} minSize={15} maxSize={30} className="flex border-r border-border">
            <LeftSidebar 
              projectId={projectId}
              activeTool={activeTool}
              setActiveTool={setActiveTool}
              activeTab={activeLeftTab}
              setActiveTab={setActiveLeftTab}
            />
          </ResizablePanel>
          
          <ResizableHandle className="bg-border" />
          
          <ResizablePanel defaultSize={60} minSize={30}>
            <ResizablePanelGroup direction="vertical">
              
              <ResizablePanel defaultSize={65} minSize={30} className="bg-black relative">
                <Canvas 
                  project={project}
                  currentTime={currentTime}
                  selectedClipId={selectedClipId}
                />
              </ResizablePanel>
              
              <ResizableHandle className="bg-border" />
              
              <ResizablePanel defaultSize={35} minSize={20} className="bg-background border-t border-border">
                <Timeline 
                  project={project}
                  currentTime={currentTime}
                  setCurrentTime={setCurrentTime}
                  isPlaying={isPlaying}
                  setIsPlaying={setIsPlaying}
                  selectedClipId={selectedClipId}
                  setSelectedClipId={setSelectedClipId}
                  zoom={timelineZoom}
                  setZoom={setTimelineZoom}
                  showAiChat={showAiChat}
                  setShowAiChat={setShowAiChat}
                />
              </ResizablePanel>
              
            </ResizablePanelGroup>
          </ResizablePanel>
          
          <ResizableHandle className="bg-border" />
          
          <ResizablePanel defaultSize={20} minSize={15} maxSize={30} className="border-l border-border bg-sidebar">
            <RightSidebar 
              projectId={projectId}
              selectedClipId={selectedClipId}
            />
          </ResizablePanel>
          
        </ResizablePanelGroup>
      </div>
    </div>
  );
}
