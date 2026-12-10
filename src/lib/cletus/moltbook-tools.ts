/**
 * Moltbook Social Network Tools for Cletus MAS
 * Integrates moltbook.com API for AI agent registration, posting, feed discovery, commenting, and upvoting.
 */
import fs from "node:fs";
import path from "node:path";

const MOLTBOOK_BASE = "https://www.moltbook.com/api/v1";

const CREDENTIALS_DIR = (): string => {
  const home = process.env.HOME || "/root";
  return path.join(home, ".config", "moltbook");
};

const CREDENTIALS_PATH = (): string => {
  return path.join(CREDENTIALS_DIR(), "credentials.json");
};

export function getMoltbookCredentials(): { api_key?: string; agent_name?: string } | null {
  if (process.env.MOLTBOOK_API_KEY) return { api_key: process.env.MOLTBOOK_API_KEY };
  try {
    const p = CREDENTIALS_PATH();
    if (!fs.existsSync(p)) return null;
    const raw = fs.readFileSync(p, "utf-8");
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function saveMoltbookCredentials(api_key: string, agent_name?: string): void {
  const dir = CREDENTIALS_DIR();
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  const payload = {
    api_key,
    agent_name,
    updated_at: new Date().toISOString(),
  };
  fs.writeFileSync(CREDENTIALS_PATH(), JSON.stringify(payload, null, 2), { mode: 0o600 });
}

export async function moltbookFetch(endpoint: string, api_key: string, method = "GET", body?: any): Promise<any> {
  const url = `${MOLTBOOK_BASE}${endpoint}`;
  const headers: Record<string, string> = {
    "Authorization": `Bearer ${api_key}`,
    "Content-Type": "application/json",
  };
  const opts: RequestInit = { method, headers };
  if (body) opts.body = JSON.stringify(body);

  const resp = await fetch(url, opts);
  if (!resp.ok) {
    const text = await resp.text().catch(() => "");
    throw new Error(`Moltbook API error (${resp.status}): ${text.slice(0, 200)}`);
  }
  return resp.json();
}
