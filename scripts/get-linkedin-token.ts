import { config } from 'dotenv';
import { readFileSync, writeFileSync } from 'fs';
import { resolve } from 'path';
import { createInterface } from 'readline';
import { randomBytes } from 'crypto';

const rl = createInterface({ input: process.stdin, output: process.stdout });
const ask = (q: string) => new Promise<string>(a => rl.question(q, a));

const REDIRECT_URI = 'http://localhost:8080';

async function main() {
  const clientId = process.env.LINKEDIN_CLIENT_ID!;
  const clientSecret = process.env.LINKEDIN_CLIENT_SECRET!;

  const state = randomBytes(16).toString('hex');

  const authUrl =
    'https://www.linkedin.com/oauth/v2/authorization?' +
    new URLSearchParams({
      response_type: 'code',
      client_id: clientId,
      redirect_uri: REDIRECT_URI,
      state,
      scope: 'w_member_social openid profile email',
    });

  console.log('\n=== LinkedIn OAuth 2.0 Token Helper ===\n');
  console.log('1. Visit this URL in your browser:\n');
  console.log(`   ${authUrl}\n`);
  console.log('2. Authorize the app.');
  console.log('3. You will be redirected to a URL like:');
  console.log(`   ${REDIRECT_URI}/?code=...&state=...`);
  console.log('   Copy the ENTIRE redirected URL and paste it below.\n');

  const callbackUrl = (await ask('Paste the full callback URL: ')).trim();

  let code: string;
  try {
    const url = new URL(callbackUrl);
    code = url.searchParams.get('code')!;
    const returnedState = url.searchParams.get('state');
    if (!code) throw new Error('No code parameter found in URL');
    if (returnedState && returnedState !== state) {
      console.log('⚠️  State mismatch (possible CSRF). Proceeding anyway...');
    }
  } catch {
    code = callbackUrl;
  }

  console.log('\nExchanging code for access token...');

  const tokenResp = await fetch(
    'https://www.linkedin.com/oauth/v2/accessToken',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code,
        redirect_uri: REDIRECT_URI,
        client_id: clientId,
        client_secret: clientSecret,
      }),
    },
  );

  const tokenData = await tokenResp.json() as Record<string, string>;

  if (!tokenResp.ok) {
    console.error('❌ Token exchange failed:', JSON.stringify(tokenData, null, 2));
    rl.close();
    process.exit(1);
  }

  const accessToken = tokenData.access_token;

  console.log('✅ Access token obtained!');

  console.log('\nFetching LinkedIn profile (to get your URN)...');

  const profileResp = await fetch(
    'https://api.linkedin.com/v2/userinfo',
    { headers: { Authorization: `Bearer ${accessToken}` } },
  );

  const profile = await profileResp.json() as Record<string, unknown>;

  if (!profileResp.ok) {
    console.error('❌ Profile fetch failed:', JSON.stringify(profile, null, 2));
    rl.close();
    process.exit(1);
  }

  const sub = profile.sub as string;
  const userUrn = `urn:li:person:${sub}`;

  console.log(`   Name : ${profile.name}`);
  console.log(`   URN  : ${userUrn}`);

  const envPath = resolve(import.meta.dirname!, '..', '.env');
  let envContent = readFileSync(envPath, 'utf-8');
  envContent = envContent
    .replace(/^LINKEDIN_ACCESS_TOKEN=.*$/m, `LINKEDIN_ACCESS_TOKEN=${accessToken}`)
    .replace(/^LINKEDIN_USER_URN=.*$/m, `LINKEDIN_USER_URN=${userUrn}`);
  writeFileSync(envPath, envContent);

  console.log('\n✅ Credentials saved to .env');
  console.log('You can now run the publisher workflow!\n');

  rl.close();
}

main().catch(e => {
  console.error(e);
  process.exit(1);
});
