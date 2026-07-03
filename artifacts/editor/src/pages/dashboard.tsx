import { AppLayout } from "@/components/layout/app-layout";
import { useGetDashboardSummary, useGetRecentActivity } from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Plus, Video, Image as ImageIcon, HardDrive, Wand2, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { formatDistanceToNow } from "date-fns";

export default function Dashboard() {
  const { data: summary, isLoading: isLoadingSummary } = useGetDashboardSummary();
  const { data: activity, isLoading: isLoadingActivity } = useGetRecentActivity();

  return (
    <AppLayout>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Welcome back to your studio.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link href="/projects">View All Projects</Link>
          </Button>
          <Button asChild>
            <Link href="/new">
              <Plus className="mr-2 h-4 w-4" />
              New Project
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mt-4">
        <Card className="bg-card/50 backdrop-blur border-border/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Video Projects</CardTitle>
            <Video className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            {isLoadingSummary ? (
              <Skeleton className="h-8 w-[100px]" />
            ) : (
              <div className="text-3xl font-bold font-mono">{summary?.videoProjects || 0}</div>
            )}
          </CardContent>
        </Card>
        <Card className="bg-card/50 backdrop-blur border-border/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Photo Projects</CardTitle>
            <ImageIcon className="h-4 w-4 text-chart-2" />
          </CardHeader>
          <CardContent>
            {isLoadingSummary ? (
              <Skeleton className="h-8 w-[100px]" />
            ) : (
              <div className="text-3xl font-bold font-mono">{summary?.photoProjects || 0}</div>
            )}
          </CardContent>
        </Card>
        <Card className="bg-card/50 backdrop-blur border-border/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Media Assets</CardTitle>
            <HardDrive className="h-4 w-4 text-chart-4" />
          </CardHeader>
          <CardContent>
            {isLoadingSummary ? (
              <Skeleton className="h-8 w-[100px]" />
            ) : (
              <div className="text-3xl font-bold font-mono">{summary?.totalMediaAssets || 0}</div>
            )}
          </CardContent>
        </Card>
        <Card className="bg-card/50 backdrop-blur border-border/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">AI Edits This Week</CardTitle>
            <Wand2 className="h-4 w-4 text-chart-3" />
          </CardHeader>
          <CardContent>
            {isLoadingSummary ? (
              <Skeleton className="h-8 w-[100px]" />
            ) : (
              <div className="text-3xl font-bold font-mono text-primary">{summary?.aiEditsThisWeek || 0}</div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7 mt-2">
        <Card className="col-span-4 bg-card/50 backdrop-blur border-border/50">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>What's been happening in your workspace.</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoadingActivity ? (
              <div className="space-y-4">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="flex items-center gap-4">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-[250px]" />
                      <Skeleton className="h-3 w-[150px]" />
                    </div>
                  </div>
                ))}
              </div>
            ) : activity?.length === 0 ? (
              <div className="text-center py-10 text-muted-foreground">
                <p>No activity yet.</p>
              </div>
            ) : (
              <div className="space-y-6">
                {activity?.map((item) => (
                  <div key={item.id} className="flex items-center gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary text-primary">
                      {item.type === 'project_created' && <Plus className="h-5 w-5" />}
                      {item.type === 'project_edited' && <Video className="h-5 w-5" />}
                      {item.type === 'ai_edit' && <Wand2 className="h-5 w-5" />}
                      {item.type === 'export_complete' && <ArrowRight className="h-5 w-5" />}
                      {item.type === 'media_uploaded' && <HardDrive className="h-5 w-5" />}
                    </div>
                    <div className="flex-1 space-y-1">
                      <p className="text-sm font-medium leading-none">{item.description}</p>
                      <p className="text-sm text-muted-foreground">
                        {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
                        {item.projectName && ` in ${item.projectName}`}
                      </p>
                    </div>
                    {item.projectId && (
                      <Button variant="ghost" size="sm" asChild className="hidden sm:flex">
                        <Link href={`/editor/${item.projectId}`}>Open</Link>
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
        
        <Card className="col-span-3 bg-card/50 backdrop-blur border-border/50">
          <CardHeader>
            <CardTitle>Quick Start</CardTitle>
            <CardDescription>Jump right back into action.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Link href="/new" className="block">
              <div className="flex items-center p-4 border rounded-lg hover:bg-accent/10 hover:border-primary/50 transition-colors cursor-pointer group">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                  <Video className="h-6 w-6" />
                </div>
                <div className="ml-4 space-y-1">
                  <p className="text-sm font-medium leading-none">New Video Project</p>
                  <p className="text-sm text-muted-foreground">Start editing a timeline</p>
                </div>
              </div>
            </Link>
            
            <Link href="/new?type=photo" className="block">
              <div className="flex items-center p-4 border rounded-lg hover:bg-accent/10 hover:border-chart-2/50 transition-colors cursor-pointer group">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-chart-2/10 text-chart-2 group-hover:bg-chart-2 group-hover:text-primary-foreground transition-colors">
                  <ImageIcon className="h-6 w-6" />
                </div>
                <div className="ml-4 space-y-1">
                  <p className="text-sm font-medium leading-none">New Photo Project</p>
                  <p className="text-sm text-muted-foreground">Grade and retouch</p>
                </div>
              </div>
            </Link>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
