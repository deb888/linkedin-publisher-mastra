import 'dotenv/config';
import { mastra } from '../src/mastra/index.js';

const SERIES = [
  {
    index: 1,
    topic: 'How to build Deep Agents for energy market intelligence — combining LangGraph, Groq LLM, and Tavily web search into a research agent that queries real-time market data. Custom tools, planning loop, and a supervisor agent pattern.',
  },
  {
    index: 2,
    topic: 'Context Engineering for AI agents — the AGENTS.md pattern for externalized system prompts. Injecting domain context via StateBackend, FilesystemBackend, and StoreBackend. Skills pattern for isolating domain-specific knowledge like market data, asset modeling, and trading strategy.',
  },
  {
    index: 3,
    topic: 'File persistence backends for AI agent memory — StateBackend vs FilesystemBackend vs StoreBackend. Ephemeral per-thread state vs real disk persistence vs cross-thread BaseStore. Which one to use for agents that need to remember past conditions and decisions.',
  },
  {
    index: 4,
    topic: 'Subagents and structured outputs in production — delegating research to specialized subagents with web search, and using Pydantic response_format for typed structured outputs like MarketAnalysis (region, price, opportunity, confidence, sources). Free-form agents vs structured output agents.',
  },
];

async function postOne(topic: string, index: number) {
  console.log(`\n${'═'.repeat(60)}`);
  console.log(`📡 Post ${index}/4: "${topic.slice(0, 80)}..."`);
  console.log(`${'═'.repeat(60)}\n`);

  const workflow = mastra.getWorkflow('publisherWorkflow');
  const run = workflow.createRun();

  const result = await run.start({ triggerData: { topic } });

  const results = result.results as Record<string, { status: string; output?: Record<string, unknown>; error?: string }>;
  const publishOutput = results?.publish?.output as
    | { status: string; postId?: string; hasImage?: boolean; imageAlt?: string; publishedAt?: string }
    | undefined;

  if (publishOutput?.status === 'published') {
    console.log(`✅ Post ${index}/4 published!`);
    if (publishOutput.hasImage) console.log(`   🖼️  ${publishOutput.imageAlt}`);
    console.log(`   ID  : ${publishOutput.postId}`);
    console.log(`   Time: ${publishOutput.publishedAt}`);
    return true;
  } else {
    console.log('\n⚠️  Full workflow result:\n');
    console.log(JSON.stringify(result, null, 2));
    return false;
  }
}

async function main() {
  const startFrom = process.argv[2] ? parseInt(process.argv[2], 10) : 1;

  console.log(`🚀 Havoktrade Deep Agents LinkedIn Series\n`);
  console.log(`Starting from post #${startFrom}\n`);

  for (const post of SERIES) {
    if (post.index < startFrom) continue;
    const ok = await postOne(post.topic, post.index);
    if (!ok) {
      console.log(`\n⚠️  Stopping series — post ${post.index} failed`);
      process.exit(1);
    }
    if (post.index < SERIES.length) {
      console.log(`\n⏳ Waiting 5s before next post...\n`);
      await new Promise(r => setTimeout(r, 5000));
    }
  }

  console.log(`\n${'═'.repeat(60)}`);
  console.log(`✅ All posts published!`);
  console.log(`${'═'.repeat(60)}\n`);
}

main().catch((e) => {
  console.error('❌ Error:', e);
  process.exit(1);
});
