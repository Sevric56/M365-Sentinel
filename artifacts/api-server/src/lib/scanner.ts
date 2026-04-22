import { logger } from "./logger.js";
import {
  getGraphClient,
  hasCredentials,
  pageAll,
  configuredTenantId,
  safeGraphCall,
  clearGraphErrors,
  getRecentGraphErrors,
} from "./graph.js";

export { getRecentGraphErrors };
import {
  demoTenant,
  demoUsers,
  demoRoles,
  demoCAPolicies,
  demoRiskyUsers,
  demoApps,
  demoSecureScore,
  demoSharePoint,
  demoDevices,
  buildIntuneCompliance,
  deriveFindings,
  buildSummary,
} from "./demoData.js";
import type {
  TenantInfo,
  ScanStatus,
  SecuritySummary,
  Finding,
  EntraUser,
  RoleAssignment,
  ConditionalAccessPolicy,
  RiskyUser,
  AppRegistration,
  SecureScore,
  SharePointSharing,
  IntuneDevice,
  IntuneCompliance,
} from "@workspace/api-zod";

interface ScanResult {
  tenant: TenantInfo;
  users: EntraUser[];
  roles: RoleAssignment[];
  caPolicies: ConditionalAccessPolicy[];
  riskyUsers: RiskyUser[];
  apps: AppRegistration[];
  secureScore: SecureScore;
  sharePoint: SharePointSharing;
  devices: IntuneDevice[];
  intuneCompliance: IntuneCompliance;
  findings: Finding[];
  summary: SecuritySummary;
  scannedAt: string;
}

let lastScan: ScanResult | null = null;
let scanStatus: ScanStatus = { state: "idle", startedAt: null, finishedAt: null, durationMs: null, message: null, progress: 0 };
let scanPromise: Promise<ScanResult> | null = null;

function buildDemoResult(): ScanResult {
  const findings = deriveFindings({
    users: demoUsers,
    roles: demoRoles,
    caPolicies: demoCAPolicies,
    riskyUsers: demoRiskyUsers,
    apps: demoApps,
    sharePoint: demoSharePoint,
    devices: demoDevices,
  });
  const intuneCompliance = buildIntuneCompliance(demoDevices);
  const summary = buildSummary({
    users: demoUsers,
    roles: demoRoles,
    riskyUsers: demoRiskyUsers,
    devices: demoDevices,
    sharePoint: demoSharePoint,
    findings,
    secureScore: demoSecureScore,
  });
  return {
    tenant: { ...demoTenant, lastScanAt: new Date().toISOString() },
    users: demoUsers,
    roles: demoRoles,
    caPolicies: demoCAPolicies,
    riskyUsers: demoRiskyUsers,
    apps: demoApps,
    secureScore: demoSecureScore,
    sharePoint: demoSharePoint,
    devices: demoDevices,
    intuneCompliance,
    findings,
    summary,
    scannedAt: new Date().toISOString(),
  };
}

async function runLiveScan(): Promise<ScanResult> {
  const client = getGraphClient();
  clearGraphErrors();
  scanStatus.progress = 5;

  const orgRes = await safeGraphCall(
    () => client.api("/organization").get() as Promise<{ value: Array<{ id: string; displayName: string; verifiedDomains: Array<{ name: string; isDefault: boolean }> }> }>,
    { value: [] },
    "organization",
  );
  const org = orgRes.data.value[0];
  const tenant: TenantInfo = {
    tenantId: org?.id || configuredTenantId || "unknown",
    displayName: org?.displayName || "Unknown tenant",
    defaultDomain: org?.verifiedDomains?.find(d => d.isDefault)?.name || "",
    connected: true,
    mode: "live",
    lastScanAt: new Date().toISOString(),
  };
  scanStatus.progress = 12;

  // Users
  const usersRes = await safeGraphCall(async () => {
    return await pageAll<{
      id: string;
      displayName: string;
      userPrincipalName: string;
      accountEnabled: boolean;
      userType: string;
      signInActivity?: { lastSignInDateTime?: string };
    }>(client, "/users?$select=id,displayName,userPrincipalName,accountEnabled,userType,signInActivity&$top=999", 2000);
  }, [] as Array<{ id: string; displayName: string; userPrincipalName: string; accountEnabled: boolean; userType: string; signInActivity?: { lastSignInDateTime?: string } }>, "users");

  // MFA / auth methods registration details
  const regRes = await safeGraphCall(async () => {
    return await pageAll<{ id: string; userPrincipalName: string; isMfaRegistered: boolean; isMfaCapable: boolean }>(
      client,
      "/reports/authenticationMethods/userRegistrationDetails?$top=999",
      2000,
    );
  }, [] as Array<{ id: string; userPrincipalName: string; isMfaRegistered: boolean; isMfaCapable: boolean }>, "userRegistrationDetails");
  const mfaByUpn = new Map(regRes.data.map(r => [r.userPrincipalName?.toLowerCase(), r.isMfaRegistered]));
  scanStatus.progress = 30;

  // Directory roles + members
  const rolesRes = await safeGraphCall(
    () => client.api("/directoryRoles").get() as Promise<{ value: Array<{ id: string; displayName: string }> }>,
    { value: [] },
    "directoryRoles",
  );
  const roleAssignments: RoleAssignment[] = [];
  for (const role of rolesRes.data.value) {
    const members = await safeGraphCall(
      () => client.api(`/directoryRoles/${role.id}/members`).get() as Promise<{ value: Array<{ id: string; displayName: string; userPrincipalName?: string; "@odata.type": string }> }>,
      { value: [] },
      `roleMembers:${role.displayName}`,
    );
    for (const m of members.data.value) {
      const upn = m.userPrincipalName?.toLowerCase();
      roleAssignments.push({
        id: `${role.id}-${m.id}`,
        roleName: role.displayName,
        principalDisplayName: m.displayName,
        principalUpn: m.userPrincipalName ?? null,
        principalType: m["@odata.type"]?.includes("user") ? "User" : m["@odata.type"]?.includes("servicePrincipal") ? "ServicePrincipal" : "Group",
        assignmentType: "permanent",
        mfaEnabled: upn ? mfaByUpn.get(upn) === true : false,
      });
    }
  }
  const privilegedUpns = new Set(roleAssignments.map(r => r.principalUpn?.toLowerCase()).filter(Boolean));
  scanStatus.progress = 50;

  // Conditional Access
  const caRes = await safeGraphCall(
    () => client.api("/identity/conditionalAccess/policies").get() as Promise<{ value: Array<any> }>,
    { value: [] },
    "conditionalAccessPolicies",
  );
  const caPolicies: ConditionalAccessPolicy[] = caRes.data.value.map((p: any) => {
    const requiresMfa = p.grantControls?.builtInControls?.includes("mfa") ?? false;
    const blocksLegacy = p.conditions?.clientAppTypes?.includes("exchangeActiveSync") || p.conditions?.clientAppTypes?.includes("other");
    const appliesToAll = p.conditions?.users?.includeUsers?.includes("All") ?? false;
    const gaps: string[] = [];
    if (p.state === "enabledForReportingButNotEnforced") gaps.push("Policy is in report-only mode — not enforced");
    if (p.state === "disabled") gaps.push("Policy is disabled");
    if (p.conditions?.users?.excludeGuestsOrExternalUsers) gaps.push("Excludes guest users");
    return {
      id: p.id,
      displayName: p.displayName,
      state: p.state,
      appliesToAllUsers: appliesToAll,
      requiresMfa,
      blocksLegacyAuth: !!blocksLegacy,
      gaps,
    };
  });
  scanStatus.progress = 60;

  // Risky users
  const riskyRes = await safeGraphCall(
    () => client.api("/identityProtection/riskyUsers").get() as Promise<{ value: Array<any> }>,
    { value: [] },
    "riskyUsers",
  );
  const riskyUsers: RiskyUser[] = riskyRes.data.value.map((u: any) => ({
    id: u.id,
    displayName: u.userDisplayName,
    userPrincipalName: u.userPrincipalName,
    riskLevel: u.riskLevel ?? "none",
    riskState: u.riskState ?? "none",
    riskDetail: u.riskDetail ?? "none",
    riskLastUpdatedAt: u.riskLastUpdatedDateTime ?? null,
  }));
  const riskyByUpn = new Map(riskyUsers.map(r => [r.userPrincipalName?.toLowerCase(), r.riskLevel]));
  scanStatus.progress = 70;

  const ninetyDaysAgo = Date.now() - 86400000 * 90;
  const users: EntraUser[] = usersRes.data.map(u => {
    const upn = u.userPrincipalName?.toLowerCase();
    const lastSignIn = u.signInActivity?.lastSignInDateTime ?? null;
    const lastTs = lastSignIn ? new Date(lastSignIn).getTime() : 0;
    return {
      id: u.id,
      displayName: u.displayName,
      userPrincipalName: u.userPrincipalName,
      accountEnabled: u.accountEnabled,
      userType: u.userType || "Member",
      mfaEnabled: upn ? mfaByUpn.get(upn) === true : false,
      lastSignInAt: lastSignIn,
      isStale: lastTs > 0 && lastTs < ninetyDaysAgo,
      isPrivileged: upn ? privilegedUpns.has(upn) : false,
      riskLevel: ((upn && riskyByUpn.get(upn)) as EntraUser["riskLevel"]) || "none",
    };
  });

  // App registrations
  const appsRes = await safeGraphCall(async () => {
    return await pageAll<{ id: string; displayName: string; appId: string; passwordCredentials?: Array<{ endDateTime: string }>; requiredResourceAccess?: Array<{ resourceAccess?: Array<{ id: string; type: string }> }> }>(
      client,
      "/applications?$select=id,displayName,appId,passwordCredentials,requiredResourceAccess&$top=999",
      500,
    );
  }, [] as any[], "applications");
  const dangerousPermIds = new Set([
    "19dbc75e-c2e2-444c-a770-ec69d8559fc7", // Directory.ReadWrite.All
    "741f803b-c850-494e-b5df-cde7c675a1ca", // User.ReadWrite.All
    "62a82d76-70ea-41e2-9197-370581804d09", // Group.ReadWrite.All
    "9e3f62cf-ca93-4989-b6ce-bf83c28f9fe8", // RoleManagement.ReadWrite.Directory
  ]);
  const apps: AppRegistration[] = appsRes.data.map(a => {
    const expiresAt = a.passwordCredentials?.length
      ? a.passwordCredentials.map((c: { endDateTime: string }) => new Date(c.endDateTime).getTime()).sort((x: number, y: number) => y - x)[0]
      : null;
    const expired = expiresAt !== null && expiresAt !== undefined && expiresAt < Date.now();
    const perms = (a.requiredResourceAccess || []).flatMap((r: { resourceAccess?: Array<{ id: string }> }) => r.resourceAccess?.map((p: { id: string }) => p.id) || []);
    const high = perms.some((p: string) => dangerousPermIds.has(p));
    return {
      id: a.id,
      displayName: a.displayName,
      appId: a.appId,
      hasExpiredSecret: expired,
      hasHighPrivilegePermission: high,
      permissions: perms,
      secretExpiresAt: expiresAt ? new Date(expiresAt).toISOString() : null,
    };
  });
  scanStatus.progress = 80;

  // Secure score
  const ssRes = await safeGraphCall(
    () => client.api("/security/secureScores?$top=30").get() as Promise<{ value: Array<{ createdDateTime: string; currentScore: number; maxScore: number; averageComparativeScores?: Array<{ averageScore: number }> }> }>,
    { value: [] },
    "secureScores",
  );
  const ssList = (ssRes.data.value || []).slice().sort((a, b) => new Date(a.createdDateTime).getTime() - new Date(b.createdDateTime).getTime());
  const latestSs = ssList[ssList.length - 1];
  const secureScore: SecureScore = {
    currentScore: latestSs?.currentScore ?? 0,
    maxScore: latestSs?.maxScore ?? 0,
    percent: latestSs && latestSs.maxScore ? Math.round((latestSs.currentScore / latestSs.maxScore) * 1000) / 10 : 0,
    comparativeAverage: latestSs?.averageComparativeScores?.[0]?.averageScore ?? null,
    history: ssList.map(s => ({ date: s.createdDateTime.slice(0, 10), score: s.currentScore })),
    controls: [],
  };
  scanStatus.progress = 88;

  // SharePoint sharing
  const sharingRes = await safeGraphCall(
    () => client.api("/admin/sharepoint/settings").get() as Promise<{ sharingCapability?: string; sharingDomainRestrictionMode?: string; defaultSharingLinkType?: string; isUnmanagedSyncAppForTenantRestricted?: boolean }>,
    {},
    "sharepointSettings",
  );
  const sitesRes = await safeGraphCall(
    () => client.api("/sites?search=*&$top=50").get() as Promise<{ value: Array<{ id: string; displayName: string; webUrl: string }> }>,
    { value: [] },
    "sharepointSites",
  );
  const cap = sharingRes.data.sharingCapability || "Unknown";
  const sharePoint: SharePointSharing = {
    tenantSharingCapability: cap,
    defaultSharingLinkType: sharingRes.data.defaultSharingLinkType || "Unknown",
    anonymousLinksAllowed: cap === "ExternalUserAndGuestSharing" || sharingRes.data.defaultSharingLinkType === "AnonymousAccess",
    externallySharedSitesCount: sitesRes.data.value.length,
    sites: sitesRes.data.value.slice(0, 25).map(s => ({
      id: s.id,
      name: s.displayName || s.webUrl,
      url: s.webUrl,
      externalSharing: cap,
      anonymousLinkCount: 0,
      externalUserCount: 0,
    })),
  };
  scanStatus.progress = 94;

  // Intune devices
  const devicesRes = await safeGraphCall(async () => {
    return await pageAll<any>(
      client,
      "/deviceManagement/managedDevices?$top=999",
      1000,
    );
  }, [] as any[], "intuneDevices");
  const devices: IntuneDevice[] = devicesRes.data.map(d => ({
    id: d.id,
    deviceName: d.deviceName,
    userPrincipalName: d.userPrincipalName ?? null,
    operatingSystem: d.operatingSystem || "Unknown",
    osVersion: d.osVersion || "",
    complianceState: (d.complianceState as IntuneDevice["complianceState"]) || "unknown",
    lastSyncAt: d.lastSyncDateTime ?? null,
    encrypted: !!d.isEncrypted,
    jailBroken: d.jailBroken === "Jailbroken" || d.jailBroken === true,
  }));
  const intuneCompliance = buildIntuneCompliance(devices);
  scanStatus.progress = 98;

  const findings = deriveFindings({ users, roles: roleAssignments, caPolicies, riskyUsers, apps, sharePoint, devices });
  const summary = buildSummary({ users, roles: roleAssignments, riskyUsers, devices, sharePoint, findings, secureScore });

  return {
    tenant,
    users,
    roles: roleAssignments,
    caPolicies,
    riskyUsers,
    apps,
    secureScore,
    sharePoint,
    devices,
    intuneCompliance,
    findings,
    summary,
    scannedAt: new Date().toISOString(),
  };
}

export async function ensureScan(): Promise<ScanResult> {
  if (lastScan) return lastScan;
  return await runScan();
}

export function getScanStatus(): ScanStatus {
  return scanStatus;
}

export function getLastScan(): ScanResult | null {
  return lastScan;
}

export async function runScan(): Promise<ScanResult> {
  if (scanPromise) return scanPromise;
  const startedAt = new Date().toISOString();
  scanStatus = { state: "running", startedAt, finishedAt: null, durationMs: null, message: hasCredentials ? "Scanning your tenant…" : "Generating demo dataset…", progress: 1 };
  const start = Date.now();

  scanPromise = (async () => {
    try {
      const result = hasCredentials
        ? await runLiveScan().catch(err => {
            logger.error({ err: err.message }, "Live scan failed, falling back to demo");
            const demo = buildDemoResult();
            demo.tenant.connected = false;
            demo.tenant.mode = "demo";
            return demo;
          })
        : buildDemoResult();
      lastScan = result;
      scanStatus = {
        state: "complete",
        startedAt,
        finishedAt: new Date().toISOString(),
        durationMs: Date.now() - start,
        message: result.tenant.mode === "live" ? "Scan complete" : "Demo data loaded — connect Microsoft Graph for live results",
        progress: 100,
      };
      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      logger.error({ err: message }, "Scan failed");
      scanStatus = { state: "error", startedAt, finishedAt: new Date().toISOString(), durationMs: Date.now() - start, message, progress: 0 };
      const demo = buildDemoResult();
      demo.tenant.connected = false;
      lastScan = demo;
      return demo;
    } finally {
      scanPromise = null;
    }
  })();

  return scanPromise;
}
