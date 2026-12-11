-- Human-in-the-Loop (HITL) Bottleneck Escalation & Exception Resolution Schema

CREATE TABLE IF NOT EXISTS cletus_hitl_escalations (
  id TEXT PRIMARY KEY,
  task_id TEXT,
  mission_id TEXT,
  actor_name TEXT NOT NULL,
  severity TEXT NOT NULL DEFAULT 'high', -- low, medium, high, critical
  category TEXT NOT NULL DEFAULT 'task_stoppage', -- task_stoppage, tool_failure, auth_required, strategy_uncertainty
  summary TEXT NOT NULL,
  blocker_detail TEXT,
  suggested_actions_json TEXT DEFAULT '[]',
  status TEXT NOT NULL DEFAULT 'pending', -- pending, resolved, dismissed
  resolution_action TEXT, -- resume_task, override_args, skip_task, provide_input
  resolution_note TEXT,
  created_at BIGINT NOT NULL,
  resolved_at BIGINT
);

CREATE INDEX IF NOT EXISTS idx_cletus_hitl_status ON cletus_hitl_escalations(status, severity);
