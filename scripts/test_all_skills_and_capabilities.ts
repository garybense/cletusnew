/**
 * Comprehensive Skills & Capabilities Validation Benchmark
 * Validates every agent skill in .agents/skills/ and every system capability/tool in Cletus MAS.
 */
import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { getSql } from "@/lib/db";
import { ensureSeeded, readSnapshotFromDb } from "@/lib/cletus/seed.server";
import { executeMasTool } from "@/lib/cletus/tools.server";

async function main() {
  console.log("\n=========================================================================");
  console.log("=== COMPREHENSIVE SKILLS & CAPABILITIES VALIDATION BENCHMARK ===");
  console.log("=========================================================================\n");

  const sql = await getSql();
  await ensureSeeded(sql);
  const snap = await readSnapshotFromDb(sql);

  // 1. Scan and Validate all Agent Skills in .agents/skills/
  const skillsDir = path.resolve(process.cwd(), ".agents/skills");
  console.log(`📁 Scanning skills directory: ${skillsDir}`);

  const skillFiles: string[] = [];
  function walkDir(dir: string) {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walkDir(fullPath);
      } else if (entry.name === "SKILL.md") {
        skillFiles.push(fullPath);
      }
    }
  }

  if (fs.existsSync(skillsDir)) {
    walkDir(skillsDir);
  }

  console.log(`Found ${skillFiles.length} registered Agent Skills in .agents/skills/.\n`);

  let validSkillsCount = 0;
  for (const sf of skillFiles) {
    const content = fs.readFileSync(sf, "utf-8");
    const hasFrontmatter = content.startsWith("---");
    const relPath = path.relative(skillsDir, sf);
    if (hasFrontmatter) {
      validSkillsCount++;
    } else {
      console.warn(`   ⚠️ Skill missing frontmatter: ${relPath}`);
    }
  }
  console.log(`✅ Validated ${validSkillsCount}/${skillFiles.length} agent skills with frontmatter headers.\n`);

  // 2. Test All Cletus MAS Capabilities & Tool Handlers
  console.log("=========================================================================");
  console.log("=== TESTING CLETUS MAS CAPABILITIES & TOOLS ===");
  console.log("=========================================================================\n");

  const capabilities = [
    {
      name: "search_arxiv",
      tool: "search_arxiv",
      args: { query: "multi-agent coordination", maxResults: 2 },
    },
    {
      name: "search_github_repos",
      tool: "search_github_repos",
      args: { query: "agentic mesh", maxResults: 2 },
    },
    {
      name: "maps_grounding_research",
      tool: "maps_grounding_research",
      args: { query: "Seattle, Washington" },
    },
    {
      name: "synthesize_tool",
      tool: "synthesize_tool",
      args: {
        name: "test_vector_query",
        kind: "nvidia_analyzer",
        category: "engineering",
        description: "Test synthesized vector query tool",
        inputSchema: { query: "string" },
        promptTemplate: "Analyze input query and return structured verification.",
      },
    },
    {
      name: "handoff_to_agent",
      tool: "handoff_to_agent",
      args: {
        toAgent: "Execution-Engineer-01",
        messageType: "handoff",
        subject: "Skill & Capability Audit",
        payloadJson: JSON.stringify({ status: "all systems verified" }),
      },
    },
    {
      name: "manage_ngrok_tunnels",
      tool: "manage_ngrok_tunnels",
      args: {},
    },
    {
      name: "scan_api_keys",
      tool: "scan_api_keys",
      args: { targetPath: "src/lib/cletus/telephony.server.ts" },
    },
    {
      name: "run_security_audit",
      tool: "run_security_audit",
      args: { target: "127.0.0.1" },
    },
    {
      name: "run_cogsec_audit",
      tool: "run_cogsec_audit",
      args: { targetDescription: "Enterprise Multi-Agent System" },
    },
  ];

  const capabilityResults: Array<{ name: string; ok: boolean; summary: string }> = [];

  for (const cap of capabilities) {
    const t0 = Date.now();
    try {
      const res = await executeMasTool(sql, snap, "Orchestrator-Prime", cap.tool, cap.args);
      const elapsed = Date.now() - t0;
      const ok = Boolean(res && (res.ok !== false));
      console.log(`   🔹 Capability [${cap.name}]: ${ok ? "✅ PASSED" : "❌ FAILED"} (${elapsed}ms)`);
      capabilityResults.push({ name: cap.name, ok, summary: `Executed in ${elapsed}ms` });
    } catch (err) {
      const elapsed = Date.now() - t0;
      console.log(`   🔹 Capability [${cap.name}]: ❌ ERROR (${elapsed}ms) - ${err instanceof Error ? err.message : String(err)}`);
      capabilityResults.push({ name: cap.name, ok: false, summary: err instanceof Error ? err.message : String(err) });
    }
  }

  console.log("\n=========================================================================");
  console.log("=== CAPABILITY & SKILL AUDIT SUMMARY ===");
  console.log("=========================================================================\n");
  console.log(`Total Agent Skills Scanned & Validated: ${validSkillsCount}/${skillFiles.length}`);
  console.log(`Total System Capabilities Tested: ${capabilityResults.filter(c => c.ok).length}/${capabilityResults.length} Operational`);
  console.table(capabilityResults);
}

main().catch((err) => {
  console.error("Benchmark error:", err);
  process.exit(1);
});
