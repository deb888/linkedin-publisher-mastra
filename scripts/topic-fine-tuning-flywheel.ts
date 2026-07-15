import 'dotenv/config';
import { writeFileSync, mkdirSync, existsSync } from 'fs';
import sharp from 'sharp';
import GIFEncoder from 'gif-encoder-2';
import { createCanvas, loadImage } from 'canvas';

const W = 800, H = 500;
const FRAMES_DIR = '/tmp/ani-frames-flywheel';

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
    <linearGradient id="amberOrange" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" style="stop-color:#F59E0B"/>
      <stop offset="100%" style="stop-color:#F97316"/>
    </linearGradient>
    <linearGradient id="purplePink" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" style="stop-color:#A855F7"/>
      <stop offset="100%" style="stop-color:#EC4899"/>
    </linearGradient>
    <filter id="glow"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>

  <rect width="${W}" height="${H}" rx="12" fill="url(#bg)"/>
  <g opacity="0.015">
    ${[100,200,300,400].map(y => `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="#F59E0B" stroke-width="0.3"/>`).join('')}
    ${[200,400,600].map(x => `<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="#F59E0B" stroke-width="0.3"/>`).join('')}
  </g>
  <rect x="1" y="1" width="${W-2}" height="${H-2}" rx="12" fill="none" stroke="rgba(245,158,11,0.08)" stroke-width="1"/>

  <rect x="0" y="0" width="${W}" height="46" fill="rgba(245,158,11,0.012)"/>
  <circle cx="18" cy="23" r="2.5" fill="#F59E0B" filter="url(#glow)"/>
  <text x="28" y="26" font-family="JetBrains Mono, monospace" font-size="8" fill="#F59E0B" letter-spacing="2">FINE-TUNING</text>
  <circle cx="770" cy="23" r="2" fill="#EC4899" opacity="${show(1) ? '0.8' : '0'}"><animate attributeName="opacity" values="0.8;0.2;0.8" dur="2s" repeatCount="indefinite"/></circle>

  <text x="400" y="90" font-family="Orbitron, monospace" font-size="22" font-weight="900" fill="#E8E8EE" text-anchor="middle" letter-spacing="2" opacity="${opacity(1)}">
    <tspan fill="url(#amberOrange)">DATA</tspan> FLYWHEEL
  </text>
  <text x="400" y="115" font-family="JetBrains Mono, monospace" font-size="10" fill="#5A5A6E" text-anchor="middle" letter-spacing="3" opacity="${opacity(1)}">
    SYNTHETIC → EVAL → LORA → DISTILL → REPEAT
  </text>

  <g opacity="${opacity(2)}" transform="translate(0, ${translate(2)})">
    <text x="400" y="150" font-family="Orbitron, monospace" font-size="14" font-weight="900" fill="#F59E0B" text-anchor="middle">THE FLYWHEEL LOOP</text>
    <g font-family="JetBrains Mono, monospace" font-size="9" fill="#E8E8EE">
      <circle cx="140" cy="220" r="45" fill="rgba(245,158,11,0.03)" stroke="rgba(245,158,11,0.06)" stroke-width="1"/>
      <text x="140" y="195" font-size="10" font-weight="900" fill="#F59E0B" text-anchor="middle">1. SYNTHETIC</text>
      <text x="140" y="208" font-size="8" fill="#E8E8EE" text-anchor="middle">DATA GEN</text>
      <text x="140" y="225" font-size="7" fill="#5A5A6E" text-anchor="middle">LLM generates</text>
      <text x="140" y="233" font-size="7" fill="#5A5A6E" text-anchor="middle">10K+ examples</text>
      <text x="140" y="245" font-size="7" fill="#5A5A6E" text-anchor="middle">from seed prompts</text>

      <polygon points="185,220 225,200 225,240" fill="rgba(245,158,11,0.3)" filter="url(#glow)"/>
      <text x="205" y="175" font-size="8" fill="#5A5A6E" text-anchor="middle">filter &</text>
      <text x="205" y="183" font-size="8" fill="#5A5A6E" text-anchor="middle">dedupe</text>

      <circle cx="300" cy="220" r="45" fill="rgba(6,182,212,0.03)" stroke="rgba(6,182,212,0.06)" stroke-width="1"/>
      <text x="300" y="195" font-size="10" font-weight="900" fill="#06B6D4" text-anchor="middle">2. EVALUATE</text>
      <text x="300" y="208" font-size="8" fill="#E8E8EE" text-anchor="middle">QUALITY</text>
      <text x="300" y="225" font-size="7" fill="#5A5A6E" text-anchor="middle">LLM-as-judge</text>
      <text x="300" y="233" font-size="7" fill="#5A5A6E" text-anchor="middle">+ human review</text>
      <text x="300" y="245" font-size="7" fill="#5A5A6E" text-anchor="middle">top 30% kept</text>

      <polygon points="345,220 385,200 385,240" fill="rgba(6,182,212,0.3)" filter="url(#glow)"/>
      <text x="365" y="175" font-size="8" fill="#5A5A6E" text-anchor="middle">curate</text>

      <circle cx="460" cy="220" r="45" fill="rgba(168,85,247,0.03)" stroke="rgba(168,85,247,0.06)" stroke-width="1"/>
      <text x="460" y="195" font-size="10" font-weight="900" fill="#A855F7" text-anchor="middle">3. LORA</text>
      <text x="460" y="208" font-size="8" fill="#E8E8EE" text-anchor="middle">FINE-TUNE</text>
      <text x="460" y="225" font-size="7" fill="#5A5A6E" text-anchor="middle">r=16, α=32</text>
      <text x="460" y="233" font-size="7" fill="#5A5A6E" text-anchor="middle">2-4 GPU hours</text>
      <text x="460" y="245" font-size="7" fill="#5A5A6E" text-anchor="middle">$5-20 cost</text>

      <polygon points="505,220 545,200 545,240" fill="rgba(168,85,247,0.3)" filter="url(#glow)"/>
      <text x="525" y="175" font-size="8" fill="#5A5A6E" text-anchor="middle">merge &</text>
      <text x="525" y="183" font-size="8" fill="#5A5A6E" text-anchor="middle">quantize</text>

      <circle cx="620" cy="220" r="45" fill="rgba(16,185,129,0.03)" stroke="rgba(16,185,129,0.06)" stroke-width="1"/>
      <text x="620" y="195" font-size="10" font-weight="900" fill="#10B981" text-anchor="middle">4. DISTILL</text>
      <text x="620" y="208" font-size="8" fill="#E8E8EE" text-anchor="middle">TO SMALLER</text>
      <text x="620" y="225" font-size="7" fill="#5A5A6E" text-anchor="middle">Llama 3.1 8B</text>
      <text x="620" y="233" font-size="7" fill="#5A5A6E" text-anchor="middle">→ 3B/1B</text>
      <text x="620" y="245" font-size="7" fill="#5A5A6E" text-anchor="middle">edge deploy</text>

      <path d="M 665,220 Q 700,170 720,220 Q 700,270 665,220" stroke="rgba(16,185,129,0.3)" stroke-width="2" fill="none" marker-end="url(#arrow)"/>
      <text x="700" y="160" font-size="8" fill="#5A5A6E" text-anchor="middle">FEED</text>
      <text x="700" y="168" font-size="8" fill="#5A5A6E" text-anchor="middle">BACK</text>
    </g>
    <defs>
      <marker id="arrow" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto" markerUnits="strokeWidth">
        <path d="M0,0 L0,6 L9,3 z" fill="rgba(16,185,129,0.3)"/>
      </marker>
    </defs>
  </g>

  <g opacity="${opacity(3)}" transform="translate(0, ${translate(3)})">
    <text x="400" y="305" font-family="Orbitron, monospace" font-size="14" font-weight="900" fill="#06B6D4" text-anchor="middle">WHEN TO USE EACH METHOD</text>
    <g font-family="JetBrains Mono, monospace" font-size="9" fill="#E8E8EE">
      <rect x="60" y="320" width="160" height="70" rx="6" fill="rgba(245,158,11,0.03)" stroke="rgba(245,158,11,0.06)" stroke-width="0.5"/>
      <text x="70" y="338" font-size="10" font-weight="900" fill="#F59E0B">QLORA</text>
      <text x="70" y="352" font-size="8" fill="#E8E8EE">4-bit + LoRA</text>
      <text x="70" y="363" font-size="7" fill="#5A5A6E">Single GPU</text>
      <text x="70" y="373" font-size="7" fill="#5A5A6E">Memory efficient</text>

      <rect x="240" y="320" width="160" height="70" rx="6" fill="rgba(168,85,247,0.03)" stroke="rgba(168,85,247,0.06)" stroke-width="0.5"/>
      <text x="250" y="338" font-size="10" font-weight="900" fill="#A855F7">LORA</text>
      <text x="250" y="352" font-size="8" fill="#E8E8EE">r=8-64</text>
      <text x="250" y="363" font-size="7" fill="#5A5A6E">Fast iteration</text>
      <text x="250" y="373" font-size="7" fill="#5A5A6E">Composable</text>

      <rect x="420" y="320" width="160" height="70" rx="6" fill="rgba(236,72,153,0.03)" stroke="rgba(236,72,153,0.06)" stroke-width="0.5"/>
      <text x="430" y="338" font-size="10" font-weight="900" fill="#EC4899">FULL FT</text>
      <text x="430" y="352" font-size="8" fill="#E8E8EE">All params</text>
      <text x="430" y="363" font-size="7" fill="#5A5A6E">Max quality</text>
      <text x="430" y="373" font-size="7" fill="#5A5A6E">High compute</text>

      <rect x="600" y="320" width="160" height="70" rx="6" fill="rgba(16,185,129,0.03)" stroke="rgba(16,185,129,0.06)" stroke-width="0.5"/>
      <text x="610" y="338" font-size="10" font-weight="900" fill="#10B981">DISTILL</text>
      <text x="610" y="352" font-size="8" fill="#E8E8EE">Teacher→Student</text>
      <text x="610" y="363" font-size="7" fill="#5A5A6E">Speed/Size</text>
      <text x="610" y="373" font-size="7" fill="#5A5A6E">Production</text>
    </g>
  </g>

  <g opacity="${opacity(4)}" transform="translate(0, ${translate(4)})">
    <text x="400" y="410" font-family="Orbitron, monospace" font-size="14" font-weight="900" fill="#10B981" text-anchor="middle">REAL RESULTS (Llama 3.1 8B → Domain Expert)</text>
    <g font-family="JetBrains Mono, monospace" font-size="11" fill="#E8E8EE" text-anchor="middle">
      <text x="160" y="432" font-size="22" font-weight="900" fill="#F59E0B">+23%</text>
      <text x="160" y="448" font-size="8" fill="#5A5A6E">ACCURACY</text>
      <text x="320" y="432" font-size="22" font-weight="900" fill="#A855F7">4.2x</text>
      <text x="320" y="448" font-size="8" fill="#5A5A6E">FASTER</text>
      <text x="480" y="432" font-size="22" font-weight="900" fill="#06B6D4">$47</text>
      <text x="480" y="448" font-size="8" fill="#5A5A6E">TOTAL COST</text>
      <text x="640" y="432" font-size="22" font-weight="900" fill="#EC4899">3 cycles</text>
      <text x="640" y="448" font-size="8" fill="#5A5A6E">TO CONVERGE</text>
    </g>
  </g>

  <g opacity="${opacity(5)}" transform="translate(0, ${translate(5)})">
    <line x1="80" y1="440" x2="720" y2="440" stroke="rgba(245,158,11,0.04)" stroke-width="0.5"/>
    <text x="400" y="462" font-family="JetBrains Mono, monospace" font-size="10" fill="#5A5A6E" text-anchor="middle" letter-spacing="1">
      DATA IS THE NEW OIL. SYNTHETIC DATA IS THE REFINERY.
    </text>
    <circle cx="400" cy="480" r="2" fill="#F59E0B" filter="url(#glow)"/>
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
  writeFileSync('/tmp/fine-tuning-flywheel.gif', gifBuffer);
  console.log(`GIF created: ${(gifBuffer.length / 1024).toFixed(0)}KB`);
  return gifBuffer;
}

main().catch(console.error);