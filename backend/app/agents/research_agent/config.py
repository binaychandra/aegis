"""Configuration for Research Agent."""

import yaml

import os
from dotenv import dotenv_values
from app.core.config import env_path
from app.core.paths import NPD_OPTIONS_FILE

# Research settings
NUMBER_OF_QUERIES = 3
MAX_SEARCH_RESULTS = 5

# Load NPD configuration
with open(NPD_OPTIONS_FILE, 'r') as f:
    NPD_CONFIG = yaml.safe_load(f)


class ResearchError(Exception):
    """A research failure with a message safe to show in chat."""


def research_key(name: str) -> str:
    # A key may have been added after the server loaded its environment.
    key = os.getenv(name) or dotenv_values(env_path).get(name)
    if not key or not key.strip():
        raise ResearchError(f"Set {name} in backend/.env to enable NPD Research.")
    return key.strip()
