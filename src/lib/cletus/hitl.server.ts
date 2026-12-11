/**
 * Human-in-the-Loop (HITL) Bottleneck Escalation & Resolution Engine
 * Handles task stoppages, tool failures, and strategy blockers by escalating to the operator
 * with actionable resolution workflows (resume_task, override_args, skip_task, provide_input).
 */
import type { Sql } from "@/lib/db";
import { nid } from "./format";
import { recordTaskEvent } from "./task-history.server";

export type HitlSeverity = "low" | "medium" | "high" | "critical";
export type HitlCategory = "task_stoppage" | "tool_failure" | "auth_required" | "strategy_uncertainty";
export type HitlStatus = "pending" | "resolved" | "dismissed";
export type HitlResolutionAction = "resume_task" | "override_args" | "skip_task" | "provide_input";

export interface HitlEscalation {
  id: string;
  taskId: string | null;
  missionId: string | null;
  actorName: string;
  severity: HitlSeverity;
  category: HitlCategory;
  summary: string;
  blockerDetail: string | null;
  suggestedActions: string[];
  status: HitlStatus;
  resolutionAction: HitlResolutionAction | null;
  resolutionNote: string | null;
  createdAt: number;
  resolvedAt: number | null;
}

export async function escalateTaskBottleneck(
  sql: Sql,
  params: {
    taskId?: string | null;
    missionId?: string | null;
    actorName: string;
    severity?: HitlSeverity;
    category?: HitlCategory;
    summary: string;
    blockerDetail?: string | null;
    suggestedActions?: string[];
  },
): Promise<HitlEscalation> {
  const now = Date.now();
  const id = nid("esc");
  const taskId = params.taskId ?? null;
  const missionId = params.missionId ?? null;
  const severity: HitlSeverity = params.severity ?? "high";
  const category: HitlCategory = params.category ?? "task_stoppage";
  const summary = params.summary.slice(0, 300);
  const blockerDetail = params.blockerDetail ? params.blockerDetail.slice(0, 1500) : null;
  const suggestedActions = params.suggestedActions ?? ["resume_task", "skip_task", "provide_input"];

  await sql`
    INSERT INTO cletus_hitl_escalations (
      id, task_id, mission_id, actor_name, severity, category, summary,
      blocker_detail, suggested_actions_json, status, created_at
    ) VALUES (
      ${id}, ${taskId}, ${missionId}, ${params.actorName}, ${severity}, ${category}, ${summary},
      ${blockerDetail}, ${JSON.stringify(suggestedActions)}, 'pending', ${now}
    )
  `;

  // Log and notify via inbox alert
  await sql`
    INSERT INTO cletus_logs (id, at, level, source, message)
    VALUES (${nid("log")}, ${now}, 'warn', 'hitl', ${`ESCALATION [${severity.toUpperCase()}] ${id} by ${params.actorName}: ${summary.slice(0, 80)}`})
  `;

  await sql`
    INSERT INTO cletus_inbox (id, sender, content, at, status, priority, tools_used)
    VALUES (${nid("inb")}, 'agent', ${`[HITL ESCALATION ${id}] ${params.actorName} reported bottleneck: ${summary}`}, ${now}, 'received', 'supreme', '[]')
  `;

  return {
    id,
    taskId,
    missionId,
    actorName: params.actorName,
    severity,
    category,
    summary,
    blockerDetail,
    suggestedActions,
    status: "pending",
    resolutionAction: null,
    resolutionNote: null,
    createdAt: now,
    resolvedAt: null,
  };
}

export async function resolveHitlEscalation(
  sql: Sql,
  params: {
    escalationId: string;
    action: HitlResolutionAction;
    note?: string;
    actorName?: string;
    overrideInputText?: string;
  },
): Promise<{ ok: boolean; message: string; unlockedTaskId?: string }> {
  const now = Date.now();
  const { escalationId, action, note, actorName = "HumanOperator", overrideInputText } = params;

  const rows = await sql<{
    id: string;
    task_id: string | null;
    mission_id: string | null;
    summary: string;
    status: string;
  }>`SELECT id, task_id, mission_id, summary, status FROM cletus_hitl_escalations WHERE id = ${escalationId}`;

  if (!rows[0]) {
    return { ok: false, error: `Escalation '${escalationId}' not found.` } as any;
  }

  const esc = rows[0];
  const resolutionNote = note ? note.trim() : `Resolved via ${action} by ${actorName}`;

  // Update escalation status to resolved
  await sql`
    UPDATE cletus_hitl_escalations
    SET status = 'resolved',
        resolution_action = ${action},
        resolution_note = ${resolutionNote},
        resolved_at = ${now}
    WHERE id = ${escalationId}
  `;

  let unlockedTaskId: string | undefined;

  // Execute resolution workflow
  if (esc.task_id) {
    if (action === "resume_task" || action === "override_args") {
      await sql`
        UPDATE cletus_tasks
        SET status = 'assigned',
            result = ${`Resumed by operator via HITL (${resolutionNote})`},
            updated_at = ${now}
        WHERE id = ${esc.task_id}
      `;
      await recordTaskEvent(sql, {
        taskId: esc.task_id,
        missionId: esc.mission_id ?? null,
        goalId: "gol_bounty",
        status: "assigned",
        actor: actorName,
        note: `HITL Resolution: Resumed task (${action})`,
        at: now,
      });
      unlockedTaskId = esc.task_id;
    } else if (action === "skip_task") {
      await sql`
        UPDATE cletus_tasks
        SET status = 'completed',
            result = ${`Skipped by operator via HITL (${resolutionNote})`},
            updated_at = ${now}
        WHERE id = ${esc.task_id}
      `;
      await recordTaskEvent(sql, {
        taskId: esc.task_id,
        missionId: esc.mission_id ?? null,
        goalId: "gol_bounty",
        status: "completed",
        actor: actorName,
        note: `HITL Resolution: Skipped task by human operator decision`,
        at: now,
      });
      unlockedTaskId = esc.task_id;
    } else if (action === "provide_input" && overrideInputText) {
      // Ingest human input into cletus_domain_memories & resume task
      const memId = nid("mem");
      await sql`
        INSERT INTO cletus_domain_memories (
          id, domain_id, source_type, title, summary, raw_excerpt, tags_json, created_at
        ) VALUES (
          ${memId}, 'mas_rnd', 'human_input', ${`Operator HITL Guidance for Task ${esc.task_id}`},
          ${overrideInputText.slice(0, 300)}, ${overrideInputText}, ${JSON.stringify(["hitl", "human_guidance"])}, ${now}
        )
      `;
      await sql`
        UPDATE cletus_tasks
        SET status = 'assigned',
            detail = COALESCE(detail || '\n[Human Input]: ', '[Human Input]: ') || ${overrideInputText},
            updated_at = ${now}
        WHERE id = ${esc.task_id}
      `;
      unlockedTaskId = esc.task_id;
    }
  }

  // Log resolution
  await sql`
    INSERT INTO cletus_logs (id, at, level, source, message)
    VALUES (${nid("log")}, ${now}, 'info', 'hitl', ${`RESOLVED escalation ${escalationId} via ${action}: ${resolutionNote}`})
  `;

  return {
    ok: true,
    message: `Escalation ${escalationId} resolved via ${action}.`,
    unlockedTaskId,
  };
}

export async function getPendingHitlEscalations(sql: Sql): Promise<HitlEscalation[]> {
  const rows = await sql<{
    id: string;
    task_id: string | null;
    mission_id: string | null;
    actor_name: string;
    severity: string;
    category: string;
    summary: string;
    blocker_detail: string | null;
    suggested_actions_json: string | null;
    status: string;
    resolution_action: string | null;
    resolution_note: string | null;
    created_at: number;
    resolved_at: number | null;
  }>`SELECT * FROM cletus_hitl_escalations WHERE status = 'pending' ORDER BY created_at DESC`;

  return rows.map((r) => {
    let actions: string[] = [];
    try {
      if (r.suggested_actions_json) actions = JSON.parse(r.suggested_actions_json);
    } catch {}

    return {
      id: r.id,
      taskId: r.task_id,
      missionId: r.mission_id,
      actorName: r.actor_name,
      severity: r.severity as HitlSeverity,
      category: r.category as HitlCategory,
      summary: r.summary,
      blockerDetail: r.blocker_detail,
      suggestedActions: actions.length ? actions : ["resume_task", "skip_task"],
      status: r.status as HitlStatus,
      resolutionAction: r.resolution_action as HitlResolutionAction | null,
      resolutionNote: r.resolution_note,
      createdAt: Number(r.created_at),
      resolvedAt: r.resolved_at ? Number(r.resolved_at) : null,
    };
  });
}
