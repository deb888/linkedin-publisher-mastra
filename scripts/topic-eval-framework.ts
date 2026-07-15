import 'dotenv/config';
import { writeFileSync, mkdirSync, existsSync } from 'fs';
import sharp from 'sharp';
import GIFEncoder from 'gif-encoder-2';
import { createCanvas, loadImage } from 'canvas';

const W = 800, H = 500;
const FRAMES_DIR = '/tmp/ani-frames-eval';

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
    <linearGradient id="purplePink" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" style="stop-color:#A855F7"/>
      <stop offset="100%" style="stop-color:#EC4899"/>
    </linearGradient>
    <linearGradient id="cyanBlue" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" style="stop-color:#06B6D4"/>
      <stop offset="100%" style="stop-color:#3B82F6"/>
    </linearGradient>
    <filter id="glow"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <filter id="glowS"><feGaussianBlur stdDeviation="8" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>

  <rect width="${W}" height="${H}" rx="12" fill="url(#bg)"/>
  <g opacity="0.015">
    ${[100,200,300,400].map(y => `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="#A855F7" stroke-width="0.3"/>`).join('')}
    ${[200,400,600].map(x => `<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="#A855F7" stroke-width="0.3"/>`).join('')}
  </g>
  <rect x="1" y="1" width="${W-2}" height="${H-2}" rx="12" fill="none" stroke="rgba(168,85,247,0.08)" stroke-width="1"/>

  <rect x="0" y="0" width="${W}" height="46" fill="rgba(168,85,247,0.012)"/>
  <circle cx="18" cy="23" r="2.5" fill="#A855F7" filter="url(#glow)"/>
  <text x="28" y="26" font-family="JetBrains Mono, monospace" font-size="8" fill="#A855F7" letter-spacing="2">EVAL FRAMEWORK</text>
  <circle cx="770" cy="23" r="2" fill="#EC4899" opacity="${show(1) ? '0.8' : '0'}"><animate attributeName="opacity" values="0.8;0.2;0.8" dur="2s" repeatCount="indefinite"/></circle>

  <text x="400" y="90" font-family="Orbitron, monospace" font-size="22" font-weight="900" fill="#E8E8EE" text-anchor="middle" letter-spacing="2" opacity="${opacity(1)}">
    <tspan fill="url(#purplePink)">EVAL</tspan> DRIVEN DEV
  </text>
  <text x="400" y="115" font-family="JetBrains Mono, monospace" font-size="10" fill="#5A5A6E" text-anchor="middle" letter-spacing="3" opacity="${opacity(1)}">
    FROM VIBES TO METRICS
  </text>

  <g opacity="${opacity(2)}" transform="translate(0, ${translate(2)})">
    <text x="400" y="150" font-family="Orbitron, monospace" font-size="14" font-weight="900" fill="#A855F7" text-anchor="middle">THE EVAL MATURITY MODEL</text>
    <g font-family="JetBrains Mono, monospace" font-size="10" fill="#E8E8EE">
      <rect x="50" y="165" width="140" height="100" rx="6" fill="rgba(236,72,153,0.03)" stroke="rgba(236,72,153,0.06)" stroke-width="0.5"/>
      <text x="70" y="185" font-size="11" font-weight="900" fill="#EC4899">LEVEL 0</text>
      <text x="70" y="200" font-size="8" fill="#E8E8EE">VIBE</text>
      <text x="70" y="212" font-size="8" fill="#5A5A6E">"Looks good</text>
      <text x="70" y="222" font-size="8" fill="#5A5A6E">to me"</text>
      <text x="70" y="235" font-size="8" fill="#EC4899">0% automated</text>

      <rect x="215" y="165" width="140" height="100" rx="6" fill="rgba(245,158,11,0.03)" stroke="rgba(245,158,11,0.06)" stroke-width="0.5"/>
      <text x="235" y="185" font-size="11" font-weight="900" fill="#F59E0B">LEVEL 1</text>
      <text x="235" y="200" font-size="8" fill="#E8E8EE">GOLDEN SET</text>
      <text x="235" y="212" font-size="8" fill="#5A5A6E">Hand-labeled</text>
      <text x="235" y="222" font-size="8" fill="#5A5A6E">test cases</text>
      <text x="235" y="235" font-size="8" fill="#F59E0B">Manual run</text>

      <rect x="380" y="165" width="140" height="100" rx="6" fill="rgba(6,182,212,0.03)" stroke="rgba(6,182,212,0.06)" stroke-width="0.5"/>
      <text x="400" y="185" font-size="11" font-weight="900" fill="#06B6D4">LEVEL 2</text>
      <text x="400" y="200" font-size="8" fill="#E8E8EE">AUTO EVAL</text>
      <text x="400" y="212" font-size="8" fill="#5A5A6E">LLM-as-judge</text>
      <text x="400" y="222" font-size="8" fill="#5A5A6E">+ heuristics</text>
      <text x="400" y="235" font-size="8" fill="#06B6D4">CI integrated</text>

      <rect x="545" y="165" width="140" height="100" rx="6" fill="rgba(16,185,129,0.03)" stroke="rgba(16,185,129,0.06)" stroke-width="0.5"/>
      <text x="565" y="185" font-size="11" font-weight="900" fill="#10B981">LEVEL 3</text>
      <text x="565" y="200" font-size="8" fill="#E8E8EE">CONTINUOUS</text>
      <text x="565" y="212" font-size="8" fill="#5A5A6E">Online eval</text>
      <text x="565" y="222" font-size="8" fill="#5A5A6E">+ A/B + alert</text>
      <text x="565" y="235" font-size="8" fill="#10B981">Self-improve</text>
    </g>
  </g>

  <g opacity="${opacity(3)}" transform="translate(0, ${translate(3)})">
    <text x="400" y="295" font-family="Orbitron, monospace" font-size="14" font-weight="900" fill="#06B6D4" text-anchor="middle">EVAL COMPONENTS (Production Stack)</text>
    <g font-family="JetBrains Mono, monospace" font-size="10" fill="#E8E8EE">
      <rect x="80" y="310" width="640" height="110" rx="6" fill="rgba(168,85,247,0.02)" stroke="rgba(168,85,247,0.05)" stroke-width="0.5"/>
      <text x="100" y="330" font-size="10" fill="#A855F7">▸ LLM-as-Judge (pairwise preference, rubric-based scoring)</text>
      <text x="100" y="345" font-size="10" fill="#06B6D4">▸ Code execution (syntax, tests, type-checking)</text>
      <text x="100" y="360" font-size="10" fill="#F59E0B">▸ Heuristic checks (length, format, keywords, regex)</text>
      <text x="100" y="375" font-size="10" fill="#EC4899">▸ Semantic similarity (embedding cosine, BERTScore)</text>
      <text x="100" y="390" font-size="10" fill="#10B981">▸ Human feedback loop (thumbs up/down → golden set)</text>
      <text x="100" y="405" font-size="10" fill="#8B5CF6">▸ Regression detection (statistical drift alerts)</text>
    </g>
  </g>

  <g opacity="${opacity(4)}" transform="translate(0, ${translate(4)})">
    <text x="400" y="435" font-family="Orbitron, monospace" font-size="14" font-weight="900" fill="#10B981" text-anchor="middle">KEY METRICS TO TRACK</text>
    <g font-family="JetBrains Mono, monospace" font-size="11" fill="#E8E8EE" text-anchor="middle">
      <text x="160" y="455" font-size="18" font-weight="900" fill="#A855F7">Pass@1</text>
      <text x="160" y="470" font-size="8" fill="#5A5A6E">Correctness</text>
      <text x="320" y="455" font-size="18" font-weight="900" fill="#06B6D4">Latency p99</text>
      <text x="320" y="470" font-size="8" fill="#5A5A6E">User experience</text>
      <text x="480" y="455" font-size="18" font-weight="900" fill="#F59E0B">Cost/1K</text>
      <text x="480" y="470" font-size="8" fill="#5A5A6E">Efficiency</text>
      <text x="640" y="455" font-size="18" font-weight="900" fill="#EC4899">Hallucination</text>
      <text x="640" y="470" font-size="8" fill="#5A5A6E">Trust</text>
    </g>
  </g>

  <g opacity="${opacity(5)}" transform="translate(0, ${translate(5)})">
    <line x1="80" y1="440" x2="720" y2="440" stroke="rgba(168,85,247,0.04)" stroke-width="0.5"/>
    <text x="400" y="462" font-family="JetBrains Mono, monospace" font-size="10" fill="#5A5A6E" text-anchor="middle" letter-spacing="1">
      IF YOU CAN'T MEASURE IT, YOU CAN'T IMPROVE IT
    </text>
    <circle cx="400" cy="480" r="2" fill="#A855F7" filter="url(#glow)"/>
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
  writeFileSync('/tmp/eval-framework.gif', gifBuffer);
  console.log(`GIF created: ${(gifBuffer.length / 1024).toFixed(0)}KB`);
  return gifBuffer;
}

main().catch(console.error);