import 'dotenv/config';
import { writeFileSync, mkdirSync, existsSync } from 'fs';
import sharp from 'sharp';
import GIFEncoder from 'gif-encoder-2';
import { createCanvas, loadImage } from 'canvas';

const W = 800, H = 500;
const FRAMES_DIR = '/tmp/ani-frames-lc-rag';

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
    <linearGradient id="tealGold" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" style="stop-color:#00D4AA"/>
      <stop offset="100%" style="stop-color:#FFD700"/>
    </linearGradient>
    <linearGradient id="purplePink" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" style="stop-color:#8B5CF6"/>
      <stop offset="100%" style="stop-color:#EC4899"/>
    </linearGradient>
    <filter id="glow"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <filter id="glowS"><feGaussianBlur stdDeviation="8" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>

  <rect width="${W}" height="${H}" rx="12" fill="url(#bg)"/>
  <g opacity="0.015">
    ${[100,200,300,400].map(y => `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="#00D4AA" stroke-width="0.3"/>`).join('')}
    ${[200,400,600].map(x => `<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="#00D4AA" stroke-width="0.3"/>`).join('')}
  </g>
  <rect x="1" y="1" width="${W-2}" height="${H-2}" rx="12" fill="none" stroke="rgba(0,212,170,0.08)" stroke-width="1"/>

  <rect x="0" y="0" width="${W}" height="46" fill="rgba(0,212,170,0.012)"/>
  <circle cx="18" cy="23" r="2.5" fill="#00D4AA" filter="url(#glow)"/>
  <text x="28" y="26" font-family="JetBrains Mono, monospace" font-size="8" fill="#00D4AA" letter-spacing="2">CONTEXT ENGINEERING</text>
  <circle cx="770" cy="23" r="2" fill="#EC4899" opacity="${show(1) ? '0.8' : '0'}"><animate attributeName="opacity" values="0.8;0.2;0.8" dur="2s" repeatCount="indefinite"/></circle>

  <text x="400" y="90" font-family="Orbitron, monospace" font-size="22" font-weight="900" fill="#E8E8EE" text-anchor="middle" letter-spacing="2" opacity="${opacity(1)}">
    <tspan fill="url(#tealGold)">LONG-CONTEXT</tspan> VS <tspan fill="url(#purplePink)">RAG</tspan>
  </text>
  <text x="400" y="115" font-family="JetBrains Mono, monospace" font-size="10" fill="#5A5A6E" text-anchor="middle" letter-spacing="3" opacity="${opacity(1)}">
    THE CONTEXT WINDOW EXPANSION ECONOMICS
  </text>

  <g opacity="${opacity(2)}" transform="translate(0, ${translate(2)})">
    <text x="400" y="150" font-family="Orbitron, monospace" font-size="14" font-weight="900" fill="#00D4AA" text-anchor="middle">CONTEXT WINDOW GROWTH</text>
    <g font-family="JetBrains Mono, monospace" font-size="11" fill="#E8E8EE" text-anchor="middle">
      <rect x="80" y="165" width="140" height="60" rx="6" fill="rgba(0,212,170,0.03)" stroke="rgba(0,212,170,0.06)" stroke-width="0.5"/>
      <text x="150" y="190" font-size="24" font-weight="900" fill="#00D4AA">4K</text>
      <text x="150" y="215" font-size="9" fill="#5A5A6E">GPT-3.5 (2022)</text>

      <rect x="240" y="165" width="140" height="60" rx="6" fill="rgba(139,92,246,0.03)" stroke="rgba(139,92,246,0.06)" stroke-width="0.5"/>
      <text x="310" y="190" font-size="24" font-weight="900" fill="#8B5CF6">128K</text>
      <text x="310" y="215" font-size="9" fill="#5A5A6E">GPT-4o (2024)</text>

      <rect x="400" y="165" width="140" height="60" rx="6" fill="rgba(236,72,153,0.03)" stroke="rgba(236,72,153,0.06)" stroke-width="0.5"/>
      <text x="470" y="190" font-size="20" font-weight="900" fill="#EC4899">1M</text>
      <text x="470" y="215" font-size="9" fill="#5A5A6E">Gemini 1.5 (2024)</text>

      <rect x="560" y="165" width="140" height="60" rx="6" fill="rgba(255,215,0,0.03)" stroke="rgba(255,215,0,0.06)" stroke-width="0.5"/>
      <text x="630" y="190" font-size="20" font-weight="900" fill="#FFD700">10M</text>
      <text x="630" y="215" font-size="9" fill="#5A5A6E">Gemini 2.0 (2025)</text>
    </g>
  </g>

  <g opacity="${opacity(3)}" transform="translate(0, ${translate(3)})">
    <text x="400" y="255" font-family="Orbitron, monospace" font-size="14" font-weight="900" fill="#FFD700" text-anchor="middle">COST PER 1K TOKENS (INPUT)</text>
    <g font-family="JetBrains Mono, monospace" font-size="10" fill="#E8E8EE" text-anchor="middle">
      <line x1="80" y1="270" x2="720" y2="270" stroke="rgba(0,212,170,0.04)" stroke-width="0.5"/>
      <text x="130" y="295" font-size="16" font-weight="900" fill="#00D4AA">$0.0015</text>
      <text x="130" y="312" font-size="8" fill="#5A5A6E">GPT-4o mini</text>
      <text x="300" y="295" font-size="16" font-weight="900" fill="#8B5CF6">$0.005</text>
      <text x="300" y="312" font-size="8" fill="#5A5A6E">GPT-4o</text>
      <text x="470" y="295" font-size="16" font-weight="900" fill="#EC4899">$0.00075</text>
      <text x="470" y="312" font-size="8" fill="#5A5A6E">Gemini 1.5 Flash</text>
      <text x="640" y="295" font-size="16" font-weight="900" fill="#FFD700">$0.00</text>
      <text x="640" y="312" font-size="8" fill="#5A5A6E">Local (Llama 3.1)</text>
    </g>
  </g>

  <g opacity="${opacity(4)}" transform="translate(0, ${translate(4)})">
    <text x="400" y="340" font-family="Orbitron, monospace" font-size="14" font-weight="900" fill="#EC4899" text-anchor="middle">RAG STILL WINS WHEN</text>
    <g font-family="JetBrains Mono, monospace" font-size="10" fill="#E8E8EE">
      <rect x="80" y="355" width="300" height="70" rx="6" fill="rgba(0,212,170,0.02)" stroke="rgba(0,212,170,0.05)" stroke-width="0.5"/>
      <text x="100" y="378" font-size="11" fill="#00D4AA">▸ Private/proprietary data (can't train on it)</text>
      <text x="100" y="395" font-size="11" fill="#00D4AA">▸ Need citations & traceability</text>
      <text x="100" y="412" font-size="11" fill="#00D4AA">▸ Data updates daily (no retraining)</text>

      <rect x="420" y="355" width="300" height="70" rx="6" fill="rgba(236,72,153,0.02)" stroke="rgba(236,72,153,0.05)" stroke-width="0.5"/>
      <text x="440" y="378" font-size="11" fill="#EC4899">▸ Full context fits <128K tokens</text>
      <text x="440" y="395" font-size="11" fill="#EC4899">▸ Low-latency single-call needed</text>
      <text x="440" y="412" font-size="11" fill="#EC4899">▸ Simpler architecture preferred</text>
    </g>
  </g>

  <g opacity="${opacity(5)}" transform="translate(0, ${translate(5)})">
    <line x1="80" y1="440" x2="720" y2="440" stroke="rgba(0,212,170,0.04)" stroke-width="0.5"/>
    <text x="400" y="462" font-family="JetBrains Mono, monospace" font-size="10" fill="#5A5A6E" text-anchor="middle" letter-spacing="1">
      HYBRID: RAG for retrieval + long-context for synthesis = best of both
    </text>
    <circle cx="400" cy="480" r="2" fill="#00D4AA" filter="url(#glow)"/>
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
  writeFileSync('/tmp/long-context-vs-rag.gif', gifBuffer);
  console.log(`GIF created: ${(gifBuffer.length / 1024).toFixed(0)}KB`);
  return gifBuffer;
}

main().catch(console.error);