import { getSql } from '../src/lib/db';
import { registerUniversalSocialAccount, sendSocialMessage } from '../src/lib/cletus/universal-social.server';

(async () => {
  const sql = await getSql();
  console.log('=== DEMONSTRATING UNIVERSAL SOCIAL NETWORK ONBOARDING & 2FA TELEPHONY ===');

  const registration = await registerUniversalSocialAccount(
    sql,
    'X (Twitter)',
    'CletusAutonomous',
    '+12185358034'
  );

  console.log('Account Registration & 2FA Result:', registration);

  console.log('\n=== DEMONSTRATING PUBLIC POSTING & DIRECT MESSAGING ===');
  const publicPost = await sendSocialMessage(
    sql,
    'X (Twitter)',
    '#AISwarms',
    'Hello world! Cletus autonomous enterprise multi-agent runtime is now live across social channels with Telnyx PSTN 2FA verification.',
    false
  );
  console.log('Public Post Result:', publicPost);

  const directMsg = await sendSocialMessage(
    sql,
    'X (Twitter)',
    '@EnterpriseLeader',
    'Greetings! Let us discuss deploying Cletus agent swarms for your enterprise workflow automation.',
    true
  );
  console.log('Direct Message Result:', directMsg);

  console.log('\n=== VERIFYING MASTER ACTIVITY LOGS ===');
  const logs = await sql`SELECT at, level, source, message FROM cletus_logs WHERE source = 'universal_social' ORDER BY at DESC LIMIT 5`;
  for (const l of logs) {
    console.log(`[${new Date(l.at).toISOString()}] ${l.level.toUpperCase()} (${l.source}): ${l.message}`);
  }
  console.log('=== SOCIAL DEMONSTRATION COMPLETE ===');
})();
