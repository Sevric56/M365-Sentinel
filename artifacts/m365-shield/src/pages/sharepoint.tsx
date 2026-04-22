import { useGetSharePointSharing } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Cloud, Link as LinkIcon, Users, AlertTriangle, ShieldCheck } from "lucide-react";

export default function SharePoint() {
  const { data: sharing, isLoading } = useGetSharePointSharing();

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">SharePoint Security</h2>
        <p className="text-muted-foreground">External sharing configuration and exposed sites.</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Skeleton className="h-[120px]" />
          <Skeleton className="h-[120px]" />
          <Skeleton className="h-[120px]" />
        </div>
      ) : sharing ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="border-border shadow-sm">
            <CardHeader className="pb-2 flex flex-row justify-between items-start space-y-0">
              <CardTitle className="text-sm font-medium">Tenant Capability</CardTitle>
              {sharing.tenantSharingCapability.includes('External') || sharing.tenantSharingCapability.includes('Anyone') ? 
                <AlertTriangle className="h-4 w-4 text-amber-500" /> : 
                <ShieldCheck className="h-4 w-4 text-emerald-500" />
              }
            </CardHeader>
            <CardContent>
              <div className="text-lg font-semibold">{sharing.tenantSharingCapability}</div>
              <p className="text-xs text-muted-foreground mt-1">Tenant-wide external sharing setting</p>
            </CardContent>
          </Card>
          
          <Card className="border-border shadow-sm">
            <CardHeader className="pb-2 flex flex-row justify-between items-start space-y-0">
              <CardTitle className="text-sm font-medium">Anonymous Links</CardTitle>
              {sharing.anonymousLinksAllowed ? 
                <AlertTriangle className="h-4 w-4 text-destructive" /> : 
                <ShieldCheck className="h-4 w-4 text-emerald-500" />
              }
            </CardHeader>
            <CardContent>
              <div className="text-lg font-semibold">{sharing.anonymousLinksAllowed ? 'Allowed' : 'Disabled'}</div>
              <p className="text-xs text-muted-foreground mt-1">Anyone links globally {sharing.anonymousLinksAllowed ? 'enabled' : 'disabled'}</p>
            </CardContent>
          </Card>

          <Card className="border-border shadow-sm">
            <CardHeader className="pb-2 flex flex-row justify-between items-start space-y-0">
              <CardTitle className="text-sm font-medium">Externally Shared Sites</CardTitle>
              <Cloud className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{sharing.externallySharedSitesCount}</div>
              <p className="text-xs text-muted-foreground mt-1">Sites with external guest access</p>
            </CardContent>
          </Card>
        </div>
      ) : null}

      <Card className="border-border shadow-sm">
        <CardHeader>
          <CardTitle>Externally Shared Sites</CardTitle>
          <CardDescription>Sites with anonymous links or external guests.</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Site Name</TableHead>
                <TableHead>Sharing Setting</TableHead>
                <TableHead className="text-right">External Users</TableHead>
                <TableHead className="text-right">Anonymous Links</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-5 w-48" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-12 ml-auto" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-12 ml-auto" /></TableCell>
                  </TableRow>
                ))
              ) : sharing?.sites && sharing.sites.length > 0 ? (
                sharing.sites.map((site) => (
                  <TableRow key={site.id}>
                    <TableCell>
                      <div className="font-medium text-primary hover:underline cursor-pointer flex items-center gap-2">
                        <Cloud className="h-4 w-4 text-muted-foreground" />
                        {site.name}
                      </div>
                      <div className="text-xs text-muted-foreground mt-1 truncate max-w-[300px]">{site.url}</div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={
                        site.externalSharing === 'Anyone' ? 'bg-red-500/10 text-red-600 border-red-500/20' : 
                        site.externalSharing === 'ExternalUserAndGuestSharing' ? 'bg-amber-500/10 text-amber-600 border-amber-500/20' : ''
                      }>
                        {site.externalSharing}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-medium">
                       <div className="flex items-center justify-end gap-1">
                         <Users className="h-3 w-3 text-muted-foreground" />
                         {site.externalUserCount}
                       </div>
                    </TableCell>
                    <TableCell className="text-right font-medium">
                       <div className="flex items-center justify-end gap-1">
                         <LinkIcon className="h-3 w-3 text-muted-foreground" />
                         {site.anonymousLinkCount}
                       </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                    No externally shared sites found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
