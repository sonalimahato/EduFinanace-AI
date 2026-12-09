import pytest

from app.services import gemini


@pytest.mark.parametrize(
    ("error", "expected"),
    [
        (
            RuntimeError("GEMINI_API_KEY is not configured in backend/.env"),
            "Add GEMINI_API_KEY to backend/.env.",
        ),
        (
            RuntimeError("403 PERMISSION_DENIED: invalid API key"),
            "could not verify its API key",
        ),
        (
            RuntimeError("API key not valid. Please pass a valid API key."),
            "could not verify its API key",
        ),
        (
            RuntimeError("429 RESOURCE_EXHAUSTED: quota exceeded"),
            "request quota or rate limit",
        ),
        (
            RuntimeError("503 UNAVAILABLE: model is currently experiencing high demand"),
            "network or service availability problem",
        ),
        (
            TimeoutError("network connection timed out"),
            "network or service availability problem",
        ),
        (
            RuntimeError("404 NOT_FOUND: model unavailable"),
            "configured Gemini model is unavailable",
        ),
    ],
)
def test_provider_error_message_identifies_cause(error, expected):
    assert expected in gemini.provider_error_message(error)


def test_client_is_shared_between_service_calls(monkeypatch):
    gemini._client.cache_clear()
    created = []

    def make_client(*, api_key):
        created.append(api_key)
        return object()

    monkeypatch.setattr(gemini, "GEMINI_API_KEY", "test-key")
    monkeypatch.setattr(gemini.genai, "Client", make_client)
    try:
        first = gemini._client()
        second = gemini._client()
        assert first is second
        assert created == ["test-key"]
    finally:
        gemini._client.cache_clear()


def test_stream_chat_uses_system_instruction_and_history(monkeypatch):
    calls = []

    class FakeModels:
        def generate_content_stream(self, **kwargs):
            calls.append(kwargs)
            return [type("Chunk", (), {"text": "answer"})()]

    class FakeClient:
        models = FakeModels()

    monkeypatch.setattr(gemini, "_client", lambda: FakeClient())
    contents = [
        {"role": "user", "parts": [{"text": "Earlier question"}]},
        {"role": "model", "parts": [{"text": "Earlier answer"}]},
        {"role": "user", "parts": [{"text": "Current question"}]},
    ]

    assert list(gemini.stream_chat("System rules", contents)) == ["answer"]
    assert calls == [
        {
            "model": gemini.GEMINI_MODEL,
            "contents": contents,
            "config": {"system_instruction": "System rules"},
        }
    ]
