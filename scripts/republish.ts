import 'dotenv/config';
import { readFileSync } from 'fs';
import sharp from 'sharp';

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

// Short, punchy post
const commentary = [
  'Just rebuilt my entire GitHub profile with a neon-cyber AI aesthetic \u2014 and documented the full workflow.',
  '',
  'The stack behind the profile:',
  '\u2022 Three.js particle nebula + Framer Motion glitch effects',
  '\u2022 Mermaid skill architecture diagrams',
  '\u2022 SVG banners, competency matrix, collapsible toolbox',
  '\u2022 Automated Mastra workflow \u2192 Groq (llama-3.3-70b) \u2192 LinkedIn API',
  '',
  'The card you see here was generated as SVG by script,',
  'rendered to PNG with Sharp, and uploaded via LinkedIn REST API.',
  'Zero manual steps \u2014 all from an AI pipeline.',
  '',
  'Key tools in my 2026 OSS dev stack:',
  '\u2022 Claude Code \u2014 complex multi-file refactors',
  '\u2022 OpenCode (160k\u2605) \u2014 multi-model flexibility',
  '\u2022 Mastra \u2014 TypeScript-native agent workflows',
  '\u2022 CrewAI \u2014 multi-agent orchestration',
  '\u2022 Ollama \u2014 local model inference',
  '\u2022 n8n \u2014 visual workflow automation',
  '',
  'The real power is not one tool \u2014 its layering them across the full dev cycle.',
  '',
  'Full profile \u2192 github.com/deb888',
  '',
  'What AI stack are YOU running?',
].join('\n');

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
console.log('Response:', text.slice(0, 1000));
