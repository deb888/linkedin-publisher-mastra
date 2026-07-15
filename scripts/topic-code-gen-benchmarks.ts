import 'dotenv/config';
import { writeFileSync, mkdirSync, existsSync } from 'fs';
import sharp from 'sharp';
import GIFEncoder from 'gif-encoder-2';
import { createCanvas, loadImage } from 'canvas';

const W = 800, H = 500;
const FRAMES_DIR = '/tmp/ani-frames-codegen';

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
    <linearGradient id="tealCyan" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" style="stop-color:#14B8A6"/>
      <stop offset="100%" style="stop-color:#06B6D4"/>
    </linearGradient>
    <linearGradient id="orangeAmber" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" style="stop-color:#FB923C"/>
      <stop offset="100%" style="stop-color:#F59E0B"/>
    </linearGradient>
    <filter id="glow"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>

  <rect width="${W}" height="${H}" rx="12" fill="url(#bg)"/>
  <g opacity="0.015">
    ${[100,200,300,400].map(y => `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="#14B8A6" stroke-width="0.3"/>`).join('')}
    ${[200,400,600].map(x => `<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="#14B8A6" stroke-width="0.3"/>`).join('')}
  </g>
  <rect x="1" y="1" width="${W-2}" height="${H-2}" rx="12" fill="none" stroke="rgba(20,184,166,0.08)" stroke-width="1"/>

  <rect x="0" y="0" width="${W}" height="46" fill="rgba(20,184,166,0.012)"/>
  <circle cx="18" cy="23" r="2.5" fill="#14B8A6" filter="url(#glow)"/>
  <text x="28" y="26" font-family="JetBrains Mono, monospace" font-size="8" fill="#14B8A6" letter-spacing="2">CODE GEN</text>
  <circle cx="770" cy="23" r="2" fill="#F59E0B" opacity="${show(1) ? '0.8' : '0'}"><animate attributeName="opacity" values="0.8;0.2;0.8" dur="2s" repeatCount="indefinite"/></circle>

  <text x="400" y="90" font-family="Orbitron, monospace" font-size="22" font-weight="900" fill="#E8E8EE" text-anchor="middle" letter-spacing="2" opacity="${opacity(1)}">
    <tspan fill="url(#tealCyan)">CODE</tspan> GENERATION
  </text>
  <text x="400" y="115" font-family="JetBrains Mono, monospace" font-size="10" fill="#5A5A6E" text-anchor="middle" letter-spacing="3" opacity="${opacity(1)}">
    BENCHMARKS THAT MATTER
  </text>

  <g opacity="${opacity(2)}" transform="translate(0, ${translate(2)})">
    <text x="400" y="150" font-family="Orbitron, monospace" font-size="14" font-weight="900" fill="#14B8A6" text-anchor="middle">THE BIG THREE BENCHMARKS</text>
    <g font-family="JetBrains Mono, monospace" font-size="9" fill="#E8E8EE">
      <rect x="50" y="165" width="220" height="100" rx="6" fill="rgba(20,184,166,0.03)" stroke="rgba(20,184,166,0.06)" stroke-width="0.5"/>
      <text x="160" y="185" font-size="11" font-weight="900" fill="#14B8A6" text-anchor="middle">HUMAN EVAL</text>
      <text x="160" y="200" font-size="8" fill="#E8E8EE" text-anchor="middle">164 Python problems</text>
      <text x="160" y="210" font-size="8" fill="#E8E8EE" text-anchor="middle">Functional correctness</text>
      <text x="160" y="220" font-size="7" fill="#5A5A6E" text-anchor="middle">pass@1 metric</text>
      <text x="160" y="232" font-size="7" fill="#5A5A6E" text-anchor="middle">Single-file, algorithmic</text>
      <text x="160" y="247" font-size="7" fill="#FB923C" text-anchor="middle">Limitation: toy problems</text>

      <rect x="295" y="165" width="220" height="100" rx="6" fill="rgba(251,146,60,0.03)" stroke="rgba(251,146,60,0.06)" stroke-width="0.5"/>
      <text x="405" y="185" font-size="11" font-weight="900" fill="#FB923C" text-anchor="middle">MBPP</text>
      <text x="405" y="200" font-size="8" fill="#E8E8EE" text-anchor="middle">974 Python tasks</text>
      <text x="405" y="210" font-size="8" fill="#E8E8EE" text-anchor="middle">Entry-level programming</text>
      <text x="405" y="220" font-size="7" fill="#5A5A6E" text-anchor="middle">Docstring → code</text>
      <text x="405" y="232" font-size="7" fill="#5A5A6E" text-anchor="middle">More realistic than HE</text>
      <text x="405" y="247" font-size="7" fill="#FB923C" text-anchor="middle">Limitation: still small scope</text>

      <rect x="540" y="165" width="220" height="100" rx="6" fill="rgba(236,72,153,0.03)" stroke="rgba(236,72,153,0.06)" stroke-width="0.5"/>
      <text x="650" y="185" font-size="11" font-weight="900" fill="#EC4899" text-anchor="middle">SWE-BENCH</text>
      <text x="650" y="200" font-size="8" fill="#E8E8EE" text-anchor="middle">2,294 real GitHub issues</text>
      <text x="650" y="210" font-size="8" fill="#E8E8EE" text-anchor="middle">End-to-end resolution</text>
      <text x="650" y="220" font-size="7" fill="#5A5A6E" text-anchor="middle">Multi-file, deps, tests</text>
      <text x="650" y="232" font-size="7" fill="#5A5A6E" text-anchor="middle">Django, Flask, Requests</text>
      <text x="650" y="247" font-size="7" fill="#EC4899" text-anchor="middle">Gold standard for agents</text>
    </g>
  </g>

  <g opacity="${opacity(3)}" transform="translate(0, ${translate(3)})">
    <text x="400" y="295" font-family="Orbitron, monospace" font-size="14" font-weight="900" fill="#FB923C" text-anchor="middle">2024-2025 SOTA SCORES (pass@1)</text>
    <g font-family="JetBrains Mono, monospace" font-size="10" fill="#E8E8EE" text-anchor="middle">
      <rect x="60" y="310" width="200" height="80" rx="6" fill="rgba(20,184,166,0.02)" stroke="rgba(20,184,166,0.05)" stroke-width="0.5"/>
      <text x="160" y="330" font-size="10" font-weight="900" fill="#14B8A6">HUMAN EVAL</text>
      <text x="160" y="345" font-size="24" font-weight="900" fill="#14B8A6">92.1%</text>
      <text x="160" y="360" font-size="8" fill="#5A5A6E">GPT-4o / Claude 3.5 Sonnet</text>
      <text x="160" y="372" font-size="8" fill="#5A5A6E">Llama 3.1 405B: 89.0%</text>

      <rect x="290" y="310" width="220" height="80" rx="6" fill="rgba(251,146,60,0.02)" stroke="rgba(251,146,60,0.05)" stroke-width="0.5"/>
      <text x="400" y="330" font-size="10" font-weight="900" fill="#FB923C">MBPP</text>
      <text x="400" y="345" font-size="24" font-weight="900" fill="#FB923C">88.5%</text>
      <text x="400" y="360" font-size="8" fill="#5A5A6E">GPT-4o / Claude 3.5 Sonnet</text>
      <text x="400" y="372" font-size="8" fill="#5A5A6E">DeepSeek-Coder: 85.2%</text>

      <rect x="540" y="310" width="220" height="80" rx="6" fill="rgba(236,72,153,0.02)" stroke="rgba(236,72,153,0.05)" stroke-width="0.5"/>
      <text x="650" y="330" font-size="10" font-weight="900" fill="#EC4899">SWE-BENCH</text>
      <text x="650" y="345" font-size="24" font-weight="900" fill="#EC4899">48.8%</text>
      <text x="650" y="360" font-size="8" fill="#5A5A6E">SWE-Agent + GPT-4o (2024)</text>
      <text x="650" y="372" font-size="8" fill="#5A5A6E">OpenDevin: 38.2% | AutoCodeRover: 34.1%</text>
    </g>
  </g>

  <g opacity="${opacity(4)}" transform="translate(0, ${translate(4)})">
    <text x="400" y="410" font-family="Orbitron, monospace" font-size="14" font-weight="900" fill="#14B8A6" text-anchor="middle">WHAT ACTUALLY MATTERS IN PRODUCTION</text>
    <g font-family="JetBrains Mono, monospace" font-size="10" fill="#E8E8EE">
      <rect x="80" y="425" width="640" height="60" rx="6" fill="rgba(20,184,166,0.02)" stroke="rgba(20,184,166,0.05)" stroke-width="0.5"/>
      <text x="100" y="442" font-size="10" fill="#14B8A6">▸ BENCHMARKS ≠ PRODUCTION  —  SWE-bench 48% ≠ your codebase 48%</text>
      <text x="100" y="457" font-size="10" fill="#FB923C">▸ EVAL ON YOUR DATA  —  Build golden set from YOUR repos, YOUR patterns</text>
      <text x="100" y="472" font-size="10" fill="#06B6D4">▸ AGENT > RAW MODEL  —  Tools (search, edit, test, lint) bridge the gap</text>
    </g>
  </g>

  <g opacity="${opacity(5)}" transform="translate(0, ${translate(5)})">
    <line x1="80" y1="440" x2="720" y2="440" stroke="rgba(20,184,166,0.04)" stroke-width="0.5"/>
    <text x="400" y="462" font-family="JetBrains Mono, monospace" font-size="10" fill="#5A5A6E" text-anchor="middle" letter-spacing="1">
      WRITE TESTS. RUN THEM. ITERATE. THAT'S THE REAL BENCHMARK.
    </text>
    <circle cx="400" cy="480" r="2" fill="#14B8A6" filter="url(#glow)"/>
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
  writeFileSync('/tmp/code-gen-benchmarks.gif', gifBuffer);
  console.log(`GIF created: ${(gifBuffer.length / 1024).toFixed(0)}KB`);
  return gifBuffer;
}

main().catch(console.error);