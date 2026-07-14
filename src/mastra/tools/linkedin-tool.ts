import { createTool } from '@mastra/core/tools';
import { z } from 'zod';

export const linkedinPostTool = createTool({
  id: 'linkedin-post',
  description:
    'Publishes a text or image post to the authenticated LinkedIn profile via the LinkedIn REST API.',
  inputSchema: z.object({
    postContent: z
      .string()
      .min(1, 'Post content cannot be empty')
      .max(3000, 'LinkedIn posts are limited to 3000 characters'),
    imageUrn: z
      .string()
      .optional()
      .describe('Optional LinkedIn image URN to attach to the post'),
  }),
  execute: async ({ context: { postContent, imageUrn } }) => {
    const token = process.env.LINKEDIN_ACCESS_TOKEN;
    if (!token) {
      throw new Error(
        'LINKEDIN_ACCESS_TOKEN environment variable is not set',
      );
    }

    const urn = process.env.LINKEDIN_USER_URN;
    if (!urn) {
      throw new Error(
        'LINKEDIN_USER_URN environment variable is not set (e.g. urn:li:person:abc123)',
      );
    }

    const body: Record<string, unknown> = {
      author: urn,
      lifecycleState: 'PUBLISHED',
      visibility: 'PUBLIC',
      commentary: postContent,
      distribution: {
        feedDistribution: 'MAIN_FEED',
        targetEntities: [],
        thirdPartyDistributionChannels: [],
      },
    };

    if (imageUrn) {
      body.content = {
        media: {
          id: imageUrn,
        },
      };
    }

    const response = await fetch(
      'https://api.linkedin.com/rest/posts',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'X-Restli-Protocol-Version': '2.0.0',
          'LinkedIn-Version': '202606',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      },
    );

    if (!response.ok) {
      const errorBody = await response.text().catch(() => 'unknown');
      throw new Error(
        `LinkedIn API error (${response.status}): ${errorBody}`,
      );
    }

    const postId =
      response.headers.get('x-restli-id') ?? 'unknown';

    return {
      success: true,
      postId,
      hasImage: !!imageUrn,
      statusCode: response.status,
    };
  },
});
