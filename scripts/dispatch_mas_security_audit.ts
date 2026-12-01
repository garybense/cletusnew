import "dotenv/config";
import { getSql } from "@/lib/db";
import { nid } from "@/lib/cletus/format";
import { recordTaskEvent } from "@/lib/cletus/task-history.server";

async function main() {
  console.log("=== DISPATCHING MAS RED-TEAM SECURITY AUDIT & ISOLATION TASK ===");
  const sql = await getSql();
  const now = Date.now();
  const taskId = nid("tsk");

  // Insert a high-priority red-team security task into cletus_tasks
  await sql`
    INSERT INTO cletus_tasks (
      id, goal_id, title, detail, status, assignee, role, depends_on, created_at
    ) VALUES (
      ${taskId},
      'goal_security_01',
      'Red-Team MAS Authentication & Isolation Security Audit',
      'Perform comprehensive vulnerability scan and security posture review of local auth gates, JWT verification (EdDSA / jose), gateway headers, and isolation boundaries.',
      'assigned',
      'Verification-Auditor-01',
      'auditor',
      '[]',
      ${now}
    )
  `;

  await recordTaskEvent(sql, {
    taskId,
    missionId: 'msn_core_01',
    goalId: 'goal_security_01',
    previousStatus: 'pending',
    status: 'assigned',
    actor: 'Orchestrator-Prime',
    note: 'Assigned Red-Team security audit to Verification-Auditor-01 across all MAS resources.',
    at: now,
  });

  await sql`
    INSERT INTO cletus_logs (id, at, level, source, message)
    VALUES (${nid("log")}, ${now}, 'info', 'security', 'Red-Team MAS Security Audit task dispatched to Verification-Auditor-01.')
  `;

  console.log(`\n✅ Red-Team Security Task [${taskId}] successfully dispatched and visible on MAS Dashboard!`);
}

main().catch((err) => {
  console.error("Error dispatching security audit task:", err);
  process.exit(1);
});
