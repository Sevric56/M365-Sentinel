import { useListIntuneDevices, useGetIntuneCompliance } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/severity-badge";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend } from 'recharts';
import { Smartphone, Monitor } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export default function Intune() {
  const { data: devices, isLoading: isDevicesLoading } = useListIntuneDevices();
  const { data: compliance, isLoading: isComplianceLoading } = useGetIntuneCompliance();

  const COLORS = {
    compliant: 'hsl(var(--primary))',
    nonCompliant: 'hsl(var(--destructive))',
    unknown: 'hsl(var(--muted-foreground))'
  };

  const pieData = compliance ? [
    { name: 'Compliant', value: compliance.compliantDevices, color: COLORS.compliant },
    { name: 'Non-compliant', value: compliance.nonCompliantDevices, color: COLORS.nonCompliant },
    { name: 'Unknown', value: compliance.unknownDevices, color: COLORS.unknown }
  ].filter(d => d.value > 0) : [];

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Intune Device Posture</h2>
        <p className="text-muted-foreground">MDM compliance and device security state.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-border shadow-sm">
          <CardHeader>
            <CardTitle>Compliance Overview</CardTitle>
            <CardDescription>Total managed devices: {compliance?.totalDevices || 0}</CardDescription>
          </CardHeader>
          <CardContent>
            {isComplianceLoading ? (
              <Skeleton className="h-[250px] w-full rounded-full" />
            ) : compliance ? (
              <div className="h-[250px] w-full flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <RechartsTooltip 
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}
                      itemStyle={{ color: 'hsl(var(--foreground))' }}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-[250px] flex items-center justify-center text-muted-foreground">No compliance data</div>
            )}
          </CardContent>
        </Card>

        <Card className="border-border shadow-sm">
          <CardHeader>
            <CardTitle>By Platform</CardTitle>
            <CardDescription>Compliance breakdown by operating system.</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
             <Table>
                <TableHeader>
                  <TableRow className="border-t-0">
                    <TableHead>Platform</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                    <TableHead className="text-right text-emerald-500">Compliant</TableHead>
                    <TableHead className="text-right text-destructive">Non-compliant</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isComplianceLoading ? (
                    <TableRow><TableCell colSpan={4}><Skeleton className="h-24 w-full" /></TableCell></TableRow>
                  ) : compliance?.byPlatform?.map((platform) => (
                    <TableRow key={platform.platform}>
                      <TableCell className="font-medium flex items-center gap-2">
                        {platform.platform.toLowerCase().includes('windows') || platform.platform.toLowerCase().includes('mac') ? 
                          <Monitor className="h-4 w-4 text-muted-foreground" /> : 
                          <Smartphone className="h-4 w-4 text-muted-foreground" />
                        }
                        {platform.platform}
                      </TableCell>
                      <TableCell className="text-right">{platform.total}</TableCell>
                      <TableCell className="text-right">{platform.compliant}</TableCell>
                      <TableCell className="text-right">{platform.nonCompliant}</TableCell>
                    </TableRow>
                  ))}
                  {(!compliance?.byPlatform || compliance.byPlatform.length === 0) && (
                    <TableRow>
                      <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">No platform data</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border shadow-sm">
        <CardHeader>
          <CardTitle>Managed Devices</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Device Name</TableHead>
                <TableHead>User</TableHead>
                <TableHead>OS</TableHead>
                <TableHead>State</TableHead>
                <TableHead>Security</TableHead>
                <TableHead>Last Sync</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isDevicesLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-40" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-20" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                  </TableRow>
                ))
              ) : devices && devices.length > 0 ? (
                devices.map((device) => (
                  <TableRow key={device.id}>
                    <TableCell className="font-medium">{device.deviceName}</TableCell>
                    <TableCell className="text-muted-foreground">{device.userPrincipalName || '-'}</TableCell>
                    <TableCell>
                      <div>{device.operatingSystem}</div>
                      <div className="text-xs text-muted-foreground">{device.osVersion}</div>
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={device.complianceState} />
                    </TableCell>
                    <TableCell>
                       <div className="flex gap-1 flex-col">
                          {device.encrypted ? 
                            <span className="text-xs text-emerald-500 font-medium">Encrypted</span> : 
                            <span className="text-xs text-destructive font-medium">Not Encrypted</span>
                          }
                          {device.jailBroken && <span className="text-xs text-destructive font-medium">Jailbroken</span>}
                       </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {device.lastSyncAt ? formatDistanceToNow(new Date(device.lastSyncAt), { addSuffix: true }) : '-'}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="h-32 text-center text-muted-foreground">
                    No managed devices found.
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
