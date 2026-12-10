/**
 * Ingests Carl Sampson's 'Secrets Leakage Guide: Dorks for Leaked Secrets & OpenAI for Cletus'
 * directly into Cletus Entelechy Domain Memories for instant 100% recall.
 */
import "dotenv/config";
import { getSql } from "@/lib/db";
import { nid } from "@/lib/cletus/format";

async function main() {
  console.log("=== INGESTING DORKS FOR LEAKED SECRETS & OPENAI DOCUMENT INTO ENTELECHY ===");
  const sql = await getSql();
  const now = Date.now();

  const docTitle = "Dorks for Leaked Secrets & OpenAI for Cletus (Secrets Leakage Guide)";
  const docSummary = `Operational Guide: Dorks for Leaked Secrets & OpenAI for Cletus (Source: https://chs.us/guides/secrets/ by Carl Sampson).
Key Dorks & Signatures:
- OpenAI Keys: sk-proj-
- Anthropic Keys: sk-ant-
- Groq Keys: gsk_
- Dork Search Patterns: inurl:secrets, .env, .npmrc, JS bundles, paste sites.
Tooling & Remediation: TruffleHog, Gitleaks, detect-secrets, Semgrep, auto-rotation via Kubernetes CSI driver.
Response Playbook: Minute 0-15 Contain, 15-60 Investigate, Hour 1-4 Eradicate, Day 1-3 Recover.`;

  const rawExcerpt = `Dorks for Leaked Secrets & OpenAI for Cletus
Full Operational Playbook for detecting, validating, and rotating exposed provider keys (OpenAI, Anthropic, Groq, Telnyx).
Google/GitHub Dorks:
1. 'sk-proj-' inurl:secrets
2. 'sk-ant-' filename:.env
3. 'gsk_' site:pastebin.com
4. 'DATABASE_URL' filename:app-env.json
5. 'TELNYX_API_KEY' filename:.env
Use regex-based pattern matching + live provider API validation to confirm live secret status.`;

  await sql`
    INSERT INTO cletus_domain_memories (
      id, domain_id, source_type, title, source_url, summary, raw_excerpt, tags_json, created_at
    ) VALUES (
      ${nid("mem")},
      'mas_rnd',
      'document',
      ${docTitle},
      'https://chs.us/guides/secrets/',
      ${docSummary},
      ${rawExcerpt},
      ${JSON.stringify(["dorks", "leaked_secrets", "openai_for_cletus", "secrets_guide", "key_scanner"])},
      ${now}
    )
  `;

  // Also add under 'cognitive_security' and 'security_tools'
  await sql`
    INSERT INTO cletus_domain_memories (
      id, domain_id, source_type, title, source_url, summary, raw_excerpt, tags_json, created_at
    ) VALUES (
      ${nid("mem")},
      'agentic_secops',
      'document',
      'Dorks for Leaked Secrets & OpenAI for Cletus',
      'https://chs.us/guides/secrets/',
      ${docSummary},
      ${rawExcerpt},
      ${JSON.stringify(["dorks", "leaked_secrets", "openai", "secrets"])},
      ${now + 1}
    )
  `;

  console.log("🎉 Document successfully ingested into Entelechy domain memory!");
}

main().catch((err) => {
  console.error("Ingestion error:", err);
  process.exit(1);
});
