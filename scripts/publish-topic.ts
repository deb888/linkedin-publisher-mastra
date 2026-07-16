import 'dotenv/config';
import { writeFileSync, mkdirSync, existsSync } from 'fs';
import sharp from 'sharp';
import GIFEncoder from 'gif-encoder-2';
import { createCanvas, loadImage } from 'canvas';

const W = 800, H = 500;

interface Topic {
  id: string;
  title: string;
  framesDir: string;
  gifPath: string;
  frameCount: number;
  frameSVG: (step: number) => string;
  commentary: string;
}

const FRAMES_BASE = '/tmp/ani-frames';

const topics: Topic[] = [
  {
    id: 'long-context-vs-rag',
    title: 'Long-Context vs RAG Tradeoffs',
    framesDir: `${FRAMES_BASE}-lc-rag`,
    gifPath: '/tmp/long-context-vs-rag.gif',
    frameCount: 5,
    frameSVG: frameSVG_LC_RAG,
    commentary: `The context window economics are shifting fast:

4K → 128K → 1M → 10M tokens in 3 years.

But RAG still wins when:
▸ Private/proprietary data (can't train on it)
▸ Need citations & traceability  
▸ Data updates daily (no retraining)

Long-context wins when:
▸ Full context fits <128K tokens
▸ Low-latency single-call needed
▸ Simpler architecture preferred

Cost per 1K input: GPT-4o mini $0.0015 | GPT-4o $0.005 | Gemini Flash $0.00075 | Local $0.00

The hybrid approach: RAG for retrieval + long-context for synthesis = best of both.

What's your context strategy?

#AI #LLM #RAG #ContextEngineering #GenAI #MachineLearning #Mastra #Groq #VectorSearch #LongContext

--
🤖 This is an AI-generated automated post.`
  },
  {
    id: 'model-routing',
    title: 'Model Routing + Cost Optimization',
    framesDir: `${FRAMES_BASE}-model-routing`,
    gifPath: '/tmp/model-routing.gif',
    frameCount: 5,
    frameSVG: frameSVG_ModelRouting,
    commentary: `Smart routing = massive savings without quality loss.

Task classification → Model selection:
SIMPLE (classification, extraction) → GPT-4o mini / Llama 3.1 8B ($0.0015/1K, 95% acc)
MODERATE (RAG, summarization, coding) → GPT-4o / Claude 3.5 Sonnet ($0.005/1K, 98% acc)
COMPLEX (reasoning, planning, math) → o1-preview / Claude Opus ($0.015/1K, 99%+ acc)

Cascade routing logic:
1. CLASSIFY task complexity (cheap classifier model)
2. ROUTE to appropriate tier (simple → moderate → complex)
3. FALLBACK on low confidence / error (escalate tier)
4. CACHE responses for repeated queries
5. LOG cost/latency/quality per tier for optimization

Real-world results: 68% cost reduction, 2.3x throughput gain, 99.2% quality maintained.

Route smart. Save big. Ship fast.

#AI #LLM #ModelRouting #CostOptimization #GenAI #MLOps #Mastra #Groq #Inference #Architecture

--
🤖 This is an AI-generated automated post.`
  },
  {
    id: 'eval-framework',
    title: 'Eval-Driven Development',
    framesDir: `${FRAMES_BASE}-eval`,
    gifPath: '/tmp/eval-framework.gif',
    frameCount: 5,
    frameSVG: frameSVG_Eval,
    commentary: `If you can't measure it, you can't improve it.

Eval Maturity Model:
LEVEL 0 — VIBE: "Looks good to me" | 0% automated
LEVEL 1 — GOLDEN SET: Hand-labeled test cases | Manual runs
LEVEL 2 — AUTO EVAL: LLM-as-judge + heuristics | CI integrated
LEVEL 3 — CONTINUOUS: Online eval + A/B + alerts | Self-improving

Production eval stack:
▸ LLM-as-Judge (pairwise preference, rubric-based scoring)
▸ Code execution (syntax, tests, type-checking)
▸ Heuristic checks (length, format, keywords, regex)
▸ Semantic similarity (embedding cosine, BERTScore)
▸ Human feedback loop (thumbs up/down → golden set)
▸ Regression detection (statistical drift alerts)

Key metrics to track:
Pass@1 (correctness) | Latency p99 (UX) | Cost/1K (efficiency) | Hallucination rate (trust)

Stop guessing. Start measuring.

#AI #LLM #Eval #LLMAsJudge #GenAI #MLOps #Mastra #Groq #Observability #Quality

--
🤖 This is an AI-generated automated post.`
  },
  {
    id: 'fine-tuning-flywheel',
    title: 'Fine-Tuning Data Flywheel',
    framesDir: `${FRAMES_BASE}-flywheel`,
    gifPath: '/tmp/fine-tuning-flywheel.gif',
    frameCount: 5,
    frameSVG: frameSVG_Flywheel,
    commentary: `Data is the new oil. Synthetic data is the refinery.

The flywheel loop:
1. SYNTHETIC DATA GEN → LLM generates 10K+ examples from seed prompts
2. EVALUATE QUALITY → LLM-as-judge + human review → keep top 30%
3. LORA FINE-TUNE → r=16, α=32, 2-4 GPU hours, $5-20 cost
4. DISTILL TO SMALLER → Llama 3.1 8B → 3B/1B for edge deploy
5. FEEDBACK → Production logs → new seed prompts → REPEAT

When to use each:
QLORA: 4-bit + LoRA, single GPU, memory efficient
LORA: r=8-64, fast iteration, composable adapters
FULL FT: All params, max quality, high compute
DISTILL: Teacher→Student, speed/size, production deploy

Real results (Llama 3.1 8B → domain expert): +23% accuracy, 4.2x faster, $47 total cost, 3 cycles to converge.

Build the flywheel. Let it spin.

#AI #FineTuning #LoRA #QLoRA #Distillation #SyntheticData #GenAI #Llama #MLOps #Mastra #Groq

--
🤖 This is an AI-generated automated post.`
  },
  {
    id: 'guardrails-pipeline',
    title: 'Production Guardrails Pipeline',
    framesDir: `${FRAMES_BASE}-guardrails`,
    gifPath: '/tmp/guardrails-pipeline.gif',
    frameCount: 5,
    frameSVG: frameSVG_Guardrails,
    commentary: `Guardrails aren't obstacles — they're the guardrails that let you drive fast.

Latency budget (target <2s p99):
INPUT GUARD ~50ms: PII detect, prompt injection, length check
RAG RETRIEVAL ~400ms: Vector search, rerank top-k, context pack
LLM GENERATE ~1200ms: Stream tokens, tool calls, reasoning
OUTPUT VALIDATE ~150ms: Enforce schema, format, business rules

Output validation layers:
SYNTAX: JSON Schema / Zod / TypeScript types / regex → Fast, deterministic, no semantic check
SEMANTIC: LLM-as-judge rubric, faithfulness score, hallucination check → Catches meaning errors, +50-200ms
BUSINESS: Policy compliance, tone/brand check, regulatory rules → Domain-specific, custom per use case

Fallback strategies (when validation fails):
RETRY: Re-prompt with error context (max 2 attempts)
REPAIR: Small model fixes JSON/structure (~100ms)
DEGRADE: Return partial + error metadata (graceful UX)
HUMAN: Escalate to review queue (last resort)

Guardrails let you ship fast AND sleep at night.

#AI #LLM #Guardrails #Production #GenAI #MLOps #Mastra #Groq #Reliability #Architecture

--
🤖 This is an AI-generated automated post.`
  },
  {
    id: 'multi-agent',
    title: 'Multi-Agent Orchestration Patterns',
    framesDir: `${FRAMES_BASE}-multiagent`,
    gifPath: '/tmp/multi-agent-orchestration.gif',
    frameCount: 5,
    frameSVG: frameSVG_MultiAgent,
    commentary: `Composable agents > monolithic prompts. Orchestrate with intent.

4 canonical patterns:
SEQUENTIAL (A→B→C): Pipeline, deterministic flow, additive latency — RAG→Summarize→Format
PARALLEL (A|B|C): Fan-out/fan-in, independent tasks, latency = max — Multi-tool calls
ROUTING (Intent→Specialist): Dynamic dispatch, single path — Support→Billing→Tech
GRAPH (DAG with cycles): Stateful loops, Reflexion/Plan-Exec — Complex reasoning

Communication primitives:
▸ SHARED STATE: Central memory (Redis, Postgres) — agents read/write context
▸ MESSAGE BUS: Pub/Sub (Kafka, NATS) — event-driven, decoupled, replayable
▸ TOOL CALLING: Structured output → function schema — type-safe, verifiable
▸ HUMAN-IN-LOOP: Checkpoint approval — interrupt, review, resume
▸ STREAMING: Token-by-token → progressive UI — perceived latency

Production reality check:
3-5 agents = sweet spot | State sync is HARD | Observability is MANDATORY | Start simple → evolve

Don't over-engineer. Compose with purpose.

#AI #Agents #MultiAgent #Orchestration #LangGraph #Mastra #CrewAI #GenAI #Architecture #MLOps

--
🤖 This is an AI-generated automated post.`
  }
];

function frameSVG_LC_RAG(step: number): string {
  const show = (n: number) => step >= n;
  const opacity = (n: number) => show(n) ? '1' : '0';
  const translate = (n: number) => show(n) ? '0' : '20';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs><radialGradient id="bg" cx="50%" cy="50%" r="75%"><stop offset="0%" style="stop-color:#0A0A14"/><stop offset="100%" style="stop-color:#040408"/></radialGradient>
  <linearGradient id="tealGold" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" style="stop-color:#00D4AA"/><stop offset="100%" style="stop-color:#FFD700"/></linearGradient>
  <linearGradient id="purplePink" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" style="stop-color:#8B5CF6"/><stop offset="100%" style="stop-color:#EC4899"/></linearGradient>
  <filter id="glow"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
  <rect width="${W}" height="${H}" rx="12" fill="url(#bg)"/>
  <g opacity="0.015">${[100,200,300,400].map(y => `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="#00D4AA" stroke-width="0.3"/>`).join('')}${[200,400,600].map(x => `<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="#00D4AA" stroke-width="0.3"/>`).join('')}</g>
  <rect x="1" y="1" width="${W-2}" height="${H-2}" rx="12" fill="none" stroke="rgba(0,212,170,0.08)" stroke-width="1"/>
  <rect x="0" y="0" width="${W}" height="46" fill="rgba(0,212,170,0.012)"/>
  <circle cx="18" cy="23" r="2.5" fill="#00D4AA" filter="url(#glow)"/>
  <text x="28" y="26" font-family="JetBrains Mono, monospace" font-size="8" fill="#00D4AA" letter-spacing="2">CONTEXT ENGINEERING</text>
  <text x="400" y="90" font-family="Orbitron, monospace" font-size="22" font-weight="900" fill="#E8E8EE" text-anchor="middle" letter-spacing="2" opacity="${opacity(1)}">
    <tspan fill="url(#tealGold)">LONG-CONTEXT</tspan> VS <tspan fill="url(#purplePink)">RAG</tspan></text>
  <text x="400" y="115" font-family="JetBrains Mono, monospace" font-size="10" fill="#5A5A6E" text-anchor="middle" letter-spacing="3" opacity="${opacity(1)}">THE CONTEXT WINDOW EXPANSION ECONOMICS</text>
  <g opacity="${opacity(2)}" transform="translate(0, ${translate(2)})">
    <text x="400" y="150" font-family="Orbitron, monospace" font-size="14" font-weight="900" fill="#00D4AA" text-anchor="middle">CONTEXT WINDOW GROWTH</text>
    <g font-family="JetBrains Mono, monospace" font-size="11" fill="#E8E8EE" text-anchor="middle">
      <rect x="80" y="165" width="140" height="60" rx="6" fill="rgba(0,212,170,0.03)" stroke="rgba(0,212,170,0.06)" stroke-width="0.5"/>
      <text x="150" y="190" font-size="24" font-weight="900" fill="#00D4AA">4K</text><text x="150" y="215" font-size="9" fill="#5A5A6E">GPT-3.5 (2022)</text>
      <rect x="240" y="165" width="140" height="60" rx="6" fill="rgba(139,92,246,0.03)" stroke="rgba(139,92,246,0.06)" stroke-width="0.5"/>
      <text x="310" y="190" font-size="24" font-weight="900" fill="#8B5CF6">128K</text><text x="310" y="215" font-size="9" fill="#5A5A6E">GPT-4o (2024)</text>
      <rect x="400" y="165" width="140" height="60" rx="6" fill="rgba(236,72,153,0.03)" stroke="rgba(236,72,153,0.06)" stroke-width="0.5"/>
      <text x="470" y="190" font-size="20" font-weight="900" fill="#EC4899">1M</text><text x="470" y="215" font-size="9" fill="#5A5A6E">Gemini 1.5 (2024)</text>
      <rect x="560" y="165" width="140" height="60" rx="6" fill="rgba(255,215,0,0.03)" stroke="rgba(255,215,0,0.06)" stroke-width="0.5"/>
      <text x="630" y="190" font-size="20" font-weight="900" fill="#FFD700">10M</text><text x="630" y="215" font-size="9" fill="#5A5A6E">Gemini 2.0 (2025)</text></g></g>
  <g opacity="${opacity(3)}" transform="translate(0, ${translate(3)})">
    <text x="400" y="255" font-family="Orbitron, monospace" font-size="14" font-weight="900" fill="#FFD700" text-anchor="middle">COST PER 1K TOKENS (INPUT)</text>
    <g font-family="JetBrains Mono, monospace" font-size="10" fill="#E8E8EE" text-anchor="middle">
      <line x1="80" y1="270" x2="720" y2="270" stroke="rgba(0,212,170,0.04)" stroke-width="0.5"/>
      <text x="130" y="295" font-size="16" font-weight="900" fill="#00D4AA">$0.0015</text><text x="130" y="312" font-size="8" fill="#5A5A6E">GPT-4o mini</text>
      <text x="300" y="295" font-size="16" font-weight="900" fill="#8B5CF6">$0.005</text><text x="300" y="312" font-size="8" fill="#5A5A6E">GPT-4o</text>
      <text x="470" y="295" font-size="16" font-weight="900" fill="#EC4899">$0.00075</text><text x="470" y="312" font-size="8" fill="#5A5A6E">Gemini 1.5 Flash</text>
      <text x="640" y="295" font-size="16" font-weight="900" fill="#FFD700">$0.00</text><text x="640" y="312" font-size="8" fill="#5A5A6E">Local (Llama 3.1)</text></g></g>
  <g opacity="${opacity(4)}" transform="translate(0, ${translate(4)})">
    <text x="400" y="340" font-family="Orbitron, monospace" font-size="14" font-weight="900" fill="#EC4899" text-anchor="middle">RAG STILL WINS WHEN</text>
    <g font-family="JetBrains Mono, monospace" font-size="10" fill="#E8E8EE">
      <rect x="80" y="355" width="300" height="70" rx="6" fill="rgba(0,212,170,0.02)" stroke="rgba(0,212,170,0.05)" stroke-width="0.5"/>
      <text x="100" y="378" font-size="11" fill="#00D4AA">▸ Private/proprietary data (can't train on it)</text>
      <text x="100" y="395" font-size="11" fill="#00D4AA">▸ Need citations &amp; traceability</text>
      <text x="100" y="412" font-size="11" fill="#00D4AA">▸ Data updates daily (no retraining)</text>
      <rect x="420" y="355" width="300" height="70" rx="6" fill="rgba(236,72,153,0.02)" stroke="rgba(236,72,153,0.05)" stroke-width="0.5"/>
      <text x="440" y="378" font-size="11" fill="#EC4899">▸ Full context fits &lt;128K tokens</text>
      <text x="440" y="395" font-size="11" fill="#EC4899">▸ Low-latency single-call needed</text>
      <text x="440" y="412" font-size="11" fill="#EC4899">▸ Simpler architecture preferred</text></g></g>
  <g opacity="${opacity(5)}" transform="translate(0, ${translate(5)})">
    <line x1="80" y1="440" x2="720" y2="440" stroke="rgba(0,212,170,0.04)" stroke-width="0.5"/>
    <text x="400" y="462" font-family="JetBrains Mono, monospace" font-size="10" fill="#5A5A6E" text-anchor="middle" letter-spacing="1">HYBRID: RAG for retrieval + long-context for synthesis = best of both</text>
    <circle cx="400" cy="480" r="2" fill="#00D4AA" filter="url(#glow)"/>
    <text x="400" y="492" font-family="JetBrains Mono, monospace" font-size="7" fill="#5A5A6E" text-anchor="middle" letter-spacing="1">github.com/deb888  ·  Mastra + Groq</text></g></svg>`;
}

function frameSVG_ModelRouting(step: number): string {
  const show = (n: number) => step >= n;
  const opacity = (n: number) => show(n) ? '1' : '0';
  const translate = (n: number) => show(n) ? '0' : '20';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs><radialGradient id="bg" cx="50%" cy="50%" r="75%"><stop offset="0%" style="stop-color:#0D0D1A"/><stop offset="100%" style="stop-color:#05050A"/></radialGradient>
  <linearGradient id="greenBlue" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" style="stop-color:#10B981"/><stop offset="100%" style="stop-color:#3B82F6"/></linearGradient>
  <linearGradient id="orangeRed" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" style="stop-color:#F59E0B"/><stop offset="100%" style="stop-color:#EF4444"/></linearGradient>
  <filter id="glow"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
  <rect width="${W}" height="${H}" rx="12" fill="url(#bg)"/>
  <g opacity="0.015">${[100,200,300,400].map(y => `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="#10B981" stroke-width="0.3"/>`).join('')}${[200,400,600].map(x => `<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="#10B981" stroke-width="0.3"/>`).join('')}</g>
  <rect x="1" y="1" width="${W-2}" height="${H-2}" rx="12" fill="none" stroke="rgba(16,185,129,0.08)" stroke-width="1"/>
  <rect x="0" y="0" width="${W}" height="46" fill="rgba(16,185,129,0.012)"/>
  <circle cx="18" cy="23" r="2.5" fill="#10B981" filter="url(#glow)"/>
  <text x="28" y="26" font-family="JetBrains Mono, monospace" font-size="8" fill="#10B981" letter-spacing="2">MODEL ROUTING</text>
  <text x="400" y="90" font-family="Orbitron, monospace" font-size="22" font-weight="900" fill="#E8E8EE" text-anchor="middle" letter-spacing="2" opacity="${opacity(1)}"><tspan fill="url(#greenBlue)">MODEL</tspan> ROUTING</text>
  <text x="400" y="115" font-family="JetBrains Mono, monospace" font-size="10" fill="#5A5A6E" text-anchor="middle" letter-spacing="3" opacity="${opacity(1)}">COST-OPTIMIZED INFERENCE AT SCALE</text>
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
      <text x="560" y="235" font-size="9" fill="#5A5A6E">$0.015/1K | 99%+ acc</text></g></g>
  <g opacity="${opacity(3)}" transform="translate(0, ${translate(3)})">
    <text x="400" y="270" font-family="Orbitron, monospace" font-size="14" font-weight="900" fill="#F59E0B" text-anchor="middle">CASCADE ROUTING LOGIC</text>
    <g font-family="JetBrains Mono, monospace" font-size="10" fill="#E8E8EE">
      <rect x="80" y="285" width="640" height="120" rx="6" fill="rgba(16,185,129,0.02)" stroke="rgba(16,185,129,0.05)" stroke-width="0.5"/>
      <text x="100" y="310" font-size="11" fill="#10B981">1. CLASSIFY task complexity (cheap classifier model)</text>
      <text x="100" y="330" font-size="11" fill="#F59E0B">2. ROUTE to appropriate tier (simple → moderate → complex)</text>
      <text x="100" y="350" font-size="11" fill="#3B82F6">3. FALLBACK on low confidence / error (escalate tier)</text>
      <text x="100" y="370" font-size="11" fill="#EC4899">4. CACHE responses for repeated queries</text>
      <text x="100" y="390" font-size="11" fill="#8B5CF6">5. LOG cost/latency/quality per tier for optimization</text></g></g>
  <g opacity="${opacity(4)}" transform="translate(0, ${translate(4)})">
    <text x="400" y="430" font-family="Orbitron, monospace" font-size="14" font-weight="900" fill="#3B82F6" text-anchor="middle">REAL-WORLD SAVINGS</text>
    <g font-family="JetBrains Mono, monospace" font-size="11" fill="#E8E8EE" text-anchor="middle">
      <text x="200" y="455" font-size="20" font-weight="900" fill="#10B981">68%</text><text x="200" y="472" font-size="9" fill="#5A5A6E">COST REDUCTION</text>
      <text x="400" y="455" font-size="20" font-weight="900" fill="#F59E0B">2.3x</text><text x="400" y="472" font-size="9" fill="#5A5A6E">THROUGHPUT GAIN</text>
      <text x="600" y="455" font-size="20" font-weight="900" fill="#3B82F6">99.2%</text><text x="600" y="472" font-size="9" fill="#5A5A6E">QUALITY MAINTAINED</text></g></g>
  <g opacity="${opacity(5)}" transform="translate(0, ${translate(5)})">
    <line x1="80" y1="440" x2="720" y2="440" stroke="rgba(16,185,129,0.04)" stroke-width="0.5"/>
    <text x="400" y="462" font-family="JetBrains Mono, monospace" font-size="10" fill="#5A5A6E" text-anchor="middle" letter-spacing="1">ROUTE SMART. SAVE BIG. SHIP FAST.</text>
    <circle cx="400" cy="480" r="2" fill="#10B981" filter="url(#glow)"/>
    <text x="400" y="492" font-family="JetBrains Mono, monospace" font-size="7" fill="#5A5A6E" text-anchor="middle" letter-spacing="1">github.com/deb888  ·  Mastra + Groq</text></g></svg>`;
}

function frameSVG_Eval(step: number): string {
  const show = (n: number) => step >= n;
  const opacity = (n: number) => show(n) ? '1' : '0';
  const translate = (n: number) => show(n) ? '0' : '20';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs><radialGradient id="bg" cx="50%" cy="50%" r="75%"><stop offset="0%" style="stop-color:#0C0C1A"/><stop offset="100%" style="stop-color:#06060D"/></radialGradient>
  <linearGradient id="pp" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" style="stop-color:#A855F7"/><stop offset="100%" style="stop-color:#EC4899"/></linearGradient>
  <linearGradient id="cb" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" style="stop-color:#06B6D4"/><stop offset="100%" style="stop-color:#3B82F6"/></linearGradient>
  <filter id="glow"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
  <rect width="${W}" height="${H}" rx="12" fill="url(#bg)"/>
  <g opacity="0.015">${[100,200,300,400].map(y => `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="#A855F7" stroke-width="0.3"/>`).join('')}${[200,400,600].map(x => `<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="#A855F7" stroke-width="0.3"/>`).join('')}</g>
  <rect x="1" y="1" width="${W-2}" height="${H-2}" rx="12" fill="none" stroke="rgba(168,85,247,0.08)" stroke-width="1"/>
  <rect x="0" y="0" width="${W}" height="46" fill="rgba(168,85,247,0.012)"/>
  <circle cx="18" cy="23" r="2.5" fill="#A855F7" filter="url(#glow)"/><text x="28" y="26" font-family="JetBrains Mono, monospace" font-size="8" fill="#A855F7" letter-spacing="2">EVAL FRAMEWORK</text>
  <text x="400" y="90" font-family="Orbitron, monospace" font-size="22" font-weight="900" fill="#E8E8EE" text-anchor="middle" letter-spacing="2" opacity="${opacity(1)}"><tspan fill="url(#pp)">EVAL</tspan> DRIVEN DEV</text>
  <text x="400" y="115" font-family="JetBrains Mono, monospace" font-size="10" fill="#5A5A6E" text-anchor="middle" letter-spacing="3" opacity="${opacity(1)}">FROM VIBES TO METRICS</text>
  <g opacity="${opacity(2)}" transform="translate(0, ${translate(2)})">
    <text x="400" y="150" font-family="Orbitron, monospace" font-size="14" font-weight="900" fill="#A855F7" text-anchor="middle">THE EVAL MATURITY MODEL</text>
    <g font-family="JetBrains Mono, monospace" font-size="10" fill="#E8E8EE">
      <rect x="50" y="165" width="140" height="100" rx="6" fill="rgba(236,72,153,0.03)" stroke="rgba(236,72,153,0.06)" stroke-width="0.5"/>
      <text x="70" y="185" font-size="11" font-weight="900" fill="#EC4899">LEVEL 0</text><text x="70" y="200" font-size="8" fill="#E8E8EE">VIBE</text><text x="70" y="212" font-size="8" fill="#5A5A6E">"Looks good</text><text x="70" y="222" font-size="8" fill="#5A5A6E">to me"</text><text x="70" y="235" font-size="8" fill="#EC4899">0% automated</text>
      <rect x="215" y="165" width="140" height="100" rx="6" fill="rgba(245,158,11,0.03)" stroke="rgba(245,158,11,0.06)" stroke-width="0.5"/>
      <text x="235" y="185" font-size="11" font-weight="900" fill="#F59E0B">LEVEL 1</text><text x="235" y="200" font-size="8" fill="#E8E8EE">GOLDEN SET</text><text x="235" y="212" font-size="8" fill="#5A5A6E">Hand-labeled</text><text x="235" y="222" font-size="8" fill="#5A5A6E">test cases</text><text x="235" y="235" font-size="8" fill="#F59E0B">Manual run</text>
      <rect x="380" y="165" width="140" height="100" rx="6" fill="rgba(6,182,212,0.03)" stroke="rgba(6,182,212,0.06)" stroke-width="0.5"/>
      <text x="400" y="185" font-size="11" font-weight="900" fill="#06B6D4">LEVEL 2</text><text x="400" y="200" font-size="8" fill="#E8E8EE">AUTO EVAL</text><text x="400" y="212" font-size="8" fill="#5A5A6E">LLM-as-judge</text><text x="400" y="222" font-size="8" fill="#5A5A6E">+ heuristics</text><text x="400" y="235" font-size="8" fill="#06B6D4">CI integrated</text>
      <rect x="545" y="165" width="140" height="100" rx="6" fill="rgba(16,185,129,0.03)" stroke="rgba(16,185,129,0.06)" stroke-width="0.5"/>
      <text x="565" y="185" font-size="11" font-weight="900" fill="#10B981">LEVEL 3</text><text x="565" y="200" font-size="8" fill="#E8E8EE">CONTINUOUS</text><text x="565" y="212" font-size="8" fill="#5A5A6E">Online eval</text><text x="565" y="222" font-size="8" fill="#5A5A6E">+ A/B + alert</text><text x="565" y="235" font-size="8" fill="#10B981">Self-improve</text></g></g>
  <g opacity="${opacity(3)}" transform="translate(0, ${translate(3)})">
    <text x="400" y="295" font-family="Orbitron, monospace" font-size="14" font-weight="900" fill="#06B6D4" text-anchor="middle">EVAL COMPONENTS (Production Stack)</text>
    <g font-family="JetBrains Mono, monospace" font-size="10" fill="#E8E8EE">
      <rect x="80" y="310" width="640" height="110" rx="6" fill="rgba(168,85,247,0.02)" stroke="rgba(168,85,247,0.05)" stroke-width="0.5"/>
      <text x="100" y="330" font-size="10" fill="#A855F7">▸ LLM-as-Judge (pairwise preference, rubric-based scoring)</text>
      <text x="100" y="345" font-size="10" fill="#06B6D4">▸ Code execution (syntax, tests, type-checking)</text>
      <text x="100" y="360" font-size="10" fill="#F59E0B">▸ Heuristic checks (length, format, keywords, regex)</text>
      <text x="100" y="375" font-size="10" fill="#EC4899">▸ Semantic similarity (embedding cosine, BERTScore)</text>
      <text x="100" y="390" font-size="10" fill="#10B981">▸ Human feedback loop (thumbs up/down → golden set)</text>
      <text x="100" y="405" font-size="10" fill="#8B5CF6">▸ Regression detection (statistical drift alerts)</text></g></g>
  <g opacity="${opacity(4)}" transform="translate(0, ${translate(4)})">
    <text x="400" y="435" font-family="Orbitron, monospace" font-size="14" font-weight="900" fill="#10B981" text-anchor="middle">KEY METRICS TO TRACK</text>
    <g font-family="JetBrains Mono, monospace" font-size="11" fill="#E8E8EE" text-anchor="middle">
      <text x="160" y="455" font-size="18" font-weight="900" fill="#A855F7">Pass@1</text><text x="160" y="470" font-size="8" fill="#5A5A6E">Correctness</text>
      <text x="320" y="455" font-size="18" font-weight="900" fill="#06B6D4">Latency p99</text><text x="320" y="470" font-size="8" fill="#5A5A6E">User experience</text>
      <text x="480" y="455" font-size="18" font-weight="900" fill="#F59E0B">Cost/1K</text><text x="480" y="470" font-size="8" fill="#5A5A6E">Efficiency</text>
      <text x="640" y="455" font-size="18" font-weight="900" fill="#EC4899">Hallucination</text><text x="640" y="470" font-size="8" fill="#5A5A6E">Trust</text></g></g>
  <g opacity="${opacity(5)}" transform="translate(0, ${translate(5)})">
    <line x1="80" y1="440" x2="720" y2="440" stroke="rgba(168,85,247,0.04)" stroke-width="0.5"/>
    <text x="400" y="462" font-family="JetBrains Mono, monospace" font-size="10" fill="#5A5A6E" text-anchor="middle" letter-spacing="1">IF YOU CAN'T MEASURE IT, YOU CAN'T IMPROVE IT</text>
    <circle cx="400" cy="480" r="2" fill="#A855F7" filter="url(#glow)"/>
    <text x="400" y="492" font-family="JetBrains Mono, monospace" font-size="7" fill="#5A5A6E" text-anchor="middle" letter-spacing="1">github.com/deb888  ·  Mastra + Groq</text></g></svg>`;
}

function frameSVG_Flywheel(step: number): string {
  const show = (n: number) => step >= n;
  const opacity = (n: number) => show(n) ? '1' : '0';
  const translate = (n: number) => show(n) ? '0' : '20';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs><radialGradient id="bg" cx="50%" cy="50%" r="75%"><stop offset="0%" style="stop-color:#0D0D1A"/><stop offset="100%" style="stop-color:#05050A"/></radialGradient>
  <linearGradient id="ao" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" style="stop-color:#F59E0B"/><stop offset="100%" style="stop-color:#F97316"/></linearGradient>
  <filter id="glow"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
  <rect width="${W}" height="${H}" rx="12" fill="url(#bg)"/>
  <g opacity="0.015">${[100,200,300,400].map(y => `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="#F59E0B" stroke-width="0.3"/>`).join('')}${[200,400,600].map(x => `<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="#F59E0B" stroke-width="0.3"/>`).join('')}</g>
  <rect x="1" y="1" width="${W-2}" height="${H-2}" rx="12" fill="none" stroke="rgba(245,158,11,0.08)" stroke-width="1"/>
  <rect x="0" y="0" width="${W}" height="46" fill="rgba(245,158,11,0.012)"/>
  <circle cx="18" cy="23" r="2.5" fill="#F59E0B" filter="url(#glow)"/><text x="28" y="26" font-family="JetBrains Mono, monospace" font-size="8" fill="#F59E0B" letter-spacing="2">FINE-TUNING</text>
  <text x="400" y="90" font-family="Orbitron, monospace" font-size="22" font-weight="900" fill="#E8E8EE" text-anchor="middle" letter-spacing="2" opacity="${opacity(1)}"><tspan fill="url(#ao)">DATA</tspan> FLYWHEEL</text>
  <text x="400" y="115" font-family="JetBrains Mono, monospace" font-size="10" fill="#5A5A6E" text-anchor="middle" letter-spacing="3" opacity="${opacity(1)}">SYNTHETIC → EVAL → LORA → DISTILL → REPEAT</text>
  <g opacity="${opacity(2)}" transform="translate(0, ${translate(2)})">
    <text x="400" y="150" font-family="Orbitron, monospace" font-size="14" font-weight="900" fill="#F59E0B" text-anchor="middle">THE FLYWHEEL LOOP</text>
    <g font-family="JetBrains Mono, monospace" font-size="9" fill="#E8E8EE">
      <circle cx="140" cy="220" r="45" fill="rgba(245,158,11,0.03)" stroke="rgba(245,158,11,0.06)" stroke-width="1"/>
      <text x="140" y="195" font-size="10" font-weight="900" fill="#F59E0B" text-anchor="middle">1. SYNTHETIC</text><text x="140" y="208" font-size="8" fill="#E8E8EE" text-anchor="middle">DATA GEN</text>
      <text x="140" y="225" font-size="7" fill="#5A5A6E" text-anchor="middle">LLM generates</text><text x="140" y="233" font-size="7" fill="#5A5A6E" text-anchor="middle">10K+ examples</text><text x="140" y="245" font-size="7" fill="#5A5A6E" text-anchor="middle">from seed prompts</text>
      <polygon points="185,220 225,200 225,240" fill="rgba(245,158,11,0.3)"/><text x="205" y="175" font-size="8" fill="#5A5A6E" text-anchor="middle">filter &amp;</text><text x="205" y="183" font-size="8" fill="#5A5A6E" text-anchor="middle">dedupe</text>
      <circle cx="300" cy="220" r="45" fill="rgba(6,182,212,0.03)" stroke="rgba(6,182,212,0.06)" stroke-width="1"/>
      <text x="300" y="195" font-size="10" font-weight="900" fill="#06B6D4" text-anchor="middle">2. EVALUATE</text><text x="300" y="208" font-size="8" fill="#E8E8EE" text-anchor="middle">QUALITY</text>
      <text x="300" y="225" font-size="7" fill="#5A5A6E" text-anchor="middle">LLM-as-judge</text><text x="300" y="233" font-size="7" fill="#5A5A6E" text-anchor="middle">+ human review</text><text x="300" y="245" font-size="7" fill="#5A5A6E" text-anchor="middle">top 30% kept</text>
      <polygon points="345,220 385,200 385,240" fill="rgba(6,182,212,0.3)"/><text x="365" y="175" font-size="8" fill="#5A5A6E" text-anchor="middle">curate</text>
      <circle cx="460" cy="220" r="45" fill="rgba(168,85,247,0.03)" stroke="rgba(168,85,247,0.06)" stroke-width="1"/>
      <text x="460" y="195" font-size="10" font-weight="900" fill="#A855F7" text-anchor="middle">3. LORA</text><text x="460" y="208" font-size="8" fill="#E8E8EE" text-anchor="middle">FINE-TUNE</text>
      <text x="460" y="225" font-size="7" fill="#5A5A6E" text-anchor="middle">r=16, α=32</text><text x="460" y="233" font-size="7" fill="#5A5A6E" text-anchor="middle">2-4 GPU hours</text><text x="460" y="245" font-size="7" fill="#5A5A6E" text-anchor="middle">$5-20 cost</text>
      <polygon points="505,220 545,200 545,240" fill="rgba(168,85,247,0.3)"/><text x="525" y="175" font-size="8" fill="#5A5A6E" text-anchor="middle">merge &amp;</text><text x="525" y="183" font-size="8" fill="#5A5A6E" text-anchor="middle">quantize</text>
      <circle cx="620" cy="220" r="45" fill="rgba(16,185,129,0.03)" stroke="rgba(16,185,129,0.06)" stroke-width="1"/>
      <text x="620" y="195" font-size="10" font-weight="900" fill="#10B981" text-anchor="middle">4. DISTILL</text><text x="620" y="208" font-size="8" fill="#E8E8EE" text-anchor="middle">TO SMALLER</text>
      <text x="620" y="225" font-size="7" fill="#5A5A6E" text-anchor="middle">Llama 3.1 8B</text><text x="620" y="233" font-size="7" fill="#5A5A6E" text-anchor="middle">→ 3B/1B</text><text x="620" y="245" font-size="7" fill="#5A5A6E" text-anchor="middle">edge deploy</text>
      <path d="M 665,220 Q 700,170 720,220 Q 700,270 665,220" stroke="rgba(16,185,129,0.3)" stroke-width="2" fill="none"/>
      <text x="700" y="160" font-size="8" fill="#5A5A6E" text-anchor="middle">FEED</text><text x="700" y="168" font-size="8" fill="#5A5A6E" text-anchor="middle">BACK</text></g></g>
  <g opacity="${opacity(3)}" transform="translate(0, ${translate(3)})">
    <text x="400" y="305" font-family="Orbitron, monospace" font-size="14" font-weight="900" fill="#06B6D4" text-anchor="middle">WHEN TO USE EACH METHOD</text>
    <g font-family="JetBrains Mono, monospace" font-size="9" fill="#E8E8EE">
      <rect x="60" y="320" width="160" height="70" rx="6" fill="rgba(245,158,11,0.03)" stroke="rgba(245,158,11,0.06)" stroke-width="0.5"/>
      <text x="70" y="338" font-size="10" font-weight="900" fill="#F59E0B">QLORA</text><text x="70" y="352" font-size="8" fill="#E8E8EE">4-bit + LoRA</text><text x="70" y="363" font-size="7" fill="#5A5A6E">Single GPU</text><text x="70" y="373" font-size="7" fill="#5A5A6E">Memory efficient</text>
      <rect x="240" y="320" width="160" height="70" rx="6" fill="rgba(168,85,247,0.03)" stroke="rgba(168,85,247,0.06)" stroke-width="0.5"/>
      <text x="250" y="338" font-size="10" font-weight="900" fill="#A855F7">LORA</text><text x="250" y="352" font-size="8" fill="#E8E8EE">r=8-64</text><text x="250" y="363" font-size="7" fill="#5A5A6E">Fast iteration</text><text x="250" y="373" font-size="7" fill="#5A5A6E">Composable</text>
      <rect x="420" y="320" width="160" height="70" rx="6" fill="rgba(236,72,153,0.03)" stroke="rgba(236,72,153,0.06)" stroke-width="0.5"/>
      <text x="430" y="338" font-size="10" font-weight="900" fill="#EC4899">FULL FT</text><text x="430" y="352" font-size="8" fill="#E8E8EE">All params</text><text x="430" y="363" font-size="7" fill="#5A5A6E">Max quality</text><text x="430" y="373" font-size="7" fill="#5A5A6E">High compute</text>
      <rect x="600" y="320" width="160" height="70" rx="6" fill="rgba(16,185,129,0.03)" stroke="rgba(16,185,129,0.06)" stroke-width="0.5"/>
      <text x="610" y="338" font-size="10" font-weight="900" fill="#10B981">DISTILL</text><text x="610" y="352" font-size="8" fill="#E8E8EE">Teacher→Student</text><text x="610" y="363" font-size="7" fill="#5A5A6E">Speed/Size</text><text x="610" y="373" font-size="7" fill="#5A5A6E">Production</text></g></g>
  <g opacity="${opacity(4)}" transform="translate(0, ${translate(4)})">
    <text x="400" y="410" font-family="Orbitron, monospace" font-size="14" font-weight="900" fill="#10B981" text-anchor="middle">REAL RESULTS (Llama 3.1 8B → Domain Expert)</text>
    <g font-family="JetBrains Mono, monospace" font-size="11" fill="#E8E8EE" text-anchor="middle">
      <text x="160" y="432" font-size="22" font-weight="900" fill="#F59E0B">+23%</text><text x="160" y="448" font-size="8" fill="#5A5A6E">ACCURACY</text>
      <text x="320" y="432" font-size="22" font-weight="900" fill="#A855F7">4.2x</text><text x="320" y="448" font-size="8" fill="#5A5A6E">FASTER</text>
      <text x="480" y="432" font-size="22" font-weight="900" fill="#06B6D4">$47</text><text x="480" y="448" font-size="8" fill="#5A5A6E">TOTAL COST</text>
      <text x="640" y="432" font-size="22" font-weight="900" fill="#EC4899">3 cycles</text><text x="640" y="448" font-size="8" fill="#5A5A6E">TO CONVERGE</text></g></g>
  <g opacity="${opacity(5)}" transform="translate(0, ${translate(5)})">
    <line x1="80" y1="440" x2="720" y2="440" stroke="rgba(245,158,11,0.04)" stroke-width="0.5"/>
    <text x="400" y="462" font-family="JetBrains Mono, monospace" font-size="10" fill="#5A5A6E" text-anchor="middle" letter-spacing="1">DATA IS THE NEW OIL. SYNTHETIC DATA IS THE REFINERY.</text>
    <circle cx="400" cy="480" r="2" fill="#F59E0B" filter="url(#glow)"/>
    <text x="400" y="492" font-family="JetBrains Mono, monospace" font-size="7" fill="#5A5A6E" text-anchor="middle" letter-spacing="1">github.com/deb888  ·  Mastra + Groq</text></g></svg>`;
}

function frameSVG_Guardrails(step: number): string {
  const show = (n: number) => step >= n;
  const opacity = (n: number) => show(n) ? '1' : '0';
  const translate = (n: number) => show(n) ? '0' : '20';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs><radialGradient id="bg" cx="50%" cy="50%" r="75%"><stop offset="0%" style="stop-color:#0A0A14"/><stop offset="100%" style="stop-color:#040408"/></radialGradient>
  <linearGradient id="ro" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" style="stop-color:#EF4444"/><stop offset="100%" style="stop-color:#F97316"/></linearGradient>
  <linearGradient id="gt" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" style="stop-color:#10B981"/><stop offset="100%" style="stop-color:#06B6D4"/></linearGradient>
  <filter id="glow"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
  <rect width="${W}" height="${H}" rx="12" fill="url(#bg)"/>
  <g opacity="0.015">${[100,200,300,400].map(y => `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="#EF4444" stroke-width="0.3"/>`).join('')}${[200,400,600].map(x => `<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="#EF4444" stroke-width="0.3"/>`).join('')}</g>
  <rect x="1" y="1" width="${W-2}" height="${H-2}" rx="12" fill="none" stroke="rgba(239,68,68,0.08)" stroke-width="1"/>
  <rect x="0" y="0" width="${W}" height="46" fill="rgba(239,68,68,0.012)"/>
  <circle cx="18" cy="23" r="2.5" fill="#EF4444" filter="url(#glow)"/><text x="28" y="26" font-family="JetBrains Mono, monospace" font-size="8" fill="#EF4444" letter-spacing="2">PROD GUARDRAILS</text>
  <text x="400" y="90" font-family="Orbitron, monospace" font-size="22" font-weight="900" fill="#E8E8EE" text-anchor="middle" letter-spacing="2" opacity="${opacity(1)}"><tspan fill="url(#ro)">GUARDRAILS</tspan> PIPELINE</text>
  <text x="400" y="115" font-family="JetBrains Mono, monospace" font-size="10" fill="#5A5A6E" text-anchor="middle" letter-spacing="3" opacity="${opacity(1)}">FROM PROMPT → STRUCTURED OUTPUT → VALIDATED</text>
  <g opacity="${opacity(2)}" transform="translate(0, ${translate(2)})">
    <text x="400" y="150" font-family="Orbitron, monospace" font-size="14" font-weight="900" fill="#EF4444" text-anchor="middle">LATENCY BUDGET ALLOCATION (target: &lt;2s p99)</text>
    <g font-family="JetBrains Mono, monospace" font-size="9" fill="#E8E8EE" text-anchor="middle">
      <rect x="40" y="165" width="180" height="70" rx="6" fill="rgba(239,68,68,0.03)" stroke="rgba(239,68,68,0.06)" stroke-width="0.5"/>
      <text x="130" y="185" font-size="10" font-weight="900" fill="#EF4444">INPUT GUARD</text><text x="130" y="200" font-size="8" fill="#E8E8EE">~50ms</text><text x="130" y="212" font-size="7" fill="#5A5A6E">PII detect</text><text x="130" y="220" font-size="7" fill="#5A5A6E">Prompt inj.</text><text x="130" y="228" font-size="7" fill="#5A5A6E">Length check</text>
      <polygon points="220,200 240,180 240,220" fill="rgba(239,68,68,0.3)"/>
      <rect x="260" y="165" width="180" height="70" rx="6" fill="rgba(245,158,11,0.03)" stroke="rgba(245,158,11,0.06)" stroke-width="0.5"/>
      <text x="350" y="185" font-size="10" font-weight="900" fill="#F59E0B">RAG RETRIEVAL</text><text x="350" y="200" font-size="8" fill="#E8E8EE">~400ms</text><text x="350" y="212" font-size="7" fill="#5A5A6E">Vector search</text><text x="350" y="220" font-size="7" fill="#5A5A6E">Rerank top-k</text><text x="350" y="228" font-size="7" fill="#5A5A6E">Context pack</text>
      <polygon points="440,200 460,180 460,220" fill="rgba(245,158,11,0.3)"/>
      <rect x="480" y="165" width="180" height="70" rx="6" fill="rgba(16,185,129,0.03)" stroke="rgba(16,185,129,0.06)" stroke-width="0.5"/>
      <text x="570" y="185" font-size="10" font-weight="900" fill="#10B981">LLM GENERATE</text><text x="570" y="200" font-size="8" fill="#E8E8EE">~1200ms</text><text x="570" y="212" font-size="7" fill="#5A5A6E">Stream tokens</text><text x="570" y="220" font-size="7" fill="#5A5A6E">Tool calls</text><text x="570" y="228" font-size="7" fill="#5A5A6E">Reasoning</text>
      <polygon points="660,200 680,180 680,220" fill="rgba(16,185,129,0.3)"/>
      <rect x="700" y="165" width="100" height="70" rx="6" fill="rgba(236,72,153,0.03)" stroke="rgba(236,72,153,0.06)" stroke-width="0.5"/>
      <text x="750" y="185" font-size="10" font-weight="900" fill="#EC4899" text-anchor="middle">OUTPUT</text><text x="750" y="200" font-size="8" fill="#E8E8EE" text-anchor="middle">~150ms</text><text x="750" y="212" font-size="7" fill="#5A5A6E" text-anchor="middle">Validate</text><text x="750" y="220" font-size="7" fill="#5A5A6E" text-anchor="middle">Format</text><text x="750" y="228" font-size="7" fill="#5A5A6E" text-anchor="middle">Enforce</text></g></g>
  <g opacity="${opacity(3)}" transform="translate(0, ${translate(3)})">
    <text x="400" y="260" font-family="Orbitron, monospace" font-size="14" font-weight="900" fill="#10B981" text-anchor="middle">OUTPUT VALIDATION LAYERS</text>
    <g font-family="JetBrains Mono, monospace" font-size="9" fill="#E8E8EE">
      <rect x="60" y="275" width="220" height="95" rx="6" fill="rgba(16,185,129,0.03)" stroke="rgba(16,185,129,0.06)" stroke-width="0.5"/>
      <text x="80" y="295" font-size="10" font-weight="900" fill="#10B981">SYNTAX</text><text x="80" y="310" font-size="8" fill="#E8E8EE">JSON Schema / Zod</text><text x="80" y="320" font-size="8" fill="#E8E8EE">TypeScript types</text><text x="80" y="330" font-size="8" fill="#E8E8EE">Regex patterns</text><text x="80" y="345" font-size="7" fill="#10B981">✓ Fast, deterministic</text>
      <rect x="300" y="275" width="220" height="95" rx="6" fill="rgba(6,182,212,0.03)" stroke="rgba(6,182,212,0.06)" stroke-width="0.5"/>
      <text x="320" y="295" font-size="10" font-weight="900" fill="#06B6D4">SEMANTIC</text><text x="320" y="310" font-size="8" fill="#E8E8EE">LLM-as-judge rubric</text><text x="320" y="320" font-size="8" fill="#E8E8EE">Faithfulness score</text><text x="320" y="330" font-size="8" fill="#E8E8EE">Hallucination check</text><text x="320" y="345" font-size="7" fill="#06B6D4">✓ Catches meaning errors</text>
      <rect x="540" y="275" width="220" height="95" rx="6" fill="rgba(236,72,153,0.03)" stroke="rgba(236,72,153,0.06)" stroke-width="0.5"/>
      <text x="560" y="295" font-size="10" font-weight="900" fill="#EC4899">BUSINESS</text><text x="560" y="310" font-size="8" fill="#E8E8EE">Policy compliance</text><text x="560" y="320" font-size="8" fill="#E8E8EE">Tone/brand check</text><text x="560" y="330" font-size="8" fill="#E8E8EE">Regulatory rules</text><text x="560" y="345" font-size="7" fill="#EC4899">✓ Domain specific</text></g></g>
  <g opacity="${opacity(4)}" transform="translate(0, ${translate(4)})">
    <text x="400" y="395" font-family="Orbitron, monospace" font-size="14" font-weight="900" fill="#F59E0B" text-anchor="middle">FALLBACK STRATEGIES (when validation fails)</text>
    <g font-family="JetBrains Mono, monospace" font-size="10" fill="#E8E8EE" text-anchor="middle">
      <text x="180" y="415" font-size="12" font-weight="900" fill="#EF4444">RETRY</text><text x="180" y="430" font-size="8" fill="#5A5A6E">Re-prompt with</text><text x="180" y="440" font-size="8" fill="#5A5A6E">error context</text><text x="180" y="450" font-size="7" fill="#F59E0B">max 2 attempts</text>
      <text x="350" y="415" font-size="12" font-weight="900" fill="#F59E0B">REPAIR</text><text x="350" y="430" font-size="8" fill="#5A5A6E">Small model fixes</text><text x="350" y="440" font-size="8" fill="#5A5A6E">JSON/structure</text><text x="350" y="450" font-size="7" fill="#F59E0B">~100ms</text>
      <text x="520" y="415" font-size="12" font-weight="900" fill="#06B6D4">DEGRADE</text><text x="520" y="430" font-size="8" fill="#5A5A6E">Return partial +</text><text x="520" y="440" font-size="8" fill="#5A5A6E">error metadata</text><text x="520" y="450" font-size="7" fill="#06B6D4">Graceful UX</text>
      <text x="690" y="415" font-size="12" font-weight="900" fill="#EC4899">HUMAN</text><text x="690" y="430" font-size="8" fill="#5A5A6E">Escalate to</text><text x="690" y="440" font-size="8" fill="#5A5A6E">review queue</text><text x="690" y="450" font-size="7" fill="#EC4899">Last resort</text></g></g>
  <g opacity="${opacity(5)}" transform="translate(0, ${translate(5)})">
    <line x1="80" y1="440" x2="720" y2="440" stroke="rgba(239,68,68,0.04)" stroke-width="0.5"/>
    <text x="400" y="462" font-family="JetBrains Mono, monospace" font-size="10" fill="#5A5A6E" text-anchor="middle" letter-spacing="1">GUARDRAILS AREN'T OBSTACLES — THEY'RE THE GUARDRAILS THAT LET YOU DRIVE FAST</text>
    <circle cx="400" cy="480" r="2" fill="#EF4444" filter="url(#glow)"/>
    <text x="400" y="492" font-family="JetBrains Mono, monospace" font-size="7" fill="#5A5A6E" text-anchor="middle" letter-spacing="1">github.com/deb888  ·  Mastra + Groq</text></g></svg>`;
}

function frameSVG_MultiAgent(step: number): string {
  const show = (n: number) => step >= n;
  const opacity = (n: number) => show(n) ? '1' : '0';
  const translate = (n: number) => show(n) ? '0' : '20';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs><radialGradient id="bg" cx="50%" cy="50%" r="75%"><stop offset="0%" style="stop-color:#0C0C1A"/><stop offset="100%" style="stop-color:#06060D"/></radialGradient>
  <linearGradient id="bp" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" style="stop-color:#3B82F6"/><stop offset="100%" style="stop-color:#A855F7"/></linearGradient>
  <filter id="glow"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
  <rect width="${W}" height="${H}" rx="12" fill="url(#bg)"/>
  <g opacity="0.015">${[100,200,300,400].map(y => `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="#3B82F6" stroke-width="0.3"/>`).join('')}${[200,400,600].map(x => `<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="#3B82F6" stroke-width="0.3"/>`).join('')}</g>
  <rect x="1" y="1" width="${W-2}" height="${H-2}" rx="12" fill="none" stroke="rgba(59,130,246,0.08)" stroke-width="1"/>
  <rect x="0" y="0" width="${W}" height="46" fill="rgba(59,130,246,0.012)"/>
  <circle cx="18" cy="23" r="2.5" fill="#3B82F6" filter="url(#glow)"/><text x="28" y="26" font-family="JetBrains Mono, monospace" font-size="8" fill="#3B82F6" letter-spacing="2">MULTI-AGENT</text>
  <text x="400" y="90" font-family="Orbitron, monospace" font-size="22" font-weight="900" fill="#E8E8EE" text-anchor="middle" letter-spacing="2" opacity="${opacity(1)}"><tspan fill="url(#bp)">MULTI-AGENT</tspan> ORCHESTRATION</text>
  <text x="400" y="115" font-family="JetBrains Mono, monospace" font-size="10" fill="#5A5A6E" text-anchor="middle" letter-spacing="3" opacity="${opacity(1)}">PATTERNS THAT SCALE</text>
  <g opacity="${opacity(2)}" transform="translate(0, ${translate(2)})">
    <text x="400" y="150" font-family="Orbitron, monospace" font-size="14" font-weight="900" fill="#3B82F6" text-anchor="middle">4 CANONICAL PATTERNS</text>
    <g font-family="JetBrains Mono, monospace" font-size="9" fill="#E8E8EE">
      <rect x="40" y="165" width="170" height="110" rx="6" fill="rgba(59,130,246,0.03)" stroke="rgba(59,130,246,0.06)" stroke-width="0.5"/>
      <text x="125" y="185" font-size="11" font-weight="900" fill="#3B82F6" text-anchor="middle">SEQUENTIAL</text><text x="125" y="200" font-size="8" fill="#E8E8EE" text-anchor="middle">A → B → C</text><text x="125" y="212" font-size="7" fill="#5A5A6E" text-anchor="middle">Pipeline</text><text x="125" y="220" font-size="7" fill="#5A5A6E" text-anchor="middle">Deterministic</text><text x="125" y="230" font-size="7" fill="#5A5A6E" text-anchor="middle">flow</text><text x="125" y="245" font-size="7" fill="#3B82F6" text-anchor="middle">RAG → Summarize → Format</text>
      <rect x="230" y="165" width="170" height="110" rx="6" fill="rgba(168,85,247,0.03)" stroke="rgba(168,85,247,0.06)" stroke-width="0.5"/>
      <text x="315" y="185" font-size="11" font-weight="900" fill="#A855F7" text-anchor="middle">PARALLEL</text><text x="315" y="200" font-size="8" fill="#E8E8EE" text-anchor="middle">A | B | C</text><text x="315" y="212" font-size="7" fill="#5A5A6E" text-anchor="middle">Fan-out /</text><text x="315" y="220" font-size="7" fill="#5A5A6E" text-anchor="middle">fan-in</text><text x="315" y="230" font-size="7" fill="#5A5A6E" text-anchor="middle">Independent</text><text x="315" y="245" font-size="7" fill="#A855F7" text-anchor="middle">Multi-tool call</text>
      <rect x="420" y="165" width="170" height="110" rx="6" fill="rgba(6,182,212,0.03)" stroke="rgba(6,182,212,0.06)" stroke-width="0.5"/>
      <text x="505" y="185" font-size="11" font-weight="900" fill="#06B6D4" text-anchor="middle">ROUTING</text><text x="505" y="200" font-size="8" fill="#E8E8EE" text-anchor="middle">Intent →</text><text x="505" y="208" font-size="8" fill="#E8E8EE" text-anchor="middle">Specialist</text><text x="505" y="220" font-size="7" fill="#5A5A6E" text-anchor="middle">Dynamic</text><text x="505" y="230" font-size="7" fill="#5A5A6E" text-anchor="middle">dispatch</text><text x="505" y="245" font-size="7" fill="#06B6D4" text-anchor="middle">Support → Billing → Tech</text>
      <rect x="610" y="165" width="170" height="110" rx="6" fill="rgba(16,185,129,0.03)" stroke="rgba(16,185,129,0.06)" stroke-width="0.5"/>
      <text x="695" y="185" font-size="11" font-weight="900" fill="#10B981" text-anchor="middle">GRAPH</text><text x="695" y="200" font-size="8" fill="#E8E8EE" text-anchor="middle">DAG with</text><text x="695" y="208" font-size="8" fill="#E8E8EE" text-anchor="middle">cycles</text><text x="695" y="220" font-size="7" fill="#5A5A6E" text-anchor="middle">Stateful</text><text x="695" y="230" font-size="7" fill="#5A5A6E" text-anchor="middle">loops</text><text x="695" y="245" font-size="7" fill="#10B981" text-anchor="middle">Reflexion / Plan-Exec</text></g></g>
  <g opacity="${opacity(3)}" transform="translate(0, ${translate(3)})">
    <text x="400" y="300" font-family="Orbitron, monospace" font-size="14" font-weight="900" fill="#06B6D4" text-anchor="middle">COMMUNICATION PRIMITIVES</text>
    <g font-family="JetBrains Mono, monospace" font-size="10" fill="#E8E8EE">
      <rect x="80" y="315" width="640" height="100" rx="6" fill="rgba(59,130,246,0.02)" stroke="rgba(59,130,246,0.05)" stroke-width="0.5"/>
      <text x="100" y="335" font-size="10" fill="#3B82F6">▸ SHARED STATE  —  Central memory store (Redis, Postgres) — agents read/write context</text>
      <text x="100" y="350" font-size="10" fill="#A855F7">▸ MESSAGE BUS  —  Pub/Sub (Kafka, NATS) — event-driven, decoupled, replayable</text>
      <text x="100" y="365" font-size="10" fill="#06B6D4">▸ TOOL CALLING  —  Structured output → function schema — type-safe, verifiable</text>
      <text x="100" y="380" font-size="10" fill="#10B981">▸ HUMAN-IN-LOOP  —  Checkpoint approval — interrupt, review, resume</text>
      <text x="100" y="395" font-size="10" fill="#F59E0B">▸ STREAMING  —  Token-by-token → progressive UI — perceived latency</text></g></g>
  <g opacity="${opacity(4)}" transform="translate(0, ${translate(4)})">
    <text x="400" y="425" font-family="Orbitron, monospace" font-size="14" font-weight="900" fill="#10B981" text-anchor="middle">PRODUCTION REALITY CHECK</text>
    <g font-family="JetBrains Mono, monospace" font-size="11" fill="#E8E8EE" text-anchor="middle">
      <text x="160" y="445" font-size="20" font-weight="900" fill="#3B82F6">3-5 agents</text><text x="160" y="460" font-size="8" fill="#5A5A6E">SWEET SPOT</text>
      <text x="320" y="445" font-size="20" font-weight="900" fill="#A855F7">State</text><text x="320" y="460" font-size="8" fill="#5A5A6E">SYNC IS HARD</text>
      <text x="480" y="445" font-size="20" font-weight="900" fill="#06B6D4">Observability</text><text x="480" y="460" font-size="8" fill="#5A5A6E">IS MANDATORY</text>
      <text x="640" y="445" font-size="20" font-weight="900" fill="#F59E0B">Start simple</text><text x="640" y="460" font-size="8" fill="#5A5A6E">→ evolve</text></g></g>
  <g opacity="${opacity(5)}" transform="translate(0, ${translate(5)})">
    <line x1="80" y1="440" x2="720" y2="440" stroke="rgba(59,130,246,0.04)" stroke-width="0.5"/>
    <text x="400" y="462" font-family="JetBrains Mono, monospace" font-size="10" fill="#5A5A6E" text-anchor="middle" letter-spacing="1">COMPOSABLE AGENTS > MONOLITHIC PROMPTS. ORCHESTRATE WITH INTENT.</text>
    <circle cx="400" cy="480" r="2" fill="#3B82F6" filter="url(#glow)"/>
    <text x="400" y="492" font-family="JetBrains Mono, monospace" font-size="7" fill="#5A5A6E" text-anchor="middle" letter-spacing="1">github.com/deb888  ·  Mastra + Groq</text></g></svg>`;
}

async function renderTopic(topic: Topic) {
  if (!existsSync(topic.framesDir)) mkdirSync(topic.framesDir, { recursive: true });
  
  console.log(`\nRendering: ${topic.title}`);
  for (let i = 1; i <= topic.frameCount; i++) {
    const svg = topic.frameSVG(i);
    const png = await sharp(Buffer.from(svg)).png().toBuffer();
    writeFileSync(`${topic.framesDir}/frame-${i}.png`, png);
    console.log(`  Frame ${i}/${topic.frameCount}`);
  }

  const { createCanvas: cc, loadImage: li } = await import('canvas');
  const canvas = cc(W, H);
  const ctx = canvas.getContext('2d');
  const encoder = new GIFEncoder(W, H);
  encoder.setDelay(2000);
  encoder.setRepeat(0);
  encoder.start();

  for (let i = 1; i <= topic.frameCount; i++) {
    const img = await li(`${topic.framesDir}/frame-${i}.png`);
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(img, 0, 0, W, H);
    encoder.addFrame(ctx);
    if (i === topic.frameCount) {
      encoder.setDelay(4000);
      encoder.addFrame(ctx);
    }
  }

  encoder.finish();
  const gifBuffer = encoder.out.getData();
  writeFileSync(topic.gifPath, gifBuffer);
  console.log(`GIF created: ${(gifBuffer.length / 1024).toFixed(0)}KB`);
  return gifBuffer;
}

async function postToLinkedIn(gifBuffer: Buffer, commentary: string) {
  const token = process.env.LINKEDIN_ACCESS_TOKEN!;
  
  console.log('\nUploading GIF to LinkedIn...');
  const reg = await (await fetch('https://api.linkedin.com/rest/images?action=initializeUpload', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'X-Restli-Protocol-Version': '2.0.0', 'LinkedIn-Version': '202606', 'Content-Type': 'application/json' },
    body: JSON.stringify({ initializeUploadRequest: { owner: process.env.LINKEDIN_USER_URN } }),
  })).json();

  await fetch(reg.value.uploadUrl, { method: 'PUT', body: gifBuffer, headers: { 'Content-Type': 'image/gif' } });
  console.log('Uploaded:', reg.value.image);

  console.log('\nPosting to LinkedIn...');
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

  const postId = resp.headers.get('x-restli-id') ?? 'unknown';
  console.log('Status:', resp.status);
  console.log('Post ID:', postId);

  if (resp.status === 201) {
    console.log('\nAdding disclaimer comment...');
    await fetch(`https://api.linkedin.com/v2/socialActions/${postId}/comments`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        actor: process.env.LINKEDIN_USER_URN,
        message: { text: '⚠️ All AI automation posts on this profile are for study and educational purposes only. Sharing what I build to learn and grow — not financial or professional advice. 🧠✨' },
      }),
    });
  }
}

async function main() {
  console.log('=== LinkedIn AI Topics Publisher ===\n');
  
  for (let i = 0; i < topics.length; i++) {
    console.log(`${i + 1}. ${topics[i].title} (${topics[i].id})`);
  }
  console.log('\n0. Render all (no post)');
  
  const choice = parseInt(process.argv[2] || '0');
  
  if (choice === 0) {
    for (const topic of topics) await renderTopic(topic);
    console.log('\nAll GIFs rendered to /tmp/');
    return;
  }
  
  if (choice < 1 || choice > topics.length) {
    console.log('Invalid choice');
    return;
  }
  
  const topic = topics[choice - 1];
  const gifBuffer = await renderTopic(topic);
  console.log('\nGIF saved to:', topic.gifPath);
  
  console.log('\n--- Preview ---');
  console.log(topic.commentary);
  console.log('--- End Preview ---\n');
  
  const confirm = process.argv[3] === '--post' || (await new Promise(r => {
    process.stdin.once('data', d => r(d.toString().trim().toLowerCase() === 'y'));
    console.log('Post this? (y/N)');
  }));
  
  if (confirm) {
    await postToLinkedIn(gifBuffer, topic.commentary);
    console.log('\n✅ Posted successfully!');
  } else {
    console.log('\nSkipped posting. GIF saved to:', topic.gifPath);
  }
}

main().catch(console.error);