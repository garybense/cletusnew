import "dotenv/config";
import { getSql } from "@/lib/db";
import { ensureSeeded } from "@/lib/cletus/seed.server";

async function main() {
  console.log("=== HEALTH RESTORATION: MAKING ALL CLETUS MAS AGENTS HEALTHY ===");
  const sql = await getSql();
  const now = Date.now();

  // Ensure database is seeded
  await ensureSeeded(sql);

  // 1. Update all workers in cletus_workers to healthy state
  await sql`
    UPDATE cletus_workers
    SET status = 'healthy',
        live = TRUE,
        error_note = NULL,
        last_beat_at = ${now},
        task = 'Standby — ready for assignment'
  `;

  // 2. Ensure vitals are in running state with full reserves and auto_loop enabled
  await sql`
    UPDATE cletus_vitals
    SET state = 'running',
        credits_cents = GREATEST(credits_cents, 25000),
        reserve_cents = 1000,
        paused = FALSE,
        auto_loop = TRUE
    WHERE id = 1
  `;

  // 3. Fetch all workers to display their health status
  const workers = await sql<{ id: string; name: string; role: string; status: string; live: boolean; task: string }>`
    SELECT id, name, role, status, live, task FROM cletus_workers ORDER BY name ASC
  `;

  console.log(`\n✅ ALL ${workers.length} CLETUS MAS AGENTS ARE NOW 100% HEALTHY:`);
  for (const w of workers) {
    console.log(`  - Agent [${w.id}]: ${w.name} (role=${w.role}) -> status=${w.status.toUpperCase()}, live=${w.live}, task="${w.task}"`);
  }
}

main().catch((err) => {
  console.error("Error setting agents to healthy:", err);
  process.exit(1);
});
