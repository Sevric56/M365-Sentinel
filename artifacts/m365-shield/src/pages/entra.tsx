import { 
  useListEntraUsers, 
  useListPrivilegedRoles, 
  useListConditionalAccessPolicies, 
  useListRiskyUsers, 
  useListApplications 
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { ShieldAlert, Users, Lock, KeyRound, Smartphone } from "lucide-react";
import { StatusBadge, SeverityBadge } from "@/components/severity-badge";

export default function Entra() {
  const { data: users, isLoading: isUsersLoading } = useListEntraUsers();
  const { data: roles, isLoading: isRolesLoading } = useListPrivilegedRoles();
  const { data: policies, isLoading: isPoliciesLoading } = useListConditionalAccessPolicies();
  const { data: riskyUsers, isLoading: isRiskyUsersLoading } = useListRiskyUsers();
  const { data: apps, isLoading: isAppsLoading } = useListApplications();

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Entra ID Posture</h2>
        <p className="text-muted-foreground">Identity, access, and privilege management.</p>
      </div>

      <Tabs defaultValue="users" className="w-full">
        <TabsList className="w-full justify-start border-b rounded-none h-12 bg-transparent p-0">
          <TabsTrigger value="users" className="data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none h-12 px-6">
            Users
          </TabsTrigger>
          <TabsTrigger value="roles" className="data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none h-12 px-6">
            Privileged Roles
          </TabsTrigger>
          <TabsTrigger value="ca" className="data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none h-12 px-6">
            Conditional Access
          </TabsTrigger>
          <TabsTrigger value="risk" className="data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none h-12 px-6">
            Risky Users
          </TabsTrigger>
          <TabsTrigger value="apps" className="data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none h-12 px-6">
            App Registrations
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="users" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>User Identities</CardTitle>
              <CardDescription>Overview of user accounts and MFA enrollment.</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>MFA</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Risk</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isUsersLoading ? (
                    <TableRow><TableCell colSpan={5}><Skeleton className="h-8 w-full" /></TableCell></TableRow>
                  ) : users?.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell>
                        <div className="font-medium">{user.displayName}</div>
                        <div className="text-xs text-muted-foreground">{user.userPrincipalName}</div>
                      </TableCell>
                      <TableCell>{user.userType}</TableCell>
                      <TableCell>
                        {user.mfaEnabled ? (
                          <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20">Enabled</Badge>
                        ) : (
                          <Badge variant="destructive" className="bg-red-500/10 text-red-600 border-red-500/20">Disabled</Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        {!user.accountEnabled ? <Badge variant="secondary">Disabled</Badge> : 
                         user.isStale ? <Badge variant="secondary" className="bg-amber-500/10 text-amber-600">Stale</Badge> : 
                         <Badge variant="outline">Active</Badge>}
                      </TableCell>
                      <TableCell>
                        {user.riskLevel !== 'none' ? <SeverityBadge severity={user.riskLevel === 'high' ? 'critical' : user.riskLevel} /> : '-'}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="roles" className="mt-6">
           <Card>
            <CardHeader>
              <CardTitle>Privileged Role Assignments</CardTitle>
              <CardDescription>Highly privileged accounts that require monitoring.</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Role</TableHead>
                    <TableHead>Principal</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>MFA</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isRolesLoading ? (
                    <TableRow><TableCell colSpan={4}><Skeleton className="h-8 w-full" /></TableCell></TableRow>
                  ) : roles?.map((role) => (
                    <TableRow key={role.id}>
                      <TableCell className="font-medium">{role.roleName}</TableCell>
                      <TableCell>
                        <div>{role.principalDisplayName}</div>
                        <div className="text-xs text-muted-foreground">{role.principalUpn || role.principalType}</div>
                      </TableCell>
                      <TableCell><Badge variant="outline">{role.assignmentType}</Badge></TableCell>
                      <TableCell>
                         {role.mfaEnabled ? (
                          <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20">Enabled</Badge>
                        ) : (
                          <Badge variant="destructive" className="bg-red-500/10 text-red-600 border-red-500/20">Disabled</Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="ca" className="mt-6">
           <Card>
            <CardHeader>
              <CardTitle>Conditional Access Policies</CardTitle>
              <CardDescription>Security policies enforcing access controls.</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Policy Name</TableHead>
                    <TableHead>State</TableHead>
                    <TableHead>MFA</TableHead>
                    <TableHead>Gaps</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isPoliciesLoading ? (
                    <TableRow><TableCell colSpan={4}><Skeleton className="h-8 w-full" /></TableCell></TableRow>
                  ) : policies?.map((policy) => (
                    <TableRow key={policy.id}>
                      <TableCell className="font-medium">{policy.displayName}</TableCell>
                      <TableCell>
                         <StatusBadge status={policy.state === 'enabled' ? 'enabled' : 'disabled'} />
                      </TableCell>
                      <TableCell>{policy.requiresMfa ? 'Yes' : 'No'}</TableCell>
                      <TableCell>
                        {policy.gaps.length > 0 ? (
                           <div className="flex gap-1 flex-wrap">
                             {policy.gaps.map((gap, i) => (
                               <Badge key={i} variant="secondary" className="text-xs bg-amber-500/10 text-amber-700">{gap}</Badge>
                             ))}
                           </div>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="risk" className="mt-6">
           <Card>
            <CardHeader>
              <CardTitle>Risky Users</CardTitle>
              <CardDescription>Users flagged by Identity Protection.</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Risk Level</TableHead>
                    <TableHead>State</TableHead>
                    <TableHead>Detail</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isRiskyUsersLoading ? (
                    <TableRow><TableCell colSpan={4}><Skeleton className="h-8 w-full" /></TableCell></TableRow>
                  ) : riskyUsers?.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell>
                        <div className="font-medium">{user.displayName}</div>
                        <div className="text-xs text-muted-foreground">{user.userPrincipalName}</div>
                      </TableCell>
                      <TableCell>
                        <SeverityBadge severity={user.riskLevel === 'high' ? 'critical' : user.riskLevel} />
                      </TableCell>
                      <TableCell>{user.riskState}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{user.riskDetail}</TableCell>
                    </TableRow>
                  ))}
                  {riskyUsers?.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center h-24 text-muted-foreground">No risky users detected.</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="apps" className="mt-6">
           <Card>
            <CardHeader>
              <CardTitle>App Registrations & Enterprise Apps</CardTitle>
              <CardDescription>Applications with access to tenant data.</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>App Name</TableHead>
                    <TableHead>App ID</TableHead>
                    <TableHead>Secrets</TableHead>
                    <TableHead>Privileged</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isAppsLoading ? (
                    <TableRow><TableCell colSpan={4}><Skeleton className="h-8 w-full" /></TableCell></TableRow>
                  ) : apps?.map((app) => (
                    <TableRow key={app.id}>
                      <TableCell className="font-medium">{app.displayName}</TableCell>
                      <TableCell className="text-xs font-mono text-muted-foreground">{app.appId}</TableCell>
                      <TableCell>
                        {app.hasExpiredSecret ? (
                          <Badge variant="destructive" className="bg-red-500/10 text-red-600 border-red-500/20">Expired</Badge>
                        ) : (
                          <Badge variant="outline">Valid</Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        {app.hasHighPrivilegePermission ? (
                          <Badge variant="secondary" className="bg-amber-500/10 text-amber-700">High Privileges</Badge>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
