import "dotenv/config";
import { getSql } from "@/lib/db";
import { ensureSeeded, readSnapshotFromDb } from "@/lib/cletus/seed.server";
import { reconcileAndPersistLifecycle } from "@/lib/cletus/heartbeat.server";

async function main() {
  console.log("=== FORCING AUTO_LOOP = TRUE ON DATABASE ===");
  const sql = await getSql();

  await sql`
    UPDATE cletus_vitals
    SET auto_loop = TRUE, paused = FALSE, state = 'running'
    WHERE id = 1
  `;

  await ensureSeeded(sql);
  await reconcileAndPersistLifecycle(sql, Date.now());

  const snap = await readSnapshotFromDb(sql);

  console.log("✅ Verified Vitals State:");
  console.log(`   State: ${snap.vitals.state}`);
  console.log(`   Paused: ${snap.paused}`);
  console.log(`   AutoLoop: ${snap.vitals.autoLoop}`);
  console.log(`   ProxyEnabled: ${snap.vitals.proxyEnabled}`);
}

main().catch((err) => {
  console.error("Force autoloop error:", err);
  process.exit(1);
});
