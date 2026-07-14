import 'dotenv/config';
import { mastra } from '../src/mastra/index.js';

const TOPIC = process.argv[2] || 'Latest trends in AI agent orchestration for 2026';

async function main() {
  console.log(`\n🧠 Generating & publishing LinkedIn post about: "${TOPIC}"\n`);

  const workflow = mastra.getWorkflow('publisherWorkflow');
  const run = workflow.createRun();

  const result = await run.start({ triggerData: { topic: TOPIC } });

  const results = result.results as Record<string, unknown>;
  const publishStep = results?.publish as
    | { status: string; postId?: string; publishedAt?: string }
    | undefined;

  if (publishStep?.status === 'published') {
    console.log('✅ Published successfully!');
    console.log(`   Post ID : ${publishStep.postId}`);
    console.log(`   Time    : ${publishStep.publishedAt}`);
  } else {
    const draftStep = results?.draftPost as { status: string; output?: { draft: string }; error?: string } | undefined;
    if (draftStep?.output?.draft) {
      console.log('\n📝 Generated draft:\n');
      console.log(draftStep.output.draft);
    }
    if (draftStep?.error) {
      console.log(`\n❌ Draft error: ${draftStep.error}`);
    }
    console.log('\n⚠️  Full result:');
    console.log(JSON.stringify(result, null, 2));
  }
}

main().catch((e) => {
  console.error('❌ Error:', e);
  process.exit(1);
});
