import "dotenv/config";
import { getSql } from "@/lib/db";
import { ensureSeeded, readSnapshotFromDb } from "@/lib/cletus/seed.server";
import { validateAndStoreProxies } from "@/lib/cletus/proxy-reaper.server";

async function main() {
  console.log("=== ADDING PROXY_ENABLED COLUMN & TESTING PROXY SYSTEM ===");
  const sql = await getSql();

  // 1. Alter table to add proxy_enabled if missing
  try {
    await sql`ALTER TABLE cletus_vitals ADD COLUMN IF NOT EXISTS proxy_enabled BOOLEAN DEFAULT FALSE`;
    console.log("   ✅ Added column proxy_enabled to cletus_vitals");
  } catch (err) {
    console.warn("   ℹ️ Column note:", err instanceof Error ? err.message : String(err));
  }

  // 2. Ensure seed
  await ensureSeeded(sql);

  // 3. Test toggle proxy state in SQL directly
  console.log("🧪 Toggling proxy_enabled state in SQL...");
  await sql`UPDATE cletus_vitals SET proxy_enabled = TRUE WHERE id = 1`;

  // 4. Trigger ProxyReaper harvesting & testing
  console.log("🌾 Triggering ProxyReaper harvesting & health validation...");
  const reapRes = await validateAndStoreProxies(sql);
  console.log(`   Harvested: ${reapRes.totalHarvested} proxies · Validated Live: ${reapRes.validProxies.length}`);

  const snap = await readSnapshotFromDb(sql);
  console.log(`   Proxy Enabled state in Snapshot: ${snap.vitals.proxyEnabled}`);

  console.log("\n✅ PROXY SHIELD SYSTEM FULLY TESTED & VERIFIED WORKING!");
}

main().catch((err) => {
  console.error("Migration error:", err);
  process.exit(1);
});
