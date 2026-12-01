import "dotenv/config";
import { getSql } from "@/lib/db";
import { syncIdeaFactoryPeers, IDEA_FACTORIES } from "@/lib/cletus/idea-factories.server";

async function main() {
  console.log("=== EXECUTING AL-JIHAD AL-AKBAR AL-NAFS IDEA FACTORY SYNC ===");
  const sql = await getSql();

  const count = await syncIdeaFactoryPeers(sql);
  console.log(`\n✅ Synced ${count} global SOTA Idea Factories into Cletus MAS peers:`);
  for (const fac of IDEA_FACTORIES) {
    console.log(`  - [${fac.id}] ${fac.name} (${fac.domain}) -> Focus: ${fac.focusAreas.join(", ")}`);
  }
}

main().catch((err) => {
  console.error("Idea Factory Sync Error:", err);
  process.exit(1);
});
