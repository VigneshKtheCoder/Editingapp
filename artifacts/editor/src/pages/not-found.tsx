import { AppLayout } from "@/components/layout/app-layout";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex h-screen flex-col items-center justify-center bg-background text-center px-4">
      <div className="space-y-4">
        <h1 className="text-8xl font-extrabold text-muted-foreground/20">404</h1>
        <h2 className="text-2xl font-bold tracking-tight text-foreground">Track not found</h2>
        <p className="text-muted-foreground max-w-md mx-auto">
          The project or resource you're looking for has been deleted, moved, or never existed in this workspace.
        </p>
        <div className="pt-6">
          <Button asChild>
            <Link href="/">Return to Dashboard</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
