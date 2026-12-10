import "dotenv/config";
import { getSql } from "@/lib/db";

async function main() {
  console.log("=== PURGING BAD INBOX MESSAGES FROM DATABASE ===");
  const sql = await getSql();

  await sql`
    DELETE FROM cletus_inbox
    WHERE content LIKE '%I don''t%'
       OR content LIKE '%no document%'
       OR content LIKE '%The user wants%'
       OR content LIKE '%The user is asking%'
  `;

  console.log("✅ Bad inbox messages purged from database!");
}

main().catch((err) => {
  console.error("Purge error:", err);
  process.exit(1);
});
