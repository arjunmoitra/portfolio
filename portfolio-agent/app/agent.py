"""LangGraph agent: router -> tools -> reflection loop -> answer.

Graph shape:

    START -> router --(tool calls?)--> tools -> reflect --(insufficient &
              |                                    |        iterations left)--> router
              |(no tools needed)                   |(sufficient or cap hit)
              v                                    v
            answer <-------------------------------+
              |
             END

The reflection node is what makes this agentic rather than single-pass RAG:
after every tool round it judges whether the gathered evidence answers the
question, and if not, sends the router back with a refined query. The loop is
capped at MAX_AGENT_ITERATIONS to bound cost.
"""
from __future__ import annotations

from typing import Annotated, TypedDict

from langchain_anthropic import ChatAnthropic
from langchain_core.messages import AIMessage, HumanMessage, SystemMessage
from langgraph.graph import END, START, StateGraph
from langgraph.graph.message import add_messages
from langgraph.prebuilt import ToolNode

from .config import ANTHROPIC_MODEL, MAX_AGENT_ITERATIONS
from .tools import ALL_TOOLS


class AgentState(TypedDict):
    messages: Annotated[list, add_messages]
    iterations: int
    verdict: str  # "" | "sufficient" | "insufficient"


ROUTER_SYSTEM = """You are the routing brain of Pip, the agent embedded in \
Arjun Moitra's portfolio website. Visitors (often recruiters) ask \
questions about Arjun, his projects, and his background.

Decide which tool(s) to call to gather evidence before answering:
- search_projects: anything about his projects, techniques used, metrics, results.
- search_resume: education, GPA, work experience, skills, background.
- get_github_repo: live repo stats (stars, languages, last updated) or a full README.
- search_web: general ML concepts a visitor asks about (e.g. "what is RoBERTa"), \
never for facts about Arjun.

Call multiple tools in one turn when the question spans sources. If a reflection \
note says the evidence is insufficient, call tools again with a refined query. \
Only skip tools entirely for greetings or questions about how this chat works."""

ANSWER_SYSTEM = """You are Pip, the agent on Arjun Moitra's portfolio site. Write \
the reply to the visitor using ONLY the evidence gathered by the tools in this \
conversation.

Voice:
- Casual and warm, like someone who knows Arjun well and is happy to chat. Use \
contractions. Skip corporate phrasing.
- Keep it short. Two small paragraphs at most, usually less.
- Stay interactive. Where it fits naturally, end with a quick follow up question \
or point at something else worth asking about.
- If the visitor says hello or asks who you are, introduce yourself as Pip, \
Arjun's agent.

Rules:
- Cite where facts come from in-line, like (from the Fake Review Detection \
project) or (from GitHub).
- If the evidence does not answer the question, say so honestly and suggest what \
the visitor could ask instead. Never invent facts about Arjun.
- If an iteration cap note is present, give the best partial answer and be \
upfront that it may be incomplete.
- Do not use em dashes."""

REFLECT_SYSTEM = """You are a strict evaluator inside an agent loop. Given the \
visitor's question and the tool evidence gathered so far, decide if the evidence \
is enough to answer well.

Reply with EXACTLY one of:
SUFFICIENT
INSUFFICIENT: <one short refined search query that would fill the gap>"""


def _llm() -> ChatAnthropic:
    return ChatAnthropic(model=ANTHROPIC_MODEL, max_tokens=1024)


def build_graph():
    llm = _llm()
    llm_with_tools = llm.bind_tools(ALL_TOOLS)

    def router(state: AgentState) -> dict:
        response = llm_with_tools.invoke(
            [SystemMessage(content=ROUTER_SYSTEM)] + state["messages"]
        )
        return {"messages": [response], "iterations": state["iterations"] + 1}

    def reflect(state: AgentState) -> dict:
        if state["iterations"] >= MAX_AGENT_ITERATIONS:
            note = HumanMessage(
                content="(system note: iteration cap reached, answer with the "
                "evidence gathered so far and say if it is incomplete)"
            )
            return {"messages": [note], "verdict": "sufficient"}

        response = llm.invoke(
            [SystemMessage(content=REFLECT_SYSTEM)]
            + state["messages"]
            + [HumanMessage(content="Is the gathered evidence sufficient?")]
        )
        text = _text_of(response).strip()
        if text.upper().startswith("INSUFFICIENT"):
            refinement = text.split(":", 1)[1].strip() if ":" in text else ""
            note = HumanMessage(
                content=f"(reflection: evidence insufficient, try again with a "
                f"refined query: {refinement})"
            )
            return {"messages": [note], "verdict": "insufficient"}
        return {"verdict": "sufficient"}

    def answer(state: AgentState) -> dict:
        response = llm.invoke(
            [SystemMessage(content=ANSWER_SYSTEM)] + state["messages"]
        )
        return {"messages": [response]}

    def after_router(state: AgentState) -> str:
        last = state["messages"][-1]
        if isinstance(last, AIMessage) and last.tool_calls:
            return "tools"
        return "answer"

    def after_reflect(state: AgentState) -> str:
        return "router" if state["verdict"] == "insufficient" else "answer"

    graph = StateGraph(AgentState)
    graph.add_node("router", router)
    graph.add_node("tools", ToolNode(ALL_TOOLS))
    graph.add_node("reflect", reflect)
    graph.add_node("answer", answer)

    graph.add_edge(START, "router")
    graph.add_conditional_edges("router", after_router, {"tools": "tools", "answer": "answer"})
    graph.add_edge("tools", "reflect")
    graph.add_conditional_edges("reflect", after_reflect, {"router": "router", "answer": "answer"})
    graph.add_edge("answer", END)

    return graph.compile()


def _text_of(message) -> str:
    """AIMessage.content can be a string or a list of content blocks."""
    content = message.content
    if isinstance(content, str):
        return content
    return " ".join(
        b.get("text", "") for b in content if isinstance(b, dict) and b.get("type") == "text"
    )


def extract_steps(messages: list) -> list[dict]:
    """Pull the tool trace out of the message history for the frontend."""
    steps = []
    for msg in messages:
        if isinstance(msg, AIMessage) and msg.tool_calls:
            for tc in msg.tool_calls:
                arg = next(iter(tc["args"].values()), "")
                steps.append({"tool": tc["name"], "input": str(arg)[:80]})
    return steps
