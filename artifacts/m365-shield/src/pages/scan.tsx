import { useGetScanStatus, useTriggerScan, useGetTenantInfo } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Activity, Play, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useEffect } from "react";

export default function ScanStatus() {
  const { data: status, isLoading: isStatusLoading, refetch } = useGetScanStatus();
  const { data: tenant } = useGetTenantInfo();
  const triggerScan = useTriggerScan();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const isRunning = status?.state === 'running';

  // Poll more frequently when running
  useEffect(() => {
    if (isRunning) {
      const interval = setInterval(() => {
        refetch();
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [isRunning, refetch]);

  const handleScan = () => {
    triggerScan.mutate(undefined, {
      onSuccess: () => {
        toast({ title: "Scan initiated", description: "Security scan is now running." });
        queryClient.invalidateQueries();
      }
    });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 max-w-3xl mx-auto">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Scan Status</h2>
        <p className="text-muted-foreground">Monitor security posture data collection.</p>
      </div>

      <Card className="border-border shadow-sm">
        <CardHeader className="bg-muted/30 border-b">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-full ${isRunning ? 'bg-primary/20 text-primary animate-pulse' : 'bg-muted text-muted-foreground'}`}>
                <Activity className="h-5 w-5" />
              </div>
              <div>
                <CardTitle className="text-lg">Full Tenant Scan</CardTitle>
                <CardDescription className="mt-1 text-sm">
                  {isRunning ? 'Gathering latest security configuration...' : 'Ready to analyze tenant posture'}
                </CardDescription>
              </div>
            </div>
            <Button 
              onClick={handleScan} 
              disabled={isRunning || triggerScan.isPending}
              className="gap-2"
            >
              {isRunning ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
              {isRunning ? 'Scanning...' : 'Trigger Scan'}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-6 space-y-6">
          
          <div className="space-y-2">
            <div className="flex justify-between text-sm font-medium">
              <span>{isRunning ? 'In progress' : status?.state === 'complete' ? 'Completed' : 'Idle'}</span>
              <span>{status?.progress || 0}%</span>
            </div>
            <Progress value={status?.progress || 0} className="h-3" />
          </div>

          <div className="grid grid-cols-2 gap-4 pt-4 border-t">
            <div>
              <div className="text-sm font-medium text-muted-foreground mb-1">State</div>
              <div className="flex items-center gap-2 font-medium">
                {status?.state === 'complete' && <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
                {status?.state === 'error' && <AlertCircle className="h-4 w-4 text-destructive" />}
                {status?.state === 'running' && <Loader2 className="h-4 w-4 text-primary animate-spin" />}
                <span className="capitalize">{status?.state || 'Unknown'}</span>
              </div>
            </div>
            <div>
              <div className="text-sm font-medium text-muted-foreground mb-1">Last Completed</div>
              <div className="font-medium">
                {tenant?.lastScanAt ? formatDistanceToNow(new Date(tenant.lastScanAt), { addSuffix: true }) : 'Never'}
              </div>
            </div>
            {status?.startedAt && (
              <div>
                <div className="text-sm font-medium text-muted-foreground mb-1">Started</div>
                <div className="font-medium">{new Date(status.startedAt).toLocaleString()}</div>
              </div>
            )}
            {status?.durationMs && (
              <div>
                <div className="text-sm font-medium text-muted-foreground mb-1">Duration</div>
                <div className="font-medium">{(status.durationMs / 1000).toFixed(1)}s</div>
              </div>
            )}
          </div>
          
          {status?.message && (
             <div className={`p-3 rounded-md text-sm ${status.state === 'error' ? 'bg-destructive/10 text-destructive border border-destructive/20' : 'bg-muted/50 text-muted-foreground'}`}>
               {status.message}
             </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
