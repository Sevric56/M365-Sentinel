import { Router, type IRouter } from "express";
import { ensureScan, getScanStatus, runScan, getLastScan, getRecentGraphErrors } from "../lib/scanner.js";
import { hasCredentials } from "../lib/graph.js";
import { groupByCategory } from "../lib/demoData.js";

const router: IRouter = Router();

router.get("/tenant", async (_req, res) => {
  const scan = await ensureScan();
  res.json(scan.tenant);
});

router.post("/scan", async (_req, res) => {
  void runScan();
  res.json(getScanStatus());
});

router.get("/scan", (_req, res) => {
  res.json(getScanStatus());
});

router.get("/diagnostics", (_req, res) => {
  res.json({
    hasCredentials: hasCredentials,
    scan: getScanStatus(),
    graphErrors: getRecentGraphErrors(),
  });
});

router.get("/summary", async (_req, res) => {
  const scan = await ensureScan();
  res.json(scan.summary);
});

router.get("/findings", async (req, res) => {
  const scan = await ensureScan();
  let findings = scan.findings;
  const severity = req.query["severity"];
  if (typeof severity === "string") findings = findings.filter(f => f.severity === severity);
  const category = req.query["category"];
  if (typeof category === "string") findings = findings.filter(f => f.category === category);
  res.json(findings);
});

router.get("/findings/by-category", async (_req, res) => {
  const scan = await ensureScan();
  res.json(groupByCategory(scan.findings));
});

router.get("/entra/users", async (_req, res) => {
  const scan = await ensureScan();
  res.json(scan.users);
});

router.get("/entra/admins", async (_req, res) => {
  const scan = await ensureScan();
  res.json(scan.roles);
});

router.get("/entra/conditional-access", async (_req, res) => {
  const scan = await ensureScan();
  res.json(scan.caPolicies);
});

router.get("/entra/risky-users", async (_req, res) => {
  const scan = await ensureScan();
  res.json(scan.riskyUsers);
});

router.get("/entra/applications", async (_req, res) => {
  const scan = await ensureScan();
  res.json(scan.apps);
});

router.get("/m365/secure-score", async (_req, res) => {
  const scan = await ensureScan();
  res.json(scan.secureScore);
});

router.get("/sharepoint/sharing", async (_req, res) => {
  const scan = await ensureScan();
  res.json(scan.sharePoint);
});

router.get("/intune/devices", async (_req, res) => {
  const scan = await ensureScan();
  res.json(scan.devices);
});

router.get("/intune/compliance", async (_req, res) => {
  const scan = await ensureScan();
  res.json(scan.intuneCompliance);
});

// Kick off an initial background scan when the module loads so the dashboard isn't empty
void runScan();

export default router;
