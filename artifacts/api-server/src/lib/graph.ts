import { ClientSecretCredential } from "@azure/identity";
import { Client } from "@microsoft/microsoft-graph-client";
import "isomorphic-fetch";

const tenantId = process.env.MS_TENANT_ID;
const clientId = process.env.MS_CLIENT_ID;
const clientSecret = process.env.MS_CLIENT_SECRET;

export const hasCredentials = Boolean(tenantId && clientId && clientSecret);

let cached: Client | null = null;

export function getGraphClient(): Client {
  if (!hasCredentials) {
    throw new Error("Microsoft Graph credentials are not configured");
  }
  if (cached) return cached;

  const credential = new ClientSecretCredential(
    tenantId!,
    clientId!,
    clientSecret!,
  );

  cached = Client.initWithMiddleware({
    authProvider: {
      getAccessToken: async () => {
        const token = await credential.getToken(
          "https://graph.microsoft.com/.default",
        );
        if (!token) throw new Error("Failed to acquire Graph token");
        return token.token;
      },
    },
    defaultVersion: "v1.0",
  });

  return cached;
}

export interface GraphCallError {
  label: string;
  message: string;
  statusCode?: number;
  code?: string;
}

const lastErrors: GraphCallError[] = [];

export function getRecentGraphErrors(): GraphCallError[] {
  return lastErrors.slice();
}

export function clearGraphErrors() {
  lastErrors.length = 0;
}

export async function safeGraphCall<T>(
  fn: () => Promise<T>,
  fallback: T,
  label = "graph",
): Promise<{ ok: boolean; data: T; error?: string }> {
  try {
    const data = await fn();
    return { ok: true, data };
  } catch (err) {
    const anyErr = err as { message?: string; statusCode?: number; code?: string; body?: string };
    const message = anyErr?.message || String(err);
    const entry: GraphCallError = {
      label,
      message: message.slice(0, 300),
      statusCode: anyErr?.statusCode,
      code: anyErr?.code,
    };
    lastErrors.push(entry);
    // eslint-disable-next-line no-console
    console.error(`[graph:${label}] ${entry.statusCode ?? ""} ${entry.code ?? ""} ${entry.message}`);
    return { ok: false, data: fallback, error: message };
  }
}

export async function pageAll<T>(
  client: Client,
  url: string,
  max = 999,
): Promise<T[]> {
  const out: T[] = [];
  let req = client.api(url).top(Math.min(max, 999));
  let res: { value: T[]; "@odata.nextLink"?: string } = await req.get();
  out.push(...(res.value || []));
  while (res["@odata.nextLink"] && out.length < max) {
    res = await client.api(res["@odata.nextLink"]).get();
    out.push(...(res.value || []));
  }
  return out.slice(0, max);
}

export { tenantId as configuredTenantId };
