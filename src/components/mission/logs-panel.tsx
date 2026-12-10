import { useEffect, useMemo, useRef, useState } from "react";
import { Search, RefreshCw, Layers } from "lucide-react";
import { formatAgo, formatClock } from "@/lib/cletus/format";
import type { LogLevel, LogLine } from "@/lib/cletus/types";
import { useCletusStore } from "@/lib/cletus/store";
import { cn } from "@/lib/utils";
import { useMissionClock, useMissionField } from "./snapshot-context";

type TerminalTab = "logs" | "thoughts";
type Filter = "all" | "tool" | "thought" | "err";
type SourceCategory = "all" | "cletus" | "entelechy" | "openclaw" | "nvidia_gemini" | "telephony" | "security_tools";

const FILTERS: Array<{ id: Filter; label: string }> = [
  { id: "all", label: "All Levels" },
  { id: "tool", label: "Tools" },
  { id: "thought", label: "Thoughts" },
  { id: "err", label: "Errors" },
];

const SOURCE_CATEGORIES: Array<{ id: SourceCategory; label: string }> = [
  { id: "all", label: "All Sources" },
  { id: "cletus", label: "Cletus Core" },
  { id: "entelechy", label: "Entelechy / Metacog" },
  { id: "openclaw", label: "OpenClaw Mesh" },
  { id: "nvidia_gemini", label: "NVIDIA / Gemini" },
  { id: "telephony", label: "Telephony & Voice" },
  { id: "security_tools", label: "Tools & SecOps" },
];

function matchesLevel(level: LogLevel, filter: Filter): boolean {
  if (filter === "all") return true;
  if (filter === "tool") return level === "tool";
  if (filter === "thought") return level === "thought";
  return level === "error" || level === "warn";
}

function matchesSourceCategory(source: string, message: string, category: SourceCategory): boolean {
  if (category === "all") return true;
  const src = source.toLowerCase();
  const msg = message.toLowerCase();

  if (category === "cletus") {
    return src.includes("cletus") || src.includes("orchestrator") || src.includes("loop") || src.includes("mission") || src.includes("core");
  }
  if (category === "entelechy") {
    return src.includes("entelechy") || src.includes("metacog") || msg.includes("entelechy") || msg.includes("metacog");
  }
  if (category === "openclaw") {
    return src.includes("openclaw") || src.includes("claw") || msg.includes("openclaw");
  }
  if (category === "nvidia_gemini") {
    return src.includes("nvidia") || src.includes("gemini") || src.includes("inference") || msg.includes("nvidia") || msg.includes("gemini");
  }
  if (category === "telephony") {
    return src.includes("telephony") || src.includes("voice") || src.includes("telnyx") || msg.includes("telephony") || msg.includes("call");
  }
  if (category === "security_tools") {
    return src.includes("tool") || src.includes("forge") || src.includes("secops") || src.includes("proxy") || src.includes("apikey");
  }
  return true;
}

function lineClass(level: LogLevel): string {
  if (level === "error") return "text-destructive font-semibold";
  if (level === "warn") return "text-warn font-semibold";
  if (level === "thought") return "text-ok";
  if (level === "tool") return "text-foreground";
  return "text-muted-foreground";
}

export function LogsPanel() {
  const logs = useMissionField((s) => s.logs);
  const thoughts = useMissionField((s) => s.thoughts);
  const refresh = useCletusStore((s) => s.refresh);
  const now = useMissionClock();
  const [tab, setTab] = useState<TerminalTab>("logs");
  const [filter, setFilter] = useState<Filter>("all");
  const [sourceCategory, setSourceCategory] = useState<SourceCategory>("all");
  const [query, setQuery] = useState("");
  const [order, setOrder] = useState<"newest" | "oldest">("newest");
  const [autoscroll, setAutoscroll] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [expandedThoughtId, setExpandedThoughtId] = useState<string | null>(null);
  const scroller = useRef<HTMLDivElement>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = logs.filter((l: LogLine) => {
      if (!matchesLevel(l.level, filter)) return false;
      if (!matchesSourceCategory(l.source, l.message, sourceCategory)) return false;
      if (!q) return true;
      return (
        l.message.toLowerCase().includes(q) ||
        l.source.toLowerCase().includes(q) ||
        l.level.toLowerCase().includes(q)
      );
    });

    return order === "oldest" ? list.slice().reverse() : list;
  }, [logs, filter, sourceCategory, query, order]);

  useEffect(() => {
    if (tab !== "logs" || !autoscroll) return;
    const el = scroller.current;
    if (!el) return;
    el.scrollTop = order === "oldest" ? el.scrollHeight : 0;
  }, [filtered, autoscroll, tab, order]);

  async function handleRefresh() {
    setIsRefreshing(true);
    try {
      await refresh();
    } finally {
      setIsRefreshing(false);
    }
  }

  return (
    <section className="flex h-full min-h-[280px] flex-col overflow-hidden rounded-lg border border-border bg-card">
      <div className="flex flex-none flex-wrap items-center justify-between gap-2 border-b border-border px-3 py-2">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setTab("logs")}
            className={cn(
              "h-7 rounded px-2.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors",
              tab === "logs"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground",
            )}
          >
            Activity Log ({logs.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("thoughts")}
            className={cn(
              "h-7 rounded px-2.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors",
              tab === "thoughts"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground",
            )}
          >
            Thought Trace ({thoughts.length})
          </button>
        </div>

        {tab === "logs" ? (
          <div className="flex flex-wrap items-center gap-1.5">
            {/* Source Category Selector */}
            <div className="flex items-center gap-1 overflow-x-auto">
              <Layers className="size-3 text-muted-foreground shrink-0 hidden sm:inline" />
              {SOURCE_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSourceCategory(cat.id)}
                  className={cn(
                    "h-6 rounded px-1.5 font-mono text-[10px] whitespace-nowrap shrink-0 transition-colors",
                    sourceCategory === cat.id
                      ? "bg-primary/20 text-primary border border-primary/40 font-semibold"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="relative">
              <Search className="pointer-events-none absolute left-2 top-1/2 size-3 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter logs…"
                aria-label="Filter logs"
                className="h-7 w-28 rounded border border-border bg-term pl-6 pr-2 font-mono text-[11px] text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring sm:w-36"
              />
            </div>

            <button
              type="button"
              onClick={() => setOrder((o: "newest" | "oldest") => (o === "newest" ? "oldest" : "newest"))}
              className="h-7 rounded border border-border bg-secondary/80 px-2 font-mono text-[11px] text-foreground whitespace-nowrap shrink-0 hover:bg-secondary"
            >
              {order === "newest" ? "Newest First" : "Oldest First"}
            </button>

            <button
              type="button"
              onClick={() => void handleRefresh()}
              disabled={isRefreshing}
              className="inline-flex h-7 items-center gap-1 rounded border border-border bg-secondary/80 px-2 font-mono text-[11px] text-foreground whitespace-nowrap shrink-0 hover:bg-secondary disabled:opacity-50"
            >
              <RefreshCw className={cn("size-3", isRefreshing && "animate-spin")} />
              <span>Refresh</span>
            </button>
          </div>
        ) : (
          <span className="font-mono text-[11px] text-muted-foreground">
            Click a turn to expand full reasoning
          </span>
        )}
      </div>

      {tab === "logs" ? (
        <div
          ref={scroller}
          className="min-h-0 flex-1 overflow-auto bg-term px-3 py-2 font-mono text-xs leading-relaxed"
          role="log"
          aria-live="polite"
          aria-relevant="additions"
        >
          {filtered.length === 0 ? (
            <p className="py-4 text-muted-foreground">No log lines match the active filter ({sourceCategory}).</p>
          ) : (
            filtered.map((line: LogLine) => (
              <div
                key={line.id}
                className={cn(
                  "grid grid-cols-[4.5rem_3.75rem_6.25rem_minmax(0,1fr)] gap-x-2 py-0.5 border-b border-border/20 last:border-0",
                  lineClass(line.level),
                )}
              >
                <span className="text-muted-foreground tabular-nums">{formatClock(line.at)}</span>
                <span className="uppercase opacity-75">{line.level}</span>
                <span className="truncate opacity-75">{line.source}</span>
                <span className="min-w-0 break-words">{line.message}</span>
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="min-h-0 flex-1 divide-y divide-border/60 overflow-auto bg-term px-3 py-1">
          {thoughts.length === 0 ? (
            <p className="py-6 text-center font-mono text-xs text-muted-foreground">
              No reasoning turns recorded yet.
            </p>
          ) : (
            thoughts.map((t) => {
              const isOpen = expandedThoughtId === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setExpandedThoughtId(isOpen ? null : t.id)}
                  className="flex w-full flex-col gap-1 py-2.5 text-left transition-colors hover:bg-secondary/20"
                >
                  <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                    <span className="text-ok">turn/{t.id.slice(-6)}</span>
                    <span className="text-muted-foreground tabular-nums">
                      {formatAgo(t.at, now)}
                      {t.tools.length > 0 ? ` · ${t.tools.join(" · ")}` : ""}
                    </span>
                  </div>
                  <p className={cn("text-xs text-foreground", !isOpen && "line-clamp-2")}>
                    {t.thinking}
                  </p>
                  {t.speech && isOpen ? (
                    <p className="mt-1 border-l-2 border-ok/50 pl-2 text-xs italic text-muted-foreground">
                      “{t.speech}”
                    </p>
                  ) : null}
                </button>
              );
            })
          )}
        </div>
      )}
    </section>
  );
}
