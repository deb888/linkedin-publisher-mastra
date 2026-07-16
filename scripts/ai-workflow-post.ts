import 'dotenv/config';
import sharp from 'sharp';
import { writeFileSync } from 'fs';

function generateWorkflowSvg(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#07070D"/>
      <stop offset="50%" style="stop-color:#0C0C18"/>
      <stop offset="100%" style="stop-color:#0A0A14"/>
    </linearGradient>
    <linearGradient id="cyanGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" style="stop-color:#00FFE7"/>
      <stop offset="100%" style="stop-color:#00CCB8"/>
    </linearGradient>
    <linearGradient id="pinkGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" style="stop-color:#FF006E"/>
      <stop offset="100%" style="stop-color:#CC0058"/>
    </linearGradient>
    <linearGradient id="yellowGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" style="stop-color:#FFBE0B"/>
      <stop offset="100%" style="stop-color:#E0A800"/>
    </linearGradient>
    <linearGradient id="purpleGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" style="stop-color:#A855F7"/>
      <stop offset="100%" style="stop-color:#7C3AED"/>
    </linearGradient>
    <linearGradient id="greenGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" style="stop-color:#22D3EE"/>
      <stop offset="100%" style="stop-color:#06B6D4"/>
    </linearGradient>
    <filter id="glow">
      <feGaussianBlur stdDeviation="2" result="blur"/>
      <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    <filter id="glowSoft">
      <feGaussianBlur stdDeviation="6" result="blur"/>
      <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>

  <!-- Background -->
  <rect width="800" height="600" rx="12" fill="url(#bg)"/>

  <!-- Grid pattern -->
  <g opacity="0.03">
    ${Array.from({ length: 80 }, (_, i) => `<line x1="${i * 10}" y1="0" x2="${i * 10}" y2="600" stroke="#00FFE7" stroke-width="0.3"/>`).join('')}
    ${Array.from({ length: 60 }, (_, i) => `<line x1="0" y1="${i * 10}" x2="800" y2="${i * 10}" stroke="#00FFE7" stroke-width="0.3"/>`).join('')}
  </g>

  <!-- Border -->
  <rect x="1" y="1" width="798" height="598" rx="12" fill="none" stroke="rgba(0,255,231,0.1)" stroke-width="1"/>

  <!-- Corner accents -->
  <path d="M20 40 L20 20 L40 20" stroke="#00FFE7" stroke-width="1.5" fill="none" opacity="0.4"/>
  <path d="M780 40 L780 20 L760 20" stroke="#FF006E" stroke-width="1.5" fill="none" opacity="0.4"/>
  <path d="M20 560 L20 580 L40 580" stroke="#00FFE7" stroke-width="1.5" fill="none" opacity="0.4"/>
  <path d="M780 560 L780 580 L760 580" stroke="#FF006E" stroke-width="1.5" fill="none" opacity="0.4"/>

  <!-- Header -->
  <rect x="0" y="0" width="800" height="60" fill="rgba(0,255,231,0.02)"/>
  <text x="400" y="28" font-family="Orbitron, monospace" font-size="12" fill="#00FFE7" text-anchor="middle" letter-spacing="3" filter="url(#glow)">
    ◆  AI TOOL STACK FOR OPEN-SOURCE DEVELOPERS  ◆
  </text>
  <text x="400" y="48" font-family="JetBrains Mono, monospace" font-size="9" fill="#5A5A6E" text-anchor="middle" letter-spacing="2">
    2026 EDITION  ·  BEYOND CLAUDE &amp; COPILOT  ·  THE FULL WORKFLOW
  </text>
  <line x1="40" y1="60" x2="760" y2="60" stroke="rgba(0,255,231,0.06)" stroke-width="0.5"/>

  <!-- Layer 1: Code Generation -->
  <text x="40" y="100" font-family="JetBrains Mono, monospace" font-size="8" fill="#FF006E" letter-spacing="2">LAYER 1</text>
  <text x="40" y="118" font-family="Orbitron, monospace" font-size="13" fill="#E8E8EE" font-weight="700">
    <tspan fill="#FF006E">▸</tspan>  CODE GENERATION
  </text>

  <!-- Claude Code -->
  <rect x="40" y="132" width="140" height="56" rx="4" fill="rgba(0,255,231,0.03)" stroke="rgba(0,255,231,0.08)" stroke-width="0.5"/>
  <text x="50" y="152" font-family="JetBrains Mono, monospace" font-size="12" font-weight="700" fill="#00FFE7">Claude Code</text>
  <text x="50" y="168" font-family="JetBrains Mono, monospace" font-size="7" fill="#5A5A6E">Terminal-native · Repo-level</text>
  <text x="50" y="182" font-family="JetBrains Mono, monospace" font-size="7" fill="#FFBE0B">★ Best for complex refactors</text>

  <!-- Cursor -->
  <rect x="190" y="132" width="140" height="56" rx="4" fill="rgba(0,255,231,0.03)" stroke="rgba(0,255,231,0.08)" stroke-width="0.5"/>
  <text x="200" y="152" font-family="JetBrains Mono, monospace" font-size="12" font-weight="700" fill="#00FFE7">Cursor</text>
  <text x="200" y="168" font-family="JetBrains Mono, monospace" font-size="7" fill="#5A5A6E">AI-native IDE · Agent mode</text>
  <text x="200" y="182" font-family="JetBrains Mono, monospace" font-size="7" fill="#FFBE0B">★ Best for daily coding</text>

  <!-- OpenCode -->
  <rect x="340" y="132" width="140" height="56" rx="4" fill="rgba(0,255,231,0.03)" stroke="rgba(0,255,231,0.08)" stroke-width="0.5"/>
  <text x="350" y="152" font-family="JetBrains Mono, monospace" font-size="12" font-weight="700" fill="#00FFE7">OpenCode</text>
  <text x="350" y="168" font-family="JetBrains Mono, monospace" font-size="7" fill="#5A5A6E">OSS · Multi-model · LSP</text>
  <text x="350" y="182" font-family="JetBrains Mono, monospace" font-size="7" fill="#FFBE0B">★ Best for vendor freedom</text>

  <!-- Aider -->
  <rect x="490" y="132" width="140" height="56" rx="4" fill="rgba(0,255,231,0.03)" stroke="rgba(0,255,231,0.08)" stroke-width="0.5"/>
  <text x="500" y="152" font-family="JetBrains Mono, monospace" font-size="12" font-weight="700" fill="#00FFE7">Aider</text>
  <text x="500" y="168" font-family="JetBrains Mono, monospace" font-size="7" fill="#5A5A6E">OSS · Git-aware · Map &amp; refactor</text>
  <text x="500" y="182" font-family="JetBrains Mono, monospace" font-size="7" fill="#FFBE0B">★ Best for repo refactoring</text>

  <!-- Cline -->
  <rect x="640" y="132" width="120" height="56" rx="4" fill="rgba(0,255,231,0.03)" stroke="rgba(0,255,231,0.08)" stroke-width="0.5"/>
  <text x="650" y="152" font-family="JetBrains Mono, monospace" font-size="12" font-weight="700" fill="#00FFE7">Cline</text>
  <text x="650" y="168" font-family="JetBrains Mono, monospace" font-size="7" fill="#5A5A6E">VS Code · MCP · Free</text>
  <text x="650" y="182" font-family="JetBrains Mono, monospace" font-size="7" fill="#FFBE0B">★ Best free option</text>

  <!-- Layer 2: Agent Orchestration -->
  <text x="40" y="220" font-family="JetBrains Mono, monospace" font-size="8" fill="#A855F7" letter-spacing="2">LAYER 2</text>
  <text x="40" y="238" font-family="Orbitron, monospace" font-size="13" fill="#E8E8EE" font-weight="700">
    <tspan fill="#A855F7">▸</tspan>  AGENT ORCHESTRATION
  </text>

  <!-- Mastra -->
  <rect x="40" y="252" width="140" height="56" rx="4" fill="rgba(168,85,247,0.03)" stroke="rgba(168,85,247,0.08)" stroke-width="0.5"/>
  <text x="50" y="272" font-family="JetBrains Mono, monospace" font-size="12" font-weight="700" fill="#A855F7">Mastra</text>
  <text x="50" y="288" font-family="JetBrains Mono, monospace" font-size="7" fill="#5A5A6E">TypeScript · Workflows</text>
  <text x="50" y="302" font-family="JetBrains Mono, monospace" font-size="7" fill="#FFBE0B">★ Best for TS devs</text>

  <!-- LangGraph -->
  <rect x="190" y="252" width="140" height="56" rx="4" fill="rgba(168,85,247,0.03)" stroke="rgba(168,85,247,0.08)" stroke-width="0.5"/>
  <text x="200" y="272" font-family="JetBrains Mono, monospace" font-size="12" font-weight="700" fill="#A855F7">LangGraph</text>
  <text x="200" y="288" font-family="JetBrains Mono, monospace" font-size="7" fill="#5A5A6E">Stateful graphs · Python/TS</text>
  <text x="200" y="302" font-family="JetBrains Mono, monospace" font-size="7" fill="#FFBE0B">★ Best for stateful agents</text>

  <!-- CrewAI -->
  <rect x="340" y="252" width="140" height="56" rx="4" fill="rgba(168,85,247,0.03)" stroke="rgba(168,85,247,0.08)" stroke-width="0.5"/>
  <text x="350" y="272" font-family="JetBrains Mono, monospace" font-size="12" font-weight="700" fill="#A855F7">CrewAI</text>
  <text x="350" y="288" font-family="JetBrains Mono, monospace" font-size="7" fill="#5A5A6E">Role-based · Multi-agent</text>
  <text x="350" y="302" font-family="JetBrains Mono, monospace" font-size="7" fill="#FFBE0B">★ Best for team simulation</text>

  <!-- n8n -->
  <rect x="490" y="252" width="140" height="56" rx="4" fill="rgba(168,85,247,0.03)" stroke="rgba(168,85,247,0.08)" stroke-width="0.5"/>
  <text x="500" y="272" font-family="JetBrains Mono, monospace" font-size="12" font-weight="700" fill="#A855F7">n8n</text>
  <text x="500" y="288" font-family="JetBrains Mono, monospace" font-size="7" fill="#5A5A6E">Visual · 400+ integrations</text>
  <text x="500" y="302" font-family="JetBrains Mono, monospace" font-size="7" fill="#FFBE0B">★ Best for visual workflows</text>

  <!-- OpenClaw -->
  <rect x="640" y="252" width="120" height="56" rx="4" fill="rgba(168,85,247,0.03)" stroke="rgba(168,85,247,0.08)" stroke-width="0.5"/>
  <text x="650" y="272" font-family="JetBrains Mono, monospace" font-size="12" font-weight="700" fill="#A855F7">OpenClaw</text>
  <text x="650" y="288" font-family="JetBrains Mono, monospace" font-size="7" fill="#5A5A6E">280k ☆ · MIT</text>
  <text x="650" y="302" font-family="JetBrains Mono, monospace" font-size="7" fill="#FFBE0B">★ Best for automation</text>

  <!-- Layer 3: CI & Automation -->
  <text x="40" y="340" font-family="JetBrains Mono, monospace" font-size="8" fill="#FFBE0B" letter-spacing="2">LAYER 3</text>
  <text x="40" y="358" font-family="Orbitron, monospace" font-size="13" fill="#E8E8EE" font-weight="700">
    <tspan fill="#FFBE0B">▸</tspan>  CI, REVIEW &amp; DEPLOYMENT
  </text>

  <rect x="40" y="372" width="140" height="56" rx="4" fill="rgba(255,190,11,0.03)" stroke="rgba(255,190,11,0.08)" stroke-width="0.5"/>
  <text x="50" y="392" font-family="JetBrains Mono, monospace" font-size="12" font-weight="700" fill="#FFBE0B">OpenHands</text>
  <text x="50" y="408" font-family="JetBrains Mono, monospace" font-size="7" fill="#5A5A6E">Autonomous SDLC agent</text>
  <text x="50" y="422" font-family="JetBrains Mono, monospace" font-size="7" fill="#FFBE0B">★ Fix bugs → PRs</text>

  <rect x="190" y="372" width="140" height="56" rx="4" fill="rgba(255,190,11,0.03)" stroke="rgba(255,190,11,0.08)" stroke-width="0.5"/>
  <text x="200" y="392" font-family="JetBrains Mono, monospace" font-size="12" font-weight="700" fill="#FFBE0B">CodeRabbit</text>
  <text x="200" y="408" font-family="JetBrains Mono, monospace" font-size="7" fill="#5A5A6E">AI code review · PRs</text>
  <text x="200" y="422" font-family="JetBrains Mono, monospace" font-size="7" fill="#FFBE0B">★ Catch issues before merge</text>

  <rect x="340" y="372" width="140" height="56" rx="4" fill="rgba(255,190,11,0.03)" stroke="rgba(255,190,11,0.08)" stroke-width="0.5"/>
  <text x="350" y="392" font-family="JetBrains Mono, monospace" font-size="12" font-weight="700" fill="#FFBE0B">Sweep AI</text>
  <text x="350" y="408" font-family="JetBrains Mono, monospace" font-size="7" fill="#5A5A6E">Issue → PR automation</text>
  <text x="350" y="422" font-family="JetBrains Mono, monospace" font-size="7" fill="#FFBE0B">★ Turn issues into PRs</text>

  <rect x="490" y="372" width="140" height="56" rx="4" fill="rgba(255,190,11,0.03)" stroke="rgba(255,190,11,0.08)" stroke-width="0.5"/>
  <text x="500" y="392" font-family="JetBrains Mono, monospace" font-size="12" font-weight="700" fill="#FFBE0B">Qodo</text>
  <text x="500" y="408" font-family="JetBrains Mono, monospace" font-size="7" fill="#5A5A6E">Test generation · Coverage</text>
  <text x="500" y="422" font-family="JetBrains Mono, monospace" font-size="7" fill="#FFBE0B">★ Auto-generate tests</text>

  <rect x="640" y="372" width="120" height="56" rx="4" fill="rgba(255,190,11,0.03)" stroke="rgba(255,190,11,0.08)" stroke-width="0.5"/>
  <text x="650" y="392" font-family="JetBrains Mono, monospace" font-size="12" font-weight="700" fill="#FFBE0B">SuperNinja</text>
  <text x="650" y="408" font-family="JetBrains Mono, monospace" font-size="7" fill="#5A5A6E">GitHub MCP agent</text>
  <text x="650" y="422" font-family="JetBrains Mono, monospace" font-size="7" fill="#FFBE0B">★ Manage lifecycle</text>

  <!-- Layer 4: Models & Infrastructure -->
  <text x="40" y="460" font-family="JetBrains Mono, monospace" font-size="8" fill="#22D3EE" letter-spacing="2">LAYER 4</text>
  <text x="40" y="478" font-family="Orbitron, monospace" font-size="13" fill="#E8E8EE" font-weight="700">
    <tspan fill="#22D3EE">▸</tspan>  MODELS &amp; INFRASTRUCTURE
  </text>

  <rect x="40" y="492" width="140" height="56" rx="4" fill="rgba(34,211,238,0.03)" stroke="rgba(34,211,238,0.08)" stroke-width="0.5"/>
  <text x="50" y="512" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700" fill="#22D3EE">Ollama</text>
  <text x="50" y="528" font-family="JetBrains Mono, monospace" font-size="7" fill="#5A5A6E">Local models · Air-gap</text>
  <text x="50" y="542" font-family="JetBrains Mono, monospace" font-size="7" fill="#22D3EE">★ Run LLMs locally</text>

  <rect x="190" y="492" width="140" height="56" rx="4" fill="rgba(34,211,238,0.03)" stroke="rgba(34,211,238,0.08)" stroke-width="0.5"/>
  <text x="200" y="512" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700" fill="#22D3EE">OpenRouter</text>
  <text x="200" y="528" font-family="JetBrains Mono, monospace" font-size="7" fill="#5A5A6E">Multi-provider gateway</text>
  <text x="200" y="542" font-family="JetBrains Mono, monospace" font-size="7" fill="#22D3EE">★ Switch models freely</text>

  <rect x="340" y="492" width="140" height="56" rx="4" fill="rgba(34,211,238,0.03)" stroke="rgba(34,211,238,0.08)" stroke-width="0.5"/>
  <text x="350" y="512" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700" fill="#22D3EE">Groq</text>
  <text x="350" y="528" font-family="JetBrains Mono, monospace" font-size="7" fill="#5A5A6E">Fast inference · Free tier</text>
  <text x="350" y="542" font-family="JetBrains Mono, monospace" font-size="7" fill="#22D3EE">★ Blazing fast inference</text>

  <rect x="490" y="492" width="140" height="56" rx="4" fill="rgba(34,211,238,0.03)" stroke="rgba(34,211,238,0.08)" stroke-width="0.5"/>
  <text x="500" y="512" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700" fill="#22D3EE">DeepSeek / Qwen</text>
  <text x="500" y="528" font-family="JetBrains Mono, monospace" font-size="7" fill="#5A5A6E">Open-weight · GPT-class</text>
  <text x="500" y="542" font-family="JetBrains Mono, monospace" font-size="7" fill="#22D3EE">★ Budget-friendly models</text>

  <rect x="640" y="492" width="120" height="56" rx="4" fill="rgba(34,211,238,0.03)" stroke="rgba(34,211,238,0.08)" stroke-width="0.5"/>
  <text x="650" y="512" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700" fill="#22D3EE">MCP Hub</text>
  <text x="650" y="528" font-family="JetBrains Mono, monospace" font-size="7" fill="#5A5A6E">Standardized integrations</text>
  <text x="650" y="542" font-family="JetBrains Mono, monospace" font-size="7" fill="#22D3EE">★ Plug once, use anywhere</text>

  <!-- Footer -->
  <line x1="40" y1="575" x2="760" y2="575" stroke="rgba(0,255,231,0.06)" stroke-width="0.5"/>
  <text x="400" y="590" font-family="JetBrains Mono, monospace" font-size="8" fill="#5A5A6E" text-anchor="middle" letter-spacing="1">
    github.com/deb888  ·  Built with Mastra + Groq  ·  AI-Powered Content Pipeline
  </text>
</svg>`;
}

async function main() {
  console.log('🎨 Generating workflow SVG...');
  const svg = generateWorkflowSvg();
  const pngBuffer = await sharp(Buffer.from(svg)).png({ quality: 95 }).toBuffer();

  writeFileSync('/tmp/workflow-stack.png', pngBuffer);
  console.log('   Saved to /tmp/workflow-stack.png\n');

  // Upload to LinkedIn
  console.log('📤 Uploading image to LinkedIn...');
  const token = process.env.LINKEDIN_ACCESS_TOKEN!;

  const registerResp = await fetch('https://api.linkedin.com/rest/images?action=initializeUpload', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'X-Restli-Protocol-Version': '2.0.0',
      'LinkedIn-Version': '202606',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      initializeUploadRequest: { owner: process.env.LINKEDIN_USER_URN },
    }),
  });

  if (!registerResp.ok) throw new Error(`Register error: ${await registerResp.text()}`);
  const regData = (await registerResp.json()) as { value?: { uploadUrl?: string; image?: string } };

  const uploadResp = await fetch(regData!.value!.uploadUrl!, {
    method: 'PUT',
    body: pngBuffer,
    headers: { 'Content-Type': 'image/png' },
  });
  if (!uploadResp.ok) throw new Error(`Upload error: ${uploadResp.status}`);

  const imageUrn = regData!.value!.image!;
  console.log(`   Image URN: ${imageUrn}\n`);

  // Post content
  const postContent = `🚀 Beyond Claude & Copilot — The Full AI Dev Stack for Open-Source in 2026

Most developers still lean on just 1-2 AI tools. But the real power comes from layering them across your entire workflow:

🟡 LAYER 1 — CODE GENERATION
Choose your primary coding agent based on the job:
• Claude Code → Complex repo refactors, multi-file changes
• Cursor → Daily in-editor coding with agent mode
• OpenCode (160k ★) → OSS, multi-model, LSP-integrated
• Aider → Git-aware terminal refactoring
• Cline → Free VS Code agent with MCP support

🟣 LAYER 2 — AGENT ORCHESTRATION
Chain agents into automated pipelines:
• Mastra → TypeScript-native workflows (what built this post!)
• LangGraph → Stateful agent graphs
• CrewAI → Role-based multi-agent teams
• n8n → Visual workflow builder, 400+ integrations
• OpenClaw (280k ★) → Local-first autonomous agents

🟡 LAYER 3 — CI, REVIEW & DEPLOYMENT
Automate the boring parts of OSS maintenance:
• OpenHands → Autonomous fix → PR pipeline
• CodeRabbit → AI code review on every PR
• Sweep AI → Turn issues into pull requests
• Qodo → Auto-generated tests
• SuperNinja → GitHub lifecycle agent

🔵 LAYER 4 — MODELS & INFRASTRUCTURE
The foundation layer:
• Ollama → Run models locally, no data leaks
• OpenRouter → One API, 300+ models
• Groq → 500 tok/s inference on free tier
• DeepSeek / Qwen → Open-weight GPT-class models
• MCP → Standardized tool integrations (the new USB-C for AI)

💡 The Stack That Built This Post:
Mastra workflow → Groq inference (llama-3.3-70b) → LinkedIn API → SVG/Sharp graphics pipeline

⚡ Key insight from Stripe's Minions project (1,300 AI PRs/week): The big gains don't come from one tool. They come from building a harness — deterministic workflows that give AI creativity a safe container to run in.

What does YOUR AI dev stack look like? 🛠️

--
🤖 This is an AI-generated automated post.`;

  const body = {
    author: process.env.LINKEDIN_USER_URN,
    lifecycleState: 'PUBLISHED',
    visibility: 'PUBLIC',
    commentary: postContent,
    content: { media: { id: imageUrn } },
    distribution: {
      feedDistribution: 'MAIN_FEED',
      targetEntities: [],
      thirdPartyDistributionChannels: [],
    },
  };

  console.log('📝 Post content:\n' + '─'.repeat(60));
  console.log(postContent.slice(0, 400) + '...\n');
  console.log('─'.repeat(60) + '\n');

  console.log('📤 Publishing...');
  const resp = await fetch('https://api.linkedin.com/rest/posts', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'X-Restli-Protocol-Version': '2.0.0',
      'LinkedIn-Version': '202606',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!resp.ok) {
    const err = await resp.text().catch(() => 'unknown');
    throw new Error(`LinkedIn post error (${resp.status}): ${err}`);
  }

  const postId = resp.headers.get('x-restli-id') ?? 'unknown';
  console.log(`✅ Published! Post ID: ${postId}`);
}

main().catch(e => {
  console.error('❌', e);
  process.exit(1);
});
