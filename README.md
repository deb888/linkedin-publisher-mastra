<p align="center">
  <img src="https://readme-typing-svg.herokuapp.com/?font=Fira+Code&weight=700&size=24&duration=2500&pause=500&color=00FFE7&center=true&vCenter=true&width=700&height=50&lines=LinkedIn+Publisher+%F0%9F%93%A1+Mastra+%F0%9F%A7%AA;AI+Content+Workflow+%E2%80%94+Groq+%E2%86%92+LinkedIn+API;Autonomous+Posting+with+Image+Generation" alt="Typing SVG"/>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/status-live-00FFE7?style=flat-square&labelColor=0A0A0F&color=00FFE7" />
  <img src="https://img.shields.io/badge/runtime-mastra-7C3AED?style=flat-square&labelColor=0A0A0F&color=A855F7" />
  <img src="https://img.shields.io/badge/LLM-Groq%20llama--3.3--70b-FFBE0B?style=flat-square&labelColor=0A0A0F&color=FFBE0B" />
  <img src="https://img.shields.io/badge/license-MIT-FF006E?style=flat-square&labelColor=0A0A0F&color=FF006E" />
</p>

---

```ascii
  ██╗     ██╗███╗   ██╗██╗  ██╗███████╗██████╗ ██╗███╗   ██╗
  ██║     ██║████╗  ██║██║  ██║██╔════╝██╔══██╗██║████╗  ██║
  ██║     ██║██╔██╗ ██║███████║█████╗  ██║  ██║██║██╔██╗ ██║
  ██║     ██║██║╚██╗██║██╔══██║██╔══╝  ██║  ██║██║██║╚██╗██║
  ███████╗██║██║ ╚████║██║  ██║███████╗██████╔╝██║██║ ╚████║
  ╚══════╝╚═╝╚═╝  ╚═══╝╚═╝  ╚═╝╚══════╝╚═════╝ ╚═╝╚═╝  ╚═══╝
```

<p align="center">
  <b>Autonomous LinkedIn content pipeline</b><br/>
  <sub>Mastra workflow → Groq LLM → LinkedIn REST API → SVG/Sharp graphics</sub>
</p>

---

## ◆ Overview

A **Mastra-based** autonomous workflow that drafts, illustrates, and publishes LinkedIn posts — no manual intervention required.

```
                ┌─────────────────┐
                │    triggerData   │
                │   { topic }      │
                └────────┬────────┘
                         │
                    ┌────▼────┐
                    │ draftPost│  Groq llama-3.3-70b → LinkedIn-style post
                    └────┬────┘
                         │ { draft }
                    ┌────▼──────┐
                    │prepareImage│  Unsplash catalog → LinkedIn media upload
                    └────┬──────┘
                         │ { draft, imageUrn }
                    ┌────▼───┐
                    │ publish│  POST /rest/posts with text + image
                    └────┬───┘
                         │ { status, postId }
```

## ◆ Architecture

```
src/mastra/
├── index.ts                       # Mastra bootstrap — registers publisherWorkflow
├── agents/
│   └── writer-agent.ts            # Groq HTTP client (llama-3.3-70b-versatile)
├── tools/
│   ├── linkedin-tool.ts           # LinkedIn POST + image attachment
│   └── image-utils.ts             # Unsplash fetch → LinkedIn media upload
└── workflows/
    └── publisher-workflow.ts      # draftPost → prepareImage → publish
```

## ◆ Features

| Capability | Detail |
|---|---|
| **Content Generation** | Groq `llama-3.3-70b-versatile` — LinkedIn-optimized tone, CTA hooks, real stats |
| **Image Pipeline** | Curated Unsplash catalog → LinkedIn media API → auto-attach to post |
| **Workflow Graph** | 3-step Mastra chain: `draftPost` → `prepareImage` → `publish` |
| **10 Preset Topics** | Multi-agent systems, MCP protocols, AI DevOps, agent scaling + more |
| **Custom Topics** | Pass any string — topic is injected into the LLM prompt |
| **OAuth Helper** | Interactive `setup.sh` for LinkedIn token generation |

## ◆ Quick Start

```bash
# 1. Install
npm install

# 2. Set credentials
export GROQ_API_KEY="gsk_..."
export LINKEDIN_ACCESS_TOKEN="AQ..."    # or run: bash scripts/setup.sh
export LINKEDIN_USER_URN="urn:li:person:..."

# 3. Publish
npx tsx scripts/publish-with-image.ts          # random topic
npx tsx scripts/publish-with-image.ts 3        # by index
npx tsx scripts/publish-with-image.ts "my topic"  # custom
```

## ◆ Example Posts

This pipeline has published live posts including:

- *"Building AI agents with Mastra and LangChain"* — text only
- *"MCP and A2A: The new internet protocols"* — with Unsplash image
- *"AI Tool Stack for Open-Source Developers 2026"* — 4-layer infographic
- *"41% of GitHub code is AI-generated"* — with data visualization

## ◆ Tech Stack

```
┌─ Models ─────────────────────────────┐
│  Groq (llama-3.3-70b-versatile)      │
│  500+ tok/s inference on free tier    │
└──────────────────────────────────────┘
┌─ Framework ──────────────────────────┐
│  Mastra — TypeScript-native workflows │
│  Step graph with typed state passing  │
└──────────────────────────────────────┘
┌─ Image Pipeline ─────────────────────┐
│  Unsplash API → Sharp (SVG→PNG)      │
│  LinkedIn media upload API           │
└──────────────────────────────────────┘
┌─ Output ─────────────────────────────┐
│  LinkedIn REST API /rest/posts       │
│  w_member_social scope               │
└──────────────────────────────────────┘
```

## ◆ API Reference

| Endpoint | Purpose |
|---|---|
| `POST /rest/posts` | Publish post with text + media |
| `POST /rest/images?action=initializeUpload` | Register image upload |
| `PUT {uploadUrl}` | Upload image binary |
| `POST /oauth/v2/accessToken` | Exchange auth code for token |

## ◆ Preset Topics

| # | Topic |
|---|-------|
| 0 | Multi-Agent Systems with LangGraph & MCP |
| 1 | AI Infrastructure — Kubernetes vLLM |
| 2 | Deep Agents vs LangChain |
| 3 | MCP and A2A Protocols |
| 4 | LLM Production with Bedrock & Terraform |
| 5 | AI DevOps — Beyond MLOps |
| 6 | Autonomous Coding Agents with Mastra |
| 7 | Agent-to-Agent (A2A) Protocols |
| 8 | Scaling AI Agents to Production |
| 9 | Open-Source AI Tooling 2026 |

## ◆ Development

```bash
npm run build        # TypeScript compile
npm run dev          # Mastra dev server
bash scripts/setup.sh     # OAuth token flow
```

## ◆ License

MIT — see [LICENSE](LICENSE)

---

<p align="center">
  <sub>Built with</sub><br/>
  <img src="https://img.shields.io/badge/Mastra-7C3AED?style=flat-square&labelColor=0A0A0F" />
  <img src="https://img.shields.io/badge/Groq-FFBE0B?style=flat-square&labelColor=0A0A0F" />
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&labelColor=0A0A0F" />
  <img src="https://img.shields.io/badge/Sharp-00FFE7?style=flat-square&labelColor=0A0A0F" />
</p>

<p align="center">
  <sub><a href="https://github.com/deb888">@deb888</a> · AI Automation Pipeline</sub>
</p>
