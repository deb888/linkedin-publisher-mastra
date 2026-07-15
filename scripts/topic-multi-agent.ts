import 'dotenv/config';
import { writeFileSync, mkdirSync, existsSync } from 'fs';
import sharp from 'sharp';
import GIFEncoder from 'gif-encoder-2';
import { createCanvas, loadImage } from 'canvas';

const W = 800, H = 500;
const FRAMES_DIR = '/tmp/ani-frames-multiagent';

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
    <linearGradient id="bluePurple" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" style="stop-color:#3B82F6"/>
      <stop offset="100%" style="stop-color:#A855F7"/>
    </linearGradient>
    <linearGradient id="cyanGreen" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" style="stop-color:#06B6D4"/>
      <stop offset="100%" style="stop-color:#10B981"/>
    </linearGradient>
    <filter id="glow"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>

  <rect width="${W}" height="${H}" rx="12" fill="url(#bg)"/>
  <g opacity="0.015">
    ${[100,200,300,400].map(y => `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="#3B82F6" stroke-width="0.3"/>`).join('')}
    ${[200,400,600].map(x => `<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="#3B82F6" stroke-width="0.3"/>`).join('')}
  </g>
  <rect x="1" y="1" width="${W-2}" height="${H-2}" rx="12" fill="none" stroke="rgba(59,130,246,0.08)" stroke-width="1"/>

  <rect x="0" y="0" width="${W}" height="46" fill="rgba(59,130,246,0.012)"/>
  <circle cx="18" cy="23" r="2.5" fill="#3B82F6" filter="url(#glow)"/>
  <text x="28" y="26" font-family="JetBrains Mono, monospace" font-size="8" fill="#3B82F6" letter-spacing="2">MULTI-AGENT</text>
  <circle cx="770" cy="23" r="2" fill="#A855F7" opacity="${show(1) ? '0.8' : '0'}"><animate attributeName="opacity" values="0.8;0.2;0.8" dur="2s" repeatCount="indefinite"/></circle>

  <text x="400" y="90" font-family="Orbitron, monospace" font-size="22" font-weight="900" fill="#E8E8EE" text-anchor="middle" letter-spacing="2" opacity="${opacity(1)}">
    <tspan fill="url(#bluePurple)">MULTI-AGENT</tspan> ORCHESTRATION
  </text>
  <text x="400" y="115" font-family="JetBrains Mono, monospace" font-size="10" fill="#5A5A6E" text-anchor="middle" letter-spacing="3" opacity="${opacity(1)}">
    PATTERNS THAT SCALE
  </text>

  <g opacity="${opacity(2)}" transform="translate(0, ${translate(2)})">
    <text x="400" y="150" font-family="Orbitron, monospace" font-size="14" font-weight="900" fill="#3B82F6" text-anchor="middle">4 CANONICAL PATTERNS</text>
    <g font-family="JetBrains Mono, monospace" font-size="9" fill="#E8E8EE">
      <rect x="40" y="165" width="170" height="110" rx="6" fill="rgba(59,130,246,0.03)" stroke="rgba(59,130,246,0.06)" stroke-width="0.5"/>
      <text x="125" y="185" font-size="11" font-weight="900" fill="#3B82F6" text-anchor="middle">SEQUENTIAL</text>
      <text x="125" y="200" font-size="8" fill="#E8E8EE" text-anchor="middle">A → B → C</text>
      <text x="125" y="212" font-size="7" fill="#5A5A6E" text-anchor="middle">Pipeline</text>
      <text x="125" y="220" font-size="7" fill="#5A5A6E" text-anchor="middle">Deterministic</text>
      <text x="125" y="230" font-size="7" fill="#5A5A6E" text-anchor="middle">flow</text>
      <text x="125" y="245" font-size="7" fill="#3B82F6" text-anchor="middle">RAG → Summarize → Format</text>
      <text x="125" y="255" font-size="7" fill="#5A5A6E" text-anchor="middle">Latency: additive</text>

      <rect x="230" y="165" width="170" height="110" rx="6" fill="rgba(168,85,247,0.03)" stroke="rgba(168,85,247,0.06)" stroke-width="0.5"/>
      <text x="315" y="185" font-size="11" font-weight="900" fill="#A855F7" text-anchor="middle">PARALLEL</text>
      <text x="315" y="200" font-size="8" fill="#E8E8EE" text-anchor="middle">A | B | C</text>
      <text x="315" y="212" font-size="7" fill="#5A5A6E" text-anchor="middle">Fan-out /</text>
      <text x="315" y="220" font-size="7" fill="#5A5A6E" text-anchor="middle">fan-in</text>
      <text x="315" y="230" font-size="7" fill="#5A5A6E" text-anchor="middle">Independent</text>
      <text x="315" y="245" font-size="7" fill="#A855F7" text-anchor="middle">Multi-tool call</text>
      <text x="315" y="255" font-size="7" fill="#5A5A6E" text-anchor="middle">Latency: max</text>

      <rect x="420" y="165" width="170" height="110" rx="6" fill="rgba(6,182,212,0.03)" stroke="rgba(6,182,212,0.06)" stroke-width="0.5"/>
      <text x="505" y="185" font-size="11" font-weight="900" fill="#06B6D4" text-anchor="middle">ROUTING</text>
      <text x="505" y="200" font-size="8" fill="#E8E8EE" text-anchor="middle">Intent →</text>
      <text x="505" y="208" font-size="8" fill="#E8E8EE" text-anchor="middle">Specialist</text>
      <text x="505" y="220" font-size="7" fill="#5A5A6E" text-anchor="middle">Dynamic</text>
      <text x="505" y="230" font-size="7" fill="#5A5A6E" text-anchor="middle">dispatch</text>
      <text x="505" y="245" font-size="7" fill="#06B6D4" text-anchor="middle">Support → Billing → Tech</text>
      <text x="505" y="255" font-size="7" fill="#5A5A6E" text-anchor="middle">Latency: single</text>

      <rect x="610" y="165" width="170" height="110" rx="6" fill="rgba(16,185,129,0.03)" stroke="rgba(16,185,129,0.06)" stroke-width="0.5"/>
      <text x="695" y="185" font-size="11" font-weight="900" fill="#10B981" text-anchor="middle">GRAPH</text>
      <text x="695" y="200" font-size="8" fill="#E8E8EE" text-anchor="middle">DAG with</text>
      <text x="695" y="208" font-size="8" fill="#E8E8EE" text-anchor="middle">cycles</text>
      <text x="695" y="220" font-size="7" fill="#5A5A6E" text-anchor="middle">Stateful</text>
      <text x="695" y="230" font-size="7" fill="#5A5A6E" text-anchor="middle">loops</text>
      <text x="695" y="245" font-size="7" fill="#10B981" text-anchor="middle">Reflexion / Plan-Exec</text>
      <text x="695" y="255" font-size="7" fill="#5A5A6E" text-anchor="middle">Latency: variable</text>
    </g>
  </g>

  <g opacity="${opacity(3)}" transform="translate(0, ${translate(3)})">
    <text x="400" y="300" font-family="Orbitron, monospace" font-size="14" font-weight="900" fill="#06B6D4" text-anchor="middle">COMMUNICATION PRIMITIVES</text>
    <g font-family="JetBrains Mono, monospace" font-size="10" fill="#E8E8EE">
      <rect x="80" y="315" width="640" height="100" rx="6" fill="rgba(59,130,246,0.02)" stroke="rgba(59,130,246,0.05)" stroke-width="0.5"/>
      <text x="100" y="335" font-size="10" fill="#3B82F6">▸ SHARED STATE  —  Central memory store (Redis, Postgres) — agents read/write context</text>
      <text x="100" y="350" font-size="10" fill="#A855F7">▸ MESSAGE BUS  —  Pub/Sub (Kafka, NATS) — event-driven, decoupled, replayable</text>
      <text x="100" y="365" font-size="10" fill="#06B6D4">▸ TOOL CALLING  —  Structured output → function schema — type-safe, verifiable</text>
      <text x="100" y="380" font-size="10" fill="#10B981">▸ HUMAN-IN-LOOP  —  Checkpoint approval — interrupt, review, resume</text>
      <text x="100" y="395" font-size="10" fill="#F59E0B">▸ STREAMING  —  Token-by-token → progressive UI — perceived latency</text>
    </g>
  </g>

  <g opacity="${opacity(4)}" transform="translate(0, ${translate(4)})">
    <text x="400" y="425" font-family="Orbitron, monospace" font-size="14" font-weight="900" fill="#10B981" text-anchor="middle">PRODUCTION REALITY CHECK</text>
    <g font-family="JetBrains Mono, monospace" font-size="11" fill="#E8E8EE" text-anchor="middle">
      <text x="160" y="445" font-size="20" font-weight="900" fill="#3B82F6">3-5 agents</text>
      <text x="160" y="460" font-size="8" fill="#5A5A6E">SWEET SPOT</text>
      <text x="320" y="445" font-size="20" font-weight="900" fill="#A855F7">State</text>
      <text x="320" y="460" font-size="8" fill="#5A5A6E">SYNC IS HARD</text>
      <text x="480" y="445" font-size="20" font-weight="900" fill="#06B6D4">Observability</text>
      <text x="480" y="460" font-size="8" fill="#5A5A6E">IS MANDATORY</text>
      <text x="640" y="445" font-size="20" font-weight="900" fill="#F59E0B">Start simple</text>
      <text x="640" y="460" font-size="8" fill="#5A5A6E">→ evolve</text>
    </g>
  </g>

  <g opacity="${opacity(5)}" transform="translate(0, ${translate(5)})">
    <line x1="80" y1="440" x2="720" y2="440" stroke="rgba(59,130,246,0.04)" stroke-width="0.5"/>
    <text x="400" y="462" font-family="JetBrains Mono, monospace" font-size="10" fill="#5A5A6E" text-anchor="middle" letter-spacing="1">
      COMPOSABLE AGENTS > MONOLITHIC PROMPTS. ORCHESTRATE WITH INTENT.
    </text>
    <circle cx="400" cy="480" r="2" fill="#3B82F6" filter="url(#glow)"/>
    <text x="400" y="492" font-family="JetBrains Mono, monospace" font-size="7" fill="#5A5A6E" text-anchor="middle" letter-spacing="1">github.com/deb888  ·  Mastra + Groq</text>
  </g>
</svg>`;
}

const TOTAL_FRAMES = 5;

async function main() {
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
  encoder.setDelay(2000);
  encoder.setRepeat(0);
  encoder.start();

  for (let i = 1; i <= TOTAL_FRAMES; i++) {
    const img = await li(`${FRAMES_DIR}/frame-${i}.png`);
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(img, 0, 0, W, H);
    encoder.addFrame(ctx);
    if (i === TOTAL_FRAMES) {
      encoder.setDelay(4000);
      encoder.addFrame(ctx);
    }
  }

  encoder.finish();
  const gifBuffer = encoder.out.getData();
  writeFileSync('/tmp/multi-agent-orchestration.gif', gifBuffer);
  console.log(`GIF created: ${(gifBuffer.length / 1024).toFixed(0)}KB`);
  return gifBuffer;
}

main().catch(console.error);