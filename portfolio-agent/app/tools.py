"""The agent's tools: vector search, live GitHub API, and web search."""
from __future__ import annotations

import base64
import difflib
from functools import lru_cache

import chromadb
import httpx
from langchain_core.tools import tool

from .config import GITHUB_REPOS, GITHUB_USER, STORAGE_DIR
from .embedder import get_embedder


@lru_cache(maxsize=1)
def _chroma() -> chromadb.PersistentClient:
    return chromadb.PersistentClient(path=str(STORAGE_DIR))


def _vector_search(collection: str, query: str, k: int = 4) -> str:
    coll = _chroma().get_collection(collection, embedding_function=get_embedder())
    res = coll.query(query_texts=[query], n_results=min(k, coll.count()))
    docs = res["documents"][0]
    metas = res["metadatas"][0]
    if not docs:
        return "No results found."
    return "\n\n".join(f"[{m['source']}]\n{d}" for d, m in zip(docs, metas))


@tool
def search_projects(query: str) -> str:
    """Semantic search over Arjun's project descriptions and GitHub READMEs.
    Use for questions about what projects exist, what techniques or libraries a
    project used (e.g. SMOTE, GRU, RAG), project results and metrics, or which
    project matches a topic. Input: a natural language search query."""
    return _vector_search("projects", query)


@tool
def search_resume(query: str) -> str:
    """Semantic search over Arjun's resume, education, work experience, and
    skills. Use for questions about his background, degrees, GPA, jobs,
    internships, research positions, or skill set. Input: a search query."""
    return _vector_search("resume", query)


@tool
def get_github_repo(project_name: str) -> str:
    """Live GitHub API lookup for one of Arjun's repositories. Use for questions
    about repo stats (stars, language breakdown, last updated) or for the full
    up-to-date README of a specific project. Input: the project or repo name,
    e.g. 'fake review detection' or 'ITA chatbot'."""
    normalized = project_name.lower().replace(" ", "-").replace("_", "-")
    candidates = {r.lower().replace("_", "-"): r for r in GITHUB_REPOS}
    match = difflib.get_close_matches(normalized, candidates.keys(), n=1, cutoff=0.3)
    if not match:
        return (
            f"No repository matched '{project_name}'. Available repos: "
            + ", ".join(GITHUB_REPOS)
        )
    repo = candidates[match[0]]

    try:
        with httpx.Client(timeout=12, headers={"User-Agent": "portfolio-agent"}) as client:
            meta = client.get(f"https://api.github.com/repos/{GITHUB_USER}/{repo}")
            if meta.status_code != 200:
                return f"GitHub API returned HTTP {meta.status_code} for {repo}."
            m = meta.json()
            langs = client.get(m["languages_url"]).json()
            readme = ""
            r = client.get(f"https://api.github.com/repos/{GITHUB_USER}/{repo}/readme")
            if r.status_code == 200:
                readme = base64.b64decode(r.json()["content"]).decode("utf-8", "ignore")[:3000]
    except Exception as e:
        return f"GitHub API error for {repo}: {e}"

    total = sum(langs.values()) or 1
    lang_pct = ", ".join(f"{k} {v * 100 // total}%" for k, v in langs.items())
    return (
        f"[GitHub: {GITHUB_USER}/{repo}]\n"
        f"Description: {m.get('description') or 'none'}\n"
        f"Stars: {m['stargazers_count']} | Forks: {m['forks_count']} | "
        f"Last pushed: {m['pushed_at'][:10]}\n"
        f"Languages: {lang_pct or 'n/a'}\n"
        f"URL: {m['html_url']}\n\nREADME (first 3000 chars):\n{readme}"
    )


@tool
def search_web(query: str) -> str:
    """General web search for concept questions not specific to Arjun, e.g.
    'what is RoBERTa' or 'what does SMOTE do'. Do NOT use this for questions
    about Arjun himself. Input: a search query."""
    try:
        from ddgs import DDGS

        results = list(DDGS().text(query, max_results=3))
        if not results:
            return "No web results found."
        return "\n\n".join(
            f"[Web: {r.get('title', '')}]\n{r.get('body', '')}" for r in results
        )
    except Exception as e:
        return f"Web search unavailable: {e}"


ALL_TOOLS = [search_projects, search_resume, get_github_repo, search_web]
