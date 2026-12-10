/**
 * Test Top NVIDIA NIM Models (405B Llama 3.1, DeepSeek R1, 120B Nemotron Super-VL)
 * to evaluate latency, capability, and performance on the user's NGC API key.
 */
import "dotenv/config";
import { callNvidiaChatCompletions } from "@/lib/cletus/tools.server";

async function main() {
  console.log("=== TESTING TOP NVIDIA NIM MODELS ===");

  const modelsToTest = [
    "meta/llama-3.1-405b-instruct",
    "deepseek-ai/deepseek-r1",
    "nvidia/llama-3.1-nemotron-70b-instruct",
    "nvidia/nemotron-3.5-super-vl-120b-a12b",
  ];

  for (const modelId of modelsToTest) {
    const t0 = Date.now();
    try {
      console.log(`\n🧪 Testing model '${modelId}'...`);
      const res = await callNvidiaChatCompletions({
        model: modelId,
        messages: [
          { role: "system", content: "You ARE Cletus. Speak directly in the first person ('I', 'my mesh'). Be concise, confident, and direct." },
          { role: "user", content: "State your exact identity and model architecture." },
        ],
        maxTokens: 100,
        temperature: 0.2,
      });
      const duration = Date.now() - t0;
      console.log(`   ✅ SUCCESS (${duration}ms) | Model Used: ${res.modelUsed}`);
      console.log(`   Response: "${res.content.trim()}"`);
    } catch (err: any) {
      console.log(`   ❌ FAILED: ${err.message || String(err)}`);
    }
  }
}

main().catch((err) => {
  console.error("Test error:", err);
  process.exit(1);
});
