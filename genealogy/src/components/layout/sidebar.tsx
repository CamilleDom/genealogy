"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  TreePine,
  Users,
  Heart,
  Map,
  CalendarDays,
  Upload,
  Download,
  Settings,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useAppStore } from "@/stores/app-store";

const navItems = [
  {
    section: "Principal",
    items: [
      { href: "/", label: "Dashboard", icon: LayoutDashboard },
      { href: "/tree", label: "Arbre", icon: TreePine },
      { href: "/people", label: "Personnes", icon: Users },
      { href: "/families", label: "Familles", icon: Heart },
    ],
  },
  {
    section: "Visualisation",
    items: [
      { href: "/map", label: "Carte", icon: Map },
      { href: "/timeline", label: "Timeline", icon: CalendarDays },
    ],
  },
  {
    section: "Données",
    items: [
      { href: "/import", label: "Import", icon: Upload },
      { href: "/export", label: "Export", icon: Download },
    ],
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const { sidebarOpen, toggleSidebar } = useAppStore();

  return (
    <TooltipProvider delayDuration={0}>
      <aside
        className={cn(
          "hidden md:flex flex-col border-r bg-card transition-all duration-300 ease-in-out",
          sidebarOpen ? "w-64" : "w-16"
        )}
      >
        {/* Logo & Toggle */}
        <div className="flex h-16 items-center border-b px-3">
          {sidebarOpen ? (
            <Link
              href="/"
              className="flex items-center gap-2.5 px-1 overflow-hidden"
            >
              <TreePine className="h-7 w-7 text-primary flex-shrink-0" />
              <div className="flex flex-col leading-tight">
                <span className="text-base font-bold tracking-tight">
                  GénéaloTree
                </span>
                <span className="text-[10px] text-muted-foreground">
                  Généalogie personnelle
                </span>
              </div>
            </Link>
          ) : (
            <Link href="/" className="mx-auto">
              <TreePine className="h-7 w-7 text-primary" />
            </Link>
          )}

          <Button
            variant="ghost"
            size="icon"
            onClick={toggleSidebar}
            className={cn(
              "h-8 w-8 flex-shrink-0",
              sidebarOpen ? "ml-auto" : "hidden"
            )}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-3 px-2">
          {navItems.map((section) => (
            <div key={section.section} className="mb-4">
              {/* Titre de section */}
              {sidebarOpen && (
                <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/70">
                  {section.section}
                </p>
              )}

              {!sidebarOpen && section.section !== "Principal" && (
                <div className="mx-3 my-2 border-t" />
              )}

              {/* Items */}
              <div className="space-y-0.5">
                {section.items.map((item) => {
                  const isActive =
                    pathname === item.href ||
                    (item.href !== "/" && pathname.startsWith(item.href));

                  const linkContent = (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-150",
                        isActive
                          ? "bg-primary text-primary-foreground shadow-sm"
                          : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                        !sidebarOpen && "justify-center px-2"
                      )}
                    >
                      <item.icon
                        className={cn(
                          "flex-shrink-0",
                          sidebarOpen ? "h-4.5 w-4.5" : "h-5 w-5"
                        )}
                      />
                      {sidebarOpen && <span>{item.label}</span>}
                    </Link>
                  );

                  // En mode replié, afficher un tooltip
                  if (!sidebarOpen) {
                    return (
                      <Tooltip key={item.href}>
                        <TooltipTrigger asChild>{linkContent}</TooltipTrigger>
                        <TooltipContent side="right" sideOffset={10}>
                          {item.label}
                        </TooltipContent>
                      </Tooltip>
                    );
                  }

                  return <div key={item.href}>{linkContent}</div>;
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Footer sidebar */}
        <div className="border-t p-2">
          {/* Bouton déplier quand replié */}
          {!sidebarOpen && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={toggleSidebar}
                  className="mx-auto flex h-9 w-9"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right">Déplier le menu</TooltipContent>
            </Tooltip>
          )}

          {/* Paramètres */}
          {sidebarOpen ? (
            <Link
              href="/settings"
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                pathname === "/settings"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              )}
            >
              <Settings className="h-4.5 w-4.5 flex-shrink-0" />
              <span>Paramètres</span>
            </Link>
          ) : (
            <Tooltip>
              <TooltipTrigger asChild>
                <Link
                  href="/settings"
                  className={cn(
                    "flex items-center justify-center rounded-lg p-2 text-sm font-medium transition-colors",
                    pathname === "/settings"
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                  )}
                >
                  <Settings className="h-5 w-5" />
                </Link>
              </TooltipTrigger>
              <TooltipContent side="right">Paramètres</TooltipContent>
            </Tooltip>
          )}
        </div>
      </aside>
    </TooltipProvider>
  );
}