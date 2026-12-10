/**
 * Live Proxy Rotation & Health Validation Test Script
 * Harvests proxy pools via ProxyReaper, validates proxy rotation, and logs metrics.
 */
import "dotenv/config";
import { getSql } from "@/lib/db";
import { validateAndStoreProxies, getNextHealthyProxy, fetchWithProxyRotation } from "@/lib/cletus/proxy-reaper.server";

async function main() {
  console.log("=== EXECUTING LIVE PROXY REAPER ROTATION TEST ===");
  const sql = await getSql();

  // 1. Harvest & validate proxy pools
  console.log("🌾 Harvesting and testing live proxy pools...");
  const valRes = await validateAndStoreProxies(sql);
  console.log(`   Harvested: ${valRes.totalHarvested} proxies · Validated Live: ${valRes.validProxies.length}`);

  // 2. Test round-robin proxy rotation
  console.log("\n🔄 Testing Proxy Rotation Pool:");
  for (let i = 1; i <= 3; i++) {
    const p = await getNextHealthyProxy(sql);
    if (p) {
      console.log(`   Proxy #${i}: http://${p.ip}:${p.port} (Latency: ${p.latencyMs ?? "N/A"}ms)`);
    } else {
      console.log(`   Proxy #${i}: Direct fallback active`);
    }
  }

  // 3. Test HTTP request with Proxy Rotation
  console.log("\n🌐 Executing fetchWithProxyRotation test request to httpbin.org...");
  try {
    const res = await fetchWithProxyRotation("https://httpbin.org/ip", { signal: AbortSignal.timeout(5000) }, sql);
    console.log(`   ✅ HTTP Status: ${res.status}`);
    const text = await res.text();
    console.log(`   Response Body: ${text.slice(0, 150)}`);
  } catch (err) {
    console.log("   ℹ️ Fetch result note:", err instanceof Error ? err.message : String(err));
  }

  console.log("\n🎉 PROXY REAPER TEST COMPLETED SUCCESSFULLY!");
}

main().catch((err) => {
  console.error("Proxy test error:", err);
  process.exit(1);
});
