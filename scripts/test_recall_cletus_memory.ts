/**
 * Test Recall Cletus Memory with fuzzy token matching.
 */
import "dotenv/config";
import { getSql } from "@/lib/db";
import { readSnapshotFromDb } from "@/lib/cletus/seed.server";

async function main() {
  console.log("=== TESTING ENTELECHY RECALL_CLETUS_MEMORY ===");
  const sql = await getSql();
  const snap = await readSnapshotFromDb(sql);

  const query = "Dorks for Leaked Secrets & OpenAI for Cletus";
  const q = query.trim().toLowerCase();
  const tokens = q.split(/\W+/).filter((t) => t.length > 2);

  console.log(`Query: "${query}"`);
  console.log(`Tokens:`, tokens);

  let memories = snap.domainMemories.filter(
    (m) => m.title.toLowerCase().includes(q) || m.summary.toLowerCase().includes(q),
  );

  if (memories.length === 0 && tokens.length > 0) {
    memories = snap.domainMemories.filter((m) => {
      const titleLower = m.title.toLowerCase();
      const summaryLower = m.summary.toLowerCase();
      const excerptLower = (m.rawExcerpt || "").toLowerCase();
      return tokens.some(
        (token) =>
          titleLower.includes(token) ||
          summaryLower.includes(token) ||
          excerptLower.includes(token),
      );
    });
  }

  console.log(`\n🎉 Matched ${memories.length} domain memories:\n`);
  for (const m of memories) {
    console.log(`- Title: ${m.title}`);
    console.log(`  Summary: ${m.summary.slice(0, 150)}...`);
  }
}

main().catch((err) => {
  console.error("Test error:", err);
  process.exit(1);
});
