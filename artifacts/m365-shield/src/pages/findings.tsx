import { useState } from "react";
import { useListFindings, getListFindingsQueryKey, ListFindingsSeverity } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { SeverityBadge } from "@/components/severity-badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerDescription, DrawerBody } from "@/components/ui/drawer";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { FileWarning } from "lucide-react";

export default function Findings() {
  const [severityFilter, setSeverityFilter] = useState<string>("all");
  const [selectedFindingId, setSelectedFindingId] = useState<string | null>(null);

  const queryParams = severityFilter !== "all" ? { severity: severityFilter as ListFindingsSeverity } : {};
  const { data: findings, isLoading } = useListFindings(queryParams, {
    query: { queryKey: getListFindingsQueryKey(queryParams) }
  });

  const selectedFinding = findings?.find(f => f.id === selectedFindingId);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Security Findings</h2>
          <p className="text-muted-foreground">All identified security issues and misconfigurations.</p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={severityFilter} onValueChange={setSeverityFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter by severity" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Severities</SelectItem>
              <SelectItem value={ListFindingsSeverity.critical}>Critical</SelectItem>
              <SelectItem value={ListFindingsSeverity.high}>High</SelectItem>
              <SelectItem value={ListFindingsSeverity.medium}>Medium</SelectItem>
              <SelectItem value={ListFindingsSeverity.low}>Low</SelectItem>
              <SelectItem value={ListFindingsSeverity.info}>Info</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Card className="border-border shadow-sm">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="w-[120px]">Severity</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Category</TableHead>
                <TableHead className="w-[100px] text-right">Affected</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-6 w-20" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-[250px]" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-12 ml-auto" /></TableCell>
                  </TableRow>
                ))
              ) : findings && findings.length > 0 ? (
                findings.map((finding) => (
                  <TableRow 
                    key={finding.id} 
                    className="cursor-pointer hover:bg-muted/50 transition-colors group"
                    onClick={() => setSelectedFindingId(finding.id)}
                  >
                    <TableCell>
                      <SeverityBadge severity={finding.severity} />
                    </TableCell>
                    <TableCell className="font-medium group-hover:text-primary transition-colors">
                      {finding.title}
                    </TableCell>
                    <TableCell className="text-muted-foreground">{finding.category}</TableCell>
                    <TableCell className="text-right font-medium">{finding.affectedCount}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="h-32 text-center text-muted-foreground">
                    <div className="flex flex-col items-center justify-center">
                      <FileWarning className="h-8 w-8 text-muted-foreground/50 mb-2" />
                      <p>No findings match your criteria.</p>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Drawer open={!!selectedFindingId} onOpenChange={(open) => !open && setSelectedFindingId(null)}>
        <DrawerContent className="max-h-[85vh]">
          {selectedFinding && (
            <div className="mx-auto w-full max-w-4xl">
              <DrawerHeader className="text-left px-6 pt-6 pb-2">
                <div className="flex items-center gap-3 mb-2">
                  <SeverityBadge severity={selectedFinding.severity} />
                  <span className="text-sm text-muted-foreground font-medium">{selectedFinding.category}</span>
                </div>
                <DrawerTitle className="text-2xl">{selectedFinding.title}</DrawerTitle>
                <DrawerDescription className="mt-1">
                  Detected {new Date(selectedFinding.detectedAt).toLocaleString()}
                </DrawerDescription>
              </DrawerHeader>
              
              <ScrollArea className="h-full max-h-[60vh] p-6">
                <div className="space-y-6 pb-6">
                  <section>
                    <h3 className="text-lg font-semibold mb-2">Description</h3>
                    <div className="bg-muted/50 rounded-lg p-4 text-sm leading-relaxed border border-border/50">
                      {selectedFinding.description}
                    </div>
                  </section>
                  
                  <section>
                    <h3 className="text-lg font-semibold mb-2">Recommendation</h3>
                    <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 text-sm leading-relaxed">
                      {selectedFinding.recommendation}
                    </div>
                  </section>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <Card className="bg-background shadow-sm">
                      <CardContent className="p-4">
                        <div className="text-sm font-medium text-muted-foreground mb-1">Affected Entities</div>
                        <div className="text-2xl font-bold">{selectedFinding.affectedCount}</div>
                      </CardContent>
                    </Card>
                    
                    {selectedFinding.reference && (
                      <Card className="bg-background shadow-sm">
                        <CardContent className="p-4 flex flex-col justify-center h-full">
                          <div className="text-sm font-medium text-muted-foreground mb-2">Documentation</div>
                          <Button variant="outline" size="sm" className="w-fit" asChild>
                            <a href={selectedFinding.reference} target="_blank" rel="noreferrer">View Microsoft Docs</a>
                          </Button>
                        </CardContent>
                      </Card>
                    )}
                  </div>
                </div>
              </ScrollArea>
            </div>
          )}
        </DrawerContent>
      </Drawer>
    </div>
  );
}
