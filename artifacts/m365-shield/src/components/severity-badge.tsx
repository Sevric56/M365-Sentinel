import { Badge } from "@/components/ui/badge";
import { AlertTriangle, AlertCircle, AlertOctagon, Info, CheckCircle2 } from "lucide-react";
import { Severity } from "@workspace/api-client-react";

export function SeverityBadge({ severity }: { severity: string }) {
  switch (severity.toLowerCase()) {
    case Severity.critical:
      return (
        <Badge variant="destructive" className="bg-red-600 hover:bg-red-700 text-white gap-1 flex items-center w-fit">
          <AlertOctagon className="w-3 h-3" /> Critical
        </Badge>
      );
    case Severity.high:
      return (
        <Badge variant="default" className="bg-amber-600 hover:bg-amber-700 text-white gap-1 flex items-center w-fit">
          <AlertTriangle className="w-3 h-3" /> High
        </Badge>
      );
    case Severity.medium:
      return (
        <Badge variant="default" className="bg-yellow-500 hover:bg-yellow-600 text-white gap-1 flex items-center w-fit">
          <AlertCircle className="w-3 h-3" /> Medium
        </Badge>
      );
    case Severity.low:
      return (
        <Badge variant="secondary" className="bg-blue-500/20 text-blue-700 dark:text-blue-400 hover:bg-blue-500/30 gap-1 flex items-center w-fit">
          <Info className="w-3 h-3" /> Low
        </Badge>
      );
    case Severity.info:
      return (
        <Badge variant="outline" className="gap-1 flex items-center w-fit">
          <Info className="w-3 h-3" /> Info
        </Badge>
      );
    default:
      return (
        <Badge variant="outline" className="gap-1 flex items-center w-fit">
          Unknown
        </Badge>
      );
  }
}

export function StatusBadge({ status }: { status: string }) {
  const s = status.toLowerCase();
  if (s === "compliant" || s === "healthy" || s === "enabled") {
    return (
      <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 gap-1">
        <CheckCircle2 className="w-3 h-3" /> {status}
      </Badge>
    );
  }
  if (s === "noncompliant" || s === "unhealthy" || s === "disabled") {
    return (
      <Badge variant="destructive" className="bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20 gap-1">
        <AlertTriangle className="w-3 h-3" /> {status}
      </Badge>
    );
  }
  return <Badge variant="outline">{status}</Badge>;
}
