import { useEffect, useState } from "react";
import { useCletusStore } from "@/lib/cletus/store";
import { Button } from "@/components/ui/button";
import {
  Play,
  SkipForward,
  MessageSquare,
  XCircle,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  PlusCircle,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export function HitlEscalationPanel() {
  const hitlEscalations = useCletusStore((s) => s.hitlEscalations || []);
  const fetchHitlEscalations = useCletusStore((s) => s.fetchHitlEscalations);
  const resolveHitlEscalation = useCletusStore((s) => s.resolveHitlEscalation);

  const [activeInputId, setActiveInputId] = useState<string | null>(null);
  const [inputText, setInputText] = useState("");
  const [resolvingId, setResolvingId] = useState<string | null>(null);
  const [creatingTest, setCreatingTest] = useState(false);

  useEffect(() => {
    void fetchHitlEscalations();
    const interval = setInterval(() => {
      void fetchHitlEscalations();
    }, 10_000);
    return () => clearInterval(interval);
  }, [fetchHitlEscalations]);

  const handleResolve = async (
    escalationId: string,
    action: "resume_task" | "override_args" | "skip_task" | "provide_input",
    overrideInputText?: string,
  ) => {
    setResolvingId(escalationId);
    try {
      const res = await resolveHitlEscalation({
        escalationId,
        action,
        note: `Operator clicked ${action}`,
        overrideInputText,
      });

      if (res.ok) {
        toast.success(`Resolved bottleneck via ${action}. Task resumed.`);
        setActiveInputId(null);
        setInputText("");
      } else {
        toast.error(res.error || "Failed to resolve bottleneck.");
      }
    } finally {
      setResolvingId(null);
    }
  };

  const createTestHitlEscalation = useCletusStore((s) => s.createTestHitlEscalation);

  const handleCreateTestEscalation = async () => {
    setCreatingTest(true);
    try {
      const res = await createTestHitlEscalation();
      if (res.ok) {
        toast.success("Created simulated HITL Bottleneck Escalation.");
      } else {
        toast.error(res.error || "Failed to create test escalation.");
      }
    } catch (err: any) {
      toast.error(`Failed to create test escalation: ${err.message}`);
    } finally {
      setCreatingTest(false);
    }
  };

  // Compact nominal banner when 0 bottlenecks are active
  if (!hitlEscalations || hitlEscalations.length === 0) {
    return (
      <section className="rounded-lg border border-ok/40 bg-ok/5 p-2.5 font-mono shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <ShieldCheck className="size-4 text-ok" />
            <span className="font-semibold text-foreground">
              Human-in-the-Loop (HITL) Status:
            </span>
            <span className="text-ok font-medium">
              0 Active Bottlenecks · Agent Mesh Nominal
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={creatingTest}
              onClick={() => void handleCreateTestEscalation()}
              className="h-6 px-2 text-[10px]"
            >
              <PlusCircle className="size-3 mr-1 text-primary" /> Test HITL Escalation
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => void fetchHitlEscalations()}
              className="h-6 px-1.5 text-[10px]"
            >
              <RefreshCw className="size-3" />
            </Button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="rounded-lg border-2 border-warn bg-warn/10 p-3 space-y-3 font-mono shadow-md animate-pulse-once">
      <div className="flex items-center justify-between gap-2 border-b border-warn/40 pb-2">
        <div className="flex items-center gap-2">
          <ShieldAlert className="size-5 text-warn animate-bounce" />
          <h3 className="font-bold text-sm text-foreground uppercase tracking-wide">
            Human-in-the-Loop (HITL) Bottleneck Escalation ({hitlEscalations.length})
          </h3>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => void fetchHitlEscalations()}
          className="h-6 px-2 text-[10px]"
        >
          <RefreshCw className="size-3 mr-1" /> Refresh
        </Button>
      </div>

      <div className="space-y-3">
        {hitlEscalations.map((esc) => {
          const isCrit = esc.severity === "critical" || esc.severity === "high";
          const isBusy = resolvingId === esc.id;

          return (
            <div
              key={esc.id}
              className={cn(
                "rounded-md border p-3 space-y-2 text-xs bg-card",
                isCrit ? "border-destructive/60 bg-destructive/5" : "border-warn/50",
              )}
            >
              {/* Header Badges */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={cn(
                      "rounded px-1.5 py-0.5 font-bold uppercase text-[10px]",
                      isCrit ? "bg-destructive text-destructive-foreground" : "bg-warn text-warn-foreground",
                    )}
                  >
                    {esc.severity}
                  </span>
                  <span className="rounded bg-secondary px-1.5 py-0.5 text-[10px] text-muted-foreground uppercase">
                    {esc.category}
                  </span>
                  <span className="text-[11px] font-semibold text-foreground">
                    Actor: {esc.actorName}
                  </span>
                </div>
                {esc.taskId && (
                  <span className="text-[10px] text-muted-foreground">
                    Task: <code className="text-foreground">{esc.taskId}</code>
                  </span>
                )}
              </div>

              {/* Summary & Detail */}
              <div className="space-y-1">
                <p className="font-medium text-foreground text-xs">{esc.summary}</p>
                {esc.blockerDetail && (
                  <div className="rounded bg-term/80 p-2 font-mono text-[11px] text-muted-foreground border border-border/50 max-h-28 overflow-auto">
                    <span className="block text-[9.5px] uppercase text-muted-foreground font-bold mb-0.5">
                      Blocker Detail:
                    </span>
                    {esc.blockerDetail}
                  </div>
                )}
              </div>

              {/* Input Box for Provide Input Action */}
              {activeInputId === esc.id && (
                <div className="space-y-2 pt-1 border-t border-border/50">
                  <textarea
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Type human operator guidance, credentials, or answers for Cletus..."
                    rows={3}
                    className="w-full rounded border border-border bg-term p-2 text-xs font-mono text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                  <div className="flex items-center gap-2 justify-end">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setActiveInputId(null)}
                      className="h-6 text-[10px]"
                    >
                      Cancel
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      disabled={!inputText.trim() || isBusy}
                      onClick={() => void handleResolve(esc.id, "provide_input", inputText)}
                      className="h-6 text-[10px]"
                    >
                      <UserCheck className="size-3 mr-1" /> Ingest & Resume
                    </Button>
                  </div>
                </div>
              )}

              {/* One-Click Resolution Action Buttons */}
              {activeInputId !== esc.id && (
                <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-border/40">
                  <Button
                    type="button"
                    size="sm"
                    variant="default"
                    disabled={isBusy}
                    onClick={() => void handleResolve(esc.id, "resume_task")}
                    className="h-7 px-2.5 text-[11px] bg-ok hover:bg-ok/90 text-ok-foreground"
                  >
                    <Play className="size-3 mr-1" /> Resume Task
                  </Button>

                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={isBusy}
                    onClick={() => void handleResolve(esc.id, "skip_task")}
                    className="h-7 px-2.5 text-[11px]"
                  >
                    <SkipForward className="size-3 mr-1 text-warn" /> Skip Task
                  </Button>

                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    disabled={isBusy}
                    onClick={() => setActiveInputId(esc.id)}
                    className="h-7 px-2.5 text-[11px]"
                  >
                    <MessageSquare className="size-3 mr-1" /> Supply Guidance
                  </Button>

                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    disabled={isBusy}
                    onClick={() => void handleResolve(esc.id, "skip_task", "Dismissed by operator")}
                    className="h-7 px-2 text-[10px] text-muted-foreground hover:text-destructive"
                  >
                    <XCircle className="size-3 mr-1" /> Dismiss
                  </Button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
