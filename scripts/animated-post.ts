import 'dotenv/config';
import { writeFileSync, mkdirSync, existsSync } from 'fs';
import sharp from 'sharp';
import GIFEncoder from 'gif-encoder-2';
import { createCanvas, loadImage } from 'canvas';

const W = 800, H = 500;
const FRAMES_DIR = '/tmp/ani-frames';

if (!existsSync(FRAMES_DIR)) mkdirSync(FRAMES_DIR, { recursive: true });

function frameSVG(step: number): string {
  const show = (n: number) => step >= n;
  const opacity = (n: number) => show(n) ? '1' : '0';
  const translate = (n: number) => show(n) ? '0' : '20';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <radialGradient id="bg" cx="50%" cy="50%" r="75%">
      <stop offset="0%" style="stop-color:#0C0C1A"/>
      <stop offset="100%" style="stop-color:#06060D"/>
    </radialGradient>
    <linearGradient id="cyanPink" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" style="stop-color:#00FFE7"/>
      <stop offset="100%" style="stop-color:#FF006E"/>
    </linearGradient>
    <linearGradient id="barGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" style="stop-color:#00FFE7"/>
      <stop offset="60%" style="stop-color:#A855F7"/>
      <stop offset="100%" style="stop-color:#FF006E"/>
    </linearGradient>
    <filter id="glow"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <filter id="glowS"><feGaussianBlur stdDeviation="8" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>

  <rect width="${W}" height="${H}" rx="12" fill="url(#bg)"/>

  <!-- Grid -->
  <g opacity="0.015">
    ${[100,200,300,400].map(y => `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="#00FFE7" stroke-width="0.3"/>`).join('')}
    ${[200,400,600].map(x => `<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="#00FFE7" stroke-width="0.3"/>`).join('')}
  </g>

  <rect x="1" y="1" width="${W-2}" height="${H-2}" rx="12" fill="none" stroke="rgba(0,255,231,0.08)" stroke-width="1"/>
  <path d="M20 35 L20 20 L35 20" stroke="#00FFE7" stroke-width="1.5" fill="none" opacity="0.25"/>
  <path d="M780 35 L780 20 L765 20" stroke="#FF006E" stroke-width="1.5" fill="none" opacity="0.25"/>
  <path d="M20 465 L20 480 L35 480" stroke="#00FFE7" stroke-width="1.5" fill="none" opacity="0.25"/>
  <path d="M780 465 L780 480 L765 480" stroke="#FF006E" stroke-width="1.5" fill="none" opacity="0.25"/>

  <!-- Header -->
  <rect x="0" y="0" width="${W}" height="46" fill="rgba(0,255,231,0.012)"/>
  <circle cx="18" cy="23" r="2.5" fill="#00FFE7" filter="url(#glow)"/>
  <text x="28" y="26" font-family="JetBrains Mono, monospace" font-size="8" fill="#00FFE7" letter-spacing="2">AI LANDSCAPE 2026</text>

  <!-- Pulse dots -->
  <circle cx="770" cy="23" r="2" fill="#FF006E" opacity="${show(1) ? '0.8' : '0'}">
    <animate attributeName="opacity" values="0.8;0.2;0.8" dur="2s" repeatCount="indefinite"/>
  </circle>

  <!-- Title -->
  <text x="400" y="90" font-family="Orbitron, monospace" font-size="22" font-weight="900" fill="#E8E8EE" text-anchor="middle" letter-spacing="3" opacity="${opacity(1)}">
    <tspan fill="url(#cyanPink)">AI</tspan> IS EATING THE CODEBASE
  </text>
  <text x="400" y="115" font-family="JetBrains Mono, monospace" font-size="10" fill="#5A5A6E" text-anchor="middle" letter-spacing="4" opacity="${opacity(1)}">
    THE STATISTICS THAT DEFINE 2026
  </text>

  <!-- Stat 1: 41% -->
  <g opacity="${opacity(2)}" transform="translate(0, ${translate(2)})">
    <rect x="80" y="150" width="640" height="56" rx="6" fill="rgba(0,255,231,0.02)" stroke="rgba(0,255,231,0.06)" stroke-width="0.5"/>
    <text x="100" y="184" font-family="Orbitron, monospace" font-size="32" font-weight="900" fill="#00FFE7" filter="url(#glowS)">41%</text>
    <text x="160" y="184" font-family="JetBrains Mono, monospace" font-size="13" fill="#E8E8EE">of code on GitHub is now AI-generated</text>
    <text x="680" y="184" font-family="JetBrains Mono, monospace" font-size="9" fill="#5A5A6E" text-anchor="end">⬆ from 0% in 2020</text>
  </g>

  <!-- Bar chart -->
  <g opacity="${opacity(3)}">
    <rect x="100" y="230" width="170" height="22" rx="3" fill="rgba(0,255,231,0.03)" stroke="rgba(0,255,231,0.06)" stroke-width="0.5"/>
    <rect x="100" y="230" width="60" height="22" rx="3" fill="#00FFE7" opacity="0.3"/>
    <text x="110" y="244" font-family="JetBrains Mono, monospace" font-size="10" fill="#E8E8EE">2020</text>
    <text x="250" y="244" font-family="JetBrains Mono, monospace" font-size="10" fill="#5A5A6E" text-anchor="end">0%</text>

    <rect x="290" y="230" width="170" height="22" rx="3" fill="rgba(0,255,231,0.03)" stroke="rgba(0,255,231,0.06)" stroke-width="0.5"/>
    <rect x="290" y="230" width="150" height="22" rx="3" fill="#A855F7" opacity="0.3"/>
    <text x="300" y="244" font-family="JetBrains Mono, monospace" font-size="10" fill="#E8E8EE">2023</text>
    <text x="440" y="244" font-family="JetBrains Mono, monospace" font-size="10" fill="#5A5A6E" text-anchor="end">22%</text>

    <rect x="480" y="230" width="220" height="22" rx="3" fill="rgba(255,0,110,0.03)" stroke="rgba(255,0,110,0.08)" stroke-width="0.5"/>
    <rect x="480" y="230" width="220" height="22" rx="3" fill="url(#barGrad)" opacity="0.45"/>
    <text x="490" y="244" font-family="JetBrains Mono, monospace" font-size="10" fill="#E8E8EE">2026</text>
    <text x="680" y="244" font-family="JetBrains Mono, monospace" font-size="10" fill="#FFBE0B" text-anchor="end">41%</text>
  </g>

  <!-- Stat 2: Stripe -->
  <g opacity="${opacity(4)}" transform="translate(0, ${translate(4)})">
    <line x1="80" y1="280" x2="720" y2="280" stroke="rgba(0,255,231,0.04)" stroke-width="0.5"/>
    <text x="100" y="310" font-family="Orbitron, monospace" font-size="20" font-weight="900" fill="#FFBE0B">1,300</text>
    <text x="200" y="310" font-family="JetBrains Mono, monospace" font-size="12" fill="#E8E8EE">AI-generated PRs per week</text>
    <text x="680" y="310" font-family="JetBrains Mono, monospace" font-size="9" fill="#5A5A6E" text-anchor="end">@ Stripe</text>
  </g>

  <!-- Stat 3: 72% -->
  <g opacity="${opacity(5)}" transform="translate(0, ${translate(5)})">
    <text x="100" y="345" font-family="Orbitron, monospace" font-size="20" font-weight="900" fill="#FF006E">72%</text>
    <text x="200" y="345" font-family="JetBrains Mono, monospace" font-size="12" fill="#E8E8EE">of developers use AI tools daily</text>
    <text x="680" y="345" font-family="JetBrains Mono, monospace" font-size="9" fill="#5A5A6E" text-anchor="end">Stack Overflow 2026</text>
  </g>

  <!-- Final message -->
  <g opacity="${opacity(6)}" transform="translate(0, ${translate(6)})">
    <line x1="80" y1="370" x2="720" y2="370" stroke="rgba(0,255,231,0.04)" stroke-width="0.5"/>
    <text x="400" y="400" font-family="JetBrains Mono, monospace" font-size="11" fill="#5A5A6E" text-anchor="middle" letter-spacing="1">
      THE QUESTION IS NOT "SHOULD WE USE AI?" — ITS "HOW DO WE BUILD RESPONSIBLY?"
    </text>
    <circle cx="400" cy="425" r="2" fill="#00FFE7" filter="url(#glow)"/>
    <text x="400" y="442" font-family="JetBrains Mono, monospace" font-size="7" fill="#5A5A6E" text-anchor="middle" letter-spacing="1">github.com/deb888  ·  Built with Mastra + Groq</text>
  </g>
</svg>`;
}

const TOTAL_FRAMES = 7;

console.log('Rendering frames...');
for (let i = 1; i <= TOTAL_FRAMES; i++) {
  const svg = frameSVG(i);
  const png = await sharp(Buffer.from(svg)).png().toBuffer();
  writeFileSync(`${FRAMES_DIR}/frame-${i}.png`, png);
  console.log(`  Frame ${i}/${TOTAL_FRAMES}`);
}

console.log('Creating GIF...');
const { createCanvas: cc, loadImage: li } = await import('canvas');
const canvas = cc(W, H);
const ctx = canvas.getContext('2d');

const encoder = new GIFEncoder(W, H);
encoder.setDelay(1800);
encoder.setRepeat(0);
encoder.start();

for (let i = 1; i <= TOTAL_FRAMES; i++) {
  const img = await li(`${FRAMES_DIR}/frame-${i}.png`);
  ctx.clearRect(0, 0, W, H);
  ctx.drawImage(img, 0, 0, W, H);
  encoder.addFrame(ctx);
  // Last frame holds longer
  if (i === TOTAL_FRAMES) {
    encoder.setDelay(4000);
    encoder.addFrame(ctx);
  }
}

encoder.finish();
const gifBuffer = encoder.out.getData();
writeFileSync('/tmp/ai-animated.gif', gifBuffer);
console.log(`GIF created: ${(gifBuffer.length / 1024).toFixed(0)}KB`);

// Upload to LinkedIn
console.log('\nUploading GIF to LinkedIn...');
const token = process.env.LINKEDIN_ACCESS_TOKEN!;

const reg = await (await fetch('https://api.linkedin.com/rest/images?action=initializeUpload', {
  method: 'POST',
  headers: { Authorization: `Bearer ${token}`, 'X-Restli-Protocol-Version': '2.0.0', 'LinkedIn-Version': '202606', 'Content-Type': 'application/json' },
  body: JSON.stringify({ initializeUploadRequest: { owner: process.env.LINKEDIN_USER_URN } }),
})).json();

await fetch(reg.value.uploadUrl, { method: 'PUT', body: gifBuffer, headers: { 'Content-Type': 'image/gif' } });
console.log('Uploaded:', reg.value.image);

const commentary = [
  'The numbers that define AI in 2026:',
  '',
  '41% of code on GitHub is now AI-generated.',
  'Stripe ships 1,300 AI pull requests every week.',
  '72% of developers use AI tools daily.',
  '',
  'In 2020 this number was zero. In 2023 it was 22%. Now it is 41% and climbing fast.',
  '',
  'This is not a trend — it is a transformation that happened while most of us were focused on the day job.',
  '',
  'The real questions we should be asking:',
  'How do we verify AI-generated code at scale?',
  'How do we keep architecture integrity when 2 out of 5 lines are written by a model?',
  'How do we build responsibly when the pace of change is exponential?',
  '',
  'The tools (Mastra, LangGraph, CrewAI, OpenCode) are making it easier every week to build AI-powered workflows. The bottleneck is no longer the technology — it is our engineering practices.',
  '',
  'What is your team doing to adapt?',
].join('\n');

console.log(`\nPost length: ${commentary.length} chars`);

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

// Add disclaimer comment
if (resp.status === 201) {
  console.log('\nAdding disclaimer comment...');
  const cr = await fetch(`https://api.linkedin.com/v2/socialActions/${postId}/comments`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      actor: process.env.LINKEDIN_USER_URN,
      message: { text: '\u26a0\ufe0f All AI automation posts on this profile are for study and educational purposes only. Sharing what I build to learn and grow \u2014 not financial or professional advice. \ud83e\udde0\u2728' },
    }),
  });
  const ct = await cr.text();
  console.log('Comment status:', cr.status);
}
