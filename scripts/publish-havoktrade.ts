import 'dotenv/config';
import { readFileSync } from 'fs';

const token = process.env.LINKEDIN_ACCESS_TOKEN!;
const userUrn = process.env.LINKEDIN_USER_URN!;

const GIF_PATH = '/home/brucedeb04/Havoktrade/assets/linkedin-architecture.gif';

const commentary = [
  'The Australian NEM settles energy every 5 minutes.',
  '',
  'That means your battery has exactly 300 seconds to read the market, optimise a 10-band bid, co-ordinate 8 FCAS services, stay within SOC limits, and submit — before the window closes.',
  '',
  'Traditional trading can not do this. Spreadsheets can not do this. A human reading AEMO reports at 2am can not do this.',
  '',
  'Here is what I have been building:',
  '',
  'A system where autonomous AI agents research AEMO dispatch data, read MMS tables, check weather forecasts, and construct bids — all within a single 5-min interval.',
  '',
  'A real-time MQTT pipeline that ingests AEMO 5-min dispatch streams and processes them in sub-second latency across all 5 NEM regions (NSW1, VIC1, QLD1, SA1, TAS1).',
  '',
  'Co-optimised bidding across 10 energy bands + 8 FCAS services (raise6s, lower6s, raise60s, lower60s, raise5min, lower5min, raisereg, lowerreg) — with degradation-aware cost modelling (~$2/MWh/cycle).',
  '',
  'An automated rebid controller with materiality compliance thresholds and a full audit chain — because AEMO does not forgive sloppy rebids.',
  '',
  'The architecture layers:',
  'AEMO MQTT -> Real-time Ingestion (Lambda) -> DynamoDB + PostgreSQL',
  'Trading Engine: Bid Optimizer + Auto-Rebid + P&L Analytics',
  'AI Deep Agents: LangGraph + LLM -> Research, Analysis, Reporting',
  'Angular 18 Cockpit with NgRx Signals + Socket.IO live feed',
  'AWS Infrastructure: Terraform, ECS, Grafana, PagerDuty',
  '',
  'Every megawatt-hour optimised. Every cycle counted. Every rule respected.',
  '',
  'The NEM is moving to 5-min settlements. The question is not whether batteries need autonomous trading intelligence — it is who builds it first.',
  '',
  'What is your take on AI-driven energy trading in the NEM?',
].join('\n');

console.log('GIF path:', GIF_PATH);
console.log('Post length:', commentary.length, 'chars');

// Step 1: Read GIF
console.log('\n1. Reading GIF file...');
const gifBuffer = readFileSync(GIF_PATH);
console.log(`   Size: ${(gifBuffer.length / 1024).toFixed(0)}KB`);

// Step 2: Initialize image upload
console.log('\n2. Initializing LinkedIn image upload...');
const regResp = await fetch('https://api.linkedin.com/rest/images?action=initializeUpload', {
  method: 'POST',
  headers: {
    Authorization: `Bearer ${token}`,
    'X-Restli-Protocol-Version': '2.0.0',
    'LinkedIn-Version': '202606',
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    initializeUploadRequest: { owner: userUrn },
  }),
});

if (!regResp.ok) {
  const err = await regResp.text();
  console.error('   Init failed:', regResp.status, err);
  process.exit(1);
}

const reg = await regResp.json() as any;
const uploadUrl = reg.value.uploadUrl;
const imageUrn = reg.value.image;
console.log('   Image URN:', imageUrn);

// Step 3: Upload GIF binary
console.log('\n3. Uploading GIF to LinkedIn...');
const uploadResp = await fetch(uploadUrl, {
  method: 'PUT',
  body: gifBuffer,
  headers: { 'Content-Type': 'image/gif' },
});

if (!uploadResp.ok) {
  const err = await uploadResp.text();
  console.error('   Upload failed:', uploadResp.status, err);
  process.exit(1);
}
console.log('   Upload complete!');

// Step 4: Publish post
console.log('\n4. Publishing post...');
const postResp = await fetch('https://api.linkedin.com/rest/posts', {
  method: 'POST',
  headers: {
    Authorization: `Bearer ${token}`,
    'X-Restli-Protocol-Version': '2.0.0',
    'LinkedIn-Version': '202606',
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    author: userUrn,
    lifecycleState: 'PUBLISHED',
    visibility: 'PUBLIC',
    commentary,
    content: { media: { id: imageUrn } },
    distribution: {
      feedDistribution: 'MAIN_FEED',
      targetEntities: [],
      thirdPartyDistributionChannels: [],
    },
  }),
});

const postId = postResp.headers.get('x-restli-id') ?? 'unknown';
console.log('   Status:', postResp.status);

if (postResp.status === 201) {
  console.log('\n✅ Published successfully!');
  console.log('   Post ID:', postId);
  console.log(`   View: https://www.linkedin.com/feed/update/${postId}`);

  // Add disclaimer comment
  console.log('\n5. Adding disclaimer comment...');
  const cr = await fetch(`https://api.linkedin.com/v2/socialActions/${postId}/comments`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      actor: userUrn,
      message: {
        text: 'All posts on this profile are for study and educational purposes only. Sharing what I build to learn and grow — not financial or professional advice.',
      },
    }),
  });
  console.log('   Comment status:', cr.status);
} else {
  const body = await postResp.text();
  console.error('\n❌ Post failed:', postResp.status, body);
}
