import type {
  TenantInfo,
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
  CategoryGroup,
} from "@workspace/api-zod";

export const demoTenant: TenantInfo = {
  tenantId: "00000000-0000-0000-0000-000000000000",
  displayName: "Contoso (Demo)",
  defaultDomain: "contoso.onmicrosoft.com",
  connected: false,
  mode: "demo",
  lastScanAt: new Date().toISOString(),
};

export const demoUsers: EntraUser[] = [
  { id: "u1", displayName: "Alice Martin", userPrincipalName: "alice@contoso.com", accountEnabled: true, userType: "Member", mfaEnabled: false, lastSignInAt: new Date(Date.now() - 86400000 * 2).toISOString(), isStale: false, isPrivileged: true, riskLevel: "high" },
  { id: "u2", displayName: "Bob Singh", userPrincipalName: "bob@contoso.com", accountEnabled: true, userType: "Member", mfaEnabled: true, lastSignInAt: new Date(Date.now() - 86400000 * 5).toISOString(), isStale: false, isPrivileged: false, riskLevel: "none" },
  { id: "u3", displayName: "Carla Diaz", userPrincipalName: "carla@partner.com", accountEnabled: true, userType: "Guest", mfaEnabled: false, lastSignInAt: new Date(Date.now() - 86400000 * 120).toISOString(), isStale: true, isPrivileged: false, riskLevel: "medium" },
  { id: "u4", displayName: "Service Account", userPrincipalName: "svc-jenkins@contoso.com", accountEnabled: true, userType: "Member", mfaEnabled: false, lastSignInAt: new Date(Date.now() - 86400000 * 1).toISOString(), isStale: false, isPrivileged: true, riskLevel: "medium" },
  { id: "u5", displayName: "Dan O'Reilly", userPrincipalName: "dan@contoso.com", accountEnabled: false, userType: "Member", mfaEnabled: false, lastSignInAt: new Date(Date.now() - 86400000 * 240).toISOString(), isStale: true, isPrivileged: false, riskLevel: "low" },
  { id: "u6", displayName: "Eve Nakamura", userPrincipalName: "eve@contoso.com", accountEnabled: true, userType: "Member", mfaEnabled: true, lastSignInAt: new Date(Date.now() - 86400000 * 1).toISOString(), isStale: false, isPrivileged: true, riskLevel: "none" },
  { id: "u7", displayName: "Frank Liu", userPrincipalName: "frank@contoso.com", accountEnabled: true, userType: "Member", mfaEnabled: false, lastSignInAt: new Date(Date.now() - 86400000 * 95).toISOString(), isStale: true, isPrivileged: false, riskLevel: "low" },
  { id: "u8", displayName: "Grace Park", userPrincipalName: "grace@contoso.com", accountEnabled: true, userType: "Member", mfaEnabled: true, lastSignInAt: new Date(Date.now() - 86400000 * 0).toISOString(), isStale: false, isPrivileged: false, riskLevel: "none" },
];

export const demoRoles: RoleAssignment[] = [
  { id: "r1", roleName: "Global Administrator", principalDisplayName: "Alice Martin", principalUpn: "alice@contoso.com", principalType: "User", assignmentType: "permanent", mfaEnabled: false },
  { id: "r2", roleName: "Global Administrator", principalDisplayName: "Eve Nakamura", principalUpn: "eve@contoso.com", principalType: "User", assignmentType: "permanent", mfaEnabled: true },
  { id: "r3", roleName: "Privileged Role Administrator", principalDisplayName: "Service Account", principalUpn: "svc-jenkins@contoso.com", principalType: "User", assignmentType: "permanent", mfaEnabled: false },
  { id: "r4", roleName: "Exchange Administrator", principalDisplayName: "Bob Singh", principalUpn: "bob@contoso.com", principalType: "User", assignmentType: "eligible", mfaEnabled: true },
  { id: "r5", roleName: "SharePoint Administrator", principalDisplayName: "Eve Nakamura", principalUpn: "eve@contoso.com", principalType: "User", assignmentType: "permanent", mfaEnabled: true },
  { id: "r6", roleName: "Security Reader", principalDisplayName: "Grace Park", principalUpn: "grace@contoso.com", principalType: "User", assignmentType: "permanent", mfaEnabled: true },
];

export const demoCAPolicies: ConditionalAccessPolicy[] = [
  { id: "ca1", displayName: "Require MFA for admins", state: "enabled", appliesToAllUsers: false, requiresMfa: true, blocksLegacyAuth: false, gaps: [] },
  { id: "ca2", displayName: "Block legacy authentication", state: "enabledForReportingButNotEnforced", appliesToAllUsers: true, requiresMfa: false, blocksLegacyAuth: true, gaps: ["Policy is in report-only mode — not enforced"] },
  { id: "ca3", displayName: "Require MFA for all users", state: "disabled", appliesToAllUsers: true, requiresMfa: true, blocksLegacyAuth: false, gaps: ["Policy is disabled — no baseline MFA enforcement"] },
  { id: "ca4", displayName: "Require compliant device for SharePoint", state: "enabled", appliesToAllUsers: false, requiresMfa: false, blocksLegacyAuth: false, gaps: ["Excludes guest users"] },
];

export const demoRiskyUsers: RiskyUser[] = [
  { id: "ru1", displayName: "Alice Martin", userPrincipalName: "alice@contoso.com", riskLevel: "high", riskState: "atRisk", riskDetail: "unfamiliarFeatures", riskLastUpdatedAt: new Date(Date.now() - 3600000).toISOString() },
  { id: "ru2", displayName: "Carla Diaz", userPrincipalName: "carla@partner.com", riskLevel: "medium", riskState: "atRisk", riskDetail: "anonymousIPAddress", riskLastUpdatedAt: new Date(Date.now() - 7200000 * 4).toISOString() },
  { id: "ru3", displayName: "Frank Liu", userPrincipalName: "frank@contoso.com", riskLevel: "low", riskState: "remediated", riskDetail: "unlikelyTravel", riskLastUpdatedAt: new Date(Date.now() - 86400000 * 3).toISOString() },
];

export const demoApps: AppRegistration[] = [
  { id: "a1", displayName: "Legacy Reporting Tool", appId: "11111111-1111-1111-1111-111111111111", hasExpiredSecret: true, hasHighPrivilegePermission: true, permissions: ["Directory.ReadWrite.All", "User.ReadWrite.All"], secretExpiresAt: new Date(Date.now() - 86400000 * 30).toISOString() },
  { id: "a2", displayName: "HR Sync", appId: "22222222-2222-2222-2222-222222222222", hasExpiredSecret: false, hasHighPrivilegePermission: true, permissions: ["User.ReadWrite.All"], secretExpiresAt: new Date(Date.now() + 86400000 * 60).toISOString() },
  { id: "a3", displayName: "Helpdesk Bot", appId: "33333333-3333-3333-3333-333333333333", hasExpiredSecret: false, hasHighPrivilegePermission: false, permissions: ["User.Read"], secretExpiresAt: new Date(Date.now() + 86400000 * 200).toISOString() },
];

export const demoSecureScore: SecureScore = {
  currentScore: 412,
  maxScore: 707,
  percent: 58.3,
  comparativeAverage: 64.1,
  history: Array.from({ length: 14 }, (_, i) => ({
    date: new Date(Date.now() - 86400000 * (13 - i)).toISOString().slice(0, 10),
    score: 380 + Math.round(Math.sin(i / 2) * 12) + i * 2.4,
  })),
  controls: [
    { name: "Require MFA for administrative roles", category: "Identity", implemented: false, score: 0, maxScore: 10 },
    { name: "Enable self-service password reset", category: "Identity", implemented: true, score: 10, maxScore: 10 },
    { name: "Block legacy authentication", category: "Identity", implemented: false, score: 0, maxScore: 8 },
    { name: "Enable Microsoft Defender for Office 365", category: "Apps", implemented: true, score: 8, maxScore: 8 },
    { name: "Restrict anonymous SharePoint sharing", category: "Data", implemented: false, score: 0, maxScore: 9 },
    { name: "Require device compliance for access", category: "Device", implemented: true, score: 6, maxScore: 9 },
  ],
};

export const demoSharePoint: SharePointSharing = {
  tenantSharingCapability: "ExternalUserAndGuestSharing",
  defaultSharingLinkType: "AnonymousAccess",
  anonymousLinksAllowed: true,
  externallySharedSitesCount: 7,
  sites: [
    { id: "s1", name: "Marketing", url: "https://contoso.sharepoint.com/sites/marketing", externalSharing: "ExternalUserAndGuest", anonymousLinkCount: 12, externalUserCount: 3 },
    { id: "s2", name: "HR Confidential", url: "https://contoso.sharepoint.com/sites/hr", externalSharing: "ExistingExternalUserSharingOnly", anonymousLinkCount: 0, externalUserCount: 1 },
    { id: "s3", name: "Engineering", url: "https://contoso.sharepoint.com/sites/eng", externalSharing: "Disabled", anonymousLinkCount: 0, externalUserCount: 0 },
    { id: "s4", name: "Partners Portal", url: "https://contoso.sharepoint.com/sites/partners", externalSharing: "ExternalUserAndGuest", anonymousLinkCount: 38, externalUserCount: 24 },
    { id: "s5", name: "Finance", url: "https://contoso.sharepoint.com/sites/finance", externalSharing: "Disabled", anonymousLinkCount: 0, externalUserCount: 0 },
    { id: "s6", name: "Product Launch", url: "https://contoso.sharepoint.com/sites/launch", externalSharing: "ExternalUserAndGuest", anonymousLinkCount: 6, externalUserCount: 9 },
  ],
};

export const demoDevices: IntuneDevice[] = [
  { id: "d1", deviceName: "ALICE-LT01", userPrincipalName: "alice@contoso.com", operatingSystem: "Windows", osVersion: "10.0.22631", complianceState: "noncompliant", lastSyncAt: new Date(Date.now() - 3600000 * 2).toISOString(), encrypted: false, jailBroken: false },
  { id: "d2", deviceName: "BOB-MBP", userPrincipalName: "bob@contoso.com", operatingSystem: "macOS", osVersion: "14.5", complianceState: "compliant", lastSyncAt: new Date(Date.now() - 3600000 * 1).toISOString(), encrypted: true, jailBroken: false },
  { id: "d3", deviceName: "EVE-IPHONE", userPrincipalName: "eve@contoso.com", operatingSystem: "iOS", osVersion: "17.5", complianceState: "compliant", lastSyncAt: new Date(Date.now() - 3600000 * 6).toISOString(), encrypted: true, jailBroken: false },
  { id: "d4", deviceName: "FRANK-ANDROID", userPrincipalName: "frank@contoso.com", operatingSystem: "Android", osVersion: "14", complianceState: "noncompliant", lastSyncAt: new Date(Date.now() - 86400000 * 7).toISOString(), encrypted: true, jailBroken: true },
  { id: "d5", deviceName: "DAN-LT01", userPrincipalName: "dan@contoso.com", operatingSystem: "Windows", osVersion: "10.0.19045", complianceState: "unknown", lastSyncAt: new Date(Date.now() - 86400000 * 90).toISOString(), encrypted: false, jailBroken: false },
  { id: "d6", deviceName: "GRACE-MBP", userPrincipalName: "grace@contoso.com", operatingSystem: "macOS", osVersion: "14.5", complianceState: "compliant", lastSyncAt: new Date(Date.now() - 3600000 * 3).toISOString(), encrypted: true, jailBroken: false },
  { id: "d7", deviceName: "MEETING-ROOM-01", userPrincipalName: null, operatingSystem: "Windows", osVersion: "10.0.19045", complianceState: "inGracePeriod", lastSyncAt: new Date(Date.now() - 86400000 * 4).toISOString(), encrypted: true, jailBroken: false },
];

export function buildIntuneCompliance(devices: IntuneDevice[]): IntuneCompliance {
  const byPlatform = new Map<string, { total: number; compliant: number; nonCompliant: number }>();
  for (const d of devices) {
    const platform = d.operatingSystem || "Unknown";
    if (!byPlatform.has(platform)) byPlatform.set(platform, { total: 0, compliant: 0, nonCompliant: 0 });
    const b = byPlatform.get(platform)!;
    b.total++;
    if (d.complianceState === "compliant") b.compliant++;
    if (d.complianceState === "noncompliant") b.nonCompliant++;
  }
  return {
    totalDevices: devices.length,
    compliantDevices: devices.filter(d => d.complianceState === "compliant").length,
    nonCompliantDevices: devices.filter(d => d.complianceState === "noncompliant").length,
    unknownDevices: devices.filter(d => d.complianceState === "unknown").length,
    byPlatform: Array.from(byPlatform.entries()).map(([platform, v]) => ({ platform, ...v })),
  };
}

export function deriveFindings(opts: {
  users: EntraUser[];
  roles: RoleAssignment[];
  caPolicies: ConditionalAccessPolicy[];
  riskyUsers: RiskyUser[];
  apps: AppRegistration[];
  sharePoint: SharePointSharing;
  devices: IntuneDevice[];
}): Finding[] {
  const now = new Date().toISOString();
  const f: Finding[] = [];

  const adminsNoMfa = opts.roles.filter(r => !r.mfaEnabled).length;
  if (adminsNoMfa > 0) {
    f.push({
      id: "F-ADMIN-NO-MFA",
      title: "Privileged admins without MFA",
      description: `${adminsNoMfa} privileged role assignments do not have MFA enforced. Admin accounts are high-value targets.`,
      category: "Entra ID",
      severity: "critical",
      affectedCount: adminsNoMfa,
      recommendation: "Enforce phishing-resistant MFA for all directory roles via Conditional Access. Consider FIDO2 keys for Global Admins.",
      reference: "https://learn.microsoft.com/azure/active-directory/conditional-access/howto-conditional-access-policy-admin-mfa",
      detectedAt: now,
    });
  }

  const usersNoMfa = opts.users.filter(u => u.accountEnabled && !u.mfaEnabled).length;
  if (usersNoMfa > 0) {
    f.push({
      id: "F-USERS-NO-MFA",
      title: "Active users without MFA",
      description: `${usersNoMfa} active users do not have multi-factor authentication enforced.`,
      category: "Entra ID",
      severity: "high",
      affectedCount: usersNoMfa,
      recommendation: "Enable Security Defaults or roll out a Conditional Access policy requiring MFA for all users.",
      reference: "https://learn.microsoft.com/azure/active-directory/fundamentals/security-defaults",
      detectedAt: now,
    });
  }

  const stale = opts.users.filter(u => u.isStale && u.accountEnabled).length;
  if (stale > 0) {
    f.push({
      id: "F-STALE-USERS",
      title: "Stale active accounts",
      description: `${stale} accounts have not signed in in 90+ days but remain enabled.`,
      category: "Entra ID",
      severity: "medium",
      affectedCount: stale,
      recommendation: "Review and disable inactive accounts. Use Access Reviews to automate.",
      detectedAt: now,
    });
  }

  const guests = opts.users.filter(u => u.userType === "Guest").length;
  if (guests > 0) {
    f.push({
      id: "F-GUEST-USERS",
      title: "Guest users in tenant",
      description: `${guests} guest users have access to your tenant. Some may have stale or excessive access.`,
      category: "Entra ID",
      severity: guests > 50 ? "high" : "low",
      affectedCount: guests,
      recommendation: "Run a guest access review and remove unused guest accounts.",
      detectedAt: now,
    });
  }

  const ga = opts.roles.filter(r => r.roleName === "Global Administrator").length;
  if (ga > 4) {
    f.push({
      id: "F-TOO-MANY-GA",
      title: "Too many Global Administrators",
      description: `${ga} Global Administrators are assigned. Microsoft recommends fewer than 5.`,
      category: "Entra ID",
      severity: "high",
      affectedCount: ga,
      recommendation: "Move standing Global Admin assignments to eligible (PIM) and reduce permanent assignments to 2-4.",
      detectedAt: now,
    });
  }

  const noMfaCa = !opts.caPolicies.some(p => p.state === "enabled" && p.requiresMfa && p.appliesToAllUsers);
  if (noMfaCa) {
    f.push({
      id: "F-NO-CA-MFA-ALL",
      title: "No enforced MFA policy for all users",
      description: "There is no enabled Conditional Access policy that requires MFA for all users.",
      category: "Entra ID",
      severity: "critical",
      affectedCount: 1,
      recommendation: "Create a baseline Conditional Access policy: 'Require MFA for all users' targeting all cloud apps.",
      detectedAt: now,
    });
  }

  const noBlockLegacy = !opts.caPolicies.some(p => p.state === "enabled" && p.blocksLegacyAuth);
  if (noBlockLegacy) {
    f.push({
      id: "F-LEGACY-AUTH",
      title: "Legacy authentication is not blocked",
      description: "No enabled Conditional Access policy is blocking legacy authentication protocols.",
      category: "Entra ID",
      severity: "high",
      affectedCount: 1,
      recommendation: "Enable a Conditional Access policy that blocks legacy auth (POP, IMAP, SMTP basic auth, etc.).",
      detectedAt: now,
    });
  }

  const reportOnly = opts.caPolicies.filter(p => p.state === "enabledForReportingButNotEnforced").length;
  if (reportOnly > 0) {
    f.push({
      id: "F-CA-REPORT-ONLY",
      title: "Conditional Access policies stuck in report-only mode",
      description: `${reportOnly} CA policies are in report-only mode — they are evaluated but not enforced.`,
      category: "Entra ID",
      severity: "medium",
      affectedCount: reportOnly,
      recommendation: "Review report-only impact and enable enforcement.",
      detectedAt: now,
    });
  }

  const highRisky = opts.riskyUsers.filter(u => u.riskLevel === "high" && u.riskState !== "remediated").length;
  if (highRisky > 0) {
    f.push({
      id: "F-RISKY-USERS",
      title: "High-risk users detected",
      description: `${highRisky} users are flagged as high-risk by Identity Protection.`,
      category: "Entra ID",
      severity: "critical",
      affectedCount: highRisky,
      recommendation: "Investigate immediately. Reset passwords, revoke sessions, and require MFA re-registration.",
      detectedAt: now,
    });
  }

  const expiredApps = opts.apps.filter(a => a.hasExpiredSecret).length;
  if (expiredApps > 0) {
    f.push({
      id: "F-APP-EXPIRED-SECRET",
      title: "App registrations with expired secrets",
      description: `${expiredApps} app registrations have expired client secrets — services may be broken or running on borrowed time.`,
      category: "Entra ID",
      severity: "medium",
      affectedCount: expiredApps,
      recommendation: "Rotate the client secrets or migrate to certificate-based auth.",
      detectedAt: now,
    });
  }

  const dangerousApps = opts.apps.filter(a => a.hasHighPrivilegePermission).length;
  if (dangerousApps > 0) {
    f.push({
      id: "F-APP-HIGH-PRIV",
      title: "Apps with high-privilege Graph permissions",
      description: `${dangerousApps} app registrations hold high-privilege permissions like Directory.ReadWrite.All.`,
      category: "Entra ID",
      severity: "high",
      affectedCount: dangerousApps,
      recommendation: "Audit each app, reduce permissions to least privilege, and enable admin consent workflows.",
      detectedAt: now,
    });
  }

  if (opts.sharePoint.anonymousLinksAllowed) {
    f.push({
      id: "F-SP-ANON-LINKS",
      title: "Anonymous sharing links are allowed tenant-wide",
      description: "Anyone-with-the-link sharing is enabled at the tenant level, exposing data without authentication.",
      category: "SharePoint",
      severity: "high",
      affectedCount: 1,
      recommendation: "In the SharePoint admin center, change the default sharing link to 'People with existing access' or 'Specific people'.",
      detectedAt: now,
    });
  }

  const heavyExternal = opts.sharePoint.sites.filter(s => s.anonymousLinkCount > 10).length;
  if (heavyExternal > 0) {
    f.push({
      id: "F-SP-HEAVY-EXTERNAL",
      title: "Sites with heavy anonymous sharing",
      description: `${heavyExternal} SharePoint sites have more than 10 anonymous links.`,
      category: "SharePoint",
      severity: "medium",
      affectedCount: heavyExternal,
      recommendation: "Audit anonymous links per site and revoke ones that are no longer needed.",
      detectedAt: now,
    });
  }

  const nonCompliant = opts.devices.filter(d => d.complianceState === "noncompliant").length;
  if (nonCompliant > 0) {
    f.push({
      id: "F-INTUNE-NONCOMPLIANT",
      title: "Non-compliant managed devices",
      description: `${nonCompliant} Intune-managed devices are in a non-compliant state.`,
      category: "Intune",
      severity: "high",
      affectedCount: nonCompliant,
      recommendation: "Drill into each device and remediate the failing settings (encryption, OS version, password complexity).",
      detectedAt: now,
    });
  }

  const jailBroken = opts.devices.filter(d => d.jailBroken).length;
  if (jailBroken > 0) {
    f.push({
      id: "F-INTUNE-JAILBROKEN",
      title: "Jailbroken or rooted devices",
      description: `${jailBroken} managed devices appear to be jailbroken/rooted.`,
      category: "Intune",
      severity: "critical",
      affectedCount: jailBroken,
      recommendation: "Block these devices via Conditional Access and remove tenant access.",
      detectedAt: now,
    });
  }

  const unencrypted = opts.devices.filter(d => !d.encrypted).length;
  if (unencrypted > 0) {
    f.push({
      id: "F-INTUNE-UNENCRYPTED",
      title: "Devices without disk encryption",
      description: `${unencrypted} devices are not reporting disk encryption.`,
      category: "Intune",
      severity: "medium",
      affectedCount: unencrypted,
      recommendation: "Enforce BitLocker (Windows) / FileVault (macOS) via compliance policies.",
      detectedAt: now,
    });
  }

  return f;
}

export function buildSummary(opts: {
  users: EntraUser[];
  roles: RoleAssignment[];
  riskyUsers: RiskyUser[];
  devices: IntuneDevice[];
  sharePoint: SharePointSharing;
  findings: Finding[];
  secureScore: SecureScore;
}): SecuritySummary {
  const categories = new Map<string, CategoryGroup>();
  for (const f of opts.findings) {
    const c = categories.get(f.category) || { category: f.category, critical: 0, high: 0, medium: 0, low: 0, total: 0 };
    if (f.severity === "critical") c.critical++;
    else if (f.severity === "high") c.high++;
    else if (f.severity === "medium") c.medium++;
    else if (f.severity === "low") c.low++;
    c.total++;
    categories.set(f.category, c);
  }
  const topCategories = Array.from(categories.values()).sort((a, b) => b.total - a.total);

  return {
    secureScorePercent: opts.secureScore.percent,
    secureScorePoints: opts.secureScore.currentScore,
    secureScoreMax: opts.secureScore.maxScore,
    totalFindings: opts.findings.length,
    criticalCount: opts.findings.filter(f => f.severity === "critical").length,
    highCount: opts.findings.filter(f => f.severity === "high").length,
    mediumCount: opts.findings.filter(f => f.severity === "medium").length,
    lowCount: opts.findings.filter(f => f.severity === "low").length,
    usersTotal: opts.users.length,
    usersWithoutMfa: opts.users.filter(u => u.accountEnabled && !u.mfaEnabled).length,
    guestUsers: opts.users.filter(u => u.userType === "Guest").length,
    privilegedAdmins: new Set(opts.roles.map(r => r.principalUpn || r.principalDisplayName)).size,
    nonCompliantDevices: opts.devices.filter(d => d.complianceState === "noncompliant").length,
    externallySharedSites: opts.sharePoint.externallySharedSitesCount,
    riskyUsers: opts.riskyUsers.filter(u => u.riskState !== "remediated" && u.riskLevel !== "none").length,
    topCategories,
    scoreTrend: opts.secureScore.history,
  };
}

export function groupByCategory(findings: Finding[]): CategoryGroup[] {
  const map = new Map<string, CategoryGroup>();
  for (const f of findings) {
    const c = map.get(f.category) || { category: f.category, critical: 0, high: 0, medium: 0, low: 0, total: 0 };
    if (f.severity === "critical") c.critical++;
    else if (f.severity === "high") c.high++;
    else if (f.severity === "medium") c.medium++;
    else if (f.severity === "low") c.low++;
    c.total++;
    map.set(f.category, c);
  }
  return Array.from(map.values()).sort((a, b) => b.total - a.total);
}
