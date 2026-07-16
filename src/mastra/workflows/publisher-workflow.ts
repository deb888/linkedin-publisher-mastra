import { Workflow, createStep } from '@mastra/core';
import { z } from 'zod';
import { generatePost } from '../agents/writer-agent.js';
import { linkedinPostTool } from '../tools/linkedin-tool.js';
import { getImageUrl, uploadImageToLinkedIn } from '../tools/image-utils.js';

const draftPost = createStep({
  id: 'draftPost',
  execute: async ({ context }) => {
    const topic: string = context.triggerData.topic;

    const draft: string = await generatePost(topic);

    if (!draft.trim()) {
      throw new Error(
        `Writer agent returned empty content for topic: "${topic}"`,
      );
    }

    const withDisclaimer = `${draft.trim()}\n\n--\n🤖 This is an AI-generated automated post.`;
    return { draft: withDisclaimer };
  },
});

const prepareImage = createStep({
  id: 'prepareImage',
  execute: async ({ context }) => {
    const draftResult = context.getStepResult('draftPost') as {
      draft: string;
    };
    const topic: string = context.triggerData.topic;

    const { url, alt } = await getImageUrl(topic);

    const token = process.env.LINKEDIN_ACCESS_TOKEN;
    if (!token) throw new Error('LINKEDIN_ACCESS_TOKEN not set');

    const imageUrn = await uploadImageToLinkedIn(url, token);

    return { imageUrn, imageAlt: alt, draft: draftResult.draft };
  },
});

const publish = createStep({
  id: 'publish',
  execute: async ({ context }) => {
    const imageResult = context.getStepResult('prepareImage') as {
      draft: string;
      imageUrn: string;
      imageAlt: string;
    };

    const toolResult = await linkedinPostTool.execute!({
      context: {
        postContent: imageResult.draft,
        imageUrn: imageResult.imageUrn,
      },
    });

    type ToolOutput = {
      success: boolean;
      postId: string;
      hasImage: boolean;
      statusCode: number;
    };
    const result = toolResult as unknown as ToolOutput;

    if (!result.success) {
      throw new Error(
        `LinkedIn post failed: ${JSON.stringify(result)}`,
      );
    }

    return {
      status: 'published',
      postId: result.postId,
      hasImage: result.hasImage,
      imageAlt: imageResult.imageAlt,
      publishedAt: new Date().toISOString(),
    };
  },
});

export const publisherWorkflow = new Workflow({
  name: 'publisher-workflow',
  triggerSchema: z.object({
    topic: z
      .string()
      .min(3, 'Topic must be at least 3 characters')
      .describe('The topic or idea for the LinkedIn post with image'),
  }),
});

publisherWorkflow
  .step(draftPost)
  .then(prepareImage)
  .then(publish);
