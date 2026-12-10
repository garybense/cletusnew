/**
 * Cletus Enterprise Role-Based Access Control (RBAC) & Multi-Tenant Organization Module
 */

export type EnterpriseRole = "owner" | "admin" | "operator" | "auditor" | "viewer";

export interface OrganizationTenant {
  orgId: string;
  orgName: string;
  planTier: "starter" | "pro" | "enterprise";
  maxWorkers: number;
  monthlyCreditQuotaCents: number;
  creditsUsedCents: number;
  ssoEnabled: boolean;
}

export interface UserRoleBinding {
  userId: string;
  orgId: string;
  role: EnterpriseRole;
}

const ROLE_PERMISSIONS: Record<EnterpriseRole, Set<string>> = {
  owner: new Set([
    "task.execute", "task.create", "task.cancel",
    "worker.spawn", "worker.fund", "worker.destroy",
    "treasury.spend", "treasury.allocate",
    "audit.export", "audit.view",
    "org.manage", "sso.configure",
  ]),
  admin: new Set([
    "task.execute", "task.create", "task.cancel",
    "worker.spawn", "worker.fund", "worker.destroy",
    "treasury.spend",
    "audit.export", "audit.view",
  ]),
  operator: new Set([
    "task.execute", "task.create",
    "worker.spawn",
    "audit.view",
  ]),
  auditor: new Set([
    "audit.export", "audit.view",
    "task.view",
  ]),
  viewer: new Set([
    "task.view", "audit.view",
  ]),
};

export function checkPermission(role: EnterpriseRole, permission: string): boolean {
  const perms = ROLE_PERMISSIONS[role];
  return perms ? perms.has(permission) : false;
}

export function evaluateQuotaAccess(org: OrganizationTenant, requestedCents: number): {
  allowed: boolean;
  remainingCents: number;
  reason?: string;
} {
  const remaining = Math.max(0, org.monthlyCreditQuotaCents - org.creditsUsedCents);
  if (requestedCents > remaining) {
    return {
      allowed: false,
      remainingCents: remaining,
      reason: `Enterprise credit quota exceeded. Remaining: ${(remaining / 100).toFixed(2)} cr, requested: ${(requestedCents / 100).toFixed(2)} cr.`,
    };
  }
  return {
    allowed: true,
    remainingCents: remaining - requestedCents,
  };
}
