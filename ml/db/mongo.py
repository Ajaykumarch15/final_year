import os
from pathlib import Path

from pymongo import MongoClient


def _load_env_file(path: Path) -> None:
    """Load KEY=VALUE lines from a .env file without extra dependencies."""
    if not path.exists():
        return
    for line in path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, _, value = line.partition("=")
        os.environ.setdefault(key.strip(), value.strip())


def _mongo_uri() -> str:
    uri = os.getenv("MONGO_URI")
    if uri:
        return uri
    # Fall back to the backend .env so ML scripts use the same cluster.
    _load_env_file(Path(__file__).resolve().parents[2] / "backend" / ".env")
    uri = os.getenv("MONGO_URI")
    if not uri:
        raise RuntimeError("MONGO_URI is not set (env or backend/.env)")
    return uri


MONGO_URI = _mongo_uri()
DB_NAME = os.getenv("MONGO_DB_NAME", "test")

client = MongoClient(MONGO_URI)
db = client[DB_NAME]

jobs_collection = db["jobs"]
profiles_collection = db["studentprofiles"]
