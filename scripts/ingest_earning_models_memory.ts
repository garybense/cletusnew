/**
 * Memory & Strategy Ingestion Script
 * Stores the Online Earning Models & Client Freelancing Playbook directly into Cletus Entelechy Domain Memories,
 * registers a high-priority Task DAG item, and executes an autonomous Cletus ingestion turn.
 */
import "dotenv/config";
import { getSql } from "@/lib/db";
import { nid } from "@/lib/cletus/format";
import { ensureSeeded, readSnapshotFromDb } from "@/lib/cletus/seed.server";
import { runCletusAgentTurn } from "@/lib/cletus/agent-runner.server";

const PLAYBOOK_TEXT = `
1. Client Services & Freelancing (Fastest Return)
• AI-assisted business services ($200+ retainers for short-form video, ad copy, automated follow-ups).
• Freelance marketplaces (Fiverr, Upwork for web dev, design, virtual assistance).
• Online tutoring and coaching ($18–$35+/hr via Wyzant or direct 1-on-1 consulting).

2. E-Commerce & Digital Products (High Scalability)
• Digital downloads (Notion/Excel templates, Gumroad guides, Amazon KDP ebooks).
• Reselling and arbitrage (eBay, Amazon flipping).
• Print-on-demand & Dropshipping (Shopify + suppliers).

3. Content Creation & Audience Monetization (Long-Term Play)
• User-Generated Content (UGC: $50–$2,000+/mo filming social ad videos).
• Affiliate marketing (Niche blogs, social media, Amazon Associates).
• Ad-supported media (YouTube, podcasts, newsletters).

4. Micro-Tasks & Quick Cash (Lowest Barrier)
• User testing ($10 per 20-min session on UserTesting).
• Academic studies (Prolific $8–$20/hr).

Comparison of Earning Models:
- Client Freelancing: $0–$50 startup, 1–4 weeks to first $, $2,000–$10,000+/mo ceiling.
- Digital Products: $0–$100 startup, 1–3 months to first $, Scalable ceiling.
- UGC / Content: $0–$200 startup, 1–6+ months to first $, High ceiling.
- User Testing / Micro-tasks: $0 startup, Days to first $, $50–$300/mo ceiling.

Practical Caveats:
- Avoid expensive course traps; learn skills free on YouTube or official docs.
- Save 25%–30% of net profits for self-employment quarterly IRS payments.
`.trim();

async function main() {
  console.log("=========================================================================");
  console.log("=== INGESTING ONLINE EARNING MODELS & FREELANCING PLAYBOOK INTO CLETUS ===");
  console.log("=========================================================================\n");

  const sql = await getSql();
  await ensureSeeded(sql);
  const now = Date.now();

  // 1. Ingest into cletus_domain_memories
  const memoryId = nid("mem");
  await sql`
    INSERT INTO cletus_domain_memories (
      id, domain_id, source_type, title, source_url, summary,
      raw_excerpt, tags_json, created_at
    ) VALUES (
      ${memoryId},
      'mas_rnd',
      'strategy_ingest',
      'Online Earning Models & Client Freelancing Revenue Playbook',
      null,
      'Comprehensive playbook breakdown covering 4 online earning pillars: Client Freelancing ($2k-$10k/mo), Digital Products (scalable), UGC Content ($50-$2k/mo), and User Testing ($50-$300/mo) with startup cost, time-to-first-dollar, and IRS tax caveats.',
      ${PLAYBOOK_TEXT},
      ${JSON.stringify(["monetization", "freelancing", "digital_products", "ugc", "revenue_playbook", "entelechy"])},
      ${now}
    )
  `;
  console.log(`1. Ingested Entelechy Domain Memory '${memoryId}'.`);

  // 2. Queue into cletus_inbox and work queue
  const msgId = nid("inb");
  const workId = nid("wrk");
  await sql`
    INSERT INTO cletus_inbox (id, sender, content, at, status, priority, tools_used)
    VALUES (${msgId}, 'creator', ${`[Strategy Ingestion] ${PLAYBOOK_TEXT.slice(0, 400)}...`}, ${now}, 'received', 'supreme', '[]')
  `;
  await sql`
    INSERT INTO cletus_work_queue (
      id, mission_id, source, payload, acceptance_predicate, priority, spend_bearing,
      status, attempts, result, error, created_at, updated_at
    ) VALUES (
      ${workId}, 'msn_core_01', 'creator', ${JSON.stringify({ type: "strategy_ingest", memoryId, text: PLAYBOOK_TEXT })},
      'Synthesize revenue playbook into Cletus task execution DAG', 100, false,
      'received', 0, null, null, ${now}, ${now}
    )
  `;
  console.log(`2. Registered Work Queue Item '${workId}'.`);

  // 3. Run Autonomous Cletus Ingestion Turn
  console.log("\n3. Executing Cletus Ingestion & Synthesis Turn:");
  const turnRes = await runCletusAgentTurn(sql, {
    preferredAgentName: "Orchestrator-Prime",
    missionObjective: "Ingest and synthesize the new Online Earning Models & Client Freelancing Revenue Playbook into active task DAGs.",
  });

  console.log(`   ✅ Ingestion Turn Complete:`);
  console.log(`      Actor: ${turnRes.actorName} | Mode: ${turnRes.mode}`);
  console.log(`      Tools Executed: [${turnRes.toolsUsed.join(", ") || "none"}]`);
  console.log(`      Response: "${turnRes.replyText.slice(0, 260)}..."`);

  const snap = await readSnapshotFromDb(sql);
  console.log("\n=========================================================================");
  console.log("=== STRATEGY INGESTION COMPLETED SUCCESSFULLY ===");
  console.log(`   - Total Domain Memories: ${snap.domainMemories.length}`);
  console.log(`   - Total Inbox Messages: ${snap.inbox.length}`);
  console.log("=========================================================================\n");
}

main().catch((err) => {
  console.error("Ingestion error:", err);
  process.exit(1);
});
