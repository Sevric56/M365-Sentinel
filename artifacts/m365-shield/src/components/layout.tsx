import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { Shield, LayoutDashboard, Search, Users, Cloud, Smartphone, Activity } from "lucide-react";
import { useGetTenantInfo, useGetScanStatus, useTriggerScan } from "@workspace/api-client-react";
import { Button } from "./ui/button";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { formatDistanceToNow } from "date-fns";

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const [location] = useLocation();
  const { data: tenant } = useGetTenantInfo();
  const { data: scanStatus } = useGetScanStatus();
  const triggerScan = useTriggerScan();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleScan = () => {
    triggerScan.mutate(undefined, {
      onSuccess: () => {
        toast({ title: "Scan initiated", description: "Security scan is now running in the background." });
        queryClient.invalidateQueries();
      }
    });
  };

  const navItems = [
    { href: "/", label: "Overview", icon: LayoutDashboard },
    { href: "/findings", label: "Findings", icon: Search },
    { href: "/entra", label: "Entra ID", icon: Users },
    { href: "/sharepoint", label: "SharePoint", icon: Cloud },
    { href: "/intune", label: "Intune", icon: Smartphone },
    { href: "/scan", label: "Scan Status", icon: Activity },
  ];

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden dark">
      {/* Sidebar */}
      <div className="w-64 flex-shrink-0 bg-sidebar border-r border-sidebar-border flex flex-col">
        <div className="h-16 flex items-center px-4 border-b border-sidebar-border gap-2">
          <Shield className="h-6 w-6 text-sidebar-primary" />
          <span className="font-semibold text-sidebar-foreground text-lg tracking-tight">M365 Shield</span>
        </div>
        <div className="p-4 flex-1 overflow-y-auto">
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
              return (
                <Link key={item.href} href={item.href} className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive ? "bg-sidebar-accent text-sidebar-accent-foreground" : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"}`}>
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-16 flex-shrink-0 border-b bg-card flex items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-semibold">{tenant?.displayName || "Tenant"}</h1>
            {tenant?.connected && (
               <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded-full">
                 <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                 Connected
               </div>
            )}
          </div>
          <div className="flex items-center gap-4">
             <div className="text-xs text-muted-foreground">
               Last scan: {tenant?.lastScanAt ? formatDistanceToNow(new Date(tenant.lastScanAt), { addSuffix: true }) : 'Never'}
             </div>
             <Button size="sm" onClick={handleScan} disabled={triggerScan.isPending || scanStatus?.state === 'running'}>
                {scanStatus?.state === 'running' ? 'Scanning...' : 'Run Scan'}
             </Button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-6xl mx-auto space-y-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
