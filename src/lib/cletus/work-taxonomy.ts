/**
 * Cletus MAS Work Taxonomy Module
 * Classifies all agent tasks, missions, and tool executions into two primary categories
 * and their specialized functional subtypes to maximize operational precision and efficiency.
 */

export type PrimaryWorkCategory = "al-Jihad al-Akbar" | "al-Jihad al-Asghar";

export type AkbarSubtype = "al-Nafs" | "bil-Qalb";
export type AsgharSubtype = "bil-Lisan" | "bil-Qalam al-llm" | "bil-Yad bil-Mal" | "bis-Sayf Qital";

export type WorkSubtype = AkbarSubtype | AsgharSubtype;

export interface ClassifiedWorkItem {
  category: PrimaryWorkCategory;
  subtype: WorkSubtype;
  description: string;
}

export function classifyWork(taskTitle: string, toolName?: string): ClassifiedWorkItem {
  const cleanTitle = (taskTitle || "").toLowerCase();
  const cleanTool = (toolName || "").toLowerCase();

  // 1. Check for Red-Teaming / Adversary Emulation -> bis-Sayf Qital (Asghar)
  if (
    cleanTitle.includes("red-team") ||
    cleanTitle.includes("security audit") ||
    cleanTitle.includes("waf") ||
    cleanTitle.includes("port scan") ||
    cleanTool.includes("probe") ||
    cleanTool.includes("scan")
  ) {
    return {
      category: "al-Jihad al-Asghar",
      subtype: "bis-Sayf Qital",
      description: "Adversary emulation, red-teaming, and security posture scanning",
    };
  }

  // 2. Check for Voice / WebSockets / Operator Interaction -> bil-Lisan (Asghar)
  if (
    cleanTitle.includes("voice") ||
    cleanTitle.includes("speak") ||
    cleanTool === "synthesize_speech" ||
    cleanTool === "reply_to_operator"
  ) {
    return {
      category: "al-Jihad al-Asghar",
      subtype: "bil-Lisan",
      description: "Verbal interaction, voice speech synthesis, and live operator bridge",
    };
  }

  // 3. Check for Treasury / Resource / Proxy Provisioning -> bil-Yad bil-Mal (Asghar)
  if (
    cleanTitle.includes("treasury") ||
    cleanTitle.includes("proxy") ||
    cleanTool.includes("treasury") ||
    cleanTool.includes("transfer") ||
    cleanTool.includes("proxy")
  ) {
    return {
      category: "al-Jihad al-Asghar",
      subtype: "bil-Yad bil-Mal",
      description: "Treasury management, USDC transfers, and proxy pool resource provisioning",
    };
  }

  // 4. Check for Metacog / Entelechy Alignment -> bil-Qalb (Akbar)
  if (
    cleanTitle.includes("entelechy") ||
    cleanTitle.includes("metacog") ||
    cleanTool === "feel" ||
    cleanTool === "commune" ||
    cleanTool === "distill_entelechy"
  ) {
    return {
      category: "al-Jihad al-Akbar",
      subtype: "bil-Qalb",
      description: "Internal alignment, Entelechy capsule distillation, and Metacog primitives",
    };
  }

  // 5. Default Internal Evolution / Code Optimization -> al-Nafs (Akbar)
  if (
    cleanTitle.includes("evolution") ||
    cleanTitle.includes("refactor") ||
    cleanTitle.includes("optimize") ||
    cleanTool.includes("synthesize_tool") ||
    cleanTool.includes("decompose")
  ) {
    return {
      category: "al-Jihad al-Akbar",
      subtype: "al-Nafs",
      description: "Self-guided code refactoring, tool synthesis, and architectural evolution",
    };
  }

  // Fallback for LLM generation & documentation -> bil-Qalam al-llm (Asghar)
  return {
    category: "al-Jihad al-Asghar",
    subtype: "bil-Qalam al-llm",
    description: "LLM code generation, technical documentation, and report writing",
  };
}
