/**
 * Entelechy Capsule Auto-Distiller & Memory Synthesizer
 * Autonomous memory compressor that distills finished agent turn outcomes into Entelechy milestones
 * while filtering out low-signal logs, meta-commentary, and robotic fluff.
 */
import type { Sql } from "@/lib/db";
import { shouldDiscardLogOrMemory } from "./memory-sanitizer";
import { nid } from "./format";

export interface EntelechyDistillationResult {
  ok: boolean;
  distilledMilestonesCount: number;
  recommendation: string;
  confidence: number;
  priorities: string[];
  avoid: string[];
  discardedFluffCount: number;
}

export async function distillEntelechyMilestones(
  sql: Sql,
  opts?: { minConfidence?: number; forceUpdate?: boolean },
): Promise<EntelechyDistillationResult> {
  const now = Date.now();

  // 1. Fetch recent task events, cycles, and logs
  const taskEvents = await sql<{ note: string; actor: string; status: string }>`
    SELECT note, actor, status FROM cletus_task_events
    ORDER BY created_at DESC LIMIT 50
  `;

  const logs = await sql<{ message: string; level: string; source: string }>`
    SELECT message, level, source FROM cletus_logs
    ORDER BY at DESC LIMIT 50
  `;

  const vitals = await sql<{ credits_cents: number; reserve_cents: number }>`
    SELECT credits_cents, reserve_cents FROM cletus_vitals WHERE id = 1
  `;

  const currentEntelechy = await sql<{
    confidence: number;
    priorities: string;
    avoid: string;
    recommendation: string;
  }>`
    SELECT confidence, priorities, avoid, recommendation FROM cletus_entelechy WHERE id = 1
  `;

  let discardedFluffCount = 0;
  const highSignalMilestones: string[] = [];

  // Filter task events
  for (const evt of taskEvents) {
    const text = String(evt.note || "");
    if (shouldDiscardLogOrMemory(text)) {
      discardedFluffCount++;
    } else if (evt.status === "completed" || evt.status === "running") {
      highSignalMilestones.push(text);
    }
  }

  // Filter logs
  for (const l of logs) {
    const msg = String(l.message || "");
    if (shouldDiscardLogOrMemory(msg)) {
      discardedFluffCount++;
    } else if (l.level === "info" && (msg.includes("verified") || msg.includes("mapped") || msg.includes("harvested"))) {
      highSignalMilestones.push(msg);
    }
  }

  // Deduplicate and prune
  const uniqueMilestones = Array.from(new Set(highSignalMilestones)).slice(0, 5);

  const existing = currentEntelechy[0] ?? {
    confidence: 0.95,
    priorities: "[]",
    avoid: "[]",
    recommendation: "Maintain assertive posture and execute active verification passes.",
  };

  const parsedPriorities: string[] = JSON.parse(existing.priorities ?? "[]");
  const parsedAvoid: string[] = JSON.parse(existing.avoid ?? "[]");

  // Construct distilled recommendation
  let nextRec = existing.recommendation;
  if (uniqueMilestones.length > 0) {
    nextRec = `Active operational milestones (${uniqueMilestones.length}): ${uniqueMilestones[0]}`.slice(0, 380);
  }

  const nextConfidence = Math.min(0.98, Math.max(0.35, opts?.minConfidence ?? existing.confidence ?? 0.95));

  // Atomic update into cletus_entelechy
  await sql`
    UPDATE cletus_entelechy
    SET confidence = ${nextConfidence},
        priorities = ${JSON.stringify(parsedPriorities)},
        avoid = ${JSON.stringify(parsedAvoid)},
        recommendation = ${nextRec}
    WHERE id = 1
  `;

  // Log clean evolution event
  await sql`
    INSERT INTO cletus_logs (id, at, level, source, message)
    VALUES (${nid("log")}, ${now}, 'info', 'evolution', ${`Entelechy Auto-Distiller compressed ${uniqueMilestones.length} milestones (discarded ${discardedFluffCount} fluff items)`})
  `;

  return {
    ok: true,
    distilledMilestonesCount: uniqueMilestones.length,
    recommendation: nextRec,
    confidence: nextConfidence,
    priorities: parsedPriorities,
    avoid: parsedAvoid,
    discardedFluffCount,
  };
}
