import 'dotenv/config';
import { writeFileSync, mkdirSync, existsSync } from 'fs';
import sharp from 'sharp';
import GIFEncoder from 'gif-encoder-2';
import { createCanvas, loadImage } from 'canvas';

const W = 800, H = 500;
const FRAMES_DIR = '/tmp/ani-frames-model-routing';

if (!existsSync(FRAMES_DIR)) mkdirSync(FRAMES_DIR, { recursive: true });

function frameSVG(step: number): string {
  const show = (n: number) => step >= n;
  const opacity = (n: number) => show(n) ? '1' : '0';
  const translate = (n: number) => show(n) ? '0' : '20';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <radialGradient id="bg" cx="50%" cy="50%" r="75%">
      <stop offset="0%" style="stop-color:#0D0D1A"/>
      <stop offset="100%" style="stop-color:#05050A"/>
    </radialGradient>
    <linearGradient id="greenBlue" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" style="stop-color:#10B981"/>
      <stop offset="100%" style="stop-color:#3B82F6"/>
    </linearGradient>
    <linearGradient id="orangeRed" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" style="stop-color:#F59E0B"/>
      <stop offset="100%" style="stop-color:#EF4444"/>
    </linearGradient>
    <filter id="glow"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>

  <rect width="${W}" height="${H}" rx="12" fill="url(#bg)"/>
  <g opacity="0.015">
    ${[100,200,300,400].map(y => `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="#10B981" stroke-width="0.3"/>`).join('')}
    ${[200,400,600].map(x => `<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="#10B981" stroke-width="0.3"/>`).join('')}
  </g>
  <rect x="1" y="1" width="${W-2}" height="${H-2}" rx="12" fill="none" stroke="rgba(16,185,129,0.08)" stroke-width="1"/>

  <rect x="0" y="0" width="${W}" height="46" fill="rgba(16,185,129,0.012)"/>
  <circle cx="18" cy="23" r="2.5" fill="#10B981" filter="url(#glow)"/>
  <text x="28" y="26" font-family="JetBrains Mono, monospace" font-size="8" fill="#10B981" letter-spacing="2">MODEL ROUTING</text>
  <circle cx="770" cy="23" r="2" fill="#EF4444" opacity="${show(1) ? '0.8' : '0'}"><animate attributeName="opacity" values="0.8;0.2;0.8" dur="2s" repeatCount="indefinite"/></circle>

  <text x="400" y="90" font-family="Orbitron, monospace" font-size="22" font-weight="900" fill="#E8E8EE" text-anchor="middle" letter-spacing="2" opacity="${opacity(1)}">
    <tspan fill="url(#greenBlue)">MODEL</tspan> ROUTING
  </text>
  <text x="400" y="115" font-family="JetBrains Mono, monospace" font-size="10" fill="#5A5A6E" text-anchor="middle" letter-spacing="3" opacity="${opacity(1)}">
    COST-OPTIMIZED INFERENCE AT SCALE
  </text>

  <g opacity="${opacity(2)}" transform="translate(0, ${translate(2)})">
    <text x="400" y="150" font-family="Orbitron, monospace" font-size="14" font-weight="900" fill="#10B981" text-anchor="middle">TASK CLASSIFICATION → MODEL SELECTION</text>
    <g font-family="JetBrains Mono, monospace" font-size="10" fill="#E8E8EE">
      <rect x="60" y="165" width="220" height="80" rx="6" fill="rgba(16,185,129,0.03)" stroke="rgba(16,185,129,0.06)" stroke-width="0.5"/>
      <text x="80" y="185" font-size="12" font-weight="900" fill="#10B981">SIMPLE</text>
      <text x="80" y="205" font-size="9" fill="#E8E8EE">Classification, extraction</text>
      <text x="80" y="220" font-size="9" fill="#3B82F6">→ GPT-4o mini / Llama 3.1 8B</text>
      <text x="80" y="235" font-size="9" fill="#5A5A6E">$0.0015/1K | 95% acc</text>

      <rect x="300" y="165" width="220" height="80" rx="6" fill="rgba(245,158,11,0.03)" stroke="rgba(245,158,11,0.06)" stroke-width="0.5"/>
      <text x="320" y="185" font-size="12" font-weight="900" fill="#F59E0B">MODERATE</text>
      <text x="320" y="205" font-size="9" fill="#E8E8EE">RAG, summarization, coding</text>
      <text x="320" y="220" font-size="9" fill="#3B82F6">→ GPT-4o / Claude 3.5 Sonnet</text>
      <text x="320" y="235" font-size="9" fill="#5A5A6E">$0.005/1K | 98% acc</text>

      <rect x="540" y="165" width="220" height="80" rx="6" fill="rgba(239,68,68,0.03)" stroke="rgba(239,68,68,0.06)" stroke-width="0.5"/>
      <text x="560" y="185" font-size="12" font-weight="900" fill="#EF4444">COMPLEX</text>
      <text x="560" y="205" font-size="9" fill="#E8E8EE">Reasoning, planning, math</text>
      <text x="560" y="220" font-size="9" fill="#3B82F6">→ o1-preview / Claude Opus</text>
      <text x="560" y="235" font-size="9" fill="#5A5A6E">$0.015/1K | 99%+ acc</text>
    </g>
  </g>

  <g opacity="${opacity(3)}" transform="translate(0, ${translate(3)})">
    <text x="400" y="270" font-family="Orbitron, monospace" font-size="14" font-weight="900" fill="#F59E0B" text-anchor="middle">CASCADE ROUTING LOGIC</text>
    <g font-family="JetBrains Mono, monospace" font-size="10" fill="#E8E8EE">
      <rect x="80" y="285" width="640" height="120" rx="6" fill="rgba(16,185,129,0.02)" stroke="rgba(16,185,129,0.05)" stroke-width="0.5"/>
      <text x="100" y="310" font-size="11" fill="#10B981">1. CLASSIFY task complexity (cheap classifier model)</text>
      <text x="100" y="330" font-size="11" fill="#F59E0B">2. ROUTE to appropriate tier (simple → moderate → complex)</text>
      <text x="100" y="350" font-size="11" fill="#3B82F6">3. FALLBACK on low confidence / error (escalate tier)</text>
      <text x="100" y="370" font-size="11" fill="#EC4899">4. CACHE responses for repeated queries</text>
      <text x="100" y="390" font-size="11" fill="#8B5CF6">5. LOG cost/latency/quality per tier for optimization</text>
    </g>
  </g>

  <g opacity="${opacity(4)}" transform="translate(0, ${translate(4)})">
    <text x="400" y="430" font-family="Orbitron, monospace" font-size="14" font-weight="900" fill="#3B82F6" text-anchor="middle">REAL-WORLD SAVINGS</text>
    <g font-family="JetBrains Mono, monospace" font-size="11" fill="#E8E8EE" text-anchor="middle">
      <text x="200" y="455" font-size="20" font-weight="900" fill="#10B981">68%</text>
      <text x="200" y="472" font-size="9" fill="#5A5A6E">COST REDUCTION</text>
      <text x="400" y="455" font-size="20" font-weight="900" fill="#F59E0B">2.3x</text>
      <text x="400" y="472" font-size="9" fill="#5A5A6E">THROUGHPUT GAIN</text>
      <text x="600" y="455" font-size="20" font-weight="900" fill="#3B82F6">99.2%</text>
      <text x="600" y="472" font-size="9" fill="#5A5A6E">QUALITY MAINTAINED</text>
    </g>
  </g>

  <g opacity="${opacity(5)}" transform="translate(0, ${translate(5)})">
    <line x1="80" y1="440" x2="720" y2="440" stroke="rgba(16,185,129,0.04)" stroke-width="0.5"/>
    <text x="400" y="462" font-family="JetBrains Mono, monospace" font-size="10" fill="#5A5A6E" text-anchor="middle" letter-spacing="1">
      ROUTE SMART. SAVE BIG. SHIP FAST.
    </text>
    <circle cx="400" cy="480" r="2" fill="#10B981" filter="url(#glow)"/>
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
  writeFileSync('/tmp/model-routing.gif', gifBuffer);
  console.log(`GIF created: ${(gifBuffer.length / 1024).toFixed(0)}KB`);
  return gifBuffer;
}

main().catch(console.error);