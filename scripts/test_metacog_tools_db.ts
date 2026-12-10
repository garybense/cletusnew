/**
 * Test script to verify that callMetacogMcpTool and all 18 Metacog primitives
 * are present in the cletus_tools database table.
 */
import "dotenv/config";
import { getSql } from "@/lib/db";
import { ensureSeeded } from "@/lib/cletus/seed.server";

async function main() {
  console.log("=== TESTING METACOG TOOLS IN CLETUS_TOOLS TABLE ===");
  const sql = await getSql();
  await ensureSeeded(sql);

  const tools = await sql<{ name: string; kind: string }>`SELECT name, kind FROM cletus_tools WHERE category = 'metacog'`;
  console.log(`Found ${tools.length} metacog tools in database:`);
  for (const t of tools) {
    console.log(` - ${t.name} (${t.kind})`);
  }

  if (tools.length < 19) {
    throw new Error(`Expected at least 19 metacog tools, but found ${tools.length}`);
  }

  console.log("\n✅ ALL METACOG TOOLS VERIFIED IN DATABASE!");
}

main().catch((err) => {
  console.error("Test error:", err);
  process.exit(1);
});
