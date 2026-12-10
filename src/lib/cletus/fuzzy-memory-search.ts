/**
 * Advanced Fuzzy & Concept-Associative Memory Search Engine for Cletus Entelechy
 * Case-insensitive, fuzzy token-matching, Jaccard similarity, and concept-expansion
 * ensuring Cletus recalls related memories regardless of case, phrasing, or exact spelling.
 */
import type { DomainMemoryItem, InboxMessage, LogLine, Thought } from "./types";

export interface FuzzyMemoryMatch<T> {
  item: T;
  score: number; // 0.0 to 1.0
  matchedTokens: string[];
  matchSource: "title" | "summary" | "excerpt" | "concept_expansion";
}

const CONCEPT_DICTIONARY: Record<string, string[]> = {
  dork: ["dork", "google", "github", "leak", "secret", "scan", "pattern", "search"],
  dorks: ["dork", "google", "github", "leak", "secret", "scan", "pattern", "search"],
  secret: ["secret", "key", "token", "api", "credential", "password", "leak", "dork"],
  secrets: ["secret", "key", "token", "api", "credential", "password", "leak", "dork"],
  openai: ["openai", "llm", "api", "key", "gpt", "model", "provider"],
  key: ["key", "token", "api", "secret", "credential", "auth"],
  keys: ["key", "token", "api", "secret", "credential", "auth"],
  scanner: ["scan", "scanner", "apikeyscanr", "trufflehog", "gitleaks", "audit"],
  telephony: ["telephony", "phone", "call", "voice", "telnyx", "texml"],
  openclaw: ["openclaw", "claw", "swarm", "mesh", "worker"],
  document: ["document", "dork", "dorks", "secrets", "leak", "guide", "openai", "key"],
  doc: ["document", "dork", "dorks", "secrets", "leak", "guide", "openai", "key"],
  gave: ["document", "dork", "dorks", "secrets", "leak", "guide", "openai", "key"],
  provided: ["document", "dork", "dorks", "secrets", "leak", "guide", "openai", "key"],
};

export function tokenizeAndNormalize(text: string): string[] {
  if (!text) return [];
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 1);
}

export function expandConceptTokens(tokens: string[]): Set<string> {
  const expanded = new Set<string>(tokens);
  for (const t of tokens) {
    const synonyms = CONCEPT_DICTIONARY[t];
    if (synonyms) {
      for (const syn of synonyms) expanded.add(syn);
    }
  }
  return expanded;
}

export function calculateFuzzyScore(targetText: string, searchTokens: Set<string>): number {
  if (!targetText || searchTokens.size === 0) return 0;
  const targetTokens = tokenizeAndNormalize(targetText);
  if (targetTokens.length === 0) return 0;

  let matches = 0;
  for (const st of searchTokens) {
    if (targetTokens.some((tt) => tt.includes(st) || st.includes(tt))) {
      matches += 1;
    }
  }

  return matches / Math.max(1, searchTokens.size);
}

export function fuzzySearchDomainMemories(
  memories: DomainMemoryItem[],
  query: string,
  minScore = 0.1,
): DomainMemoryItem[] {
  const queryTokens = tokenizeAndNormalize(query);
  if (queryTokens.length === 0) return memories.slice(0, 10);

  const expandedSearch = expandConceptTokens(queryTokens);
  const scored: Array<{ memory: DomainMemoryItem; score: number }> = [];

  for (const m of memories) {
    const titleScore = calculateFuzzyScore(m.title, expandedSearch) * 1.5;
    const summaryScore = calculateFuzzyScore(m.summary, expandedSearch);
    const excerptScore = calculateFuzzyScore(m.rawExcerpt || "", expandedSearch) * 0.8;

    const maxScore = Math.max(titleScore, summaryScore, excerptScore);
    if (maxScore >= minScore) {
      scored.push({ memory: m, score: maxScore });
    }
  }

  scored.sort((a, b) => b.score - a.score);

  // Fallback if score filtering yielded 0 matches
  if (scored.length === 0 && memories.length > 0) {
    return memories.slice(0, 5);
  }

  return scored.map((s) => s.memory);
}
