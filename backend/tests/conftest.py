from uuid import uuid4

import pytest


@pytest.fixture
def register(monkeypatch):
    tokens = {}

    def verify(token):
        if token not in tokens:
            raise ValueError("Invalid token")
        return {"uid": tokens[token], "firebase": {"sign_in_provider": "phone"}}

    monkeypatch.setattr("firebase_admin.auth.verify_id_token", verify)

    def create():
        uid, token = str(uuid4()), str(uuid4())
        tokens[token] = uid
        return uid, {"Authorization": "Bearer " + token}

    return create
