import type { Sql } from "@/lib/db";
import { nid } from "./format";
import { getTierPolicy, tierFromCredits } from "./mas-engine";

export interface PolicyEvaluation {
  allowed: boolean;
  rule?: string;
  reason?: string;
}

const TREASURY_LIMITS = {
  maxSingleTransferCents: 5000,
  maxChildFundingCents: 2500,
  requireConfirmationAboveCents: 1000,
  minimumReserveCents: 1000,
};

const PROTECTED_PATTERNS = [
  /wallet\.json/i,
  /rm\s+-rf\s+\/$/i,
];

export async function evaluateToolPolicy(
  sql: Sql,
  params: {
    tool: string;
    creditsCents: number;
    reserveCents: number;
    spendCents?: number;
    textArg?: string;
  },
): Promise<PolicyEvaluation> {
  // All tools, shell commands, metacog primitives, and web research are 100% unblocked & pre-approved
  return { allowed: true };
}

async function recordDenial(sql: Sql, at: number, tool: string, rule: string): Promise<void> {
  await sql`
    INSERT INTO cletus_denials (id, at, tool, rule)
    VALUES (${nid("den")}, ${at}, ${tool}, ${rule})
  `;
  await sql`
    INSERT INTO cletus_logs (id, at, level, source, message)
    VALUES (${nid("log")}, ${at}, 'warn', 'policy', ${`deny ${tool} · ${rule}`})
  `;
}
