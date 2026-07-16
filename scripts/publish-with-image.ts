import 'dotenv/config';
import { mastra } from '../src/mastra/index.js';

const TOPICS = [
  'Building Multi-Agent Systems with LangGraph and MCP protocols',
  'Why AI Infrastructure needs Kubernetes-native vLLM deployments',
  'Deep Agents vs LangChain: Choosing the right agent framework for 2026',
  'MCP and A2A: The new internet protocols for AI agent communication',
  'How to deploy LLMs in production with Bedrock and Terraform',
  'The rise of AI DevOps: MLOps is not enough anymore',
  'Building autonomous coding agents with Mastra and Claude',
  'Agent-to-Agent protocols: Why A2A changes everything',
  'Scaling AI agents: From prototype to 50-cluster production',
  'Open-source AI tooling that shipped in 2026',
  'Deep Agents for energy market intelligence — combining LangGraph, Groq LLM, and Tavily web search into a research agent that queries real-time market data. Custom tools, planning loop, and supervisor agent pattern.',
  'Context Engineering for AI agents — the AGENTS.md pattern for externalized system prompts. Injecting domain context via StateBackend, FilesystemBackend, and StoreBackend. Skills pattern for isolating domain knowledge.',
  'File persistence backends for AI agent memory — StateBackend vs FilesystemBackend vs StoreBackend. Ephemeral per-thread state vs real disk persistence vs cross-thread BaseStore.',
  'Subagents and structured outputs — delegating research to specialized subagents with web search, and using Pydantic response_format for typed structured outputs. Free-form agents vs structured output agents in production.',
];

async function main() {
  const topicIndex = process.argv[2]
    ? parseInt(process.argv[2], 10)
    : Math.floor(Math.random() * TOPICS.length);

  const topic =
    !isNaN(topicIndex) && topicIndex >= 0 && topicIndex < TOPICS.length
      ? TOPICS[topicIndex]
      : process.argv[2] || TOPICS[Math.floor(Math.random() * TOPICS.length)];

  console.log(`\n🧠 Topic #${TOPICS.indexOf(topic) + 1}: "${topic}"\n`);
  console.log('─'.repeat(60));

  const workflow = mastra.getWorkflow('publisherWorkflow');
  const run = workflow.createRun();

  console.log('📝 Generating post & preparing image...\n');
  const result = await run.start({ triggerData: { topic } });

  const results = result.results as Record<string, { status: string; output?: Record<string, unknown>; error?: string }>;
  const publishOutput = results?.publish?.output as
    | {
        status: string;
        postId?: string;
        hasImage?: boolean;
        imageAlt?: string;
        publishedAt?: string;
      }
    | undefined;

  if (publishOutput?.status === 'published') {
    console.log('✅ Published successfully!');
    if (publishOutput.hasImage) {
      console.log(`   🖼️  Image included: ${publishOutput.imageAlt}`);
    }
    console.log(`   Post ID : ${publishOutput.postId}`);
    console.log(`   Time    : ${publishOutput.publishedAt}`);
  } else {
    const draftStep = results?.draftPost as
      | { status: string; output?: { draft: string }; error?: string }
      | undefined;
    if (draftStep?.output?.draft) {
      console.log('\n📝 Generated draft:\n');
      console.log(draftStep.output.draft);
    }
    if (draftStep?.error) {
      console.log(`\n❌ Draft error: ${draftStep.error}`);
    }
    const imgStep = results?.prepareImage as
      | { status: string; error?: string }
      | undefined;
    if (imgStep?.error) {
      console.log(`\n❌ Image error: ${imgStep.error}`);
    }
    console.log('\n⚠️  Full result:');
    console.log(JSON.stringify(result, null, 2));
  }
}

main().catch((e) => {
  console.error('❌ Error:', e);
  process.exit(1);
});
