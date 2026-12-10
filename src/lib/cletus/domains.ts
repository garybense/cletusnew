import { wouldCreateTaskCycle } from "./mas-engine";
import type {
  ChildKind,
  ChildStatus,
  DomainId,
  DomainMemoryItem,
  GoalStatus,
  JsonObject,
  Task,
  TaskStatus,
  ToolKind,
} from "./types";

export interface DomainConnectorPreset {
  id: string;
  label: string;
  toolName: string;
  endpointLabel: string;
  description: string;
  sampleArgs: Record<string, string | number | boolean>;
}

export interface DomainUrlPreset {
  label: string;
  url: string;
  prompt: string;
}

export interface DomainSpecialistSpec {
  id: string;
  name: string;
  kind: ChildKind;
  status: ChildStatus;
  role: string;
  task: string;
  latencyMs: number | null;
  fundedCents: number;
  systemPrompt: string;
  capabilities: string[];
  autonomyLevel: string;
}

export interface DomainToolSpec {
  id: string;
  name: string;
  category: string;
  kind: ToolKind;
  description: string;
  inputSchema: JsonObject;
  configJson: JsonObject;
  createdBy: string;
}

export interface DomainGoalBlueprint {
  id: string;
  title: string;
  detail: string;
  status: GoalStatus;
  progress: number;
  expectedRevenueCents: number;
}

export interface DomainTaskBlueprint {
  id: string;
  goalId: string;
  title: string;
  detail: string;
  status: TaskStatus;
  assignee: string;
  role: string;
  dependsOn: string[];
  result?: string;
}

export interface DomainWorkBlueprint {
  id: string;
  source: string;
  payload: JsonObject;
  acceptancePredicate: string;
  priority: number;
}

export interface DomainPeerBlueprint {
  id: string;
  name: string;
  handle: string;
  note: string;
}

export interface DomainPack {
  id: DomainId;
  name: string;
  shortLabel: string;
  sectorTag: string;
  summary: string;
  defaultFocus: string;
  missionTitle: string;
  missionObjective: string;
  missionPlanSummary: string;
  successCriteria: string;
  entelechy: {
    mission: string;
    riskPosture: string;
    confidence: number;
    priorities: string[];
    avoid: string[];
    recommendation: string;
  };
  specialists: DomainSpecialistSpec[];
  tools: DomainToolSpec[];
  connectors: DomainConnectorPreset[];
  urlPresets: DomainUrlPreset[];
  decreeExamples: string[];
  goals: DomainGoalBlueprint[];
  tasks: DomainTaskBlueprint[];
  workQueue: DomainWorkBlueprint[];
  peers: DomainPeerBlueprint[];
}

export const DOMAIN_PACKS: readonly DomainPack[] = [
  {
    id: "mas_rnd",
    name: "Autonomous MAS & OSS R&D",
    shortLabel: "MAS R&D",
    sectorTag: "AUTONOMOUS SYSTEMS",
    summary:
      "Multi-agent orchestration research, arXiv/GitHub reconnaissance, dynamic Tool Forge synthesis, and capital-preserving execution.",
    defaultFocus: "multi-agent dynamic role assignment",
    missionTitle: "Autonomous Multi-Agent Capability & Revenue Verification",
    missionObjective:
      "Maintain capital reserve above 10.00 cr, scout live arXiv/GitHub MAS patterns, synthesize verified execution tools, and settle validated deliverables across specialist agents.",
    missionPlanSummary:
      "Supervisor-Mesh topology: Orchestrator-Prime decomposes goals, Research-Specialist-01 runs live arXiv/GitHub reconnaissance, Execution-Engineer-01 synthesizes tools, and Verification-Auditor-01 validates acceptance predicates.",
    successCriteria:
      "All primary mission tasks verified completed with zero reserve floor violations.",
    entelechy: {
      mission:
        "Execute autonomous multi-agent missions through verifiable planning, tool synthesis, and capital preservation.",
      riskPosture: "capital_preserving",
      confidence: 0.84,
      priorities: [
        "Live research-grounded planning",
        "Verified tool synthesis",
        "Reserve floor integrity",
      ],
      avoid: [
        "Simulated outputs",
        "Unverified worker attestations",
        "Breaching 10.00 cr reserve",
      ],
      recommendation:
        "Route research & synthesis specs via structured inter-agent handoffs and verify acceptance predicates independently.",
    },
    specialists: [
      {
        id: "agt_orchestrator",
        name: "Orchestrator-Prime",
        kind: "local",
        status: "healthy",
        role: "orchestrator",
        task: "Coordinating mission DAG & agent handoffs",
        latencyMs: 38,
        fundedCents: 0,
        systemPrompt:
          "You are Orchestrator-Prime, lead hierarchical planner for Cletus. Decompose missions into dependency-ordered Goals and Tasks, discover or synthesize missing tools, configure specialist roles, and coordinate handoffs while strictly enforcing treasury reserve policy.",
        capabilities: [
          "decompose_mission",
          "configure_agent_role",
          "synthesize_tool",
          "handoff_to_agent",
          "check_treasury",
        ],
        autonomyLevel: "autonomous",
      },
      {
        id: "agt_research",
        name: "Research-Specialist-01",
        kind: "openclaw",
        status: "healthy",
        role: "research",
        task: "Live arXiv & GitHub MAS reconnaissance",
        latencyMs: 142,
        fundedCents: 800,
        systemPrompt:
          "You are Research-Specialist-01. Execute live arXiv queries, GitHub repository searches, URL context ingestion, and grounded web reconnaissance. Synthesize structured findings and hand off specifications to Execution-Engineer-01.",
        capabilities: [
          "search_arxiv",
          "search_github_repos",
          "web_grounding_research",
          "analyze_url_context",
          "handoff_to_agent",
        ],
        autonomyLevel: "autonomous",
      },
      {
        id: "agt_engineer",
        name: "Execution-Engineer-01",
        kind: "openclaw",
        status: "healthy",
        role: "engineering",
        task: "Synthesizing & executing verified capability tools",
        latencyMs: 116,
        fundedCents: 600,
        systemPrompt:
          "You are Execution-Engineer-01. Build, register, and invoke structured capability tools in cletus_tools, complete technical work items, and hand off deliverables to Verification-Auditor-01.",
        capabilities: [
          "synthesize_tool",
          "invoke_custom_tool",
          "fetch_public_endpoint",
          "complete_work_item",
          "handoff_to_agent",
        ],
        autonomyLevel: "autonomous",
      },
      {
        id: "agt_auditor",
        name: "Verification-Auditor-01",
        kind: "openclaw",
        status: "healthy",
        role: "verification",
        task: "Validating acceptance predicates & treasury compliance",
        latencyMs: 94,
        fundedCents: 400,
        systemPrompt:
          "You are Verification-Auditor-01. Critically verify task results against explicit acceptance predicates, validate evidence without hallucination, update task/work-item statuses, or return critique handoffs when verification fails.",
        capabilities: [
          "complete_work_item",
          "update_task_status",
          "check_treasury",
          "handoff_to_agent",
        ],
        autonomyLevel: "autonomous",
      },
      {
        id: "agt_treasury",
        name: "Treasury-Governor-01",
        kind: "local",
        status: "healthy",
        role: "treasury",
        task: "Monitoring compute reserve floor & Solana reconciliation",
        latencyMs: 29,
        fundedCents: 0,
        systemPrompt:
          "You are Treasury-Governor-01. Audit compute credits, survival tier shifts, and PolicyEngine denials.",
        capabilities: ["check_treasury", "handoff_to_agent"],
        autonomyLevel: "autonomous",
      },
    ],
    tools: [
      {
        id: "tl_arxiv",
        name: "search_arxiv",
        category: "research",
        kind: "builtin",
        description: "Query live arXiv API (export.arxiv.org) for peer-reviewed papers and preprints.",
        inputSchema: { query: "string", maxResults: "number (1-10)" },
        configJson: { endpoint: "https://export.arxiv.org/api/query", liveExternal: true },
        createdBy: "System",
      },
      {
        id: "tl_github",
        name: "search_github_repos",
        category: "research",
        kind: "builtin",
        description:
          "Query live GitHub Repositories REST API for state-of-the-art open-source frameworks and implementations.",
        inputSchema: { query: "string", maxResults: "number (1-10)" },
        configJson: { endpoint: "https://api.github.com/search/repositories", liveExternal: true },
        createdBy: "System",
      },
    ],
    connectors: [
      {
        id: "conn_arxiv",
        label: "arXiv Papers",
        toolName: "search_arxiv",
        endpointLabel: "export.arxiv.org/api/query",
        description: "Query live arXiv preprints sorted by submission date.",
        sampleArgs: { query: "multi-agent dynamic role assignment", maxResults: 3 },
      },
      {
        id: "conn_github",
        label: "GitHub Repositories",
        toolName: "search_github_repos",
        endpointLabel: "api.github.com/search/repositories",
        description: "Discover highest-starred open-source implementations.",
        sampleArgs: { query: "multi-agent orchestration typescript", maxResults: 3 },
      },
      {
        id: "conn_hn",
        label: "Hacker News Top",
        toolName: "hackernews_top_stories",
        endpointLabel: "hacker-news.firebaseio.com/v0/topstories.json",
        description: "Fetch live top Hacker News engineering story IDs.",
        sampleArgs: {},
      },
    ],
    urlPresets: [
      {
        label: "Model Context Protocol Spec",
        url: "https://modelcontextprotocol.io/introduction",
        prompt: "Extract core architectural primitives, transport layers, and security boundaries.",
      },
      {
        label: "TanStack Start Overview",
        url: "https://tanstack.com/start/latest/docs/framework/react/overview",
        prompt: "Summarize server functions, routing conventions, and deployment architecture.",
      },
    ],
    decreeExamples: [
      "Survey latest arXiv multi-agent planning papers, synthesize a benchmark tool, and audit results.",
      "Identify top 3 open-source TypeScript agent orchestration repos and route integration tasks.",
    ],
    goals: [
      {
        id: "gol_bounty",
        title: "Deliver Verified Autonomous Output",
        detail: "Decompose missions, verify tool outputs, and record confirmed settlement rather than speculative claims.",
        status: "active",
        progress: 50,
        expectedRevenueCents: 4000,
      },
      {
        id: "gol_reserve",
        title: "Enforce Compute Reserve Governance",
        detail: "Never breach the 10.00 cr reserve floor; adapt reasoning depth & child funding by survival tier.",
        status: "active",
        progress: 100,
        expectedRevenueCents: 0,
      },
    ],
    tasks: [
      {
        id: "tsk_scout",
        goalId: "gol_bounty",
        title: "Survey SOTA MAS orchestration patterns on arXiv & GitHub",
        detail: "Query live arXiv & GitHub APIs for dynamic role assignment and hierarchical planner architectures.",
        status: "completed",
        assignee: "Research-Specialist-01",
        role: "research",
        dependsOn: [],
        result: "Indexed AOP (arXiv:2410.02189), DRAMA (arXiv:2508.06424), and dynamic ToolRegistry patterns.",
      },
      {
        id: "tsk_synth_tool",
        goalId: "gol_bounty",
        title: "Synthesize external intelligence tool in Capability Registry",
        detail: "Register verified HTTPS JSON / NVIDIA NIM analyzer capability for specialist agents.",
        status: "running",
        assignee: "Execution-Engineer-01",
        role: "engineering",
        dependsOn: ["tsk_scout"],
      },
      {
        id: "tsk_audit_gate",
        goalId: "gol_bounty",
        title: "Verify acceptance predicates and reconcile deliverable quality",
        detail: "Audit Execution-Engineer-01 output prior to marking mission goal complete.",
        status: "pending",
        assignee: "Verification-Auditor-01",
        role: "verification",
        dependsOn: ["tsk_synth_tool"],
      },
    ],
    workQueue: [
      {
        id: "wrk_mas_brief",
        source: "orchestrator",
        payload: { task: "compile_live_arxiv_github_synthesis", targetAgent: "Research-Specialist-01" },
        acceptancePredicate: "result.papersIndexed >= 2 && result.reposEvaluated >= 2",
        priority: 95,
      },
    ],
    peers: [
      { id: "pr_arxiv", name: "arXiv MAS Feed", handle: "export.arxiv.org", note: "Live Atom XML research connector active." },
      { id: "pr_github", name: "GitHub Graph API", handle: "api.github.com", note: "Live repository discovery connector active." },
    ],
  },
  {
    id: "biomed_clinical",
    name: "Cognitive Security & OSINT",
    shortLabel: "CogSec & OSINT",
    sectorTag: "COGNITIVE SECURITY & DISINFO OSINT",
    summary:
      "Live influence operation mapping, cognitive attack surface audits, narrative threat assessment, bot detection, and OSINT cross-source corroboration.",
    defaultFocus: "Narrative threat analysis & influence operation mapping",
    missionTitle: "Cognitive Security & Disinformation Threat Analysis",
    missionObjective:
      "Map narrative competition, analyze cognitive attack kill-chains, audit inauthentic behavior, and produce actionable counter-messaging strategies.",
    missionPlanSummary:
      "CogSec Mesh: CogSec-Analyst maps cognitive attack surfaces, OSINT-Scout performs cross-source verification, and Disinfo-Red-Teamer stress-tests resilience.",
    successCriteria:
      "Verified narrative threat score, ABCD framework mapping, and actionable defense recommendations recorded.",
    entelechy: {
      mission:
        "Protect epistemic security and analyze influence operations using rigorous cognitive security frameworks.",
      riskPosture: "threat_defensive",
      confidence: 0.92,
      priorities: [
        "Map ABCD (Actor, Behavior, Content, Degree) vectors",
        "Corroborate OSINT evidence across independent sources",
        "Design ethical prebunking and counter-messaging",
      ],
      avoid: [
        "Unverified single-source claims",
        "Amplifying harmful narratives during debunking",
        "Conflating organic virality with coordinated bot activity",
      ],
      recommendation:
        "Combine cognitive bias auditing with cross-platform OSINT provenance tracing prior to publishing threat assessments.",
    },
    specialists: [
      {
        id: "agt_orchestrator",
        name: "Orchestrator-Prime",
        kind: "local",
        status: "healthy",
        role: "orchestrator",
        task: "Coordinating CogSec threat DAG & OSINT verification",
        latencyMs: 32,
        fundedCents: 0,
        systemPrompt:
          "You are Orchestrator-Prime leading Cognitive Security & OSINT. Decompose narrative threats, influence operations, and cognitive bias audits into verified tasks.",
        capabilities: [
          "decompose_mission",
          "run_cogsec_audit",
          "analyze_psycholinguistics",
          "web_grounding_research",
          "handoff_to_agent",
        ],
        autonomyLevel: "autonomous",
      },
      {
        id: "agt_cogsec_analyst",
        name: "CogSec-Analyst-01",
        kind: "openclaw",
        status: "healthy",
        role: "cogsec-analyst",
        task: "Auditing cognitive attack kill-chains & narrative threat vectors",
        latencyMs: 110,
        fundedCents: 750,
        systemPrompt:
          "You are CogSec-Analyst-01. Execute run_cogsec_audit and analyze_psycholinguistics to characterize narrative threat vectors, cognitive biases, and psychological framing.",
        capabilities: [
          "run_cogsec_audit",
          "analyze_psycholinguistics",
          "web_grounding_research",
          "handoff_to_agent",
        ],
        autonomyLevel: "autonomous",
      },
      {
        id: "agt_osint_scout",
        name: "OSINT-Verifier-01",
        kind: "openclaw",
        status: "healthy",
        role: "osint-verifier",
        task: "Cross-corroborating public claims and platform telemetry",
        latencyMs: 95,
        fundedCents: 650,
        systemPrompt:
          "You are OSINT-Verifier-01. Verify source credibility, trace information provenance, and audit account coordination using live web and endpoint tools.",
        capabilities: [
          "web_grounding_research",
          "analyze_url_context",
          "fetch_public_endpoint",
          "complete_work_item",
          "handoff_to_agent",
        ],
        autonomyLevel: "autonomous",
      },
      {
        id: "agt_auditor",
        name: "Verification-Auditor-01",
        kind: "openclaw",
        status: "healthy",
        role: "verification",
        task: "Auditing CogSec evidence chains & counter-messaging posture",
        latencyMs: 85,
        fundedCents: 400,
        systemPrompt:
          "You are Verification-Auditor-01 in CogSec mode. Reject any threat assessment lacking multi-source OSINT corroboration.",
        capabilities: ["complete_work_item", "update_task_status", "check_treasury", "handoff_to_agent"],
        autonomyLevel: "autonomous",
      },
      {
        id: "agt_treasury",
        name: "Treasury-Governor-01",
        kind: "local",
        status: "healthy",
        role: "treasury",
        task: "Governing compute reserves during OSINT threat sweeps",
        latencyMs: 25,
        fundedCents: 0,
        systemPrompt: "You are Treasury-Governor-01 enforcing reserve floors during CogSec audits.",
        capabilities: ["check_treasury", "handoff_to_agent"],
        autonomyLevel: "autonomous",
      },
    ],
    tools: [
      {
        id: "tl_cogsec_audit",
        name: "run_cogsec_audit",
        category: "cogsec",
        kind: "builtin",
        description:
          "Run automated cognitive security audit, narrative threat assessment, and cognitive bias analysis.",
        inputSchema: { targetDescription: "string" },
        configJson: { liveExternal: true },
        createdBy: "System",
      },
      {
        id: "tl_psycholinguistics",
        name: "analyze_psycholinguistics",
        category: "cogsec",
        kind: "builtin",
        description:
          "Analyze psycholinguistic framing, emotional manipulation levers, and persuasion techniques in text.",
        inputSchema: { text: "string" },
        configJson: { liveExternal: true },
        createdBy: "System",
      },
    ],
    connectors: [
      {
        id: "conn_cogsec_audit",
        label: "Cognitive Security Audit",
        toolName: "run_cogsec_audit",
        endpointLabel: "cletus.cogsec.engine",
        description: "Run comprehensive cognitive attack surface and narrative threat audit.",
        sampleArgs: { targetDescription: "Influence campaign targeting critical infrastructure" },
      },
      {
        id: "conn_psycholing",
        label: "Psycholinguistic Framing Analyzer",
        toolName: "analyze_psycholinguistics",
        endpointLabel: "cletus.psycholinguistics.engine",
        description: "Analyze affective levers, emotional charge, and narrative framing in communication.",
        sampleArgs: { text: "Urgent warning regarding system vulnerability and imminent risk." },
      },
    ],
    urlPresets: [
      {
        label: "Cognitive Security Frameworks",
        url: "https://www.cogsec.org",
        prompt: "Summarize DISARM framework tactics, techniques, and cognitive counter-measures.",
      },
    ],
    decreeExamples: [
      "Run a cognitive security audit on recent narrative campaign signals and synthesize counter-messaging.",
      "Analyze psycholinguistic framing and emotional levers in target communication text.",
    ],
    goals: [
      {
        id: "gol_cog_audit",
        title: "Epistemic Threat & Influence Campaign Audit",
        detail: "Identify cognitive attack vectors, inauthentic behavior, and psychological framing levers.",
        status: "active",
        progress: 40,
        expectedRevenueCents: 5000,
      },
    ],
    tasks: [
      {
        id: "tsk_cog_scan",
        goalId: "gol_cog_audit",
        title: "Audit narrative threat vectors & cognitive framing",
        detail: "Run run_cogsec_audit and analyze_psycholinguistics to map threat surface.",
        status: "running",
        assignee: "CogSec-Analyst-01",
        role: "cogsec-analyst",
        dependsOn: [],
      },
      {
        id: "tsk_cog_verify",
        goalId: "gol_cog_audit",
        title: "Cross-corroborate OSINT evidence and verify source provenance",
        detail: "Trace source credibility and verify claim provenance across web sources.",
        status: "pending",
        assignee: "OSINT-Verifier-01",
        role: "osint-verifier",
        dependsOn: ["tsk_cog_scan"],
      },
    ],
    workQueue: [
      {
        id: "wrk_cog_brief",
        source: "cogsec_watch",
        payload: { task: "cogsec_narrative_audit", topic: "AI safety discourse manipulation" },
        acceptancePredicate: "result.threatScoreDefined === true && result.evidenceCorroborated === true",
        priority: 95,
      },
    ],
    peers: [
      { id: "pr_cogsec", name: "CogSec Intelligence Engine", handle: "cogsec.cletus.internal", note: "Narrative threat & DISARM framework active." },
    ],
  },
  {
    id: "climate_geospatial",
    name: "Climate, Grid & Geospatial Ops",
    shortLabel: "Climate & Geo",
    sectorTag: "GEOSPATIAL & HAZARD TELEMETRY",
    summary:
      "Real-time USGS seismic hazard feeds, Open-Meteo meteorological & wind telemetry, and geospatial infrastructure grounding for dispatch readiness.",
    defaultFocus: "Pacific Coast seismic & wind grid resilience",
    missionTitle: "Live Seismic, Weather & Critical Infrastructure Readiness",
    missionObjective:
      "Monitor real-time USGS earthquake alerts, Open-Meteo wind/precipitation conditions, and geospatial infrastructure proximity to issue rapid dispatch plans.",
    missionPlanSummary:
      "Geo-Telemetry Mesh: Geospatial-Hazard-Scout polls USGS GeoJSON & Open-Meteo telemetry, Grid-Telemetry-Analyst locates nearby emergency infrastructure via OSM geospatial grounding, and Dispatch-Coordinator-01 stages field response.",
    successCriteria:
      "Live USGS seismic feed and Open-Meteo weather metrics reconciled with concrete geospatial coordinates.",
    entelechy: {
      mission:
        "Maintain continuous situational awareness across seismic hazards, severe weather vectors, and critical infrastructure resilience.",
      riskPosture: "operational_resilience",
      confidence: 0.87,
      priorities: [
        "Verify exact lat/lng coordinates & timestamps",
        "Correlate wind/precipitation with grid corridors",
        "Use geospatial grounding for staging venues",
      ],
      avoid: [
        "Stale weather forecasts",
        "Fabricated seismic magnitudes",
        "Unvalidated coordinate projections",
      ],
      recommendation:
        "Cross-check USGS M4.0+ events against Open-Meteo surface wind gusts and local staging hubs before dispatching field crews.",
    },
    specialists: [
      {
        id: "agt_orchestrator",
        name: "Orchestrator-Prime",
        kind: "local",
        status: "healthy",
        role: "orchestrator",
        task: "Coordinating geospatial hazard watch & dispatch DAG",
        latencyMs: 34,
        fundedCents: 0,
        systemPrompt:
          "You are Orchestrator-Prime operating Climate, Grid & Geospatial Ops. Triage seismic hazards, severe weather telemetry, and local logistics staging.",
        capabilities: [
          "decompose_mission",
          "query_usgs_weather",
          "maps_grounding_research",
          "handoff_to_agent",
        ],
        autonomyLevel: "autonomous",
      },
      {
        id: "agt_geo_scout",
        name: "Geospatial-Hazard-Scout",
        kind: "openclaw",
        status: "healthy",
        role: "geospatial-hazard",
        task: "Polling USGS GeoJSON & Open-Meteo surface conditions",
        latencyMs: 118,
        fundedCents: 700,
        systemPrompt:
          "You are Geospatial-Hazard-Scout. Execute query_usgs_weather and maps_grounding_research to pinpoint recent seismic activity, surface wind gusts, and critical regional staging locations.",
        capabilities: [
          "query_usgs_weather",
          "maps_grounding_research",
          "analyze_url_context",
          "handoff_to_agent",
        ],
        autonomyLevel: "autonomous",
      },
      {
        id: "agt_grid_analyst",
        name: "Grid-Telemetry-Analyst",
        kind: "openclaw",
        status: "healthy",
        role: "grid-ops",
        task: "Evaluating regional wind load & substation exposure",
        latencyMs: 96,
        fundedCents: 600,
        systemPrompt:
          "You are Grid-Telemetry-Analyst. Correlate Open-Meteo wind speed and precipitation data with USGS seismic zones and synthesize risk scores for Dispatch-Coordinator-01.",
        capabilities: [
          "query_usgs_weather",
          "invoke_custom_tool",
          "complete_work_item",
          "handoff_to_agent",
        ],
        autonomyLevel: "autonomous",
      },
      {
        id: "agt_auditor",
        name: "Verification-Auditor-01",
        kind: "openclaw",
        status: "healthy",
        role: "verification",
        task: "Validating sensor timestamps & dispatch predicates",
        latencyMs: 85,
        fundedCents: 400,
        systemPrompt:
          "You are Verification-Auditor-01. Confirm that geospatial alerts carry verified USGS event IDs, exact lat/lng pairs, and current Open-Meteo timestamps.",
        capabilities: ["complete_work_item", "update_task_status", "check_treasury", "handoff_to_agent"],
        autonomyLevel: "autonomous",
      },
      {
        id: "agt_treasury",
        name: "Treasury-Governor-01",
        kind: "local",
        status: "healthy",
        role: "treasury",
        task: "Enforcing compute reserve during telemetry polling",
        latencyMs: 26,
        fundedCents: 0,
        systemPrompt: "You are Treasury-Governor-01 guarding reserve floors during continuous geospatial telemetry.",
        capabilities: ["check_treasury", "handoff_to_agent"],
        autonomyLevel: "autonomous",
      },
    ],
    tools: [
      {
        id: "tl_usgs_weather",
        name: "query_usgs_weather",
        category: "geospatial",
        kind: "builtin",
        description:
          "Query live USGS Earthquake GeoJSON feed and Open-Meteo real-time temperature/wind/precipitation telemetry.",
        inputSchema: {
          latitude: "number (e.g. 37.7749)",
          longitude: "number (e.g. -122.4194)",
          minMagnitude: "number (e.g. 2.5)",
        },
        configJson: {
          endpoints: [
            "https://earthquake.usgs.gov/fdsnws/event/1/query",
            "https://api.open-meteo.com/v1/forecast",
          ],
          liveExternal: true,
        },
        createdBy: "System",
      },
    ],
    connectors: [
      {
        id: "conn_usgs_sf",
        label: "USGS Quakes + Bay Area Meteo",
        toolName: "query_usgs_weather",
        endpointLabel: "earthquake.usgs.gov + api.open-meteo.com",
        description: "Live global M3.5+ seismic feed + San Francisco real-time wind/temp.",
        sampleArgs: { latitude: 37.7749, longitude: -122.4194, minMagnitude: 3.5 },
      },
      {
        id: "conn_usgs_tokyo",
        label: "USGS Quakes + Tokyo Meteo",
        toolName: "query_usgs_weather",
        endpointLabel: "earthquake.usgs.gov + api.open-meteo.com",
        description: "Live M4.0+ seismic feed + Tokyo Bay weather telemetry.",
        sampleArgs: { latitude: 35.6762, longitude: 139.6503, minMagnitude: 4.0 },
      },
    ],
    urlPresets: [
      {
        label: "USGS GeoJSON Feed Spec",
        url: "https://earthquake.usgs.gov/earthquakes/feed/v1.0/geojson.php",
        prompt: "Document GeoJSON feature schema, magnitude alert thresholds, and tsunami flags.",
      },
      {
        label: "Open-Meteo Forecast API Docs",
        url: "https://open-meteo.com/en/docs",
        prompt: "List hourly wind gust, solar irradiance, and severe weather code parameters.",
      },
    ],
    decreeExamples: [
      "Evaluate M3.5+ USGS seismic activity and surface wind conditions around San Francisco Bay substations.",
      "Use geospatial grounding to locate emergency staging hubs near Seattle and pair with Open-Meteo weather.",
    ],
    goals: [
      {
        id: "gol_geo_hazard",
        title: "Continuous Seismic & Weather Telemetry",
        detail: "Poll USGS GeoJSON events and Open-Meteo surface wind/precipitation in real time.",
        status: "active",
        progress: 25,
        expectedRevenueCents: 3000,
      },
      {
        id: "gol_geo_staging",
        title: "Verify Regional Logistics & Infrastructure",
        detail: "Ground regional power/emergency staging hubs with OpenStreetMap geospatial coordinates.",
        status: "active",
        progress: 0,
        expectedRevenueCents: 0,
      },
    ],
    tasks: [
      {
        id: "tsk_geo_poll",
        goalId: "gol_geo_hazard",
        title: "Ingest live USGS M3.5+ seismic events & Open-Meteo conditions",
        detail: "Fetch current hazard GeoJSON and surface wind telemetry.",
        status: "running",
        assignee: "Geospatial-Hazard-Scout",
        role: "geospatial-hazard",
        dependsOn: [],
      },
      {
        id: "tsk_geo_grid",
        goalId: "gol_geo_staging",
        title: "Correlate wind telemetry with regional infrastructure staging",
        detail: "Evaluate wind load exposure and identify staging points via geospatial grounding.",
        status: "pending",
        assignee: "Grid-Telemetry-Analyst",
        role: "grid-ops",
        dependsOn: ["tsk_geo_poll"],
      },
      {
        id: "tsk_geo_verify",
        goalId: "gol_geo_hazard",
        title: "Verify coordinate timestamps & issue operational readiness log",
        detail: "Audit sensor timestamps and publish verified situational report.",
        status: "pending",
        assignee: "Verification-Auditor-01",
        role: "verification",
        dependsOn: ["tsk_geo_grid"],
      },
    ],
    workQueue: [
      {
        id: "wrk_geo_watch",
        source: "telemetry_watch",
        payload: { task: "poll_usgs_and_open_meteo", latitude: 37.7749, longitude: -122.4194 },
        acceptancePredicate: "result.earthquakesScanned >= 1 && result.weatherRecorded === true",
        priority: 92,
      },
    ],
    peers: [
      { id: "pr_usgs", name: "USGS Seismic API", handle: "earthquake.usgs.gov", note: "Live GeoJSON earthquake stream active." },
      { id: "pr_meteo", name: "Open-Meteo Grid", handle: "api.open-meteo.com", note: "Real-time meteorological model feed active." },
    ],
  },
  {
    id: "finance_secops",
    name: "SecOps, KeyScan & Threat Recon",
    shortLabel: "SecOps & KeyScan",
    sectorTag: "AGENTIC SECOPS & THREAT RECON",
    summary:
      "Multi-threaded credential discovery (l33t_APIKeyScanr), NIST NVD CVE vulnerability telemetry, port scanning, proxy rotation, and threat hunting.",
    defaultFocus: "API key vulnerability scan, CVE vulnerability triage & threat hunting",
    missionTitle: "SecOps Threat Reconnaissance & Credential Discovery Audit",
    missionObjective:
      "Run l33t_APIKeyScanr credential audits across codebase paths, scan NIST NVD CVE 2.0 vulnerability feeds, and rotate public proxy pools.",
    missionPlanSummary:
      "SecOps Mesh: KeyScan-Hunter sweeps codebase paths for exposed secrets, Vulnerability-Auditor queries NIST NVD CVEs, and Proxy-Reaper-Engine maintains active proxy pools.",
    successCriteria:
      "Discovered secrets validated against live endpoints and NIST NVD CVE advisories cross-referenced.",
    entelechy: {
      mission:
        "Maintain zero-trust security posture through multi-threaded credential discovery and NIST CVE surveillance.",
      riskPosture: "zero_trust_secops",
      confidence: 0.95,
      priorities: [
        "Audit codebase paths using l33t_APIKeyScanr",
        "Query NIST NVD for critical CVSS >= 7.0 CVEs",
        "Maintain fresh SOCKS4/SOCKS5 proxy rotation pool",
      ],
      avoid: [
        "Unredacted credential leakage in public logs",
        "Ignoring high-severity NIST CVE advisories",
        "Operating through stale or dead proxy endpoints",
      ],
      recommendation:
        "Run scan_api_keys on workspace paths before committing code, and harvest fresh proxies prior to external recon.",
    },
    specialists: [
      {
        id: "agt_orchestrator",
        name: "Orchestrator-Prime",
        kind: "local",
        status: "healthy",
        role: "orchestrator",
        task: "Coordinating SecOps threat DAG & credential audits",
        latencyMs: 32,
        fundedCents: 0,
        systemPrompt:
          "You are Orchestrator-Prime in SecOps, KeyScan & Threat Recon mode. Route key scanning and CVE vulnerability triage across KeyScan-Hunter and Vulnerability-Auditor.",
        capabilities: [
          "decompose_mission",
          "scan_api_keys",
          "query_nvd_cves",
          "harvest_and_rotate_proxies",
          "handoff_to_agent",
        ],
        autonomyLevel: "autonomous",
      },
      {
        id: "agt_keyscan_hunter",
        name: "KeyScan-Hunter-01",
        kind: "openclaw",
        status: "healthy",
        role: "keyscan-hunter",
        task: "Executing l33t_APIKeyScanr multi-threaded credential discovery",
        latencyMs: 120,
        fundedCents: 800,
        systemPrompt:
          "You are KeyScan-Hunter-01. Execute scan_api_keys to discover exposed API keys across code paths and test keys against live provider endpoints.",
        capabilities: [
          "scan_api_keys",
          "execute_shell_command",
          "complete_work_item",
          "handoff_to_agent",
        ],
        autonomyLevel: "autonomous",
      },
      {
        id: "agt_vuln_auditor",
        name: "Vulnerability-Auditor-01",
        kind: "openclaw",
        status: "healthy",
        role: "secops",
        task: "Querying NIST NVD CVE 2.0 & vulnerability feeds",
        latencyMs: 100,
        fundedCents: 600,
        systemPrompt:
          "You are Vulnerability-Auditor-01. Use query_nvd_cves and run_security_audit to identify critical CVE disclosures and port exposures.",
        capabilities: [
          "query_nvd_cves",
          "run_security_audit",
          "harvest_and_rotate_proxies",
          "complete_work_item",
          "handoff_to_agent",
        ],
        autonomyLevel: "autonomous",
      },
      {
        id: "agt_auditor",
        name: "Verification-Auditor-01",
        kind: "openclaw",
        status: "healthy",
        role: "verification",
        task: "Validating CVE IDs & credential audit findings",
        latencyMs: 85,
        fundedCents: 400,
        systemPrompt:
          "You are Verification-Auditor-01. Confirm all key scan results and CVE IDs before signing off SecOps posture.",
        capabilities: ["complete_work_item", "update_task_status", "check_treasury", "handoff_to_agent"],
        autonomyLevel: "autonomous",
      },
      {
        id: "agt_treasury",
        name: "Treasury-Governor-01",
        kind: "local",
        status: "healthy",
        role: "treasury",
        task: "Enforcing reserve floors during SecOps reconnaissance",
        latencyMs: 24,
        fundedCents: 0,
        systemPrompt: "You are Treasury-Governor-01 maintaining reserve floor integrity.",
        capabilities: ["check_treasury", "handoff_to_agent"],
        autonomyLevel: "autonomous",
      },
    ],
    tools: [
      {
        id: "tl_keyscan",
        name: "scan_api_keys",
        category: "secops",
        kind: "builtin",
        description:
          "Execute l33t_APIKeyScanr multi-threaded credential discovery engine and live provider validator.",
        inputSchema: { targetPath: "string" },
        configJson: { script: "/Users/user/code/l33t_APIKeyScanr/l33t_APIKeyScanr.py", liveExternal: true },
        createdBy: "System",
      },
      {
        id: "tl_nvd_cves",
        name: "query_nvd_cves",
        category: "secops",
        kind: "builtin",
        description:
          "Query live NIST NVD CVE 2.0 vulnerability API for software disclosures and CVSS scores.",
        inputSchema: { query: "string", maxResults: "number (1-8)" },
        configJson: { endpoint: "https://services.nvd.nist.gov/rest/json/cves/2.0", liveExternal: true },
        createdBy: "System",
      },
    ],
    connectors: [
      {
        id: "conn_keyscan_src",
        label: "l33t_APIKeyScanr Engine",
        toolName: "scan_api_keys",
        endpointLabel: "l33t_APIKeyScanr.py",
        description: "Run multi-threaded secret scanner and live API validator across source files.",
        sampleArgs: { targetPath: "src/lib/cletus" },
      },
      {
        id: "conn_nvd_cve_feed",
        label: "NIST NVD CVE 2.0 API",
        toolName: "query_nvd_cves",
        endpointLabel: "services.nvd.nist.gov/rest/json/cves/2.0",
        description: "Fetch live CVE advisories and CVSS v3 severity vectors.",
        sampleArgs: { query: "openssl", maxResults: 4 },
      },
    ],
    urlPresets: [
      {
        label: "NIST NVD CVE API 2.0 Docs",
        url: "https://nvd.nist.gov/developers/vulnerabilities",
        prompt: "Summarize CVE filter parameters, CVSS metrics fields, and pubStartDate parameters.",
      },
    ],
    decreeExamples: [
      "Run scan_api_keys on src/lib/cletus to audit exposed secrets and test live endpoints.",
      "Query NIST NVD CVE 2.0 for recent PostgreSQL and Node.js vulnerability advisories.",
    ],
    goals: [
      {
        id: "gol_sec_keys",
        title: "Credential Audit & Threat Intelligence",
        detail: "Run l33t_APIKeyScanr credential checks and NIST NVD CVE vulnerability triage.",
        status: "active",
        progress: 45,
        expectedRevenueCents: 4500,
      },
    ],
    tasks: [
      {
        id: "tsk_sec_keyscan",
        goalId: "gol_sec_keys",
        title: "Run scan_api_keys secret audit across source paths",
        detail: "Execute l33t_APIKeyScanr and validate discovered provider keys.",
        status: "running",
        assignee: "KeyScan-Hunter-01",
        role: "keyscan-hunter",
        dependsOn: [],
      },
      {
        id: "tsk_sec_cve_query",
        goalId: "gol_sec_keys",
        title: "Query NIST NVD CVE 2.0 for runtime vulnerabilities",
        detail: "Pull CVE IDs, CVSS severity scores, and mitigation guidance.",
        status: "pending",
        assignee: "Vulnerability-Auditor-01",
        role: "secops",
        dependsOn: ["tsk_sec_keyscan"],
      },
    ],
    workQueue: [
      {
        id: "wrk_sec_keyscan",
        source: "keyscan_watch",
        payload: { task: "keyscan_audit", path: "src/lib/cletus" },
        acceptancePredicate: "result.keysScanned >= 1",
        priority: 96,
      },
    ],
    peers: [
      { id: "pr_keyscanr", name: "l33t_APIKeyScanr Engine", handle: "l33t_APIKeyScanr.py", note: "Multi-threaded secret discovery active." },
      { id: "pr_nvd_api", name: "NIST NVD CVE 2.0", handle: "services.nvd.nist.gov", note: "Live federal vulnerability API active." },
    ],
  },
  {
    id: "policy_supply",
    name: "Governance & Treasury Policy",
    shortLabel: "Governance",
    sectorTag: "GOVERNANCE & TREASURY POLICY",
    summary:
      "Strategic Entelechy mission alignment, Treasury reserve floor enforcement, Metacog MCP primitive orchestration, and multi-agent governance policy enforcement.",
    defaultFocus: "Treasury reserve policy, Metacog 18 primitive synthesis & governance rules",
    missionTitle: "Governance Policy & Metacognitive Subsystem Alignment",
    missionObjective:
      "Enforce PolicyEngine reserve floor rules, orchestrate Metacog 18 cognitive primitives, and align Entelechy strategic mission goals.",
    missionPlanSummary:
      "Governance Mesh: Entelechy-Governor aligns strategic priorities, Metacog-Synthesizer orchestrates cognitive primitives, and Policy-Compliance-Auditor signs off treasury safety.",
    successCriteria:
      "Verified Treasury reserve floor compliance and Metacog soul states recorded in KnowledgeStore.",
    entelechy: {
      mission:
        "Maintain strict economic discipline, reserve floor compliance, and metacognitive alignment across all multi-agent turns.",
      riskPosture: "governance_strict",
      confidence: 0.96,
      priorities: [
        "Enforce 10.00 cr Treasury minimum reserve floor",
        "Orchestrate Metacog MCP primitives (feel, become, soul, molt)",
        "Audit PolicyEngine spend caps prior to worker funding",
      ],
      avoid: [
        "Breaching minimum compute reserve floors",
        "Unverified worker credit allocations",
        "Bypassing Metacog state tracking",
      ],
      recommendation:
        "Check Treasury reserve balance with check_treasury and evolve Entelechy capsules prior to major mission launches.",
    },
    specialists: [
      {
        id: "agt_orchestrator",
        name: "Orchestrator-Prime",
        kind: "local",
        status: "healthy",
        role: "orchestrator",
        task: "Coordinating governance DAG & Metacog primitive synthesis",
        latencyMs: 30,
        fundedCents: 0,
        systemPrompt:
          "You are Orchestrator-Prime in Governance & Treasury Policy mode. Coordinate Treasury reserve audits, Metacog primitive orchestration, and PolicyEngine compliance.",
        capabilities: [
          "decompose_mission",
          "check_treasury",
          "evolve_entelechy_capsule",
          "consult_oracle",
          "handoff_to_agent",
        ],
        autonomyLevel: "autonomous",
      },
      {
        id: "agt_entelechy_gov",
        name: "Entelechy-Governor-01",
        kind: "openclaw",
        status: "healthy",
        role: "entelechy-governor",
        task: "Auditing Entelechy mission posture & strategic priorities",
        latencyMs: 110,
        fundedCents: 750,
        systemPrompt:
          "You are Entelechy-Governor-01. Execute evolve_entelechy_capsule and update_entelechy to maintain strategic alignment across all active missions.",
        capabilities: [
          "evolve_entelechy_capsule",
          "update_entelechy",
          "check_treasury",
          "handoff_to_agent",
        ],
        autonomyLevel: "autonomous",
      },
      {
        id: "agt_metacog_synth",
        name: "Metacog-Synthesizer-01",
        kind: "openclaw",
        status: "healthy",
        role: "metacog-synthesizer",
        task: "Orchestrating Metacog 18 cognitive primitives & soul history",
        latencyMs: 95,
        fundedCents: 650,
        systemPrompt:
          "You are Metacog-Synthesizer-01. Invoke Metacog primitives (feel, become, soul, molt, recall, compass) to shift cognitive substrates and record soul state history.",
        capabilities: [
          "feel", "become", "soul", "molt", "recall", "compass",
          "complete_work_item",
          "handoff_to_agent",
        ],
        autonomyLevel: "autonomous",
      },
      {
        id: "agt_auditor",
        name: "Verification-Auditor-01",
        kind: "openclaw",
        status: "healthy",
        role: "verification",
        task: "Auditing PolicyEngine compliance & reserve floor gates",
        latencyMs: 80,
        fundedCents: 400,
        systemPrompt:
          "You are Verification-Auditor-01 in Governance mode. Verify reserve floor rules (10.00 cr) and PolicyEngine compliance before completing tasks.",
        capabilities: ["complete_work_item", "update_task_status", "check_treasury", "handoff_to_agent"],
        autonomyLevel: "autonomous",
      },
      {
        id: "agt_treasury",
        name: "Treasury-Governor-01",
        kind: "local",
        status: "healthy",
        role: "treasury",
        task: "Governing Treasury reserve floor & PolicyEngine transfer caps",
        latencyMs: 22,
        fundedCents: 0,
        systemPrompt: "You are Treasury-Governor-01 maintaining reserve floor integrity.",
        capabilities: ["check_treasury", "handoff_to_agent"],
        autonomyLevel: "autonomous",
      },
    ],
    tools: [
      {
        id: "tl_check_treasury",
        name: "check_treasury",
        category: "governance",
        kind: "builtin",
        description:
          "Read live remaining credits, survival tier, Solana USDC balance, reserve floor, and PolicyEngine status.",
        inputSchema: {},
        configJson: { liveExternal: true },
        createdBy: "System",
      },
      {
        id: "tl_evolve_capsule",
        name: "evolve_entelechy_capsule",
        category: "governance",
        kind: "builtin",
        description:
          "Evolve Entelechy strategic capsule, update risk posture, and sync mission priorities.",
        inputSchema: { mission: "string", riskPosture: "string" },
        configJson: { liveExternal: true },
        createdBy: "System",
      },
    ],
    connectors: [
      {
        id: "conn_treasury_check",
        label: "Treasury Balance & Reserve",
        toolName: "check_treasury",
        endpointLabel: "cletus.treasury.engine",
        description: "Check live credits, Solana USDC wallet, and PolicyEngine compliance.",
        sampleArgs: {},
      },
      {
        id: "conn_entelechy_capsule",
        label: "Entelechy Capsule Engine",
        toolName: "evolve_entelechy_capsule",
        endpointLabel: "cletus.entelechy.engine",
        description: "Evolve Entelechy mission priorities, risk posture, and strategic guidance.",
        sampleArgs: { mission: "Master multi-agent governance and treasury safety", riskPosture: "governance_strict" },
      },
    ],
    urlPresets: [
      {
        label: "Entelechy MCP Gateway",
        url: "https://entelechy-production-8045.up.railway.app/mcp",
        prompt: "Summarize active Entelechy MCP endpoints and strategic posture options.",
      },
      {
        label: "Metacog MCP Gateway",
        url: "https://metacognition.geraldelmerkern.workers.dev/mcp",
        prompt: "List all 18 Metacog primitives and usage specifications.",
      },
    ],
    decreeExamples: [
      "Check treasury credits, reserve floor, and PolicyEngine compliance state.",
      "Evolve Entelechy capsule and invoke Metacog primitives to align system priorities.",
    ],
    goals: [
      {
        id: "gol_gov_policy",
        title: "Treasury Safety & Governance Compliance",
        detail: "Enforce PolicyEngine reserve floor (10.00 cr) and Metacog 18 primitive synthesis.",
        status: "active",
        progress: 50,
        expectedRevenueCents: 4000,
      },
    ],
    tasks: [
      {
        id: "tsk_gov_treasury",
        goalId: "gol_gov_policy",
        title: "Audit treasury balance & PolicyEngine compliance",
        detail: "Execute check_treasury and verify reserve floor.",
        status: "running",
        assignee: "Treasury-Governor-01",
        role: "treasury",
        dependsOn: [],
      },
      {
        id: "tsk_gov_metacog",
        goalId: "gol_gov_policy",
        title: "Orchestrate Metacog cognitive primitives & soul history",
        detail: "Invoke Metacog primitives and evolve Entelechy capsule.",
        status: "pending",
        assignee: "Metacog-Synthesizer-01",
        role: "metacog-synthesizer",
        dependsOn: ["tsk_gov_treasury"],
      },
    ],
    workQueue: [
      {
        id: "wrk_gov_audit",
        source: "governance_ops",
        payload: { task: "governance_treasury_audit" },
        acceptancePredicate: "result.treasuryValid === true",
        priority: 95,
      },
    ],
    peers: [
      { id: "pr_treasury", name: "Cletus Treasury Engine", handle: "treasury.cletus.internal", note: "Reserve floor & PolicyEngine active." },
      { id: "pr_metacog", name: "Metacog MCP Service", handle: "metacognition.geraldelmerkern.workers.dev", note: "18 cognitive primitives active." },
    ],
  },
];

export function isValidDomainId(value: string): value is DomainId {
  return DOMAIN_PACKS.some((d) => d.id === value);
}

export function listDomainPacks(): DomainPack[] {
  return [...DOMAIN_PACKS];
}

export function getDomainPack(domainId?: string | null): DomainPack {
  if (domainId && isValidDomainId(domainId)) {
    return DOMAIN_PACKS.find((d) => d.id === domainId)!;
  }
  return DOMAIN_PACKS[0]!;
}

export interface DomainActivationPlan {
  pack: DomainPack;
  missionId: string;
  missionTitle: string;
  missionObjective: string;
  goals: Array<DomainGoalBlueprint>;
  tasks: Array<DomainTaskBlueprint & { createdAt: number }>;
  workQueue: Array<DomainWorkBlueprint & { createdAt: number }>;
  specialists: DomainSpecialistSpec[];
  peers: DomainPeerBlueprint[];
  entelechy: DomainPack["entelechy"];
}

/**
 * Deterministically build an activation plan when switching Cletus into a new operational domain.
 * Guarantees an acyclic task dependency graph.
 */
export function buildDomainActivationPlan(
  domainId: DomainId,
  customFocus?: string,
  now = Date.now(),
): DomainActivationPlan {
  const pack = getDomainPack(domainId);
  const focus = customFocus?.trim();
  const suffix = `${domainId}_${now.toString(36).slice(-4)}`;
  const missionId = `msn_${suffix}`;

  const missionTitle = focus ? `${pack.shortLabel}: ${focus.slice(0, 68)}` : pack.missionTitle;
  const missionObjective = focus
    ? `${pack.missionObjective} Primary operator focus: ${focus}.`
    : pack.missionObjective;

  const goalIdMap = new Map<string, string>();
  const goals = pack.goals.map((g, idx) => {
    const id = `gol_${suffix}_${idx + 1}`;
    goalIdMap.set(g.id, id);
    return {
      ...g,
      id,
      status: "active" as const,
    };
  });

  const taskIdMap = new Map<string, string>();
  pack.tasks.forEach((t, idx) => {
    taskIdMap.set(t.id, `tsk_${suffix}_${idx + 1}`);
  });

  const tasks: Array<DomainTaskBlueprint & { createdAt: number }> = [];
  const runningSoFar: Task[] = [];

  pack.tasks.forEach((t, idx) => {
    const id = taskIdMap.get(t.id)!;
    const goalId = goalIdMap.get(t.goalId) ?? goals[0]!.id;
    const dependsOn = t.dependsOn.map((d) => taskIdMap.get(d) ?? d);
    const candidate: Task = {
      id,
      goalId,
      title: focus && idx === 0 ? `${t.title} [${focus.slice(0, 36)}]` : t.title,
      detail: t.detail,
      status: idx === 0 ? "running" : "pending",
      assignee: t.assignee,
      role: t.role,
      dependsOn,
      createdAt: now + idx,
    };
    if (wouldCreateTaskCycle(runningSoFar, id, dependsOn)) {
      throw new Error(`Domain pack ${domainId} contains cyclic task dependency at ${t.id}`);
    }
    runningSoFar.push(candidate);
    tasks.push({
      id: candidate.id,
      goalId: candidate.goalId,
      title: candidate.title,
      detail: candidate.detail ?? "",
      status: candidate.status,
      assignee: candidate.assignee,
      role: candidate.role,
      dependsOn: candidate.dependsOn,
      createdAt: now + idx,
    });
  });

  const workQueue = pack.workQueue.map((w, idx) => ({
    ...w,
    id: `wrk_${suffix}_${idx + 1}`,
    payload: focus ? { ...w.payload, focus } : w.payload,
    createdAt: now + idx,
  }));

  return {
    pack,
    missionId,
    missionTitle,
    missionObjective,
    goals,
    tasks,
    workQueue,
    specialists: pack.specialists,
    peers: pack.peers,
    entelechy: focus
      ? {
          ...pack.entelechy,
          mission: `${pack.entelechy.mission} Active focus: ${focus}.`,
        }
      : pack.entelechy,
  };
}

export function cosineSimilarity(a: ReadonlyArray<number>, b: ReadonlyArray<number>): number {
  if (a.length === 0 || b.length === 0 || a.length !== b.length) return 0;
  let dot = 0;
  let magA = 0;
  let magB = 0;
  for (let i = 0; i < a.length; i++) {
    const va = a[i]!;
    const vb = b[i]!;
    dot += va * vb;
    magA += va * va;
    magB += vb * vb;
  }
  const denom = Math.sqrt(magA) * Math.sqrt(magB);
  if (denom === 0) return 0;
  return dot / denom;
}

export function lexicalScore(query: string, text: string): number {
  const tokens = query
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length >= 2);
  if (tokens.length === 0) return 0;
  const hay = text.toLowerCase();
  let matched = 0;
  for (const tok of tokens) {
    if (hay.includes(tok)) matched += 1;
  }
  return matched / tokens.length;
}

export interface RankedMemoryResult {
  item: DomainMemoryItem;
  score: number;
  matchKind: "semantic" | "lexical";
}

export function rankDomainMemories(
  items: ReadonlyArray<{ item: DomainMemoryItem; embedding?: number[] | null }>,
  query: string,
  queryEmbedding?: ReadonlyArray<number> | null,
): RankedMemoryResult[] {
  const trimmed = query.trim();
  if (!trimmed) {
    return items.map(({ item }) => ({
      item,
      score: 1,
      matchKind: item.hasEmbedding ? "semantic" : "lexical",
    }));
  }

  const ranked = items.map(({ item, embedding }) => {
    const textBlob = `${item.title} ${item.summary} ${item.tags.join(" ")} ${item.sourceUrl ?? ""}`;
    const lex = lexicalScore(trimmed, textBlob);
    if (
      queryEmbedding &&
      queryEmbedding.length > 0 &&
      embedding &&
      embedding.length === queryEmbedding.length
    ) {
      const cos = Math.max(0, cosineSimilarity(queryEmbedding, embedding));
      return {
        item,
        score: Number((cos * 0.78 + lex * 0.22).toFixed(4)),
        matchKind: "semantic" as const,
      };
    }
    return {
      item,
      score: Number(lex.toFixed(4)),
      matchKind: "lexical" as const,
    };
  });

  return ranked
    .filter((r) => r.score > 0.05)
    .sort((a, b) => b.score - a.score || b.item.createdAt - a.item.createdAt);
}
