import 'dotenv/config';
import { createInterface } from 'readline';
import { mastra } from '../src/mastra/index.js';

const rl = createInterface({ input: process.stdin, output: process.stdout });
const ask = (q: string) => new Promise<string>(a => rl.question(q, a));

async function main() {
  const topic =
    process.argv[2] || (await ask('Enter a topic for the LinkedIn post: '));

  console.log(`\n🧠 Generating LinkedIn post about: "${topic}"\n`);

  const workflow = mastra.getWorkflow('publisher-workflow');
  const run = workflow.createRun();

  const result = await run.start({ triggerData: { topic } });

  const activePaths = result.activePaths as Map<
    string,
    { status: string; suspendPayload?: unknown }
  >;

  const suspended = Array.from(activePaths.values()).find(
    (p) => p.status === 'suspended',
  );

  if (suspended) {
    const payload = suspended.suspendPayload as {
      draft: string;
      status: string;
    };

    console.log('\n' + '='.repeat(60));
    console.log('📝 DRAFT GENERATED');
    console.log('='.repeat(60) + '\n');
    console.log(payload.draft);
    console.log('\n' + '='.repeat(60));

    const action = await ask(
      '\nChoose: (a)pprove & publish  (e)dit & publish  (s)kip : ',
    );

    if (action.toLowerCase().startsWith('s')) {
      console.log('⏭️  Skipped.');
      rl.close();
      return;
    }

    let approvedDraft = payload.draft;

    if (action.toLowerCase().startsWith('e')) {
      console.log('\nPaste your edited version below (Ctrl+D when done):\n');
      const lines: string[] = [];
      for await (const line of rl) {
        lines.push(line);
      }
      approvedDraft = lines.join('\n').trim() || payload.draft;
    }

    console.log('\n📤 Publishing to LinkedIn...\n');

    const resumeResult = await run.resume({
      stepId: 'approval',
      context: { approvedDraft },
    });

    const publishResult = resumeResult?.results?.publish as {
      status: string;
      postId: string;
      publishedAt: string;
    };

    if (publishResult?.status === 'published') {
      console.log('✅ Published successfully!');
      console.log(`   Post ID : ${publishResult.postId}`);
      console.log(`   Time    : ${publishResult.publishedAt}`);
    } else {
      console.log('❌ Failed to publish.');
      console.log(JSON.stringify(resumeResult, null, 2));
    }
  } else {
    console.log('✅ Workflow completed:');
    console.log(JSON.stringify(result, null, 2));
  }

  rl.close();
}

main().catch((e) => {
  console.error('❌ Error:', e);
  process.exit(1);
});
