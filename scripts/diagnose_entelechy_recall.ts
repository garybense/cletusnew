/**
 * Diagnostic Script: Inspect ALL rows in cletus_domain_memories
 * and diagnose why 'Dorks for Leaked Secrets & OpenAI for Cletus' is or isn't matching.
 */
import "dotenv/config";
import { getSql } from "@/lib/db";
import { readSnapshotFromDb } from "@/lib/cletus/seed.server";
import { fuzzySearchDomainMemories } from "@/lib/cletus/fuzzy-memory-search";

async function main() {
  console.log("=== DIAGNOSING ENTELECHY DOMAIN MEMORIES TABLE ===");
  const sql = await getSql();

  // 1. Direct SQL Query
  const rawRows = await sql<{
    id: string;
    domain_id: string;
    source_type: string;
    title: string;
    source_url: string | null;
    summary: string;
    raw_excerpt: string | null;
    tags_json: string;
  }>`SELECT * FROM cletus_domain_memories ORDER BY created_at DESC`;

  console.log(`Direct SQL returned ${rawRows.length} rows in cletus_domain_memories:\n`);

  for (const r of rawRows) {
    console.log(`- ID: ${r.id} | Domain: ${r.domain_id} | Title: "${r.title}"`);
    console.log(`  Tags: ${r.tags_json}`);
    console.log(`  Summary: ${r.summary.slice(0, 120)}...\n`);
  }

  // 2. Test Snapshot Load
  const snap = await readSnapshotFromDb(sql);
  console.log(`Snapshot loaded ${snap.domainMemories.length} domainMemories.\n`);

  // 3. Test Fuzzy Recall on "document" and "Dorks for Leaked Secrets"
  const test1 = fuzzySearchDomainMemories(snap.domainMemories, "document I gave you");
  console.log(`Fuzzy Search for 'document I gave you' matched ${test1.length} memories:`);
  for (const m of test1) {
    console.log(`  -> Match: "${m.title}"`);
  }

  const test2 = fuzzySearchDomainMemories(snap.domainMemories, "Dorks for Leaked Secrets");
  console.log(`\nFuzzy Search for 'Dorks for Leaked Secrets' matched ${test2.length} memories:`);
  for (const m of test2) {
    console.log(`  -> Match: "${m.title}"`);
  }
}

main().catch((err) => {
  console.error("Diagnostic error:", err);
  process.exit(1);
});
