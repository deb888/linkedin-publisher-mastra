# LinkedIn Publisher with Mastra — Developer Guide

## Overview

A Mastra-based workflow that autonomously generates, approves, and publishes LinkedIn posts with AI-themed images. Uses Groq's LLM (llama-3.3-70b-versatile) for content generation and the LinkedIn REST API for publishing.

## Architecture

```
src/mastra/
├── index.ts                    # Mastra bootstrap — registers workflow
├── tools/
│   ├── linkedin-tool.ts        # LinkedIn POST + media upload
│   └── image-utils.ts          # Unsplash image fetch → LinkedIn image upload
├── agents/
│   └── writer-agent.ts         # Groq HTTP client for content generation
└── workflows/
    └── publisher-workflow.ts   # draftPost → prepareImage → publish
```

## Workflow Graph

```
triggerData { topic }
    │
    ▼
┌─────────────┐
│  draftPost   │  Calls Groq API → generates LinkedIn-style post
└──────┬──────┘
       │ { draft }
       ▼
┌─────────────┐
│ prepareImage │  Picks Unsplash image → uploads to LinkedIn media API
└──────┬──────┘
       │ { draft, imageUrn, imageAlt }
       ▼
┌─────────────┐
│   publish    │  POSTs to /rest/posts with text + image attachment
└──────┬──────┘
       │ { status, postId, hasImage }
```

## Key Components

### 1. Content Generation (`writer-agent.ts`)

Uses Groq's `llama-3.3-70b-versatile` model via direct HTTP fetch (bypasses `@ai-sdk/groq` version compatibility issues).

**System prompt** enforces:
- Bold hook in the first line
- Short scannable lines with line breaks
- Specific tool names, real numbers, personal anecdotes
- No hashtags, no emoji-as-bullets
- 150-500 word count
- Ends with a CTA question

```ts
const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
  method: 'POST',
  headers: { Authorization: `Bearer ${process.env.GROQ_API_KEY}` },
  body: JSON.stringify({
    model: 'llama-3.3-70b-versatile',
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: `Write a LinkedIn post about: ${topic}` },
    ],
    temperature: 0.8,
    max_tokens: 800,
  }),
});
```

### 2. Image Pipeline (`image-utils.ts`)

Two-phase process:

**Phase A — Pick image:**
- Curated catalog of verified Unsplash photo IDs mapped to AI-related keywords
- Topic matching: `"MCP protocols"` → `mcp` category → random image from that set
- Fallback to `default` set for unmatched topics

**Phase B — Upload to LinkedIn:**
```
POST /rest/images?action=initializeUpload     →  returns uploadUrl + image URN
GET  https://images.unsplash.com/photo-{id}   →  download JPEG binary
PUT  {uploadUrl}                              →  upload binary with Content-Type: image/jpeg
```

Returns the LinkedIn image URN (e.g. `urn:li:image:D5610...`).

### 3. LinkedIn Post Tool (`linkedin-tool.ts`)

`createTool` accepting:
- `postContent` (string, required) — the post body
- `imageUrn` (string, optional) — attached media ID

Post body shape:
```json
{
  "author": "urn:li:person:{id}",
  "lifecycleState": "PUBLISHED",
  "visibility": "PUBLIC",
  "commentary": "Post text...",
  "content": {
    "media": { "id": "urn:li:image:{id}" }
  },
  "distribution": {
    "feedDistribution": "MAIN_FEED",
    "targetEntities": [],
    "thirdPartyDistributionChannels": []
  }
}
```

Required headers: `Authorization: Bearer {token}`, `X-Restli-Protocol-Version: 2.0.0`, `LinkedIn-Version: 202606`.

### 4. Workflow (`publisher-workflow.ts`)

Three steps chained with `.step().then().then()`:

| Step | Input | Output |
|------|-------|--------|
| `draftPost` | `triggerData.topic` | `{ draft }` |
| `prepareImage` | `draft`, `triggerData.topic` | `{ draft, imageUrn, imageAlt }` |
| `publish` | `draft`, `imageUrn` | `{ status, postId, hasImage }` |

## Running

### Prerequisites

| Variable | Source |
|----------|--------|
| `GROQ_API_KEY` | https://console.groq.com |
| `LINKEDIN_ACCESS_TOKEN` | OAuth 2.0 flow (see `scripts/setup.sh`) |
| `LINKEDIN_USER_URN` | From profile (e.g. `urn:li:person:abc123`) |

### First-time setup

```bash
# Install dependencies
npm install

# Get LinkedIn token
bash scripts/setup.sh        # interactive OAuth flow
# Or set manually:
export LINKEDIN_ACCESS_TOKEN="..."
export LINKEDIN_USER_URN="urn:li:person:..."

# Build
npm run build
```

### Publish a post

```bash
# By topic index (0-9):
npx tsx scripts/publish-with-image.ts 0

# By custom topic:
npx tsx scripts/publish-with-image.ts "Your custom topic here"

# Random topic:
npx tsx scripts/publish-with-image.ts
```

## Available Topics (by index)

| # | Topic |
|---|-------|
| 0 | Building Multi-Agent Systems with LangGraph and MCP protocols |
| 1 | Why AI Infrastructure needs Kubernetes-native vLLM deployments |
| 2 | Deep Agents vs LangChain: Choosing the right agent framework |
| 3 | MCP and A2A: The new internet protocols for AI agent communication |
| 4 | How to deploy LLMs in production with Bedrock and Terraform |
| 5 | The rise of AI DevOps: MLOps is not enough anymore |
| 6 | Building autonomous coding agents with Mastra and Claude |
| 7 | Agent-to-Agent protocols: Why A2A changes everything |
| 8 | Scaling AI agents: From prototype to 50-cluster production |
| 9 | Open-source AI tooling that shipped in 2026 |

## LinkedIn API Reference

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/rest/posts` | POST | Create a post |
| `/rest/images?action=initializeUpload` | POST | Register image upload |
| `{uploadUrl}` | PUT | Upload image binary |
| `/oauth/v2/accessToken` | POST | Exchange code for token |
| `/oauth/v2/authorization` | GET | User authorization |

### Scopes used
- `w_member_social` — write posts as the member
- `openid profile email` — read member profile info (for OIDC `sub` claim as URN)

## Extending

### Add more image categories

Edit `image-utils.ts`:
```ts
'your-keyword': [
  { id: 'unsplash-photo-id', alt: 'description' },
],
```

### Add more topic presets

Edit `publish-with-image.ts`:
```ts
const TOPICS = [
  'Your new topic here',
  // ...
];
```

### Add HITL approval (future)

The `suspend()` mechanism is available but requires a properly running Mastra server (not CLI). For CLI usage, the simplified auto-publish flow is used instead.

### Switch LLM provider

Edit `writer-agent.ts` — replace the Groq API call with any OpenAI-compatible endpoint (OpenAI, Anthropic, Together, etc.).
