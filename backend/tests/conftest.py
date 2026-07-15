"""Shared pytest fixtures for backend API tests."""
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
BACKEND = os.path.join(ROOT, "backend")
if ROOT not in sys.path:
    sys.path.insert(0, ROOT)
if BACKEND not in sys.path:
    sys.path.insert(0, BACKEND)

os.environ.setdefault("DATABASE_URL", "postgresql://localhost/test")

import pytest
from fastapi.testclient import TestClient

import main


@pytest.fixture
def client():
    main.store = main.TodoStore()
    with TestClient(main.app) as test_client:
        yield test_client
