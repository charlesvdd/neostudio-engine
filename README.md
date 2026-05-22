# 🎛️ NeoStudio Engine

> Multi-agent dev orchestration service — part of [Neomnia Studio](https://github.com/charlesvdd)

NeoStudio Engine is the backend service that powers NeoStudio, the multi-agent development platform built on top of NeoKube infrastructure. It provides a provider-agnostic LLM routing layer, Git worktree management, and Temporal-based session orchestration.

[![License: AGPL v3](https://img.shields.io/badge/License-AGPL%20v3-blue.svg)](https://www.gnu.org/licenses/agpl-3.0)
[![Bun](https://img.shields.io/badge/runtime-Bun-black)](https://bun.sh)
[![Hono](https://img.shields.io/badge/framework-Hono-orange)](https://hono.dev)

---

## Architecture

```
NeoStudio UI (Electron)
    │
    └──► NeoStudio Engine (Bun/Hono :4242)
              │
              ├──► LiteLLM Proxy (NeoKube) → Mistral / Claude / Ollama
              ├──► Temporal (NeoKube) → long-running sessions
              ├──► GitHub API → worktrees, PRs, commits
              └──► MCP Server NeoKube → agent tools (Notion, Zoho...)
```

## Quick Start

```bash
# Install
git clone https://github.com/charlesvdd/neostudio-engine
cd neostudio-engine
bun install

# Configure
cp .env.example .env
# Edit .env with your keys

# Run
bun dev
# → 🎛️ NeoStudio Engine running on http://localhost:4242
```

## Docker

```bash
cp .env.example .env
docker-compose up -d
```

## API Reference

### Sessions

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/sessions` | Start a new agent session |
| `GET` | `/sessions` | List active sessions |
| `GET` | `/sessions/:id` | Get session details |
| `POST` | `/sessions/:id/message` | Send a message to the agent |
| `GET` | `/sessions/:id/stream` | SSE stream of agent responses |
| `DELETE` | `/sessions/:id` | Terminate a session |

### Worktrees

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/worktrees?repoPath=...` | List Git worktrees |
| `POST` | `/worktrees` | Create a new worktree |
| `DELETE` | `/worktrees/:name` | Remove a worktree |

### Health

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/health` | Service health + current provider |
| `GET` | `/` | Engine info |

## Providers

Set `AGENT_PROVIDER` in `.env` to switch the active LLM:

| Value | Provider | Notes |
|-------|----------|-------|
| `mistral` | Mistral API | Default — principal provider |
| `litellm` | LiteLLM Proxy | NeoKube internal routing |
| `claude` | Anthropic Claude | Premium fallback |
| `ollama` | Ollama local | Air-gapped / offline |

## NeoKube Agents

Sessions can be assigned to named NeoKube agents:

| Agent | Role |
|-------|------|
| `leon` | Lead developer agent |
| `aria` | Architecture & review agent |
| `nox` | Testing & QA agent |
| `vera` | Documentation agent |
| `custom` | Generic session |

## License

AGPL-3.0 — © 2026 [Neomnia Studio](https://neomnia.net)
