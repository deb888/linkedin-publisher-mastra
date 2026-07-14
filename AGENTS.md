# LinkedIn Publisher Mastra

This is a Mastra-based autonomous LinkedIn content pipeline with Groq LLM integration.

## Available Commands

### Code Review
When asked to review a pull request, use `.opencode/rules/code-review.md` as the workflow reference. This provides a multi-agent code review process with confidence scoring.

### Feature Development
When implementing a new feature, follow the phased workflow in `.opencode/rules/feature-dev.md`. Understand the codebase first, ask clarifying questions, design architecture, then implement.

## Project Structure
- `src/mastra/` - Core Mastra application (agents, tools, workflows)
- `scripts/` - Standalone runner scripts
- `.opencode/rules/` - OpenCode rule files (converted from Claude Code plugins)

## Build & Run
- `npm run build` - TypeScript compile
- `npm run dev` - Mastra dev server
- `npx tsx scripts/publish-with-image.ts` - Publish a LinkedIn post

## Key Conventions
- Use `fetch` for HTTP (Node 24 built-in)
- `sharp` for image processing
- Mastra step graph for workflows
- Groq llama-3.3-70b for content generation
