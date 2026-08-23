"""Dependency-free local embedding function for Chroma.

Signed feature hashing over words, word bigrams, and character 4-grams,
L2-normalized into a fixed-size vector. No model download, fully deterministic,
and strong on the keyword-heavy queries a portfolio chat sees ("SMOTE", "GRU",
"fake reviews"). To upgrade to a neural embedder later, replace this class with
chromadb's default ONNX MiniLM (remove embedding_function= arguments) or
sentence-transformers.
"""
from __future__ import annotations

import hashlib
import math
import re

from functools import lru_cache

from chromadb.api.types import Documents, EmbeddingFunction, Embeddings

DIM = 512


@lru_cache(maxsize=1)
def get_embedder():
    """Prefer the neural MiniLM embedder (ONNX, local); fall back to the
    dependency-free hashed n-gram embedder if the model can't load. The same
    function is used at index and query time, so the two always match; if the
    environment changes, re-run `python -m app.indexer`."""
    try:
        from chromadb.utils.embedding_functions.onnx_mini_lm_l6_v2 import ONNXMiniLM_L6_V2

        ef = ONNXMiniLM_L6_V2()
        ef(["warmup"])
        return ef
    except Exception:
        return HashedNgramEmbedder()


class HashedNgramEmbedder(EmbeddingFunction[Documents]):
    """Chroma-compatible embedding function (implements __call__(input))."""

    def __call__(self, input: Documents) -> Embeddings:  # noqa: A002 (chroma API)
        return [self._embed(t) for t in input]

    @staticmethod
    def name() -> str:
        return "hashed-ngram-v1"

    def _embed(self, text: str) -> list[float]:
        vec = [0.0] * DIM
        words = re.findall(r"[a-z0-9]+", text.lower())
        feats: list[str] = list(words)
        feats += [f"{a}_{b}" for a, b in zip(words, words[1:])]
        for w in words:
            if len(w) > 4:
                feats += [w[i : i + 4] for i in range(len(w) - 3)]
        for f in feats:
            h = int(hashlib.md5(f.encode()).hexdigest()[:12], 16)
            sign = 1.0 if h & 1 else -1.0
            vec[(h >> 1) % DIM] += sign
        norm = math.sqrt(sum(v * v for v in vec)) or 1.0
        return [v / norm for v in vec]
