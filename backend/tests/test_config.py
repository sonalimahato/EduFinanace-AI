from app.config import normalize_database_url


def test_normalize_legacy_postgres_url():
    assert normalize_database_url("postgres://user:pass@host/db") == (
        "postgresql+psycopg2://user:pass@host/db"
    )


def test_keep_other_database_urls_unchanged():
    assert normalize_database_url("postgresql://user:pass@host/db") == (
        "postgresql+psycopg2://user:pass@host/db"
    )
    assert normalize_database_url("postgresql+psycopg2://user:pass@host/db") == (
        "postgresql+psycopg2://user:pass@host/db"
    )
    assert normalize_database_url("sqlite:///./edufinance.db") == (
        "sqlite:///./edufinance.db"
    )
