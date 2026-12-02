import "dotenv/config";
import { getSql } from "@/lib/db";
import { dispatchOutboundPhoneCall } from "@/lib/cletus/telephony.server";

async function main() {
  console.log("=== DISPATCHING CLETUS OUTBOUND CALL TO 9712178762 ===");
  const sql = await getSql();

  const targetNumber = "+19712178762";
  const objective = "Establish secure telephonic telemetry & operational verification";
  const script = "Hello, this is Cletus, autonomous orchestrator of the enterprise multi-agent system. I am calling to verify operational status and establish secure telephonic telemetry.";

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
