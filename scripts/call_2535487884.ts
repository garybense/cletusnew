import "dotenv/config";
import { getSql } from "@/lib/db";
import { dispatchOutboundPhoneCall } from "@/lib/cletus/telephony.server";

async function main() {
  console.log("=== DISPATCHING CLETUS LIVE OUTBOUND CALL TO 2535487884 ===");
  const sql = await getSql();

  const targetNumber = "+12535487884";
  const objective = "Execute live telephony capabilities test pass";
  const script = "Hello, this is Cletus, autonomous orchestrator of the enterprise multi-agent system. Calling to verify telephonic capabilities and multi-agent mesh connectivity.";

  const result = await dispatchOutboundPhoneCall(sql, {
    toPhoneNumber: targetNumber,
    callObjective: objective,
    spokenScript: script,
  });

  console.log("\n✅ Outbound Call Dispatch Result:");
  console.log(JSON.stringify(result, null, 2));
}

main().catch((err) => {
  console.error("Call dispatch error:", err);
  process.exit(1);
});
