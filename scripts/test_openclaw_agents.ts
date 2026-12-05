import "dotenv/config";
import { getSql } from "@/lib/db";
import { ensureSeeded } from "@/lib/cletus/seed.server";
import { executeOpenClawAgentTurn } from "@/lib/cletus/openclaw-server.server";

async function main() {
  console.log("=== TESTING CLETUS MAS OPENCLAW AGENTS ===");
  const sql = await getSql();

  // Ensure database is seeded
  await ensureSeeded(sql);

  // Fetch all OpenClaw agent nodes
  const openclawWorkers = await sql<{ id: string; name: string; role: string; kind: string }>`
    SELECT id, name, role, kind FROM cletus_workers WHERE kind = 'openclaw' ORDER BY name ASC
  `;

  console.log(`Found ${openclawWorkers.length} OpenClaw Agent Workers in Cletus MAS.\n`);

  const results: Array<{
    agent: string;
    role: string;
    latencyMs: number;
    outputSample: string;
  }> = [];

  for (const worker of openclawWorkers) {
    console.log(`--------------------------------------------------`);
    console.log(`🤖 Testing OpenClaw Agent: ${worker.name} (${worker.role})`);

    const prompt = `OpenClaw Agent ${worker.name} (${worker.role}) executing autonomous self-evolution pass. Status report required.`;
    const turnRes = await executeOpenClawAgentTurn(sql, {
      agentName: worker.name,
      agentRole: worker.role,
      prompt,
    });

    console.log(`   Status: ${turnRes.ok ? "✅ SUCCESS" : "❌ FAILED"}`);
    console.log(`   Latency: ${turnRes.latencyMs}ms`);
    console.log(`   Output: "${turnRes.output.slice(0, 120)}..."`);

    results.push({
      agent: worker.name,
      role: worker.role,
      latencyMs: turnRes.latencyMs,
      outputSample: turnRes.output.slice(0, 80) + "...",
    });
  }

  console.log("\n==================================================");
  console.log("=== OPENCLAW AGENTS TEST SUMMARY REPORT ===");
  console.log("==================================================");
  console.table(results);
}

main().catch((err) => {
  console.error("OpenClaw agents test error:", err);
  process.exit(1);
});
