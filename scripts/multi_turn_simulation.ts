import { getSql } from '../src/lib/db';
import { runCletusAgentTurn } from '../src/lib/cletus/agent-runner.server';
import { runHeartbeatSweep } from '../src/lib/cletus/heartbeat.server';
import { generateSocialSentimentReport } from '../src/lib/cletus/social-monitor.server';

(async () => {
  const sql = await getSql();
  console.log('=== MULTI-TURN AUTONOMOUS EXECUTION SIMULATION ===');

  const turns = [
    'Turn 1 (Social): Check Moltbook feed and comment on active community discussions regarding autonomous agent swarms.',
    'Turn 2 (SecOps): Run scan_api_keys on src/lib/cletus and analyze dependency risk posture.',
    'Turn 3 (Governance): Audit treasury balance, verify 10.00 cr reserve floor, and run Metacog compass primitive.',
  ];

  for (let i = 0; i < turns.length; i++) {
    console.log(`\n--- Executing ${turns[i]} ---`);
    const res = await runCletusAgentTurn(sql, { decreeText: turns[i] });
    console.log(`[Turn ${i + 1}] Actor: ${res.actorName} | Mode: ${res.mode}`);
    console.log(`[Turn ${i + 1}] Tools Executed:`, res.toolsUsed);
    console.log(`[Turn ${i + 1}] Reply Excerpt:`, res.replyText.slice(0, 200));
  }

  console.log('\n--- Running Social Sentiment & Brand Intelligence Audit ---');
  const sentiment = await generateSocialSentimentReport(sql, 'moltbook');
  console.log('Social Sentiment Report:', sentiment);

  console.log('\n--- Running Final Heartbeat & Self-Evolution Sweep ---');
  const sweep = await runHeartbeatSweep(sql, { forceAll: true });
  console.log('Heartbeat Sweep Results:', sweep.executed);
  console.log('Repaired Total:', sweep.repairedTotal);
  console.log('=== SIMULATION COMPLETE ===');
})();
