import 'dotenv/config';
import { readFileSync } from 'fs';
import sharp from 'sharp';

// Use the existing workflow stack image
const svgContent = readFileSync('/tmp/test.svg', 'utf8');
const pngBuffer = await sharp(Buffer.from(svgContent)).png({ quality: 95 }).toBuffer();

const token = process.env.LINKEDIN_ACCESS_TOKEN!;

// Upload image
const reg = await (await fetch('https://api.linkedin.com/rest/images?action=initializeUpload', {
  method: 'POST',
  headers: { Authorization: `Bearer ${token}`, 'X-Restli-Protocol-Version': '2.0.0', 'LinkedIn-Version': '202606', 'Content-Type': 'application/json' },
  body: JSON.stringify({ initializeUploadRequest: { owner: process.env.LINKEDIN_USER_URN } }),
})).json();

await fetch(reg.value.uploadUrl, { method: 'PUT', body: pngBuffer, headers: { 'Content-Type': 'image/png' } });
console.log('Image:', reg.value.image);

const commentary = 'Beyond Claude & Copilot \u2014 The Full AI Dev Stack for OSS in 2026\n\n'
  + 'Most developers lean on 1\u20132 AI tools, but real leverage comes from layering them across your entire workflow. Here is the stack I am running:\n\n'
  + 'For code generation: Claude Code handles complex multi-file refactors, Cursor powers daily in-editor work, and OpenCode (160k\u2605) gives me multi-model freedom without vendor lock-in.\n\n'
  + 'For agent orchestration: Mastra builds TypeScript-native workflows (it literally wrote this post), LangGraph handles stateful agent graphs, and n8n connects 400+ integrations visually.\n\n'
  + 'For CI and deployment: OpenHands autonomously fixes bugs and opens PRs, CodeRabbit reviews every pull request, and Sweep AI turns issues directly into pull requests.\n\n'
  + 'For infrastructure: Ollama runs models locally with zero data leaks, Groq delivers 500 tok/s inference on free tier, and MCP standardizes tool integrations across every editor.\n\n'
  + 'Key insight from Stripe\u2019s Minions project (1,300 AI PRs/week): the magic isnt any single tool. Build a harness \u2014 deterministic workflows that give AI creativity a safe container to run in.\n\n'
  + 'What does YOUR AI dev stack look like?';

console.log('Post length:', commentary.length, 'chars');

const body = {
  author: process.env.LINKEDIN_USER_URN,
  lifecycleState: 'PUBLISHED',
  visibility: 'PUBLIC',
  commentary,
  content: { media: { id: reg.value.image } },
  distribution: { feedDistribution: 'MAIN_FEED', targetEntities: [], thirdPartyDistributionChannels: [] },
};

const resp = await fetch('https://api.linkedin.com/rest/posts', {
  method: 'POST',
  headers: { Authorization: `Bearer ${token}`, 'X-Restli-Protocol-Version': '2.0.0', 'LinkedIn-Version': '202606', 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});

const text = await resp.text();
console.log('Status:', resp.status);
console.log('Post ID:', resp.headers.get('x-restli-id') ?? 'unknown');
console.log('Response:', text.slice(0, 500));
