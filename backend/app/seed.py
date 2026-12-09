import json
import logging
from datetime import date
from pathlib import Path

from sqlalchemy import select

from app.auth import hash_password
from app.config import ADMIN_EMAIL, ADMIN_PASSWORD
from app.database import Base, SessionLocal, engine
from app.models import Loan, Scholarship, User

logger = logging.getLogger(__name__)
DATA_FILE = Path(__file__).resolve().parents[1] / "seed_data.json"


def load_seed_data(path: Path = DATA_FILE) -> dict:
    with path.open(encoding="utf-8") as seed_file:
        data = json.load(seed_file)
    if not isinstance(data, dict):
        raise ValueError(f"{path} must contain a JSON object")
    for key in ("scholarships", "loans"):
        if not isinstance(data.get(key), list):
            raise ValueError(f"{path} must contain a '{key}' list")
    return data


def seed(
    *,
    scholarships: bool = True,
    loans: bool = True,
    bootstrap_admin: bool = True,
) -> tuple[int, int]:
    Base.metadata.create_all(bind=engine)
    data = load_seed_data()
    with SessionLocal() as db:
        for item in data["scholarships"] if scholarships else []:
            values = dict(item)
            deadline = values.get("deadline")
            values["deadline"] = date.fromisoformat(deadline) if deadline else None
            existing = db.scalar(
                select(Scholarship).where(
                    Scholarship.title == values["title"],
                    Scholarship.provider == values["provider"],
                )
            )
            if existing is None:
                db.add(Scholarship(**values))
            else:
                for key, value in values.items():
                    setattr(existing, key, value)

        for item in data["loans"] if loans else []:
            values = dict(item)
            existing = db.scalar(
                select(Loan).where(Loan.scheme_name == values["scheme_name"])
            )
            if existing is None:
                db.add(Loan(**values))
            else:
                for key, value in values.items():
                    setattr(existing, key, value)

        if bootstrap_admin and ADMIN_EMAIL and ADMIN_PASSWORD:
            admin = db.scalar(select(User).where(User.email == ADMIN_EMAIL))
            if admin is None:
                db.add(
                    User(
                        email=ADMIN_EMAIL,
                        hashed_password=hash_password(ADMIN_PASSWORD),
                        role="admin",
                    )
                )
            elif admin.role != "admin":
                admin.role = "admin"
                logger.info("Promoted configured bootstrap account %s to admin", ADMIN_EMAIL)

        db.commit()
        scholarship_count = db.query(Scholarship).count()
        loan_count = db.query(Loan).count()
    print(f"Seed complete: {scholarship_count} scholarships and {loan_count} education loans.")
    return scholarship_count, loan_count


def seed_if_empty() -> tuple[int, int]:
    Base.metadata.create_all(bind=engine)
    with SessionLocal() as db:
        seed_scholarships = db.query(Scholarship.id).first() is None
        seed_loans = db.query(Loan.id).first() is None
        if not seed_scholarships and not seed_loans:
            return db.query(Scholarship).count(), db.query(Loan).count()

    return seed(
        scholarships=seed_scholarships,
        loans=seed_loans,
        bootstrap_admin=False,
    )


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    seed()
