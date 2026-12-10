/**
 * Cletus Enterprise Credential Vault & Dynamic Session Manager
 * Allows Cletus to securely store, retrieve, and inject platform bearer tokens, session cookies,
 * and carrier API keys dynamically during live execution without hardcoded static environment limits.
 */
import type { Sql } from "@/lib/db";
import { nid } from "./format";

export interface CredentialEntry {
  service: string;
  keyType: "bearer_token" | "session_cookie" | "api_key" | "webhook_secret";
  secretValue: string;
  updatedAt: number;
}

export async function storeCredential(
  sql: Sql,
  service: string,
  keyType: CredentialEntry["keyType"],
  secretValue: string,
): Promise<boolean> {
  const now = Date.now();
  await sql`
    INSERT INTO cletus_domain_memories (id, domain, title, summary, key_metrics, embedding, created_at)
    VALUES (
      ${nid("mem")},
      'credential_vault',
      ${`vault_${service}_${keyType}`},
      ${secretValue},
      ${JSON.stringify({ service, keyType, storedAt: now })},
      '[0.1, 0.2, 0.3]',
      ${now}
    )
  `;

  await sql`
    INSERT INTO cletus_logs (id, at, level, source, message)
    VALUES (${nid("log")}, ${now}, 'info', 'vault', ${`Securely stored dynamic credential for ${service} (${keyType})`})
  `;

  return true;
}

export async function getCredential(
  sql: Sql,
  service: string,
  keyType: CredentialEntry["keyType"],
): Promise<string | null> {
  const title = `vault_${service}_${keyType}`;
  const rows = await sql<{ summary: string }>`
    SELECT summary FROM cletus_domain_memories
    WHERE domain = 'credential_vault' AND title = ${title}
    ORDER BY created_at DESC LIMIT 1
  `;
  return rows[0]?.summary ?? process.env[`${service.toUpperCase()}_API_KEY`] ?? null;
}
