"""Central configuration, loaded from .env."""
from pathlib import Path

from dotenv import load_dotenv
import os

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")

PORTFOLIO_DIR = BASE_DIR.parent / "portfolio"
STORAGE_DIR = BASE_DIR / "storage"

ANTHROPIC_MODEL = os.getenv("ANTHROPIC_MODEL", "claude-opus-4-8")
ALLOWED_ORIGINS = [o.strip() for o in os.getenv("ALLOWED_ORIGINS", "*").split(",")]

GITHUB_USER = "arjunmoitra"
GITHUB_REPOS = [
    "Fake-Review-Detection",
    "Car_insurance-Classification-Project",
    "Dna-promoter-classification-using-kmers",
    "Weather-aware-routing-dashboard",
    "ITA_Chatbot",
    "BC-wildfires-analysis",
    "hoep-electricity-price-forecasting",
]

MAX_AGENT_ITERATIONS = 3
