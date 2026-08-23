# Portfolio Chat Agent

An agentic chat backend for [arjunmoitra.github.io](https://github.com/arjunmoitra) built with
**LangGraph + FastAPI + Chroma + Claude**. A visitor asks a question, and an agent
decides which tools to call, evaluates whether the evidence is sufficient, and loops
with refined queries before answering. This is a multi-step agent with routing and
reflection, not a single-pass RAG pipeline.

## Architecture

```
Visitor question
      |
      v
 [router node]  Claude + bound tools decides which tool(s) to call
      |  \
      |   \ (no tools needed, e.g. greeting)
      v    \
 [tool node] executes search_projects / search_resume / get_github_repo / search_web
      |      (LangGraph ToolNode, parallel tool calls supported)
      v
 [reflection node]  Claude judges: is the evidence sufficient?
      |         \
      | no,      \ yes, or iteration cap (3) reached
      | refined   \
      | query      v
      +----> [answer node]  Claude synthesizes the reply with source citations
                    |
                    v
              JSON response: { answer, steps (tool trace), iterations }
```

State is a LangGraph `StateGraph` over `{messages, iterations, verdict}` with
conditional edges. The reflection node is the loop driver: it emits
`SUFFICIENT` or `INSUFFICIENT: <refined query>`, and the graph routes back to
the router until the evidence is adequate or the iteration cap is hit, at which
point the answer node is told to give a best-effort answer and be honest about gaps.

## Tools

| Tool | Backing | Used for |
|---|---|---|
| `search_projects` | Chroma vector search over site project content + 7 GitHub READMEs | "which project used SMOTE?" |
| `search_resume` | Chroma vector search over resume.pdf + site About/Experience/Skills | "where did Arjun study?" |
| `get_github_repo` | Live GitHub REST API (stars, languages, pushed_at, README) | "how many stars does ITA Chatbot have?" |
| `search_web` | DuckDuckGo search | "what is RoBERTa?" |

Embeddings are Chroma's built-in local ONNX MiniLM model: free, no extra API key.

## Files

```
portfolio-agent/
  app/config.py    env + paths + repo list + iteration cap
  app/indexer.py   builds Chroma collections from index.html, resume.pdf, GitHub READMEs
  app/tools.py     the four tools (LangChain @tool)
  app/agent.py     the LangGraph graph (router/tools/reflect/answer)
  app/main.py      FastAPI app: POST /api/chat, GET /api/health, CORS, per-IP rate limit
portfolio/chat.js  frontend widget (also shows the agent's tool trace as chips)
```

## Run locally

```bash
cd portfolio-agent
python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
cp .env.example .env         # then put your ANTHROPIC_API_KEY in .env
.venv/bin/python -m app.indexer          # build the vector index (re-run when content changes)
.venv/bin/uvicorn app.main:app --port 8000
```

The widget on the portfolio site points at `http://localhost:8000` by default.
For production, deploy this folder to Render/Railway/Fly (set `ANTHROPIC_API_KEY`
as a secret env var there) and set `window.CHAT_API_BASE` in the site's HTML to
the deployed URL.

## Guardrails

- Loop capped at 3 router iterations (honest partial answer if hit).
- Per-IP rate limit: 15 requests / 5 minutes (protects the API bill).
- Answer prompt forbids inventing facts; unanswerable questions get an honest "I don't know."
- Request body capped at 1000 chars, history at 12 turns.
