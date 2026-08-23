"""FastAPI wrapper around the LangGraph agent.

Run locally:

    uvicorn app.main:app --reload --port 8000
"""
from __future__ import annotations

import time
from collections import defaultdict

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from langchain_core.messages import AIMessage, HumanMessage
from pydantic import BaseModel, Field

from .agent import build_graph, extract_steps, _text_of
from .config import ALLOWED_ORIGINS, ANTHROPIC_MODEL

app = FastAPI(title="Portfolio Chat Agent", version="1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_methods=["POST", "GET"],
    allow_headers=["Content-Type"],
)

_graph = None


def graph():
    global _graph
    if _graph is None:
        _graph = build_graph()
    return _graph


# Simple per-IP sliding-window rate limit: protects the API bill on a public site.
RATE_LIMIT = 15          # requests
RATE_WINDOW = 300        # per 5 minutes
_hits: dict[str, list[float]] = defaultdict(list)


def _check_rate(ip: str) -> None:
    now = time.time()
    _hits[ip] = [t for t in _hits[ip] if now - t < RATE_WINDOW]
    if len(_hits[ip]) >= RATE_LIMIT:
        raise HTTPException(429, "Too many requests, try again in a few minutes.")
    _hits[ip].append(now)


class Turn(BaseModel):
    role: str
    content: str


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=1000)
    history: list[Turn] = Field(default_factory=list, max_length=12)


class ChatResponse(BaseModel):
    answer: str
    steps: list[dict]
    iterations: int


@app.get("/api/health")
def health():
    return {"status": "ok", "model": ANTHROPIC_MODEL}


@app.post("/api/chat", response_model=ChatResponse)
def chat(req: ChatRequest, request: Request):
    _check_rate(request.client.host if request.client else "unknown")

    messages = []
    for turn in req.history[-6:]:
        cls = HumanMessage if turn.role == "user" else AIMessage
        messages.append(cls(content=turn.content))
    messages.append(HumanMessage(content=req.message))

    try:
        result = graph().invoke(
            {"messages": messages, "iterations": 0, "verdict": ""},
            config={"recursion_limit": 25},
        )
    except Exception as e:
        raise HTTPException(500, f"Agent error: {type(e).__name__}: {e}")

    return ChatResponse(
        answer=_text_of(result["messages"][-1]).strip(),
        steps=extract_steps(result["messages"]),
        iterations=result["iterations"],
    )
