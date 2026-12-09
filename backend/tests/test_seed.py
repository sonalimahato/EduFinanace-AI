from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.database import Base
from app.models import Loan, Scholarship
from app import seed as seed_module


def _patch_test_database(monkeypatch):
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    session_factory = sessionmaker(bind=engine, autoflush=False, autocommit=False)
    Base.metadata.create_all(bind=engine)
    monkeypatch.setattr(seed_module, "engine", engine)
    monkeypatch.setattr(seed_module, "SessionLocal", session_factory)
    return engine, session_factory


def test_seed_if_empty_populates_empty_tables_and_is_idempotent(monkeypatch):
    engine, session_factory = _patch_test_database(monkeypatch)

    first_counts = seed_module.seed_if_empty()
    with session_factory() as db:
        assert first_counts == (db.query(Scholarship).count(), db.query(Loan).count())
        assert first_counts[0] > 0
        assert first_counts[1] > 0

    assert seed_module.seed_if_empty() == first_counts
    engine.dispose()


def test_seed_if_empty_preserves_populated_table(monkeypatch):
    engine, session_factory = _patch_test_database(monkeypatch)
    with session_factory() as db:
        db.add(
            Scholarship(
                title="Existing scholarship",
                provider="Existing provider",
                description="Keep this row unchanged.",
                amount=1,
                allowed_categories=[],
                allowed_states=[],
                education_levels=[],
                fields_of_study=[],
                required_documents=[],
            )
        )
        db.commit()

    seed_module.seed_if_empty()
    with session_factory() as db:
        scholarship = db.query(Scholarship).one()
        assert scholarship.title == "Existing scholarship"
        assert scholarship.description == "Keep this row unchanged."
        assert db.query(Loan).count() > 0
    engine.dispose()
