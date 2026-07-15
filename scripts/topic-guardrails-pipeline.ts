import 'dotenv/config';
import { writeFileSync, mkdirSync, existsSync } from 'fs';
import sharp from 'sharp';
import GIFEncoder from 'gif-encoder-2';
import { createCanvas, loadImage } from 'canvas';

const W = 800, H = 500;
const FRAMES_DIR = '/tmp/ani-frames-guardrails';

if (!existsSync(FRAMES_DIR)) mkdirSync(FRAMES_DIR, { recursive: true });

function frameSVG(step: number): string {
  const show = (n: number) => step >= n;
  const opacity = (n: number) => show(n) ? '1' : '0';
  const translate = (n: number) => show(n) ? '0' : '20';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <radialGradient id="bg" cx="50%" cy="50%" r="75%">
      <stop offset="0%" style="stop-color:#0A0A14"/>
      <stop offset="100%" style="stop-color:#040408"/>
    </radialGradient>
    <linearGradient id="redOrange" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" style="stop-color:#EF4444"/>
      <stop offset="100%" style="stop-color:#F97316"/>
    </linearGradient>
    <linearGradient id="greenTeal" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" style="stop-color:#10B981"/>
      <stop offset="100%" style="stop-color:#06B6D4"/>
    </linearGradient>
    <filter id="glow"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <filter id="pulse"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>

  <rect width="${W}" height="${H}" rx="12" fill="url(#bg)"/>
  <g opacity="0.015">
    ${[100,200,300,400].map(y => `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="#EF4444" stroke-width="0.3"/>`).join('')}
    ${[200,400,600].map(x => `<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="#EF4444" stroke-width="0.3"/>`).join('')}
  </g>
  <rect x="1" y="1" width="${W-2}" height="${H-2}" rx="12" fill="none" stroke="rgba(239,68,68,0.08)" stroke-width="1"/>

  <rect x="0" y="0" width="${W}" height="46" fill="rgba(239,68,68,0.012)"/>
  <circle cx="18" cy="23" r="2.5" fill="#EF4444" filter="url(#glow)"/>
  <text x="28" y="26" font-family="JetBrains Mono, monospace" font-size="8" fill="#EF4444" letter-spacing="2">PROD GUARDRAILS</text>
  <circle cx="770" cy="23" r="2" fill="#EC4899" opacity="${show(1) ? '0.8' : '0'}"><animate attributeName="opacity" values="0.8;0.2;0.8" dur="2s" repeatCount="indefinite"/></circle>

  <text x="400" y="90" font-family="Orbitron, monospace" font-size="22" font-weight="900" fill="#E8E8EE" text-anchor="middle" letter-spacing="2" opacity="${opacity(1)}">
    <tspan fill="url(#redOrange)">GUARDRAILS</tspan> PIPELINE
  </text>
  <text x="400" y="115" font-family="JetBrains Mono, monospace" font-size="10" fill="#5A5A6E" text-anchor="middle" letter-spacing="3" opacity="${opacity(1)}">
    FROM PROMPT → STRUCTURED OUTPUT → VALIDATED
  </text>

  <g opacity="${opacity(2)}" transform="translate(0, ${translate(2)})">
    <text x="400" y="150" font-family="Orbitron, monospace" font-size="14" font-weight="900" fill="#EF4444" text-anchor="middle">LATENCY BUDGET ALLOCATION (target: <2s p99)</text>
    <g font-family="JetBrains Mono, monospace" font-size="9" fill="#E8E8EE" text-anchor="middle">
      <rect x="40" y="165" width="180" height="70" rx="6" fill="rgba(239,68,68,0.03)" stroke="rgba(239,68,68,0.06)" stroke-width="0.5"/>
      <text x="130" y="185" font-size="10" font-weight="900" fill="#EF4444">INPUT GUARD</text>
      <text x="130" y="200" font-size="8" fill="#E8E8EE">~50ms</text>
      <text x="130" y="212" font-size="7" fill="#5A5A6E">PII detect</text>
      <text x="130" y="220" font-size="7" fill="#5A5A6E">Prompt inj.</text>
      <text x="130" y="228" font-size="7" fill="#5A5A6E">Length check</text>

      <polygon points="220,200 240,180 240,220" fill="rgba(239,68,68,0.3)" filter="url(#pulse)"/>

      <rect x="260" y="165" width="180" height="70" rx="6" fill="rgba(245,158,11,0.03)" stroke="rgba(245,158,11,0.06)" stroke-width="0.5"/>
      <text x="350" y="185" font-size="10" font-weight="900" fill="#F59E0B">RAG RETRIEVAL</text>
      <text x="350" y="200" font-size="8" fill="#E8E8EE">~400ms</text>
      <text x="350" y="212" font-size="7" fill="#5A5A6E">Vector search</text>
      <text x="350" y="220" font-size="7" fill="#5A5A6E">Rerank top-k</text>
      <text x="350" y="228" font-size="7" fill="#5A5A6E">Context pack</text>

      <polygon points="440,200 460,180 460,220" fill="rgba(245,158,11,0.3)" filter="url(#pulse)"/>

      <rect x="480" y="165" width="180" height="70" rx="6" fill="rgba(16,185,129,0.03)" stroke="rgba(16,185,129,0.06)" stroke-width="0.5"/>
      <text x="570" y="185" font-size="10" font-weight="900" fill="#10B981">LLM GENERATE</text>
      <text x="570" y="200" font-size="8" fill="#E8E8EE">~1200ms</text>
      <text x="570" y="212" font-size="7" fill="#5A5A6E">Stream tokens</text>
      <text x="570" y="220" font-size="7" fill="#5A5A6E">Tool calls</text>
      <text x="570" y="228" font-size="7" fill="#5A5A6E">Reasoning</text>

      <polygon points="660,200 680,180 680,220" fill="rgba(16,185,129,0.3)" filter="url(#pulse)"/>

      <rect x="700" y="165" width="100" height="70" rx="6" fill="rgba(236,72,153,0.03)" stroke="rgba(236,72,153,0.06)" stroke-width="0.5"/>
      <text x="750" y="185" font-size="10" font-weight="900" fill="#EC4899" text-anchor="middle">OUTPUT</text>
      <text x="750" y="200" font-size="8" fill="#E8E8EE" text-anchor="middle">~150ms</text>
      <text x="750" y="212" font-size="7" fill="#5A5A6E" text-anchor="middle">Validate</text>
      <text x="750" y="220" font-size="7" fill="#5A5A6E" text-anchor="middle">Format</text>
      <text x="750" y="228" font-size="7" fill="#5A5A6E" text-anchor="middle">Enforce</text>
    </g>
  </g>

  <g opacity="${opacity(3)}" transform="translate(0, ${translate(3)})">
    <text x="400" y="260" font-family="Orbitron, monospace" font-size="14" font-weight="900" fill="#10B981" text-anchor="middle">OUTPUT VALIDATION LAYERS</text>
    <g font-family="JetBrains Mono, monospace" font-size="9" fill="#E8E8EE">
      <rect x="60" y="275" width="220" height="95" rx="6" fill="rgba(16,185,129,0.03)" stroke="rgba(16,185,129,0.06)" stroke-width="0.5"/>
      <text x="80" y="295" font-size="10" font-weight="900" fill="#10B981">SYNTAX</text>
      <text x="80" y="310" font-size="8" fill="#E8E8EE">JSON Schema / Zod</text>
      <text x="80" y="320" font-size="8" fill="#E8E8EE">TypeScript types</text>
      <text x="80" y="330" font-size="8" fill="#E8E8EE">Regex patterns</text>
      <text x="80" y="345" font-size="7" fill="#10B981">✓ Fast, deterministic</text>
      <text x="80" y="355" font-size="7" fill="#EF4444">✗ No semantic check</text>

      <rect x="300" y="275" width="220" height="95" rx="6" fill="rgba(6,182,212,0.03)" stroke="rgba(6,182,212,0.06)" stroke-width="0.5"/>
      <text x="320" y="295" font-size="10" font-weight="900" fill="#06B6D4">SEMANTIC</text>
      <text x="320" y="310" font-size="8" fill="#E8E8EE">LLM-as-judge rubric</text>
      <text x="320" y="320" font-size="8" fill="#E8E8EE">Faithfulness score</text>
      <text x="320" y="330" font-size="8" fill="#E8E8EE">Hallucination check</text>
      <text x="320" y="345" font-size="7" fill="#06B6D4">✓ Catches meaning errors</text>
      <text x="320" y="355" font-size="7" fill="#EF4444">✗ +50-200ms latency</text>

      <rect x="540" y="275" width="220" height="95" rx="6" fill="rgba(236,72,153,0.03)" stroke="rgba(236,72,153,0.06)" stroke-width="0.5"/>
      <text x="560" y="295" font-size="10" font-weight="900" fill="#EC4899">BUSINESS</text>
      <text x="560" y="310" font-size="8" fill="#E8E8EE">Policy compliance</text>
      <text x="560" y="320" font-size="8" fill="#E8E8EE">Tone/brand check</text>
      <text x="560" y="330" font-size="8" fill="#E8E8EE">Regulatory rules</text>
      <text x="560" y="345" font-size="7" fill="#EC4899">✓ Domain specific</text>
      <text x="560" y="355" font-size="7" fill="#EF4444">✗ Custom per use case</text>
    </g>
  </g>

  <g opacity="${opacity(4)}" transform="translate(0, ${translate(4)})">
    <text x="400" y="395" font-family="Orbitron, monospace" font-size="14" font-weight="900" fill="#F59E0B" text-anchor="middle">FALLBACK STRATEGIES (when validation fails)</text>
    <g font-family="JetBrains Mono, monospace" font-size="10" fill="#E8E8EE" text-anchor="middle">
      <text x="180" y="415" font-size="12" font-weight="900" fill="#EF4444">RETRY</text>
      <text x="180" y="430" font-size="8" fill="#5A5A6E">Re-prompt with</text>
      <text x="180" y="440" font-size="8" fill="#5A5A6E">error context</text>
      <text x="180" y="450" font-size="7" fill="#F59E0B">max 2 attempts</text>

      <text x="350" y="415" font-size="12" font-weight="900" fill="#F59E0B">REPAIR</text>
      <text x="350" y="430" font-size="8" fill="#5A5A6E">Small model fixes</text>
      <text x="350" y="440" font-size="8" fill="#5A5A6E">JSON/structure</text>
      <text x="350" y="450" font-size="7" fill="#F59E0B">~100ms</text>

      <text x="520" y="415" font-size="12" font-weight="900" fill="#06B6D4">DEGRADE</text>
      <text x="520" y="430" font-size="8" fill="#5A5A6E">Return partial +</text>
      <text x="520" y="440" font-size="8" fill="#5A5A6E">error metadata</text>
      <text x="520" y="450" font-size="7" fill="#06B6D4">Graceful UX</text>

      <text x="690" y="415" font-size="12" font-weight="900" fill="#EC4899">HUMAN</text>
      <text x="690" y="430" font-size="8" fill="#5A5A6E">Escalate to</text>
      <text x="690" y="440" font-size="8" fill="#5A5A6E">review queue</text>
      <text x="690" y="450" font-size="7" fill="#EC4899">Last resort</text>
    </g>
  </g>

  <g opacity="${opacity(5)}" transform="translate(0, ${translate(5)})">
    <line x1="80" y1="440" x2="720" y2="440" stroke="rgba(239,68,68,0.04)" stroke-width="0.5"/>
    <text x="400" y="462" font-family="JetBrains Mono, monospace" font-size="10" fill="#5A5A6E" text-anchor="middle" letter-spacing="1">
      GUARDRAILS AREN'T OBSTACLES — THEY'RE THE GUARDRAILS THAT LET YOU DRIVE FAST
    </text>
    <circle cx="400" cy="480" r="2" fill="#EF4444" filter="url(#glow)"/>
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
  writeFileSync('/tmp/guardrails-pipeline.gif', gifBuffer);
  console.log(`GIF created: ${(gifBuffer.length / 1024).toFixed(0)}KB`);
  return gifBuffer;
}

main().catch(console.error);