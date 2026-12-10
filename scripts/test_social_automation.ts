import { getSql } from '../src/lib/db';
import { masterSocialAccountCreation } from '../src/lib/cletus/social-automation-engine.server';

(async () => {
  const sql = await getSql();
  console.log('=== TESTING UNIVERSAL SOCIAL AUTOMATION ENGINE (FACEBOOK REGISTRATION) ===');
  const result = await masterSocialAccountCreation(
    sql,
    'Facebook',
    'https://www.facebook.com/r.php',
    'CletusAutonomous',
    '+12185358034'
  );
  console.log('Automation Result:', result);
})();
