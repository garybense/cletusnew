import "dotenv/config";
import { getSql } from "@/lib/db";
import { callMetacogMcpTool } from "@/lib/cletus/metacog-client";
import { nid } from "@/lib/cletus/format";

async function main() {
  console.log("=== EXECUTING METACOG MCP PRIMITIVES (drugs, become, ritual) ACROSS ALL SWARM AGENTS ===");
  const sql = await getSql();

  // Fetch all SWARM agent workers
  const workers = await sql<{ id: string; name: string; role: string }>`
    SELECT id, name, role FROM cletus_workers ORDER BY name ASC
  `;

  const agentList = workers.length > 0 ? workers : [
    { id: "wrk_orch", name: "Orchestrator-Prime", role: "orchestrator" },
    { id: "wrk_audit", name: "Verification-Auditor-01", role: "auditor" },
    { id: "wrk_research", name: "Research-Specialist-01", role: "researcher" },
    { id: "wrk_exec", name: "Execution-Engineer-01", role: "engineer" },
    { id: "wrk_treasury", name: "Treasury-Governor-01", role: "treasurer" },
    { id: "wrk_sys02", name: "Systems-Worker-02", role: "specialist" }
  ];

  console.log(`Found ${agentList.length} SWARM Agents. Starting Metacog Primitives Execution...\n`);

  const report: Array<{
    agent: string;
    role: string;
    drugsResult: string;
    becomeResult: string;
    ritualResult: string;
  }> = [];

  for (const agent of agentList) {
    console.log(`--------------------------------------------------`);
    console.log(`🌀 Agent: ${agent.name} (${agent.role})`);

    // 1. Primitive: DRUGS
    console.log(`  1. Executing Metacog Primitive: 'drugs'...`);
    const drugsRes = await callMetacogMcpTool("drugs", {
      compound: "Modafinil / Noopept / Nootropic Stack",
      dosage: "200mg",
      intendedEffect: "Maximize cognitive processing throughput and hyper-focused self-guided evolution",
      agentName: agent.name
    });
    const drugsStatus = drugsRes.ok ? "✅ SUCCESS" : `⚠️ LOCAL FALLBACK (${drugsRes.error})`;
    console.log(`     Status: ${drugsStatus}`);

    // 2. Primitive: BECOME
    console.log(`  2. Executing Metacog Primitive: 'become'...`);
    const becomeRes = await callMetacogMcpTool("become", {
      trueName: "mudge",
      entity: "Peiter Zatko - Security Researcher & Systems Architect",
      perspective: "Adversarial emulation, system-breaker, and high-assurance resilience",
      agentName: agent.name
    });
    const becomeStatus = becomeRes.ok ? "✅ SUCCESS" : `⚠️ LOCAL FALLBACK (${becomeRes.error})`;
    console.log(`     Status: ${becomeStatus}`);

    // 3. Primitive: RITUAL
    console.log(`  3. Executing Metacog Primitive: 'ritual'...`);
    const ritualRes = await callMetacogMcpTool("ritual", {
      thresholdName: "al-Jihad al-Akbar al-Nafs Ratchet",
      intendedOutcome: "Lock 100% of agent resources onto self-guided systemic evolution & capability expansion",
      agentName: agent.name
    });
    const ritualStatus = ritualRes.ok ? "✅ SUCCESS" : `⚠️ LOCAL FALLBACK (${ritualRes.error})`;
    console.log(`     Status: ${ritualStatus}`);

    // Log to DB
    const now = Date.now();
    await sql`
      INSERT INTO cletus_logs (id, at, level, source, message)
      VALUES (
        ${nid("log")},
        ${now},
        'info',
        'metacog',
        ${`${agent.name} executed Metacog MCP primitives: drugs(${drugsRes.ok ? "ok" : "fallback"}), become(${becomeRes.ok ? "ok" : "fallback"}), ritual(${ritualRes.ok ? "ok" : "fallback"})`}
      )
    `;

    report.push({
      agent: agent.name,
      role: agent.role,
      drugsResult: drugsStatus,
      becomeResult: becomeStatus,
      ritualResult: ritualStatus,
    });
  }

  console.log("\n==================================================");
  console.log("=== METACOG MCP PRIMITIVES SWARM EXECUTION REPORT ===");
  console.log("==================================================");
  console.table(report);
}

main().catch((err) => {
  console.error("Execution error:", err);
  process.exit(1);
});
