import { Link, useLocation } from "wouter";
import { LayoutDashboard, FolderKanban, Settings, HelpCircle, Film } from "lucide-react";
import { cn } from "@/lib/utils";

export function Sidebar() {
  const [location] = useLocation();

  const links = [
    { href: "/", label: "Dashboard", icon: LayoutDashboard },
    { href: "/projects", label: "Projects", icon: FolderKanban },
  ];

  return (
    <div className="flex h-screen w-64 flex-col border-r bg-sidebar text-sidebar-foreground">
      <div className="flex h-14 items-center border-b px-6">
        <Link href="/" className="flex items-center gap-2 font-bold text-lg text-primary tracking-tight">
          <Film className="h-5 w-5" />
          <span>CutPro Studio</span>
        </Link>
      </div>
      <div className="flex-1 overflow-auto py-6">
        <nav className="grid gap-1 px-4 text-sm font-medium">
          {links.map((link) => {
            const Icon = link.icon;
            const isActive = location === link.href || (link.href !== "/" && location.startsWith(link.href));
            
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-sidebar-primary",
                  isActive ? "bg-sidebar-accent text-sidebar-primary" : "text-sidebar-foreground/70"
                )}
              >
                <Icon className="h-4 w-4" />
                {link.label}
              </Link>
            );
          })}
        </nav>
      </div>
      <div className="border-t p-4">
        <nav className="grid gap-1 text-sm font-medium">
          <Link
            href="/settings"
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sidebar-foreground/70 transition-all hover:text-sidebar-primary"
          >
            <Settings className="h-4 w-4" />
            Settings
          </Link>
          <Link
            href="/help"
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sidebar-foreground/70 transition-all hover:text-sidebar-primary"
          >
            <HelpCircle className="h-4 w-4" />
            Help & Resources
          </Link>
        </nav>
      </div>
    </div>
  );
}
