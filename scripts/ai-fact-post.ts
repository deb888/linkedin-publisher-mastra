import 'dotenv/config';
import { writeFileSync, readFileSync } from 'fs';
import sharp from 'sharp';

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">
  <defs>
    <radialGradient id="bg" cx="50%" cy="50%" r="70%">
      <stop offset="0%" style="stop-color:#0C0C1A"/>
      <stop offset="100%" style="stop-color:#06060D"/>
    </radialGradient>
    <linearGradient id="cyanGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#00FFE7"/>
      <stop offset="100%" style="stop-color:#0099CC"/>
    </linearGradient>
    <linearGradient id="pinkGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#FF006E"/>
      <stop offset="100%" style="stop-color:#CC0058"/>
    </linearGradient>
    <linearGradient id="barGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" style="stop-color:#00FFE7"/>
      <stop offset="60%" style="stop-color:#FF006E"/>
      <stop offset="100%" style="stop-color:#FFBE0B"/>
    </linearGradient>
    <filter id="glow">
      <feGaussianBlur stdDeviation="3" result="blur"/>
      <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    <filter id="glowSoft">
      <feGaussianBlur stdDeviation="8" result="blur"/>
      <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>

  <rect width="800" height="500" rx="12" fill="url(#bg)"/>

  <!-- Grid -->
  <g opacity="0.02">
    <line x1="0" y1="100" x2="800" y2="100" stroke="#00FFE7" stroke-width="0.3"/>
    <line x1="0" y1="200" x2="800" y2="200" stroke="#00FFE7" stroke-width="0.3"/>
    <line x1="0" y1="300" x2="800" y2="300" stroke="#00FFE7" stroke-width="0.3"/>
    <line x1="0" y1="400" x2="800" y2="400" stroke="#00FFE7" stroke-width="0.3"/>
    <line x1="200" y1="0" x2="200" y2="500" stroke="#00FFE7" stroke-width="0.3"/>
    <line x1="400" y1="0" x2="400" y2="500" stroke="#00FFE7" stroke-width="0.3"/>
    <line x1="600" y1="0" x2="600" y2="500" stroke="#00FFE7" stroke-width="0.3"/>
  </g>

  <rect x="1" y="1" width="798" height="498" rx="12" fill="none" stroke="rgba(0,255,231,0.08)" stroke-width="1"/>

  <path d="M20 35 L20 20 L35 20" stroke="#00FFE7" stroke-width="1.5" fill="none" opacity="0.3"/>
  <path d="M780 35 L780 20 L765 20" stroke="#FF006E" stroke-width="1.5" fill="none" opacity="0.3"/>
  <path d="M20 465 L20 480 L35 480" stroke="#00FFE7" stroke-width="1.5" fill="none" opacity="0.3"/>
  <path d="M780 465 L780 480 L765 480" stroke="#FF006E" stroke-width="1.5" fill="none" opacity="0.3"/>

  <rect x="0" y="0" width="800" height="50" fill="rgba(0,255,231,0.015)"/>
  <circle cx="20" cy="25" r="2.5" fill="#00FFE7" filter="url(#glow)"/>
  <text x="30" y="28" font-family="JetBrains Mono, monospace" font-size="8" fill="#00FFE7" letter-spacing="2">AI INSIGHT 2026</text>

  <!-- Fact number -->
  <text x="400" y="145" font-family="Orbitron, monospace" font-size="72" font-weight="900" fill="url(#barGrad)" text-anchor="middle" filter="url(#glowSoft)">41%</text>
  <text x="400" y="175" font-family="JetBrains Mono, monospace" font-size="11" fill="#5A5A6E" text-anchor="middle" letter-spacing="3">OF CODE ON GITHUB IS NOW AI-GENERATED</text>

  <!-- Visual bar chart -->
  <rect x="100" y="210" width="150" height="20" rx="3" fill="rgba(0,255,231,0.05)" stroke="rgba(0,255,231,0.08)" stroke-width="0.5"/>
  <rect x="100" y="210" width="60" height="20" rx="3" fill="#00FFE7" opacity="0.3"/>
  <text x="110" y="224" font-family="JetBrains Mono, monospace" font-size="9" fill="#E8E8EE">2020</text>
  <text x="230" y="224" font-family="JetBrains Mono, monospace" font-size="9" fill="#5A5A6E" text-anchor="end">0%</text>

  <rect x="100" y="240" width="150" height="20" rx="3" fill="rgba(0,255,231,0.05)" stroke="rgba(0,255,231,0.08)" stroke-width="0.5"/>
  <rect x="100" y="240" width="150" height="20" rx="3" fill="url(#cyanGrad)" opacity="0.4"/>
  <text x="110" y="254" font-family="JetBrains Mono, monospace" font-size="9" fill="#E8E8EE">2023</text>
  <text x="230" y="254" font-family="JetBrains Mono, monospace" font-size="9" fill="#5A5A6E" text-anchor="end">22%</text>

  <rect x="100" y="270" width="280" height="20" rx="3" fill="rgba(0,255,231,0.05)" stroke="rgba(0,255,231,0.08)" stroke-width="0.5"/>
  <rect x="100" y="270" width="280" height="20" rx="3" fill="url(#barGrad)" opacity="0.6"/>
  <text x="110" y="284" font-family="JetBrains Mono, monospace" font-size="9" fill="#E8E8EE">2026</text>
  <text x="360" y="284" font-family="JetBrains Mono, monospace" font-size="9" fill="#FFBE0B" text-anchor="end">41%</text>

  <!-- Key insights -->
  <text x="400" y="325" font-family="Orbitron, monospace" font-size="11" fill="#E8E8EE" text-anchor="middle" letter-spacing="2">THE MILESTONES</text>
  <line x1="100" y1="335" x2="700" y2="335" stroke="rgba(0,255,231,0.05)" stroke-width="0.5"/>

  <text x="400" y="358" font-family="JetBrains Mono, monospace" font-size="9" fill="#5A5A6E" text-anchor="middle">72% of developers use AI tools daily (Stack Overflow 2026)</text>
  <text x="400" y="378" font-family="JetBrains Mono, monospace" font-size="9" fill="#5A5A6E" text-anchor="middle">Stripe ships 1,300 AI-generated pull requests per week</text>
  <text x="400" y="398" font-family="JetBrains Mono, monospace" font-size="9" fill="#5A5A6E" text-anchor="middle">AI-generated content on the web surpassed human content in 2025</text>

  <!-- Bottom insight -->
  <line x1="100" y1="420" x2="700" y2="420" stroke="rgba(0,255,231,0.05)" stroke-width="0.5"/>
  <text x="400" y="445" font-family="JetBrains Mono, monospace" font-size="8" fill="#5A5A6E" text-anchor="middle" letter-spacing="1">
    THE QUESTION IS NO LONGER "SHOULD WE USE AI?" — ITS "HOW DO WE BUILD RESPONSIBLY?"
  </text>

  <circle cx="400" y="470" r="2" fill="#FF006E" filter="url(#glow)"/>
  <text x="400" y="482" font-family="JetBrains Mono, monospace" font-size="7" fill="#5A5A6E" text-anchor="middle" letter-spacing="1">github.com/deb888  ·  Built with Mastra + Groq</text>
</svg>`;

const pngBuffer = await sharp(Buffer.from(svg)).png({ quality: 95 }).toBuffer();
writeFileSync('/tmp/ai-fact.png', pngBuffer);
console.log('Image generated');

const token = process.env.LINKEDIN_ACCESS_TOKEN!;

const reg = await (await fetch('https://api.linkedin.com/rest/images?action=initializeUpload', {
  method: 'POST',
  headers: { Authorization: `Bearer ${token}`, 'X-Restli-Protocol-Version': '2.0.0', 'LinkedIn-Version': '202606', 'Content-Type': 'application/json' },
  body: JSON.stringify({ initializeUploadRequest: { owner: process.env.LINKEDIN_USER_URN } }),
})).json();

await fetch(reg.value.uploadUrl, { method: 'PUT', body: pngBuffer, headers: { 'Content-Type': 'image/png' } });
console.log('Image uploaded:', reg.value.image);

const commentary = [
  'AI wrote 41% of code on GitHub in 2026. Here is what nobody is talking about:',
  '',
  'In 2020, AI-generated code was essentially 0%. By 2023, tools like Copilot pushed it to 22%. Today, with Claude Code, Cursor, OpenCode, and Codex in the mix, AI writes 2 out of every 5 lines committed.',
  '',
  'Stripe ships 1,300 AI-generated PRs every week. GitHub reports 72% of developers now use AI daily. AI-generated content surpassed human-created content on the web in 2025.',
  '',
  'We crossed a threshold — and most of us didnt notice.',
  '',
  'The real conversation should not be about replacing developers. It is about:',
  '\u2022 How do we verify AI-generated code at scale?',
  '\u2022 How do we keep context and architecture integrity?',
  '\u2022 How do we build responsibly when 41% of our codebase writes itself?',
  '',
  'The tools are not slowing down. The frameworks (Mastra, LangGraph, CrewAI) make it easier every week. The question is whether our engineering practices are keeping pace.',
  '',
  'What is your team doing to adapt?',
].join('\n');

console.log('Post length:', commentary.length, 'chars');

const resp = await fetch('https://api.linkedin.com/rest/posts', {
  method: 'POST',
  headers: { Authorization: `Bearer ${token}`, 'X-Restli-Protocol-Version': '2.0.0', 'LinkedIn-Version': '202606', 'Content-Type': 'application/json' },
  body: JSON.stringify({
    author: process.env.LINKEDIN_USER_URN,
    lifecycleState: 'PUBLISHED',
    visibility: 'PUBLIC',
    commentary,
    content: { media: { id: reg.value.image } },
    distribution: { feedDistribution: 'MAIN_FEED', targetEntities: [], thirdPartyDistributionChannels: [] },
  }),
});

const text = await resp.text();
const postId = resp.headers.get('x-restli-id') ?? 'unknown';
console.log('Status:', resp.status);
console.log('Post ID:', postId);

// Now add disclaimer as comment
if (resp.status === 201) {
  console.log('\nAdding disclaimer comment...');
  const commentResp = await fetch(`https://api.linkedin.com/v2/socialActions/${postId}/comments`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      actor: process.env.LINKEDIN_USER_URN,
      message: { text: '\u26a0\ufe0f All AI automation posts on this profile are for study and educational purposes only. Sharing what I build to learn and grow \u2014 not financial or professional advice. \ud83e\udde0\u2728' },
    }),
  });
  const commentText = await commentResp.text();
  console.log('Comment status:', commentResp.status);
  console.log('Comment:', commentText.slice(0, 200));
}
