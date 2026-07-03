import { useState } from "react";
import { AppLayout } from "@/components/layout/app-layout";
import { useCreateProject } from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLocation } from "wouter";
import { Film, Image as ImageIcon, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export default function NewProject() {
  const [, setLocation] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const initialType = (searchParams.get("type") as "video" | "photo") || "video";
  
  const [name, setName] = useState("");
  const [type, setType] = useState<"video" | "photo">(initialType);
  const [resolution, setResolution] = useState("1920x1080");
  const [fps, setFps] = useState("60");

  const createMutation = useCreateProject({
    mutation: {
      onSuccess: (project) => {
        setLocation(`/editor/${project.id}`);
      }
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    createMutation.mutate({
      data: {
        name,
        type,
        resolution: type === "video" ? resolution : undefined,
        fps: type === "video" ? parseInt(fps, 10) : undefined,
      }
    });
  };

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto w-full pt-10">
        <Card className="border-border/50 bg-card/50 backdrop-blur">
          <CardHeader>
            <CardTitle className="text-3xl">Create New Project</CardTitle>
            <CardDescription>Setup your workspace parameters.</CardDescription>
          </CardHeader>
          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-8">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-base">Project Name</Label>
                <Input 
                  id="name" 
                  placeholder="Untitled Project" 
                  className="text-lg py-6 bg-background"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoFocus
                  required
                />
              </div>

              <div className="space-y-3">
                <Label className="text-base">Project Type</Label>
                <div className="grid grid-cols-2 gap-4">
                  <div 
                    className={cn(
                      "border-2 rounded-xl p-6 flex flex-col items-center justify-center gap-3 cursor-pointer transition-all",
                      type === "video" 
                        ? "border-primary bg-primary/10 text-primary" 
                        : "border-muted bg-background hover:border-primary/50"
                    )}
                    onClick={() => setType("video")}
                  >
                    <Film className="h-10 w-10" />
                    <span className="font-medium text-lg">Video</span>
                  </div>
                  <div 
                    className={cn(
                      "border-2 rounded-xl p-6 flex flex-col items-center justify-center gap-3 cursor-pointer transition-all",
                      type === "photo" 
                        ? "border-chart-2 bg-chart-2/10 text-chart-2" 
                        : "border-muted bg-background hover:border-chart-2/50"
                    )}
                    onClick={() => setType("photo")}
                  >
                    <ImageIcon className="h-10 w-10" />
                    <span className="font-medium text-lg">Photo</span>
                  </div>
                </div>
              </div>

              {type === "video" && (
                <div className="grid grid-cols-2 gap-6 pt-4 border-t border-border/50">
                  <div className="space-y-2">
                    <Label htmlFor="resolution">Resolution</Label>
                    <select 
                      id="resolution"
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                      value={resolution}
                      onChange={(e) => setResolution(e.target.value)}
                    >
                      <option value="3840x2160">4K (3840x2160)</option>
                      <option value="2560x1440">1440p (2560x1440)</option>
                      <option value="1920x1080">1080p (1920x1080)</option>
                      <option value="1280x720">720p (1280x720)</option>
                      <option value="1080x1920">Vertical (1080x1920)</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="fps">Frame Rate</Label>
                    <select 
                      id="fps"
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                      value={fps}
                      onChange={(e) => setFps(e.target.value)}
                    >
                      <option value="24">24 fps (Cinematic)</option>
                      <option value="30">30 fps (Standard)</option>
                      <option value="60">60 fps (Smooth)</option>
                      <option value="120">120 fps (High)</option>
                    </select>
                  </div>
                </div>
              )}
            </CardContent>
            <CardFooter className="flex justify-end gap-3 pt-6 border-t border-border/50">
              <Button variant="ghost" type="button" onClick={() => setLocation("/projects")}>
                Cancel
              </Button>
              <Button type="submit" disabled={createMutation.isPending || !name.trim()} className="px-8">
                {createMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Create Studio
              </Button>
            </CardFooter>
          </form>
        </Card>
      </div>
    </AppLayout>
  );
}
