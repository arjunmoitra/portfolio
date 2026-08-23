"""Build the vector index from real site content, the resume PDF, and GitHub READMEs.

Run once (and re-run whenever the portfolio content changes):

    python -m app.indexer
"""
from __future__ import annotations

import base64
import re

import chromadb
import httpx
from bs4 import BeautifulSoup
from pypdf import PdfReader

from .config import GITHUB_REPOS, GITHUB_USER, PORTFOLIO_DIR, STORAGE_DIR
from .embedder import get_embedder


def _clean(text: str) -> str:
    return re.sub(r"\s+", " ", text).strip()


def _chunk(text: str, size: int = 1100, overlap: int = 150) -> list[str]:
    chunks = []
    start = 0
    while start < len(text):
        chunks.append(text[start : start + size])
        start += size - overlap
    return [c for c in chunks if len(c.strip()) > 60]


def extract_site_content() -> tuple[list[dict], list[dict]]:
    """Parse the live portfolio index.html into project docs and resume/bio docs."""
    html = (PORTFOLIO_DIR / "index.html").read_text()
    soup = BeautifulSoup(html, "html.parser")

    projects: list[dict] = []
    for info in soup.select(".project__info"):
        title = _clean(info.select_one(".project__title").get_text())
        body = _clean(" ".join(p.get_text() for p in info.select("p")))
        chips = ", ".join(_clean(li.get_text()) for li in info.select(".chip-row li"))
        metrics = "; ".join(
            f"{_clean(m.select_one('b').get_text())} {_clean(m.select_one('span').get_text())}"
            for m in info.select(".metric")
        )
        projects.append(
            {
                "source": f"Project: {title}",
                "text": f"{title}. {body} Metrics: {metrics}. Technologies: {chips}.",
            }
        )
    for card in soup.select(".project-card"):
        h3 = card.select_one("h3")
        if not h3:
            continue
        title = _clean(h3.get_text())
        body = _clean(" ".join(p.get_text() for p in card.select("p")))
        chips = ", ".join(_clean(li.get_text()) for li in card.select(".chip-row li"))
        metrics = "; ".join(
            f"{_clean(m.select_one('b').get_text())} {_clean(m.select_one('span').get_text())}"
            for m in card.select(".metric")
        )
        projects.append(
            {
                "source": f"Project: {title}",
                "text": f"{title}. {body} Metrics: {metrics}. Technologies: {chips}.",
            }
        )

    resume_docs: list[dict] = []
    about = soup.select_one(".bento__card--bio")
    if about:
        resume_docs.append({"source": "About Arjun", "text": _clean(about.get_text(" "))})
    for item in soup.select(".timeline__item"):
        date = _clean(item.select_one(".timeline__date").get_text())
        h3 = _clean(item.select_one("h3").get_text())
        body = _clean(" ".join(p.get_text() for p in item.select("p")))
        chips = ", ".join(_clean(li.get_text()) for li in item.select(".chip-row li"))
        resume_docs.append(
            {
                "source": f"Experience: {h3}",
                "text": f"{h3} ({date}). {body} Highlights: {chips}.",
            }
        )
    for card in soup.select(".skill-card"):
        h3 = _clean(card.select_one("h3").get_text())
        chips = ", ".join(_clean(li.get_text()) for li in card.select(".chip-row li"))
        resume_docs.append({"source": f"Skills: {h3}", "text": f"{h3} skills: {chips}."})

    return projects, resume_docs


def extract_resume_pdf() -> list[dict]:
    pdf_path = PORTFOLIO_DIR / "resume.pdf"
    if not pdf_path.exists():
        return []
    reader = PdfReader(str(pdf_path))
    text = _clean(" ".join(page.extract_text() or "" for page in reader.pages))
    return [{"source": "Resume PDF", "text": c} for c in _chunk(text)]


def fetch_github_readmes() -> list[dict]:
    docs: list[dict] = []
    with httpx.Client(timeout=15, headers={"User-Agent": "portfolio-indexer"}) as client:
        for repo in GITHUB_REPOS:
            try:
                r = client.get(f"https://api.github.com/repos/{GITHUB_USER}/{repo}/readme")
                if r.status_code != 200:
                    print(f"  skip {repo}: HTTP {r.status_code}")
                    continue
                content = base64.b64decode(r.json()["content"]).decode("utf-8", "ignore")
                content = _clean(re.sub(r"[#*`>\[\]()!]", " ", content))
                for c in _chunk(content):
                    docs.append({"source": f"GitHub README: {repo}", "text": c})
                print(f"  indexed README for {repo} ({len(content)} chars)")
            except Exception as e:  # network hiccups shouldn't kill the whole index
                print(f"  skip {repo}: {e}")
    return docs


def build_index() -> None:
    STORAGE_DIR.mkdir(exist_ok=True)
    client = chromadb.PersistentClient(path=str(STORAGE_DIR))

    print("Extracting site content...")
    projects, resume_docs = extract_site_content()
    print(f"  {len(projects)} project docs, {len(resume_docs)} bio/experience docs")

    print("Extracting resume.pdf...")
    pdf_docs = extract_resume_pdf()
    print(f"  {len(pdf_docs)} resume chunks")

    print("Fetching GitHub READMEs...")
    readme_docs = fetch_github_readmes()

    for name, docs in [
        ("projects", projects + readme_docs),
        ("resume", resume_docs + pdf_docs),
    ]:
        try:
            client.delete_collection(name)
        except Exception:
            pass
        coll = client.create_collection(name, embedding_function=get_embedder())
        coll.add(
            ids=[f"{name}-{i}" for i in range(len(docs))],
            documents=[d["text"] for d in docs],
            metadatas=[{"source": d["source"]} for d in docs],
        )
        print(f"Collection '{name}': {coll.count()} documents")

    print("Index built.")


if __name__ == "__main__":
    build_index()
