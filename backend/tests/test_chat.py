from datetime import datetime, timezone

from app.main import app
from app.models import ChatHistory


def test_chat_sends_last_20_messages_and_system_instruction(client, monkeypatch):
    registration = client.post(
        "/auth/register",
        json={"email": "chat-history@example.com", "password": "secure-pass-123"},
    )
    token = registration.json()["access_token"]

    with app.state.test_session_factory() as db:
        user_id = registration.json()["user"]["id"]
        db.add_all(
            [
                ChatHistory(
                    user_id=user_id,
                    role="user" if index % 2 == 0 else "assistant",
                    content=f"turn-{index}",
                    created_at=datetime(2026, 1, 1, 0, index, tzinfo=timezone.utc),
                )
                for index in range(25)
            ]
        )
        db.commit()

    captured = {}

    def fake_stream_chat(system_instruction, contents):
        captured["system_instruction"] = system_instruction
        captured["contents"] = contents
        yield "A direct answer."

    monkeypatch.setattr("app.routes.chat.stream_chat", fake_stream_chat)
    response = client.post(
        "/chat",
        headers={"Authorization": f"Bearer {token}"},
        json={"message": "What should I do first?", "language": "en"},
    )

    assert response.status_code == 200
    assert [item["parts"][0]["text"] for item in captured["contents"]] == [
        *[f"turn-{index}" for index in range(5, 25)],
        "What should I do first?",
    ]
    assert [item["role"] for item in captured["contents"][:4]] == [
        "model", "user", "model", "user",
    ]
    prompt = captured["system_instruction"]
    assert "First user turn: no" in prompt
    assert "under 150 words" in prompt
    assert "at most once in the entire conversation" in prompt
    assert "Answer the latest question directly in the first sentence" in prompt


def test_chat_strips_split_leading_intro_without_buffering_other_replies():
    from app.routes.chat import (
        _strip_leading_intro,
        _strip_repeated_saved_scholarship_sentence,
    )

    chunks = [
        "Hello! I am EduFinance AI, your careful education-funding ",
        "assistant. Start by checking your eligibility.",
    ]

    assert "".join(_strip_leading_intro(chunks)) == "Start by checking your eligibility."
    assert list(_strip_leading_intro(["Check your eligibility first."])) == [
        "Check your eligibility first.",
    ]
    repeated_fact = _strip_repeated_saved_scholarship_sentence(
        iter(["Since there are no saved scholarships, check the provider. ", "Verify the documents."]),
        already_mentioned=True,
    )
    assert "".join(repeated_fact) == "Verify the documents."
